/* ROZSH background-removal helpers — shared by the AI and solid tools.
   Pure typed-array math, no network: guided edge refinement, alpha
   levels/cleanup/decontamination, and connected solid-background
   removal against a border-estimated colour field (handles gradients
   and preserves subject parts that share the background colour). */
(function(root){
"use strict";
const clamp01=v=>v<0?0:v>1?1:v;

/* Separable sliding-window box blur on a Float32Array (w*h). */
function boxBlur(src,w,h,r){
  if(r<1)return src;
  const tmp=new Float32Array(src.length),out=new Float32Array(src.length),win=2*r+1;
  for(let y=0;y<h;y++){const row=y*w;let acc=0;
    for(let x=-r;x<=r;x++)acc+=src[row+Math.min(w-1,Math.max(0,x))];
    for(let x=0;x<w;x++){tmp[row+x]=acc/win;
      acc+=src[row+Math.min(w-1,x+r+1)]-src[row+Math.max(0,x-r)];}}
  for(let x=0;x<w;x++){let acc=0;
    for(let y=-r;y<=r;y++)acc+=tmp[Math.min(h-1,Math.max(0,y))*w+x];
    for(let y=0;y<h;y++){out[y*w+x]=acc/win;
      acc+=tmp[Math.min(h-1,y+r+1)*w+x]-tmp[Math.max(0,y-r)*w+x];}}
  return out;
}

/* Guided filter: snap the soft model alpha to real image edges.
   rgba: Uint8ClampedArray, alpha: Float32Array 0..1. Returns new alpha. */
function guidedRefine(rgba,w,h,alpha){
  const n=w*h,guide=new Float32Array(n);
  for(let i=0,p=0;i<n;i++,p+=4)guide[i]=(rgba[p]*0.299+rgba[p+1]*0.587+rgba[p+2]*0.114)/255;
  const r=Math.max(3,Math.min(14,Math.round(Math.min(w,h)/110))),eps=0.0016;
  const mI=boxBlur(guide,w,h,r),mp=boxBlur(alpha,w,h,r);
  const Ip=new Float32Array(n),II=new Float32Array(n);
  for(let i=0;i<n;i++){Ip[i]=guide[i]*alpha[i];II[i]=guide[i]*guide[i]}
  const cov=boxBlur(Ip,w,h,r),varr=boxBlur(II,w,h,r);
  const a=new Float32Array(n),b=new Float32Array(n);
  for(let i=0;i<n;i++){const v=varr[i]-mI[i]*mI[i];
    a[i]=(cov[i]-mI[i]*mp[i])/(v+eps);b[i]=mp[i]-a[i]*mI[i];}
  const ma=boxBlur(a,w,h,r),mb=boxBlur(b,w,h,r),out=new Float32Array(n);
  for(let i=0;i<n;i++)out[i]=clamp01(ma[i]*guide[i]+mb[i]);
  return out;
}

/* Contrast levels on alpha; edge -40..40 shifts the cut (erode/dilate). */
function levelsAlpha(alpha,edge){
  const shift=(edge||0)*0.0022,lo=Math.min(0.45,Math.max(0.01,0.10-shift)),
        hi=Math.min(0.99,Math.max(lo+0.2,0.90-shift)),out=new Float32Array(alpha.length);
  for(let i=0;i<alpha.length;i++){const x=clamp01((alpha[i]-lo)/(hi-lo));out[i]=x*x*(3-2*x)}
  return out;
}

/* Remove tiny isolated foreground specks and fill tiny enclosed holes.
   Runs on a downscaled mask (<=1024) and maps decisions back up. */
function cleanupAlpha(alpha,w,h){
  const scale=Math.min(1,1024/Math.max(w,h)),sw=Math.max(1,Math.round(w*scale)),sh=Math.max(1,Math.round(h*scale));
  const small=new Float32Array(sw*sh);
  for(let y=0;y<sh;y++)for(let x=0;x<sw;x++)
    small[y*sw+x]=alpha[Math.min(h-1,Math.floor(y/scale))*w+Math.min(w-1,Math.floor(x/scale))];
  const n=sw*sh,lab=new Int32Array(n),stack=new Int32Array(n);
  function components(mask){
    lab.fill(0);const sizes=[];let cur=0;
    for(let s=0;s<n;s++){if(!mask[s]||lab[s])continue;cur++;let sp=0,size=0;
      stack[sp++]=s;lab[s]=cur;
      while(sp){const i=stack[--sp];size++;const x=i%sw,y=(i/sw)|0;
        if(x>0&&mask[i-1]&&!lab[i-1]){lab[i-1]=cur;stack[sp++]=i-1}
        if(x<sw-1&&mask[i+1]&&!lab[i+1]){lab[i+1]=cur;stack[sp++]=i+1}
        if(y>0&&mask[i-sw]&&!lab[i-sw]){lab[i-sw]=cur;stack[sp++]=i-sw}
        if(y<sh-1&&mask[i+sw]&&!lab[i+sw]){lab[i+sw]=cur;stack[sp++]=i+sw}}
      sizes.push(size);}
    return{sizes,lab:new Int32Array(lab)};
  }
  const fg=new Uint8Array(n);for(let i=0;i<n;i++)fg[i]=small[i]>0.5?1:0;
  const fc=components(fg),biggest=Math.max(0,...fc.sizes);
  const drop=new Uint8Array(n);
  fc.sizes.forEach((size,idx)=>{if(size!==biggest&&size<Math.max(24,0.001*n))
    for(let i=0;i<n;i++)if(fc.lab[i]===idx+1)drop[i]=1;});
  /* holes: background components that never touch the border, small only */
  const bgm=new Uint8Array(n);for(let i=0;i<n;i++)bgm[i]=small[i]<=0.5?1:0;
  const bc=components(bgm),fill=new Uint8Array(n);
  bc.sizes.forEach((size,idx)=>{
    if(size>=0.002*n)return;let touches=false;
    for(let x=0;x<sw&&!touches;x++)if(bc.lab[x]===idx+1||bc.lab[(sh-1)*sw+x]===idx+1)touches=true;
    for(let y=0;y<sh&&!touches;y++)if(bc.lab[y*sw]===idx+1||bc.lab[y*sw+sw-1]===idx+1)touches=true;
    if(!touches)for(let i=0;i<n;i++)if(bc.lab[i]===idx+1)fill[i]=1;});
  const out=new Float32Array(alpha);
  for(let y=0;y<h;y++){const sy=Math.min(sh-1,Math.floor(y*scale));
    for(let x=0;x<w;x++){const si=sy*sw+Math.min(sw-1,Math.floor(x*scale)),i=y*w+x;
      if(drop[si])out[i]=0;else if(fill[si])out[i]=Math.max(out[i],0.97);}}
  return out;
}

/* Un-mix the estimated background colour from semi-transparent edges,
   removing the coloured fringe/halo around the subject. */
function decontaminate(rgba,w,h,alpha){
  let r=0,g=0,b=0,cnt=0;const step=Math.max(1,Math.floor(w*h/20000));
  for(let i=0;i<w*h;i+=step)if(alpha[i]<0.05){const p=i*4;r+=rgba[p];g+=rgba[p+1];b+=rgba[p+2];cnt++}
  if(cnt<20)return rgba;
  r/=cnt;g/=cnt;b/=cnt;
  const out=new Uint8ClampedArray(rgba);
  for(let i=0,p=0;i<w*h;i++,p+=4){const a=alpha[i];
    if(a>0.05&&a<0.95){out[p]=(rgba[p]-(1-a)*r)/a;out[p+1]=(rgba[p+1]-(1-a)*g)/a;out[p+2]=(rgba[p+2]-(1-a)*b)/a;}}
  return out;
}

/* ---- solid-background removal ---- */
function medianColor(samples){
  const ch=[[],[],[]];samples.forEach(p=>{ch[0].push(p[0]);ch[1].push(p[1]);ch[2].push(p[2])});
  return ch.map(a=>{a.sort((x,y)=>x-y);return a[a.length>>1]});
}
function colorDist(r,g,b,c){
  const dr=r-c[0],dg=g-c[1],db=b-c[2];
  return Math.sqrt(0.299*dr*dr+0.587*dg*dg+0.114*db*db)*1.6;
}
/* Expected background colour at every pixel, interpolated from the four
   borders (robust band averages), so gradients/vignettes are handled. */
function borderField(rgba,w,h){
  const band=Math.max(2,Math.round(Math.min(w,h)*0.012)),samples=[];
  const step=Math.max(1,Math.floor(Math.max(w,h)/400));
  for(let x=0;x<w;x+=step){samples.push(px(rgba,w,x,0),px(rgba,w,x,h-1))}
  for(let y=0;y<h;y+=step){samples.push(px(rgba,w,0,y),px(rgba,w,w-1,y))}
  const global=medianColor(samples);
  function bandAvg(get,count){
    let r=0,g=0,b=0,n=0;
    for(let i=0;i<count;i++){const p=get(i);
      if(colorDist(p[0],p[1],p[2],global)<70){r+=p[0];g+=p[1];b+=p[2];n++}}
    return n?[r/n,g/n,b/n]:global.slice();
  }
  const top=[],bot=[],left=[],right=[];
  for(let x=0;x<w;x++){top.push(bandAvg(i=>px(rgba,w,x,i),band));bot.push(bandAvg(i=>px(rgba,w,x,h-1-i),band))}
  for(let y=0;y<h;y++){left.push(bandAvg(i=>px(rgba,w,i,y),band));right.push(bandAvg(i=>px(rgba,w,w-1-i,y),band))}
  smooth1d(top);smooth1d(bot);smooth1d(left);smooth1d(right);
  const field=new Float32Array(w*h*3);
  for(let y=0;y<h;y++){const ty=h>1?y/(h-1):0;
    for(let x=0;x<w;x++){const tx=w>1?x/(w-1):0,i=(y*w+x)*3;
      for(let c=0;c<3;c++){
        const vert=top[x][c]*(1-ty)+bot[x][c]*ty;
        const horiz=left[y][c]*(1-tx)+right[y][c]*tx;
        field[i+c]=(vert+horiz)/2;}}}
  return{field,global};
}
function px(rgba,w,x,y){const p=(y*w+x)*4;return[rgba[p],rgba[p+1],rgba[p+2]]}
function smooth1d(arr){
  const r=Math.max(2,Math.round(arr.length/60));
  for(let pass=0;pass<2;pass++){const src=arr.map(a=>a.slice());
    for(let i=0;i<arr.length;i++){let r0=0,g0=0,b0=0,n=0;
      for(let j=Math.max(0,i-r);j<=Math.min(arr.length-1,i+r);j++){r0+=src[j][0];g0+=src[j][1];b0+=src[j][2];n++}
      arr[i]=[r0/n,g0/n,b0/n];}}
}
/* Remove only background connected to the borders (or to a tapped seed),
   so subject parts sharing the background colour survive. Soft shadows
   on the background fade instead of staying as a solid blob.
   opts: {tol, feather, seed:{x,y,color}|null}
   Returns {alpha, removedPct, borderMismatch, bgColor}. */
function solidRemove(rgba,w,h,opts){
  const tol=opts.tol,feather=Math.max(1,opts.feather),n=w*h;
  let field,bgColor;
  if(opts.seed){bgColor=[opts.seed.color.r,opts.seed.color.g,opts.seed.color.b];
    field=new Float32Array(n*3);
    for(let i=0;i<n;i++){field[i*3]=bgColor[0];field[i*3+1]=bgColor[1];field[i*3+2]=bgColor[2]}}
  else{const bf=borderField(rgba,w,h);field=bf.field;bgColor=bf.global;}
  const dist=new Float32Array(n),shadow=new Uint8Array(n);
  for(let i=0,p=0;i<n;i++,p+=4){
    const f=[field[i*3],field[i*3+1],field[i*3+2]];
    dist[i]=colorDist(rgba[p],rgba[p+1],rgba[p+2],f);
    const fl=0.299*f[0]+0.587*f[1]+0.114*f[2],pl=0.299*rgba[p]+0.587*rgba[p+1]+0.114*rgba[p+2];
    if(fl>60){const k=pl/fl;
      const chroma=Math.max(Math.abs(rgba[p]-f[0]*k),Math.abs(rgba[p+1]-f[1]*k),Math.abs(rgba[p+2]-f[2]*k));
      if(k>0.5&&k<0.96&&chroma<26)shadow[i]=1;}
  }
  /* seen: 1 = background, 2 = shadow. Shadow pixels never pass the
     flood onward to non-shadow pixels, or a grey outline would leak
     the removal into a same-coloured subject interior. */
  const seen=new Uint8Array(n),stack=new Int32Array(n);let sp=0;
  const limit=tol+feather;
  function seedAt(x,y){const i=y*w+x;if(!seen[i]&&dist[i]<limit){seen[i]=1;stack[sp++]=i}}
  for(let x=0;x<w;x++){seedAt(x,0);seedAt(x,h-1)}
  for(let y=0;y<h;y++){seedAt(0,y);seedAt(w-1,y)}
  if(opts.seed){const sx=Math.min(w-1,Math.max(0,opts.seed.x)),sy=Math.min(h-1,Math.max(0,opts.seed.y));
    const i=sy*w+sx;if(!seen[i]){seen[i]=1;stack[sp++]=i}}
  while(sp){const i=stack[--sp],x=i%w,y=(i/w)|0,fromShadow=seen[i]===2;
    const nb=[x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1];
    for(const j of nb){if(j<0||seen[j])continue;
      if(shadow[j]&&dist[j]>=limit){seen[j]=2;stack[sp++]=j}
      else if(!fromShadow&&dist[j]<limit){seen[j]=1;stack[sp++]=j}}}
  const alpha=new Float32Array(n);let removed=0;
  for(let i=0;i<n;i++){
    if(seen[i]){
      let a=clamp01((dist[i]-tol)/feather);
      if(shadow[i]&&dist[i]>=limit)a=Math.min(a,0.3);
      alpha[i]=a;if(a<0.5)removed++;
    }else alpha[i]=1;
  }
  /* feather the subject boundary ring */
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;
    if(seen[i])continue;
    if((x>0&&seen[i-1])||(x<w-1&&seen[i+1])||(y>0&&seen[i-w])||(y<h-1&&seen[i+w]))
      alpha[i]=Math.min(1,Math.max(0.25,clamp01((dist[i]-tol)/feather)));}
  let borderBad=0,borderN=0;
  for(let x=0;x<w;x+=4){borderN+=2;if(dist[x]>=limit)borderBad++;if(dist[(h-1)*w+x]>=limit)borderBad++}
  for(let y=0;y<h;y+=4){borderN+=2;if(dist[y*w]>=limit)borderBad++;if(dist[y*w+w-1]>=limit)borderBad++}
  return{alpha,removedPct:Math.round(removed/n*100),
    borderMismatch:borderN?borderBad/borderN:0,
    bgColor:{r:bgColor[0],g:bgColor[1],b:bgColor[2]}};
}

const api={boxBlur,guidedRefine,levelsAlpha,cleanupAlpha,decontaminate,solidRemove,borderField};
root.ROZSH_BG=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
