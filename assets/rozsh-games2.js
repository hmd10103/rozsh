/* ROZSH store-style games: Breakout, Space battle, Gem match.
   Canvas/DOM graphics, particles, levels, score, WebAudio sound, touch. */
(function(){
"use strict";
if(window.__rozshGames2Loaded)return;
const panelsEl=document.getElementById("panels");if(!panelsEl)return;
window.__rozshGames2Loaded=true;
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},
             set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const isActive=id=>{const p=document.getElementById("panel-"+id);return p&&p.classList.contains("active")};

/* ---------- sound engine (no audio files) ---------- */
let AC=null,soundOn=store.get("rozsh-game-sound",true);
function beep(freq,dur,type,vol,slide){
  if(!soundOn)return;
  try{
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();
    if(AC.state==="suspended")AC.resume();
    const o=AC.createOscillator(),g=AC.createGain(),now=AC.currentTime;
    o.type=type||"sine";o.frequency.setValueAtTime(freq,now);
    if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,slide),now+dur);
    g.gain.setValueAtTime(vol||.12,now);g.gain.exponentialRampToValueAtTime(.001,now+dur);
    o.connect(g);g.connect(AC.destination);o.start(now);o.stop(now+dur);
  }catch(e){}
}
const sfx={
  hit(){beep(520,.07,"square",.06)},
  brick(){beep(880,.09,"triangle",.12,1320)},
  power(){[660,880,1100].forEach((f,i)=>setTimeout(()=>beep(f,.12,"triangle",.12),i*70))},
  lose(){beep(320,.45,"sawtooth",.1,70)},
  win(){[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.18,"triangle",.13),i*110))},
  shoot(){beep(980,.08,"square",.045,420)},
  boom(){beep(160,.3,"sawtooth",.14,40)},
  hurt(){beep(220,.2,"sawtooth",.12,90)},
  pop(n){beep(600+(n||0)*90,.1,"triangle",.12,900+(n||0)*120)},
  swap(){beep(440,.06,"sine",.08,660)}
};
function soundBtn(id){return `<button class="btn ghost" type="button" id="${id}">${L("الصوت: ","Sound: ")}<span>${soundOn?t("يعمل 🔊","On 🔊"):t("صامت 🔇","Off 🔇")}</span></button>`}
function wireSound(id){
  const b=document.getElementById(id);if(!b)return;
  b.addEventListener("click",()=>{soundOn=!soundOn;store.set("rozsh-game-sound",soundOn);
    $$(".nx-sound span").forEach(s=>s.textContent=soundOn?t("يعمل 🔊","On 🔊"):t("صامت 🔇","Off 🔇"));
    if(soundOn)sfx.power();});
}
const hud=(items)=>`<div class="nx-hud">${items.map(i=>`<span class="nx-pill">${i[0]} <b id="${i[1]}">${i[2]}</b></span>`).join("")}</div>`;

const breakoutHTML=`
<div class="panel" id="panel-breakout"><div class="g-wrap">
 <p class="g-how">${L("حرّك المضرب باللمس أو الفأرة أو الأسهم، اكسر كل الطوب، والتقط القوى الخاصة: مضرب أعرض ♥ حياة إضافية 🐢 إبطاء الكرة. مستويات تتسارع وطوب يحتاج ضربتين.","Move the paddle with touch, mouse or arrows, break every brick and catch power-ups: wider paddle, ♥ extra life, 🐢 slow ball. Levels speed up and some bricks need two hits.")}</p>
 ${hud([[t("النقاط","Score"),"bkScore",0],[t("المستوى","Level"),"bkLevel",1],[t("الحياة","Lives"),"bkLives","❤❤❤"],[t("الأفضل","Best"),"bkBest",store.get("rozsh-breakout-best",0)]])}
 <canvas id="bkCanvas" class="nx-canvas" width="480" height="560" aria-label="${t("لوحة كسر الطوب","Breakout board")}"></canvas>
 <div class="nx-bar"><button class="btn" type="button" id="bkStart">${L("ابدأ اللعب","Start game")}</button>
 <button class="btn ghost" type="button" id="bkPause">${L("إيقاف مؤقت","Pause")}</button>
 <span class="nx-sound">${soundBtn("bkSound")}</span></div>
 <div class="msg" id="bkMsg"></div>
</div></div>`;

const spaceHTML=`
<div class="panel" id="panel-space"><div class="g-wrap">
 <p class="g-how">${L("قُد سفينتك باللمس أو الأسهم، إطلاقك تلقائي. دمّر موجات الأعداء، تجنّب نيرانهم، والتقط القوى: سلاح أقوى ودرع وحياة. زعيم ضخم كل 3 مستويات!","Pilot your ship with touch or arrows; firing is automatic. Destroy enemy waves, dodge their fire and catch power-ups: stronger weapon, shield and life. A huge boss every 3 levels!")}</p>
 ${hud([[t("النقاط","Score"),"spScore",0],[t("المستوى","Level"),"spLevel",1],[t("الحياة","Lives"),"spLives","❤❤❤"],[t("الأفضل","Best"),"spBest",store.get("rozsh-space-best",0)]])}
 <canvas id="spCanvas" class="nx-canvas" width="480" height="560" aria-label="${t("لوحة معركة الفضاء","Space battle board")}"></canvas>
 <div class="nx-bar"><button class="btn" type="button" id="spStart">${L("ابدأ المعركة","Start battle")}</button>
 <button class="btn ghost" type="button" id="spPause">${L("إيقاف مؤقت","Pause")}</button>
 <span class="nx-sound">${soundBtn("spSound")}</span></div>
 <div class="msg" id="spMsg"></div>
</div></div>`;

const gemsHTML=`
<div class="panel" id="panel-gems"><div class="g-wrap">
 <p class="g-how">${L("بدّل جوهرتين متجاورتين باللمس أو السحب لتطابق 3 أو أكثر. السلاسل المتتالية تضاعف نقاطك! حقق هدف المستوى قبل انتهاء الحركات.","Swap two neighbouring gems by tap or swipe to match 3 or more. Chain cascades multiply your score! Reach the level target before moves run out.")}</p>
 ${hud([[t("النقاط","Score"),"gmScore",0],[t("المستوى","Level"),"gmLevel",1],[t("الهدف","Target"),"gmTarget",1500],[t("الحركات","Moves"),"gmMoves",22],[t("الأفضل","Best"),"gmBest",store.get("rozsh-gems-best",0)]])}
 <div class="nx-gems" id="gmBoard" role="grid" aria-label="${t("لوحة مطابقة الجواهر","Gem match board")}"></div>
 <div class="nx-bar"><button class="btn" type="button" id="gmStart">${L("لعبة جديدة","New game")}</button>
 <button class="btn ghost" type="button" id="gmHint">${L("تلميح 💡","Hint 💡")}</button>
 <span class="nx-sound">${soundBtn("gmSound")}</span></div>
 <div class="msg" id="gmMsg"></div>
</div></div>`;

panelsEl.insertAdjacentHTML("beforeend",breakoutHTML+spaceHTML+gemsHTML);
if(window.ROZSH_TOOL&&document.getElementById("panel-"+window.ROZSH_TOOL)&&typeof openTool==="function")openTool(window.ROZSH_TOOL);
wireSound("bkSound");wireSound("spSound");wireSound("gmSound");

function particles(list,x,y,color,n,speed){
  for(let i=0;i<(n||14);i++){const a=Math.random()*Math.PI*2,s=(.6+Math.random())*(speed||2.4);
    list.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,life:1,color,r:2+Math.random()*3});}
}
function drawParticles(x,list){
  for(let i=list.length-1;i>=0;i--){const p=list[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.06;p.life-=.025;
    if(p.life<=0){list.splice(i,1);continue}
    x.globalAlpha=Math.max(0,p.life);x.fillStyle=p.color;
    x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill();}
  x.globalAlpha=1;
}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}

/* ================= BREAKOUT ================= */
(function(){
const cv=$("#bkCanvas"),x=cv.getContext("2d"),W=480,H=560;
const ROWCOLORS=["#ef4444","#f97316","#f59e0b","#22c55e","#06b6d4","#8b5cf6","#ec4899","#3b82f6"];
let state="idle",score=0,level=1,lives=3,best=store.get("rozsh-breakout-best",0);
let paddle={x:W/2-52,w:104,h:14,y:H-34},ball=null,bricks=[],parts=[],powers=[],keys={},raf=null,last=0,shake=0;
function buildLevel(){
  bricks=[];const cols=8,rows=Math.min(5+level,8),bw=(W-36)/cols,bh=24;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    if(level>1&&(r+c+level)%7===0)continue;
    bricks.push({x:18+c*bw+2,y:64+r*(bh+5),w:bw-4,h:bh,hp:(r<Math.min(level-1,3)&&c%2===0)?2:1,color:ROWCOLORS[r%ROWCOLORS.length]});
  }
  resetBall();
}
function resetBall(){const sp=4.1+level*.45;ball={x:W/2,y:paddle.y-16,vx:sp*.55*(Math.random()<.5?-1:1),vy:-sp,r:9,trail:[]};paddle.x=W/2-paddle.w/2}
function hudUp(){$("#bkScore").textContent=score;$("#bkLevel").textContent=level;
  $("#bkLives").textContent="❤".repeat(Math.max(0,lives))||"—";$("#bkBest").textContent=best}
function start(){score=0;level=1;lives=3;paddle.w=104;powers=[];parts=[];buildLevel();state="play";hudUp();
  showMsg($("#bkMsg"),t("انطلق! اكسر كل الطوب 🧱","Go! Break every brick 🧱"),true);loop(performance.now())}
function gameOver(win){
  state="over";if(score>best){best=score;store.set("rozsh-breakout-best",best)}
  hudUp();win?sfx.win():sfx.lose();
  showMsg($("#bkMsg"),win?t("فزت بالمستوى الأخير! 🏆 نقاطك ","You cleared the final level! 🏆 Score ")+score
    :t("انتهت اللعبة! نقاطك ","Game over! Score ")+score+t(" — اضغط ابدأ للمحاولة مجددًا."," — press Start to retry."),win);
}
function step(dt){
  const ps=7.5*dt;
  if(keys.ArrowLeft)paddle.x-=ps;if(keys.ArrowRight)paddle.x+=ps;
  paddle.x=Math.max(4,Math.min(W-paddle.w-4,paddle.x));
  ball.trail.push({x:ball.x,y:ball.y});if(ball.trail.length>12)ball.trail.shift();
  ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
  if(ball.x<ball.r+3){ball.x=ball.r+3;ball.vx=Math.abs(ball.vx);sfx.hit()}
  if(ball.x>W-ball.r-3){ball.x=W-ball.r-3;ball.vx=-Math.abs(ball.vx);sfx.hit()}
  if(ball.y<ball.r+3){ball.y=ball.r+3;ball.vy=Math.abs(ball.vy);sfx.hit()}
  if(ball.vy>0&&ball.y+ball.r>=paddle.y&&ball.y-ball.r<=paddle.y+paddle.h&&ball.x>paddle.x-ball.r&&ball.x<paddle.x+paddle.w+ball.r){
    const rel=(ball.x-(paddle.x+paddle.w/2))/(paddle.w/2),sp=Math.hypot(ball.vx,ball.vy)*1.012;
    ball.vx=sp*Math.sin(rel*1.05);ball.vy=-Math.abs(sp*Math.cos(rel*1.05));ball.y=paddle.y-ball.r-1;sfx.hit();
  }
  for(let i=bricks.length-1;i>=0;i--){const b=bricks[i];
    if(ball.x+ball.r>b.x&&ball.x-ball.r<b.x+b.w&&ball.y+ball.r>b.y&&ball.y-ball.r<b.y+b.h){
      const ox=Math.min(ball.x+ball.r-b.x,b.x+b.w-(ball.x-ball.r));
      const oy=Math.min(ball.y+ball.r-b.y,b.y+b.h-(ball.y-ball.r));
      if(ox<oy)ball.vx*=-1;else ball.vy*=-1;
      b.hp--;sfx.brick();particles(parts,ball.x,ball.y,b.color,10,2);
      if(b.hp<=0){score+=50*level;bricks.splice(i,1);particles(parts,b.x+b.w/2,b.y+b.h/2,b.color,18,3);
        if(Math.random()<.16)powers.push({x:b.x+b.w/2,y:b.y,vx:0,vy:2.2,kind:["wide","life","slow"][Math.floor(Math.random()*3)]});
      }else score+=10;
      hudUp();break;
    }
  }
  for(let i=powers.length-1;i>=0;i--){const p=powers[i];p.y+=p.vy*dt;
    if(p.y>paddle.y-8&&p.y<paddle.y+22&&p.x>paddle.x-8&&p.x<paddle.x+paddle.w+8){
      sfx.power();
      if(p.kind==="wide")paddle.w=Math.min(170,paddle.w+34);
      if(p.kind==="life")lives=Math.min(6,lives+1);
      if(p.kind==="slow"){ball.vx*=.72;ball.vy*=.72}
      powers.splice(i,1);hudUp();continue;
    }
    if(p.y>H+20)powers.splice(i,1);
  }
  if(ball.y>H+24){lives--;shake=8;hudUp();sfx.hurt();
    if(lives<=0)return gameOver(false);
    showMsg($("#bkMsg"),t("خسرت حياة! بقي ","Life lost! ")+lives,false);resetBall();}
  if(!bricks.length){score+=250*level;sfx.win();
    if(level>=8)return gameOver(true);
    level++;paddle.w=104;buildLevel();hudUp();
    showMsg($("#bkMsg"),t("أحسنت! المستوى ","Well done! Level ")+level,true);}
}
function draw(){
  x.save();if(shake>0){x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.85;if(shake<.4)shake=0}
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#171233");g.addColorStop(1,"#0b0a18");
  x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle="rgba(255,255,255,.5)";
  for(let i=0;i<40;i++){x.globalAlpha=.25+((i*37)%10)/18;x.fillRect((i*113)%W,(i*197)%H,2,2)}
  x.globalAlpha=1;
  bricks.forEach(b=>{const bg=x.createLinearGradient(b.x,b.y,b.x,b.y+b.h);
    bg.addColorStop(0,b.color);bg.addColorStop(1,"rgba(0,0,0,.35)");
    x.fillStyle=bg;rr(x,b.x,b.y,b.w,b.h,6);x.fill();
    x.fillStyle="rgba(255,255,255,.35)";rr(x,b.x+3,b.y+2,b.w-6,5,3);x.fill();
    if(b.hp>1){x.strokeStyle="#fff";x.lineWidth=2;rr(x,b.x+2,b.y+2,b.w-4,b.h-4,5);x.stroke()}});
  powers.forEach(p=>{x.font="22px sans-serif";x.textAlign="center";
    x.fillText(p.kind==="life"?"♥":p.kind==="wide"?"↔":"🐢",p.x,p.y)});
  if(ball){ball.trail.forEach((p,i)=>{x.globalAlpha=i/ball.trail.length*.4;x.fillStyle="#f5c451";
      x.beginPath();x.arc(p.x,p.y,ball.r*i/ball.trail.length,0,7);x.fill()});x.globalAlpha=1;
    const bg2=x.createRadialGradient(ball.x-3,ball.y-3,1,ball.x,ball.y,ball.r+3);
    bg2.addColorStop(0,"#fff7d6");bg2.addColorStop(.55,"#f5c451");bg2.addColorStop(1,"#b45309");
    x.fillStyle=bg2;x.shadowColor="#f5c451";x.shadowBlur=16;
    x.beginPath();x.arc(ball.x,ball.y,ball.r,0,7);x.fill();x.shadowBlur=0;}
  const pg=x.createLinearGradient(paddle.x,0,paddle.x+paddle.w,0);
  pg.addColorStop(0,"#8b5cf6");pg.addColorStop(.5,"#ec4899");pg.addColorStop(1,"#06b6d4");
  x.fillStyle=pg;x.shadowColor="#ec4899";x.shadowBlur=14;
  rr(x,paddle.x,paddle.y,paddle.w,paddle.h,8);x.fill();x.shadowBlur=0;
  drawParticles(x,parts);
  if(state==="idle"||state==="pause"){x.fillStyle="rgba(5,4,16,.55)";x.fillRect(0,0,W,H);
    x.fillStyle="#fff";x.font="900 34px Cairo,sans-serif";x.textAlign="center";
    x.fillText(state==="pause"?t("إيقاف مؤقت ⏸","Paused ⏸"):t("كسر الطوب 🧱","Breakout 🧱"),W/2,H/2-8);
    x.font="700 17px Cairo,sans-serif";x.fillStyle="#d8d2ff";
    x.fillText(t("اضغط «ابدأ اللعب»","Press Start game"),W/2,H/2+30);}
  x.restore();
}
function loop(now){
  if(state!=="play"){draw();return}
  const dt=Math.min(2.2,(now-last)/16.7||1);last=now;
  if(isActive("breakout"))step(dt);
  draw();raf=requestAnimationFrame(loop);
}
function moveTo(clientX){const r=cv.getBoundingClientRect();paddle.x=(clientX-r.left)/r.width*W-paddle.w/2}
cv.addEventListener("pointermove",e=>{if(state==="play")moveTo(e.clientX)});
cv.addEventListener("pointerdown",e=>{moveTo(e.clientX);if(state==="idle"||state==="over")start()});
document.addEventListener("keydown",e=>{if(!isActive("breakout"))return;keys[e.key]=true;
  if(["ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();
  if(e.key===" "&&(state==="idle"||state==="over"))start();});
document.addEventListener("keyup",e=>keys[e.key]=false);
$("#bkStart").addEventListener("click",start);
$("#bkPause").addEventListener("click",()=>{
  if(state==="play"){state="pause";draw()}
  else if(state==="pause"){state="play";last=performance.now();loop(last)}});
buildLevel();hudUp();draw();
})();

/* ================= SPACE BATTLE ================= */
(function(){
const cv=$("#spCanvas"),x=cv.getContext("2d"),W=480,H=560;
let state="idle",score=0,level=1,lives=3,best=store.get("rozsh-space-best",0);
let ship={x:W/2,y:H-70},bullets=[],ebullets=[],enemies=[],parts=[],powers=[],stars=[],keys={},raf=null,last=0,frame=0,weapon=1,shield=0,invuln=0,boss=null,toSpawn=0,shake=0;
for(let i=0;i<90;i++)stars.push({x:Math.random()*W,y:Math.random()*H,s:.4+Math.random()*1.8,v:.5+Math.random()*2});
function hudUp(){$("#spScore").textContent=score;$("#spLevel").textContent=level;
  $("#spLives").textContent="❤".repeat(Math.max(0,lives))||"—";$("#spBest").textContent=best}
function startLevel(){
  enemies=[];ebullets=[];boss=null;toSpawn=level%3===0?0:8+level*4;
  if(level%3===0)boss={x:W/2,y:96,hp:60+level*22,maxhp:60+level*22,t:0,r:58};
}
function start(){score=0;level=1;lives=3;weapon=1;shield=0;bullets=[];parts=[];powers=[];
  ship={x:W/2,y:H-70};startLevel();state="play";hudUp();
  showMsg($("#spMsg"),t("انطلق يا بطل الفضاء 🚀","Go, space hero 🚀"),true);last=performance.now();loop(last)}
function gameOver(){state="over";if(score>best){best=score;store.set("rozsh-space-best",best)}hudUp();sfx.lose();
  showMsg($("#spMsg"),t("تحطمت سفينتك! نقاطك ","Your ship was destroyed! Score ")+score+t(" — اضغط ابدأ المعركة مجددًا."," — press Start battle again."),false)}
function spawnEnemy(){
  const kind=Math.random()<.22?"fast":Math.random()<.3?"tank":"normal";
  enemies.push({x:34+Math.random()*(W-68),y:-34,kind,t:Math.random()*100,
    hp:kind==="tank"?5:kind==="fast"?1:2,r:kind==="tank"?27:21,
    vy:kind==="fast"?2.7:kind==="tank"?.85:1.45});
}
function hurt(){
  if(invuln>0)return;
  if(shield>0){shield=0;invuln=70;sfx.hurt();particles(parts,ship.x,ship.y,"#06b6d4",20,3);return}
  lives--;invuln=110;shake=10;weapon=Math.max(1,weapon-1);hudUp();sfx.hurt();
  particles(parts,ship.x,ship.y,"#f97316",30,3.6);
  if(lives<=0)gameOver();
}
function step(dt){
  frame++;
  stars.forEach(s=>{s.y+=s.v*dt;if(s.y>H){s.y=0;s.x=Math.random()*W}});
  const sp=6.4*dt;
  if(keys.ArrowLeft)ship.x-=sp;if(keys.ArrowRight)ship.x+=sp;
  if(keys.ArrowUp)ship.y-=sp;if(keys.ArrowDown)ship.y+=sp;
  ship.x=Math.max(26,Math.min(W-26,ship.x));ship.y=Math.max(H*.35,Math.min(H-34,ship.y));
  if(invuln>0)invuln-=dt;
  if(frame%11===0){sfx.shoot();
    const offs=weapon===1?[0]:weapon===2?[-11,11]:[-17,0,17];
    offs.forEach(o=>bullets.push({x:ship.x+o,y:ship.y-26,vy:-10.5}));}
  if(toSpawn>0&&frame%Math.max(26,64-level*4)===0){spawnEnemy();toSpawn--}
  bullets.forEach(b=>b.y+=b.vy*dt);bullets=bullets.filter(b=>b.y>-20);
  ebullets.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt});ebullets=ebullets.filter(b=>b.y<H+20&&b.x>-20&&b.x<W+20);
  enemies.forEach(e=>{e.t+=dt;e.y+=e.vy*dt;e.x+=Math.sin(e.t/22)*(e.kind==="fast"?1.7:.8)*dt;
    if(frame%95===0&&e.y>0&&e.y<H*.7){const a=Math.atan2(ship.y-e.y,ship.x-e.x);
      ebullets.push({x:e.x,y:e.y+16,vx:Math.cos(a)*3.1,vy:Math.sin(a)*3.1})}});
  if(boss){boss.t+=dt;boss.x=W/2+Math.sin(boss.t/46)*(W/2-96);
    if(frame%42===0)for(let k=-1;k<=1;k++){const a=Math.PI/2+k*.34;
      ebullets.push({x:boss.x+k*34,y:boss.y+44,vx:Math.cos(a)*3.4,vy:Math.sin(a)*3.4})}}
  for(let i=bullets.length-1;i>=0;i--){const b=bullets[i];let hit=false;
    for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];
      if(Math.hypot(b.x-e.x,b.y-e.y)<e.r+5){hit=true;e.hp--;
        particles(parts,b.x,b.y,"#f5c451",6,2);
        if(e.hp<=0){score+=e.kind==="tank"?150:e.kind==="fast"?80:100;sfx.boom();
          particles(parts,e.x,e.y,e.kind==="tank"?"#ef4444":"#f97316",26,3.4);
          if(Math.random()<.15)powers.push({x:e.x,y:e.y,kind:["weapon","shield","life"][Math.floor(Math.random()*3)]});
          enemies.splice(j,1);hudUp()}
        break}}
    if(!hit&&boss&&Math.hypot(b.x-boss.x,b.y-boss.y)<boss.r+5){hit=true;boss.hp--;
      particles(parts,b.x,b.y,"#ec4899",7,2.2);
      if(boss.hp<=0){score+=1000*level;sfx.boom();shake=14;
        particles(parts,boss.x,boss.y,"#ec4899",90,5);boss=null;hudUp()}}
    if(hit)bullets.splice(i,1);
  }
  enemies=enemies.filter(e=>{if(e.y>H+44){hurt();return false}return true});
  enemies.forEach(e=>{if(Math.hypot(e.x-ship.x,e.y-ship.y)<e.r+22){e.hp=0;particles(parts,e.x,e.y,"#ef4444",30,3.6);hurt()}});
  enemies=enemies.filter(e=>e.hp>0);
  ebullets=ebullets.filter(b=>{if(Math.hypot(b.x-ship.x,b.y-ship.y)<19){hurt();return false}return true});
  for(let i=powers.length-1;i>=0;i--){const p=powers[i];p.y+=2.3*dt;
    if(Math.hypot(p.x-ship.x,p.y-ship.y)<34){sfx.power();
      if(p.kind==="weapon")weapon=Math.min(3,weapon+1);
      if(p.kind==="shield")shield=1;
      if(p.kind==="life")lives=Math.min(6,lives+1);
      powers.splice(i,1);hudUp();continue}
    if(p.y>H+20)powers.splice(i,1)}
  if(state==="play"&&toSpawn===0&&!enemies.length&&!boss){
    score+=300*level;level++;sfx.win();hudUp();startLevel();
    showMsg($("#spMsg"),level%3===0?t("⚠️ الزعيم قادم! المستوى ","⚠️ Boss incoming! Level ")+level
      :t("أحسنت! المستوى ","Well done! Level ")+level,true);}
}
function drawShip(){
  x.save();x.translate(ship.x,ship.y);
  if(invuln>0&&Math.floor(frame/5)%2)x.globalAlpha=.35;
  const flame=16+Math.sin(frame*.7)*6;
  const fg=x.createLinearGradient(0,18,0,18+flame+14);
  fg.addColorStop(0,"#fff7d6");fg.addColorStop(.45,"#f97316");fg.addColorStop(1,"rgba(239,68,68,0)");
  x.fillStyle=fg;x.beginPath();x.moveTo(-8,18);x.lineTo(0,22+flame);x.lineTo(8,18);x.closePath();x.fill();
  const bg=x.createLinearGradient(-24,0,24,0);bg.addColorStop(0,"#2563eb");bg.addColorStop(.5,"#e0f2fe");bg.addColorStop(1,"#8b5cf6");
  x.fillStyle=bg;x.shadowColor="#06b6d4";x.shadowBlur=16;
  x.beginPath();x.moveTo(0,-30);x.quadraticCurveTo(10,-8,24,16);x.lineTo(10,12);x.lineTo(7,22);x.lineTo(-7,22);x.lineTo(-10,12);x.lineTo(-24,16);x.quadraticCurveTo(-10,-8,0,-30);x.fill();
  x.shadowBlur=0;x.fillStyle="#0ea5e9";x.beginPath();x.ellipse(0,-8,6.5,11,0,0,7);x.fill();
  x.fillStyle="#fff";x.beginPath();x.ellipse(-2,-12,2.4,4.4,-.4,0,7);x.fill();
  if(shield>0){x.strokeStyle="rgba(103,232,249,.9)";x.lineWidth=3;x.shadowColor="#22d3ee";x.shadowBlur=18;
    x.beginPath();x.arc(0,0,38,0,7);x.stroke();x.shadowBlur=0}
  x.restore();
}
function drawEnemy(e){
  x.save();x.translate(e.x,e.y);
  const c=e.kind==="tank"?"#ef4444":e.kind==="fast"?"#f59e0b":"#a855f7";
  x.fillStyle=c;x.shadowColor=c;x.shadowBlur=13;
  x.beginPath();x.moveTo(0,e.r);x.quadraticCurveTo(e.r,e.r*.2,e.r*.72,-e.r*.72);
  x.lineTo(-e.r*.72,-e.r*.72);x.quadraticCurveTo(-e.r,e.r*.2,0,e.r);x.fill();x.shadowBlur=0;
  x.fillStyle="#1e1b3a";x.beginPath();x.ellipse(0,-2,e.r*.42,e.r*.3,0,0,7);x.fill();
  x.fillStyle="#fda4af";x.beginPath();x.arc(-e.r*.18,-3,3.4,0,7);x.arc(e.r*.18,-3,3.4,0,7);x.fill();
  x.restore();
}
function draw(){
  x.save();if(shake>0){x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.86;if(shake<.4)shake=0}
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#07051d");g.addColorStop(.6,"#120a33");g.addColorStop(1,"#1d0b3d");
  x.fillStyle=g;x.fillRect(0,0,W,H);
  stars.forEach(s=>{x.globalAlpha=.35+s.s/3;x.fillStyle="#fff";x.fillRect(s.x,s.y,s.s,s.s*2.4)});x.globalAlpha=1;
  powers.forEach(p=>{x.font="24px sans-serif";x.textAlign="center";
    x.fillText(p.kind==="life"?"♥":p.kind==="shield"?"🛡":"⬆",p.x,p.y)});
  enemies.forEach(drawEnemy);
  if(boss){x.save();x.translate(boss.x,boss.y);
    x.fillStyle="#7f1d3d";x.shadowColor="#ec4899";x.shadowBlur=26;
    x.beginPath();x.ellipse(0,0,86,46,0,0,7);x.fill();x.shadowBlur=0;
    const dg=x.createRadialGradient(-14,-24,4,0,-16,54);dg.addColorStop(0,"#fbcfe8");dg.addColorStop(1,"#be185d");
    x.fillStyle=dg;x.beginPath();x.ellipse(0,-18,48,30,0,Math.PI,0);x.fill();
    x.fillStyle="#fde68a";[-58,-29,0,29,58].forEach((o,i)=>{x.beginPath();x.arc(o,26,7+Math.sin(frame*.25+i)*2,0,7);x.fill()});
    x.fillStyle="#fff";x.font="900 17px Cairo,sans-serif";x.textAlign="center";x.fillText("👾",0,-8);
    x.restore();
    x.fillStyle="rgba(255,255,255,.22)";rr(x,54,18,W-108,13,7);x.fill();
    x.fillStyle="#ec4899";rr(x,54,18,(W-108)*Math.max(0,boss.hp/boss.maxhp),13,7);x.fill();}
  bullets.forEach(b=>{x.fillStyle="#fde68a";x.shadowColor="#f59e0b";x.shadowBlur=11;
    rr(x,b.x-2.5,b.y-11,5,15,3);x.fill();x.shadowBlur=0});
  ebullets.forEach(b=>{x.fillStyle="#fb7185";x.shadowColor="#e11d48";x.shadowBlur=11;
    x.beginPath();x.arc(b.x,b.y,5,0,7);x.fill();x.shadowBlur=0});
  drawShip();drawParticles(x,parts);
  if(state==="idle"||state==="pause"){x.fillStyle="rgba(5,4,16,.55)";x.fillRect(0,0,W,H);
    x.fillStyle="#fff";x.font="900 34px Cairo,sans-serif";x.textAlign="center";
    x.fillText(state==="pause"?t("إيقاف مؤقت ⏸","Paused ⏸"):t("معركة الفضاء 🚀","Space battle 🚀"),W/2,H/2-8);
    x.font="700 17px Cairo,sans-serif";x.fillStyle="#d8d2ff";
    x.fillText(t("اضغط «ابدأ المعركة»","Press Start battle"),W/2,H/2+30);}
  x.restore();
}
function loop(now){
  if(state!=="play"){draw();return}
  const dt=Math.min(2.2,(now-last)/16.7||1);last=now;
  if(isActive("space"))step(dt);
  draw();if(state==="play")raf=requestAnimationFrame(loop);
}
function moveTo(cx,cy){const r=cv.getBoundingClientRect();
  ship.x=(cx-r.left)/r.width*W;ship.y=(cy-r.top)/r.height*H-26}
cv.addEventListener("pointermove",e=>{if(state==="play")moveTo(e.clientX,e.clientY)});
cv.addEventListener("pointerdown",e=>{if(state==="idle"||state==="over")start();else moveTo(e.clientX,e.clientY)});
document.addEventListener("keydown",e=>{if(!isActive("space"))return;keys[e.key]=true;
  if(e.key.startsWith("Arrow")||e.key===" ")e.preventDefault();
  if(e.key===" "&&(state==="idle"||state==="over"))start();});
document.addEventListener("keyup",e=>keys[e.key]=false);
$("#spStart").addEventListener("click",start);
$("#spPause").addEventListener("click",()=>{
  if(state==="play"){state="pause";draw()}
  else if(state==="pause"){state="play";last=performance.now();loop(last)}});
hudUp();draw();
})();

/* ================= GEM MATCH ================= */
(function(){
const N=8,SYM=["♥","◆","●","★","⬟","▲"];
let board=[],score=0,level=1,moves=22,target=1500,best=store.get("rozsh-gems-best",0),sel=null,busy=false,started=false;
const idx=(r,c)=>r*N+c;
function hudUp(){$("#gmScore").textContent=score;$("#gmLevel").textContent=level;
  $("#gmTarget").textContent=target;$("#gmMoves").textContent=moves;$("#gmBest").textContent=best}
function randGem(){return Math.floor(Math.random()*6)}
function findMatches(b){
  const hit=new Set();
  for(let r=0;r<N;r++){let run=1;for(let c=1;c<=N;c++){
    if(c<N&&b[idx(r,c)]===b[idx(r,c-1)])run++;
    else{if(run>=3)for(let k=c-run;k<c;k++)hit.add(idx(r,k));run=1}}}
  for(let c=0;c<N;c++){let run=1;for(let r=1;r<=N;r++){
    if(r<N&&b[idx(r,c)]===b[idx(r-1,c)])run++;
    else{if(run>=3)for(let k=r-run;k<r;k++)hit.add(idx(k,c));run=1}}}
  return hit;
}
function hasMove(b){
  const dirs=[[0,1],[1,0]];
  for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const[dr,dc]of dirs){
    const r2=r+dr,c2=c+dc;if(r2>=N||c2>=N)continue;
    [b[idx(r,c)],b[idx(r2,c2)]]=[b[idx(r2,c2)],b[idx(r,c)]];
    const ok=findMatches(b).size>0;
    [b[idx(r,c)],b[idx(r2,c2)]]=[b[idx(r2,c2)],b[idx(r,c)]];
    if(ok)return[idx(r,c),idx(r2,c2)];}
  return null;
}
function render(popSet,fallSet){
  $("#gmBoard").innerHTML=board.map((g,i)=>
    `<button type="button" class="nx-gem${sel===i?" sel":""}${popSet&&popSet.has(i)?" pop":""}${fallSet&&fallSet.has(i)?" fall":""}" data-g="${g}" data-i="${i}" role="gridcell" aria-label="${t("جوهرة","Gem")} ${i+1}">${SYM[g]}</button>`).join("");
}
function newBoard(){
  do{board=Array.from({length:N*N},randGem)}while(findMatches(board).size||!hasMove(board));
}
function start(){score=0;level=1;moves=22;target=1500;sel=null;busy=false;started=true;
  newBoard();render();hudUp();
  showMsg($("#gmMsg"),t("طابِق الجواهر وحقق الهدف 💎","Match gems and reach the target 💎"),true)}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function resolve(chain){
  let hit=findMatches(board);
  while(hit.size){
    chain=(chain||0)+1;
    const gained=hit.size*30*chain;score+=gained;sfx.pop(chain);
    render(hit);hudUp();
    showMsg($("#gmMsg"),(chain>1?t("سلسلة ×","Chain ×")+chain+"! ":"")+"+"+gained,true);
    await wait(340);
    hit.forEach(i=>board[i]=-1);
    const fell=new Set();
    for(let c=0;c<N;c++){let write=N-1;
      for(let r=N-1;r>=0;r--)if(board[idx(r,c)]>=0){board[idx(write,c)]=board[idx(r,c)];if(write!==r)fell.add(idx(write,c));write--}
      for(let r=write;r>=0;r--){board[idx(r,c)]=randGem();fell.add(idx(r,c))}}
    render(null,fell);await wait(300);
    hit=findMatches(board);
  }
  if(!hasMove(board)){newBoard();render();
    showMsg($("#gmMsg"),t("لا حركات ممكنة — خُلطت اللوحة 🔀","No moves left — board shuffled 🔀"),true)}
}
async function trySwap(a,b){
  if(busy||!started)return;
  const ra=Math.floor(a/N),ca=a%N,rb=Math.floor(b/N),cb=b%N;
  if(Math.abs(ra-rb)+Math.abs(ca-cb)!==1){sel=b;render();sfx.swap();return}
  busy=true;sel=null;
  [board[a],board[b]]=[board[b],board[a]];render();sfx.swap();await wait(190);
  if(!findMatches(board).size){
    [board[a],board[b]]=[board[b],board[a]];render();sfx.hurt();
    showMsg($("#gmMsg"),t("لا تطابق — جرّب حركة أخرى.","No match — try another move."),false);
    busy=false;return;
  }
  moves--;hudUp();
  await resolve(0);
  if(score>=target){sfx.win();level++;target=Math.round(target*1.55);moves=22+Math.min(6,level);
    showMsg($("#gmMsg"),t("🎉 أكملت المستوى! التالي: ","🎉 Level complete! Next: ")+level,true);newBoard();render()}
  else if(moves<=0){
    if(score>best){best=score;store.set("rozsh-gems-best",best)}
    sfx.lose();started=false;
    showMsg($("#gmMsg"),t("انتهت الحركات! نقاطك ","Out of moves! Score ")+score+t(" — اضغط لعبة جديدة."," — press New game."),false);
  }
  hudUp();busy=false;
}
let downAt=null;
$("#gmBoard").addEventListener("pointerdown",e=>{
  const b=e.target.closest(".nx-gem");if(!b)return;
  downAt={i:Number(b.dataset.i),x:e.clientX,y:e.clientY};
});
$("#gmBoard").addEventListener("pointerup",e=>{
  if(!downAt)return;
  const dx=e.clientX-downAt.x,dy=e.clientY-downAt.y,i=downAt.i;downAt=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))>24){
    const r=Math.floor(i/N),c=i%N;
    const r2=r+(Math.abs(dy)>Math.abs(dx)?Math.sign(dy):0);
    const c2=c+(Math.abs(dx)>=Math.abs(dy)?Math.sign(dx):0);
    if(r2>=0&&r2<N&&c2>=0&&c2<N)trySwap(i,idx(r2,c2));
    return;
  }
  if(sel==null){sel=i;render();sfx.swap()}
  else if(sel===i){sel=null;render()}
  else trySwap(sel,i);
});
$("#gmStart").addEventListener("click",start);
$("#gmHint").addEventListener("click",()=>{
  if(!started||busy)return;
  const m=hasMove(board);if(!m)return;
  sel=m[0];render();sfx.swap();
  const cells=$$("#gmBoard .nx-gem");if(cells[m[1]])cells[m[1]].classList.add("sel");
  showMsg($("#gmMsg"),t("جرّب تبديل الجوهرتين المحددتين 💡","Try swapping the two highlighted gems 💡"),true);
});
newBoard();render();hudUp();
})();
})();
