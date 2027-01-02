/* ROZSH store-style games pack 3: Racing, Platform adventure, Tower defense,
   Fruit slice, Bubble shooter, Tank battle.
   Canvas gradient graphics, particles, levels, score, WebAudio sound, touch. */
(function(){
"use strict";
if(window.__rozshGames3Loaded)return;
const panelsEl=document.getElementById("panels");if(!panelsEl)return;
window.__rozshGames3Loaded=true;
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},
             set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const isActive=id=>{const p=document.getElementById("panel-"+id);return p&&p.classList.contains("active")};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,k)=>a+(b-a)*k;

/* ---------- sound engine (no audio files, shared mute key) ---------- */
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
  coin(){beep(990,.1,"triangle",.12,1480)},
  power(){[660,880,1100].forEach((f,i)=>setTimeout(()=>beep(f,.12,"triangle",.12),i*70))},
  lose(){beep(320,.45,"sawtooth",.1,70)},
  win(){[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.18,"triangle",.13),i*110))},
  shoot(){beep(980,.08,"square",.04,420)},
  boom(){beep(150,.32,"sawtooth",.15,38)},
  hurt(){beep(220,.2,"sawtooth",.12,90)},
  jump(){beep(380,.14,"sine",.11,760)},
  stomp(){beep(300,.12,"square",.1,90)},
  slice(){beep(1400,.09,"sawtooth",.05,500)},
  pop(n){beep(600+(n||0)*90,.1,"triangle",.12,950+(n||0)*120)},
  build(){beep(440,.1,"triangle",.11,660)},
  nitro(){beep(240,.35,"sawtooth",.07,980)}
};
function soundBtn(id){return `<button class="btn ghost" type="button" id="${id}">${L("الصوت: ","Sound: ")}<span>${soundOn?t("يعمل 🔊","On 🔊"):t("صامت 🔇","Off 🔇")}</span></button>`}
function wireSound(id){
  const b=document.getElementById(id);if(!b)return;
  b.addEventListener("click",()=>{soundOn=!soundOn;store.set("rozsh-game-sound",soundOn);
    $$(".nx-sound span").forEach(s=>s.textContent=soundOn?t("يعمل 🔊","On 🔊"):t("صامت 🔇","Off 🔇"));
    if(soundOn)sfx.power();});
}
const hud=(items)=>`<div class="nx-hud">${items.map(i=>`<span class="nx-pill">${i[0]} <b id="${i[1]}">${i[2]}</b></span>`).join("")}</div>`;
const touchRow=(btns)=>`<div style="display:flex;gap:10px;justify-content:center;margin:10px 0;flex-wrap:wrap">${btns.map(b=>
  `<button class="btn ghost" type="button" id="${b[0]}" style="flex:1 1 0;min-width:64px;font-size:1.15rem;padding:12px 6px;touch-action:none;user-select:none;-webkit-user-select:none">${b[1]}</button>`).join("")}</div>`;
const bar=(startId,startLabel,pauseId,soundId,extra)=>`<div class="nx-bar"><button class="btn" type="button" id="${startId}">${startLabel}</button>
 ${extra||""}<button class="btn ghost" type="button" id="${pauseId}">${L("إيقاف مؤقت","Pause")}</button>
 <span class="nx-sound">${soundBtn(soundId)}</span></div>`;
const title=(ar,en)=>`<h3 style="text-align:center;margin:4px 0 8px;font-size:1.35rem">${t(ar,en)}</h3>`;

const racingHTML=`
<div class="panel" id="panel-racing"><div class="g-wrap">
 ${title("🏎️ سباق السيارات","🏎️ Car Racing")}
 <p class="g-how">${L("قُد بالأسهم أو السحب أو أزرار اللمس، تجاوز سيارات المرور واجمع العملات الذهبية. النايترو (Shift أو الزر) يمنحك سرعة ونقاطًا مضاعفة، لكن الاصطدام يكلّفك حياة. كل مستوى أسرع وازدحام أكبر!","Steer with arrows, drag or touch buttons, overtake traffic and collect gold coins. Nitro (Shift or the button) gives speed and double points, but crashing costs a life. Every level is faster and busier!")}</p>
 ${hud([[t("النقاط","Score"),"rcScore",0],[t("المستوى","Level"),"rcLevel",1],[t("الحياة","Lives"),"rcLives","❤❤❤"],[t("السرعة","Speed"),"rcSpeed","0"],[t("الأفضل","Best"),"rcBest",store.get("rozsh-racing-best",0)]])}
 <canvas id="rcCanvas" class="nx-canvas" width="480" height="560" aria-label="${t("لوحة سباق السيارات","Car racing board")}"></canvas>
 ${touchRow([["rcLeft","◀"],["rcNitro",t("🔥 نايترو","🔥 Nitro")],["rcRight","▶"]])}
 ${bar("rcStart",L("ابدأ السباق","Start race"),"rcPause","rcSound")}
 <div class="msg" id="rcMsg"></div>
</div></div>`;

const platformHTML=`
<div class="panel" id="panel-platform"><div class="g-wrap">
 ${title("🍄 مغامرة المنصات","🍄 Platform Adventure")}
 <p class="g-how">${L("اجرِ واقفز بالأسهم أو أزرار اللمس — قفزة ثانية في الهواء ممكنة! اجمع العملات، اقفز فوق الأعداء لسحقهم، واحذر الفجوات، وارفع علم النهاية لإكمال المستوى.","Run and jump with arrows or touch buttons — a second mid-air jump is possible! Collect coins, stomp enemies from above, mind the gaps, and reach the finish flag to clear the level.")}</p>
 ${hud([[t("النقاط","Score"),"pfScore",0],[t("المستوى","Level"),"pfLevel",1],[t("الحياة","Lives"),"pfLives","❤❤❤"],[t("العملات","Coins"),"pfCoins",0],[t("الأفضل","Best"),"pfBest",store.get("rozsh-platform-best",0)]])}
 <canvas id="pfCanvas" class="nx-canvas" width="480" height="440" aria-label="${t("لوحة مغامرة المنصات","Platform adventure board")}"></canvas>
 ${touchRow([["pfLeft","◀"],["pfJump",t("⬆ قفز","⬆ Jump")],["pfRight","▶"]])}
 ${bar("pfStart",L("ابدأ المغامرة","Start adventure"),"pfPause","pfSound")}
 <div class="msg" id="pfMsg"></div>
</div></div>`;

const towerHTML=`
<div class="panel" id="panel-tower"><div class="g-wrap">
 ${title("🏰 دفاع البرج","🏰 Tower Defense")}
 <p class="g-how">${L("اختر نوع البرج ثم المس أي مربع أخضر لبنائه، والمس برجًا قائمًا لترقيته. لا تدع الوحوش تصل إلى القلعة! الأسهم تحرّك المؤشر وEnter يبني، والأرقام 1-3 تختار البرج.","Pick a tower type, then tap any green square to build; tap an existing tower to upgrade it. Don't let the monsters reach the castle! Arrows move the cursor, Enter builds, keys 1-3 pick the tower.")}</p>
 ${hud([[t("النقاط","Score"),"twScore",0],[t("الموجة","Wave"),"twLevel",1],[t("الحياة","Lives"),"twLives","❤❤❤❤❤"],[t("المال","Gold"),"twGold",160],[t("الأفضل","Best"),"twBest",store.get("rozsh-tower-best",0)]])}
 <canvas id="twCanvas" class="nx-canvas" width="480" height="480" aria-label="${t("لوحة دفاع البرج","Tower defense board")}"></canvas>
 ${touchRow([["twType0",t("🏹 سهام 50","🏹 Arrows 50")],["twType1",t("💣 مدفع 100","💣 Cannon 100")],["twType2",t("❄️ جليد 80","❄️ Frost 80")]])}
 ${bar("twStart",L("ابدأ الدفاع","Start defense"),"twPause","twSound",
   `<button class="btn ghost" type="button" id="twWave">${L("الموجة التالية ▶","Next wave ▶")}</button>`)}
 <div class="msg" id="twMsg"></div>
</div></div>`;

const fruitHTML=`
<div class="panel" id="panel-fruit"><div class="g-wrap">
 ${title("🍉 تقطيع الفاكهة","🍉 Fruit Slice")}
 <p class="g-how">${L("اسحب إصبعك أو الفأرة بسرعة لتقطيع الفاكهة المتطايرة، واجمع كومبو بتقطيع عدة فواكه دفعة واحدة. احذر القنابل 💣 ولا تدع الفاكهة تسقط! بالأسهم تحرّك النصل ومسافة للتقطيع.","Swipe your finger or mouse fast to slice flying fruit, and chain combos by slicing several at once. Avoid bombs 💣 and don't let fruit fall! Arrows move the blade, hold Space to slice.")}</p>
 ${hud([[t("النقاط","Score"),"frScore",0],[t("المستوى","Level"),"frLevel",1],[t("الحياة","Lives"),"frLives","❤❤❤"],[t("الوقت","Time"),"frTime",60],[t("الكومبو","Combo"),"frCombo","×0"],[t("الأفضل","Best"),"frBest",store.get("rozsh-fruit-best",0)]])}
 <canvas id="frCanvas" class="nx-canvas" width="480" height="520" aria-label="${t("لوحة تقطيع الفاكهة","Fruit slice board")}"></canvas>
 ${bar("frStart",L("ابدأ التقطيع","Start slicing"),"frPause","frSound")}
 <div class="msg" id="frMsg"></div>
</div></div>`;

const bubbleHTML=`
<div class="panel" id="panel-bubble"><div class="g-wrap">
 ${title("🫧 فقاعات ملونة","🫧 Bubble Shooter")}
 <p class="g-how">${L("صوّب بالفأرة أو اللمس أو الأسهم وأطلق بالضغط أو مسافة. طابِق 3 فقاعات من اللون نفسه لتفجيرها، وأسقط ما ينفصل عن السقف لنقاط إضافية. السقف ينزل كل 6 طلقات!","Aim with mouse, touch or arrows and fire with a click or Space. Match 3 bubbles of the same colour to pop them, and drop whatever detaches from the ceiling for bonus points. The ceiling lowers every 6 shots!")}</p>
 ${hud([[t("النقاط","Score"),"bbScore",0],[t("المستوى","Level"),"bbLevel",1],[t("النزول بعد","Drop in"),"bbShots",6],[t("الأفضل","Best"),"bbBest",store.get("rozsh-bubble-best",0)]])}
 <canvas id="bbCanvas" class="nx-canvas" width="480" height="560" aria-label="${t("لوحة الفقاعات الملونة","Bubble shooter board")}"></canvas>
 ${touchRow([["bbLeft","◀"],["bbFire",t("🎯 إطلاق","🎯 Fire")],["bbRight","▶"]])}
 ${bar("bbStart",L("ابدأ اللعب","Start game"),"bbPause","bbSound")}
 <div class="msg" id="bbMsg"></div>
</div></div>`;

const tankHTML=`
<div class="panel" id="panel-tank"><div class="g-wrap">
 ${title("🛡️ معركة الدبابات","🛡️ Tank Battle")}
 <p class="g-how">${L("تحرّك بالأسهم أو WASD أو السحب، صوّب بالفأرة وأطلق بالضغط المستمر أو مسافة. ادمر موجات الدبابات، التقط القوى الخاصة، واستخدم القنبلة 💣 لمسح الساحة عند الخطر.","Move with arrows, WASD or drag, aim with the mouse and hold click or Space to fire. Destroy tank waves, grab power-ups, and use the bomb 💣 to clear the arena in danger.")}</p>
 ${hud([[t("النقاط","Score"),"tkScore",0],[t("الموجة","Wave"),"tkLevel",1],[t("الحياة","Lives"),"tkLives","❤❤❤"],[t("القنابل","Bombs"),"tkBombs",1],[t("الأفضل","Best"),"tkBest",store.get("rozsh-tank-best",0)]])}
 <canvas id="tkCanvas" class="nx-canvas" width="480" height="480" aria-label="${t("لوحة معركة الدبابات","Tank battle board")}"></canvas>
 ${touchRow([["tkFire",t("🔥 إطلاق","🔥 Fire")],["tkBomb",t("💣 قنبلة","💣 Bomb")]])}
 ${bar("tkStart",L("ابدأ المعركة","Start battle"),"tkPause","tkSound")}
 <div class="msg" id="tkMsg"></div>
</div></div>`;

panelsEl.insertAdjacentHTML("beforeend",racingHTML+platformHTML+towerHTML+fruitHTML+bubbleHTML+tankHTML);
if(window.ROZSH_TOOL&&document.getElementById("panel-"+window.ROZSH_TOOL)&&typeof openTool==="function")openTool(window.ROZSH_TOOL);
["rcSound","pfSound","twSound","frSound","bbSound","tkSound"].forEach(wireSound);

/* ---------- shared helpers ---------- */
function particles(list,x,y,color,n,speed){
  for(let i=0;i<(n||14);i++){const a=Math.random()*Math.PI*2,s=(.6+Math.random())*(speed||2.4);
    list.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,life:1,color,r:2+Math.random()*3});}
}
function drawParticles(x,list){
  for(let i=list.length-1;i>=0;i--){const p=list[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.07;p.life-=.025;
    if(p.life<=0){list.splice(i,1);continue}
    x.globalAlpha=Math.max(0,p.life);x.fillStyle=p.color;
    x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill();}
  x.globalAlpha=1;
}
function rr(x,a,b,w,h,r){r=Math.min(r,w/2,h/2);x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function overlay(x,W,H,name){
  x.fillStyle="rgba(5,4,16,.55)";x.fillRect(0,0,W,H);
  x.fillStyle="#fff";x.font="900 32px Cairo,sans-serif";x.textAlign="center";
  x.fillText(name,W/2,H/2-8);
  x.font="700 17px Cairo,sans-serif";x.fillStyle="#d8d2ff";
  x.fillText(t("اضغط زر البدء للعب","Press the Start button to play"),W/2,H/2+30);
}
function holdBtn(id,keys,key,onPress){
  const b=document.getElementById(id);if(!b)return;
  const on=e=>{e.preventDefault();keys[key]=true;if(onPress)onPress()};
  const off=e=>{keys[key]=false};
  b.addEventListener("pointerdown",on);
  ["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,off));
}
function pauseWire(id,get,set,draw,loop){
  document.getElementById(id).addEventListener("click",()=>{
    if(get()==="play"){set("pause");draw()}
    else if(get()==="pause"){set("play");loop(performance.now())}});
}
function canvasPos(cv,e,W,H){const r=cv.getBoundingClientRect();
  return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}

/* ================= RACING ================= */
(function(){
const cv=$("#rcCanvas"),x=cv.getContext("2d"),W=480,H=560,HOR=196;
let state="idle",score=0,level=1,lives=3,best=store.get("rozsh-racing-best",0);
let speed=0,dist=0,playerX=0,nitro=60,traffic=[],coins=[],parts=[],keys={};
let frame=0,last=0,shake=0,invuln=0,spawnT=0,coinT=0,dragX=null,nitroWas=false;
const LANES=[-.66,0,.66],COLORS=["#3b82f6","#22c55e","#f59e0b","#a855f7","#06b6d4","#f97316"];
function hudUp(){$("#rcScore").textContent=Math.floor(score);$("#rcLevel").textContent=level;
  $("#rcLives").textContent="❤".repeat(Math.max(0,lives))||"—";
  $("#rcSpeed").textContent=Math.round(speed*220)+" "+t("كم/س","km/h");$("#rcBest").textContent=best}
function start(){score=0;level=1;lives=3;speed=0;dist=0;playerX=0;nitro=60;
  traffic=[];coins=[];parts=[];invuln=0;spawnT=40;coinT=90;state="play";hudUp();
  showMsg($("#rcMsg"),t("انطلق! تجاوز واجمع العملات 🏎️","Go! Overtake and grab coins 🏎️"),true);
  last=performance.now();loop(last)}
function gameOver(){state="over";speed=0;
  if(Math.floor(score)>best){best=Math.floor(score);store.set("rozsh-racing-best",best)}
  hudUp();sfx.lose();
  showMsg($("#rcMsg"),t("انتهى السباق! نقاطك ","Race over! Score ")+Math.floor(score)+
    t(" — اضغط ابدأ السباق مجددًا."," — press Start race again."),false)}
function roadAt(p){const curve=Math.sin(dist*.0035)*130;
  return{y:HOR+(H-HOR)*Math.pow(p,2.1),half:lerp(15,222,Math.pow(p,1.65)),
         cx:W/2+curve*Math.pow(1-p,2)}}
function step(dt){
  frame++;
  const wantNitro=(keys.Shift||keys.nitro)&&nitro>0;
  if(wantNitro&&!nitroWas)sfx.nitro();nitroWas=wantNitro;
  let target=keys.ArrowDown?.22:.58+Math.min(.22,level*.02);
  if(keys.ArrowUp)target+=.14;
  if(wantNitro){target=1.28;nitro=Math.max(0,nitro-.55*dt)}
  else nitro=Math.min(100,nitro+.16*dt);
  speed+=clamp(target-speed,-.012*dt,.008*dt);
  const steer=.028*dt*(.5+speed);
  if(keys.ArrowLeft||keys.left)playerX-=steer;
  if(keys.ArrowRight||keys.right)playerX+=steer;
  if(dragX!=null)playerX+=(dragX-playerX)*.16*dt;
  playerX=clamp(playerX,-1.08,1.08);
  if(Math.abs(playerX)>1&&speed>.3){speed-=.004*dt;
    if(frame%5===0)particles(parts,W/2+playerX*150,H-70,"#d6c48a",2,1.6)}
  dist+=speed*dt*2.4;
  const nl=1+Math.floor(dist/950);
  if(nl>level){level=nl;sfx.win();
    showMsg($("#rcMsg"),t("🏁 المستوى ","🏁 Level ")+level+t(" — ازدحام أكبر!"," — heavier traffic!"),true)}
  score+=speed*dt*(wantNitro?2.4:1.1);
  if(invuln>0)invuln-=dt;
  spawnT-=dt;
  if(spawnT<=0){spawnT=Math.max(34,86-level*7)+Math.random()*36;
    const lane=LANES[Math.floor(Math.random()*3)];
    if(!traffic.some(c=>c.z>.86&&Math.abs(c.lane-lane)<.4))
      traffic.push({z:1,lane,rel:.3+Math.random()*.14,
        color:COLORS[Math.floor(Math.random()*COLORS.length)],passed:false});}
  coinT-=dt;
  if(coinT<=0){coinT=120+Math.random()*130;
    const lane=LANES[Math.floor(Math.random()*3)];
    for(let i=0;i<4;i++)coins.push({z:1+i*.045,lane});}
  for(let i=traffic.length-1;i>=0;i--){const c=traffic[i];
    c.z-=(speed-c.rel)*.0135*dt;
    if(c.z<.1&&c.z>-.02&&Math.abs(c.lane-playerX)<.44&&invuln<=0){
      lives--;invuln=130;shake=13;speed=.18;sfx.boom();
      particles(parts,W/2+playerX*150,H-110,"#f97316",36,4);
      particles(parts,W/2+playerX*150,H-110,"#f5c451",22,3);
      traffic.splice(i,1);hudUp();
      if(lives<=0)return gameOver();
      showMsg($("#rcMsg"),t("💥 اصطدام! بقي ","💥 Crash! Lives left: ")+lives,false);
      continue;
    }
    if(c.z<=-.02&&!c.passed){c.passed=true;score+=25;sfx.hit()}
    if(c.z<-.12)traffic.splice(i,1);
  }
  for(let i=coins.length-1;i>=0;i--){const c=coins[i];
    c.z-=speed*.0135*dt;
    if(c.z<.1&&c.z>-.02&&Math.abs(c.lane-playerX)<.46){
      score+=50;nitro=Math.min(100,nitro+13);sfx.coin();
      particles(parts,W/2+playerX*150,H-120,"#f5c451",14,2.6);
      coins.splice(i,1);continue;
    }
    if(c.z<-.1)coins.splice(i,1);
  }
  if(frame%4===0)hudUp();
}
function drawCar(cx,cy,s,color,tilt,isPlayer){
  x.save();x.translate(cx,cy);x.rotate(tilt||0);x.scale(s,s);
  x.fillStyle="rgba(0,0,0,.35)";x.beginPath();x.ellipse(0,30,52,11,0,0,7);x.fill();
  if(isPlayer&&(keys.Shift||keys.nitro)&&nitro>0&&state==="play"){
    const fl=26+Math.random()*22;
    const fg=x.createLinearGradient(0,26,0,26+fl);
    fg.addColorStop(0,"#fff7d6");fg.addColorStop(.4,"#38bdf8");fg.addColorStop(1,"rgba(59,130,246,0)");
    x.fillStyle=fg;[-24,24].forEach(o=>{x.beginPath();x.moveTo(o-8,26);x.lineTo(o,26+fl);x.lineTo(o+8,26);x.closePath();x.fill()});
  }
  x.fillStyle="#111827";
  [[-46,8],[32,8],[-46,-26],[32,-26]].forEach(p=>{rr(x,p[0],p[1],14,24,5);x.fill()});
  const bg=x.createLinearGradient(-46,0,46,0);
  bg.addColorStop(0,color);bg.addColorStop(.5,"#ffffff88");bg.addColorStop(.52,color);bg.addColorStop(1,color);
  x.fillStyle=bg;x.shadowColor=color;x.shadowBlur=isPlayer?18:8;
  rr(x,-44,-34,88,66,17);x.fill();x.shadowBlur=0;
  x.fillStyle="rgba(0,0,0,.28)";rr(x,-44,16,88,16,8);x.fill();
  const wg=x.createLinearGradient(0,-26,0,8);
  wg.addColorStop(0,"#bae6fd");wg.addColorStop(1,"#1e3a5f");
  x.fillStyle=wg;rr(x,-31,-25,62,34,12);x.fill();
  x.fillStyle="rgba(255,255,255,.55)";rr(x,-26,-22,17,26,7);x.fill();
  x.fillStyle=color;rr(x,-48,20,96,10,5);x.fill();
  x.fillStyle=isPlayer?"#ef4444":"#fbbf24";x.shadowColor=x.fillStyle;x.shadowBlur=12;
  rr(x,-38,24,20,7,3);x.fill();rr(x,18,24,20,7,3);x.fill();x.shadowBlur=0;
  if(isPlayer){x.fillStyle="#f5c451";rr(x,-7,-34,14,66,6);x.fill()}
  x.restore();
}
function draw(){
  x.save();if(shake>0){x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
    shake*=.86;if(shake<.4)shake=0}
  const sky=x.createLinearGradient(0,0,0,HOR+30);
  sky.addColorStop(0,"#2b1055");sky.addColorStop(.55,"#7c2d6e");sky.addColorStop(1,"#f59e0b");
  x.fillStyle=sky;x.fillRect(0,0,W,HOR+30);
  const sg=x.createRadialGradient(W/2,HOR-58,6,W/2,HOR-58,86);
  sg.addColorStop(0,"#fff7d6");sg.addColorStop(.45,"#fbbf24");sg.addColorStop(1,"rgba(245,158,11,0)");
  x.fillStyle=sg;x.beginPath();x.arc(W/2,HOR-58,86,0,7);x.fill();
  x.fillStyle="#fde68a";x.beginPath();x.arc(W/2,HOR-58,34,0,7);x.fill();
  const curve=Math.sin(dist*.0035)*130;
  x.fillStyle="#3b1d5e";x.beginPath();x.moveTo(0,HOR);
  for(let i=0;i<=8;i++)x.lineTo(i*W/8,HOR-26-((i*53)%64)-Math.sin(i*1.7+curve*.01)*10);
  x.lineTo(W,HOR);x.closePath();x.fill();
  x.fillStyle="#241040";x.beginPath();x.moveTo(0,HOR);
  for(let i=0;i<=8;i++)x.lineTo(i*W/8,HOR-8-((i*37)%38));
  x.lineTo(W,HOR);x.closePath();x.fill();
  const strips=26;
  for(let i=0;i<strips;i++){
    const p1=i/strips,p2=(i+1)/strips,a=roadAt(p1),b=roadAt(p2);
    const band=Math.floor(dist*.06+i)%2===0;
    x.fillStyle=band?"#14532d":"#166534";
    x.fillRect(0,a.y,W,b.y-a.y+1);
    x.fillStyle=band?"#dc2626":"#f8fafc";
    x.beginPath();x.moveTo(a.cx-a.half-9*p1,a.y);x.lineTo(a.cx+a.half+9*p1,a.y);
    x.lineTo(b.cx+b.half+9*p2,b.y);x.lineTo(b.cx-b.half-9*p2,b.y);x.closePath();x.fill();
    const rg=x.createLinearGradient(a.cx-a.half,0,a.cx+a.half,0);
    rg.addColorStop(0,"#27272a");rg.addColorStop(.5,"#52525b");rg.addColorStop(1,"#27272a");
    x.fillStyle=rg;x.beginPath();
    x.moveTo(a.cx-a.half,a.y);x.lineTo(a.cx+a.half,a.y);
    x.lineTo(b.cx+b.half,b.y);x.lineTo(b.cx-b.half,b.y);x.closePath();x.fill();
    if(band){x.fillStyle="rgba(253,224,71,.92)";
      [-.335,.335].forEach(off=>{const wdt=lerp(1,6,p1);
        x.beginPath();
        x.moveTo(a.cx+off*a.half-wdt/2,a.y);x.lineTo(a.cx+off*a.half+wdt/2,a.y);
        x.lineTo(b.cx+off*b.half+wdt,b.y);x.lineTo(b.cx+off*b.half-wdt,b.y);
        x.closePath();x.fill()});}
    if(i%4===0){const side=i%8===0?-1:1,tx=a.cx+side*(a.half+34*p1+16),ts=.25+p1*1.5;
      x.fillStyle="#78350f";x.fillRect(tx-2*ts,a.y-16*ts,4*ts,16*ts);
      x.fillStyle="#15803d";x.beginPath();x.arc(tx,a.y-24*ts,13*ts,0,7);x.fill();
      x.fillStyle="#22c55e";x.beginPath();x.arc(tx-6*ts,a.y-18*ts,9*ts,0,7);x.fill();}
  }
  const objs=[...coins.map(c=>({z:c.z,kind:"coin",o:c})),
              ...traffic.map(c=>({z:c.z,kind:"car",o:c}))].sort((a,b)=>b.z-a.z);
  objs.forEach(({z,kind,o})=>{
    if(z>1.02||z<-.05)return;
    const p=clamp(1-z,0,1),r=roadAt(p),ox=r.cx+o.lane*r.half*.72;
    if(kind==="coin"){
      const rad=lerp(3,19,Math.pow(p,1.7)),sq=Math.abs(Math.cos(frame*.09+z*9))*.75+.25;
      x.save();x.translate(ox,r.y-rad-4);x.scale(sq,1);
      const cg=x.createRadialGradient(-rad*.3,-rad*.3,1,0,0,rad);
      cg.addColorStop(0,"#fff7d6");cg.addColorStop(.6,"#f5c451");cg.addColorStop(1,"#b45309");
      x.fillStyle=cg;x.shadowColor="#f5c451";x.shadowBlur=12;
      x.beginPath();x.arc(0,0,rad,0,7);x.fill();x.shadowBlur=0;
      x.strokeStyle="#92400e";x.lineWidth=Math.max(1,rad*.14);
      x.beginPath();x.arc(0,0,rad*.68,0,7);x.stroke();x.restore();
    }else{
      drawCar(ox,r.y-6,lerp(.1,1.12,Math.pow(p,1.8)),o.color,0,false);
    }
  });
  const tilt=((keys.ArrowLeft||keys.left)?-.07:0)+((keys.ArrowRight||keys.right)?.07:0);
  if(!(invuln>0&&Math.floor(frame/5)%2))
    drawCar(W/2+playerX*158,H-92,1.18,"#e11d48",tilt,true);
  if(speed>.75&&state==="play"){x.strokeStyle="rgba(255,255,255,.35)";x.lineWidth=2;
    for(let i=0;i<7;i++){const lx=(i*83+frame*37)%W,ly=(i*131+frame*29)%H;
      x.beginPath();x.moveTo(lx,ly);x.lineTo(lx,ly+34);x.stroke()}}
  drawParticles(x,parts);
  x.fillStyle="rgba(0,0,0,.45)";rr(x,16,H-30,190,15,8);x.fill();
  const ng=x.createLinearGradient(16,0,206,0);
  ng.addColorStop(0,"#38bdf8");ng.addColorStop(1,"#f97316");
  x.fillStyle=ng;rr(x,18,H-28,186*nitro/100,11,6);x.fill();
  x.fillStyle="#fff";x.font="900 12px Cairo,sans-serif";x.textAlign="left";
  x.fillText(t("نايترو","NITRO"),222,H-18);
  if(state==="idle"||state==="pause")
    overlay(x,W,H,state==="pause"?t("إيقاف مؤقت ⏸","Paused ⏸"):t("سباق السيارات 🏎️","Car Racing 🏎️"));
  x.restore();
}
function loop(now){
  if(cv._ts===now)return;cv._ts=now;
  if(state!=="play"){draw();return}
  const dt=Math.min(2.2,(now-last)/16.7||1);last=now;
  if(isActive("racing"))step(dt);
  draw();if(state==="play")requestAnimationFrame(loop);
}
cv.addEventListener("pointerdown",e=>{const p=canvasPos(cv,e,W,H);dragX=clamp((p.x-W/2)/158,-1.05,1.05)});
cv.addEventListener("pointermove",e=>{if(dragX!=null){const p=canvasPos(cv,e,W,H);
  dragX=clamp((p.x-W/2)/158,-1.05,1.05)}});
["pointerup","pointerleave","pointercancel"].forEach(ev=>cv.addEventListener(ev,()=>dragX=null));
document.addEventListener("keydown",e=>{if(!isActive("racing"))return;keys[e.key]=true;
  if(e.key.startsWith("Arrow")||e.key===" ")e.preventDefault()});
document.addEventListener("keyup",e=>keys[e.key]=false);
holdBtn("rcLeft",keys,"left");holdBtn("rcRight",keys,"right");holdBtn("rcNitro",keys,"nitro");
$("#rcStart").addEventListener("click",start);
pauseWire("rcPause",()=>state,v=>state=v,draw,loop);
hudUp();draw();
})();

/* ================= PLATFORM ================= */
(function(){
const cv=$("#pfCanvas"),x=cv.getContext("2d"),W=480,H=440;
let state="idle",score=0,level=1,lives=3,coinCount=0,best=store.get("rozsh-platform-best",0);
let plats=[],coins=[],enemies=[],parts=[],flagX=0,cam=0,frame=0,last=0,keys={};
let player=null,safe={x:40,y:300},invuln=0,shake=0;
function hudUp(){$("#pfScore").textContent=score;$("#pfLevel").textContent=level;
  $("#pfLives").textContent="❤".repeat(Math.max(0,lives))||"—";
  $("#pfCoins").textContent=coinCount;$("#pfBest").textContent=best}
function rng(seed){let s=seed*9973+level*131;return()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}}
function buildLevel(){
  const rnd=rng(level);plats=[];coins=[];enemies=[];
  let px=-60,py=372;const endX=2500+level*420;
  plats.push({x:-60,y:372,w:420,h:90,ground:true});px=360;
  while(px<endX){
    const gap=64+rnd()*48,w=240+rnd()*200;
    py=clamp(py+(rnd()*110-55),318,388);
    px+=gap;
    plats.push({x:px,y:py,w,h:H-py+30,ground:true});
    if(rnd()<.85){const fy=py-104-rnd()*36,fw=104+rnd()*70,fx=px+30+rnd()*Math.max(20,w-fw-60);
      plats.push({x:fx,y:fy,w:fw,h:20,ground:false});
      for(let i=0;i<4;i++)coins.push({x:fx+18+i*(fw-36)/3,y:fy-26,taken:false});}
    const nc=3+Math.floor(rnd()*3);
    for(let i=0;i<nc;i++)coins.push({x:px+36+i*(w-72)/Math.max(1,nc-1),
      y:py-34-Math.sin(i/(nc-1)*Math.PI)*26,taken:false});
    if(px>520&&rnd()<.82){
      const n=level>=3&&rnd()<.4?2:1;
      for(let i=0;i<n;i++)enemies.push({x:px+70+i*90,y:py-30,min:px+16,max:px+w-46,
        dir:rnd()<.5?-1:1,sp:.65+rnd()*.5+level*.06,alive:true,squash:0,kind:rnd()<.5?0:1});
    }
    px+=w;
  }
  plats.push({x:px+70,y:372,w:380,h:90,ground:true});
  flagX=px+300;
  for(let i=0;i<5;i++)coins.push({x:px+110+i*44,y:322,taken:false});
  player={x:40,y:300,vx:0,vy:0,face:1,onGround:false,jumps:0,coyote:0};
  safe={x:40,y:300};cam=0;invuln=0;
}
function start(){score=0;level=1;lives=3;coinCount=0;parts=[];buildLevel();state="play";hudUp();
  showMsg($("#pfMsg"),t("انطلق نحو العلم 🚩","Run for the flag 🚩"),true);
  last=performance.now();loop(last)}
function gameOver(){state="over";
  if(score>best){best=score;store.set("rozsh-platform-best",best)}
  hudUp();sfx.lose();
  showMsg($("#pfMsg"),t("انتهت المغامرة! نقاطك ","Adventure over! Score ")+score+
    t(" — اضغط ابدأ المغامرة مجددًا."," — press Start adventure again."),false)}
function hurtPlayer(fell){
  if(invuln>0&&!fell)return;
  lives--;shake=9;hudUp();sfx.hurt();
  particles(parts,player.x+15,player.y+20,"#ef4444",24,3.2);
  if(lives<=0)return gameOver();
  showMsg($("#pfMsg"),fell?t("سقطت! بقي ","You fell! Lives left: ")+lives
    :t("أصابك عدو! بقي ","Enemy hit! Lives left: ")+lives,false);
  player.x=safe.x;player.y=safe.y-4;player.vx=0;player.vy=0;invuln=110;
}
function doJump(){
  if(state!=="play"||!isActive("platform"))return;
  if(player.onGround||player.coyote>0){player.vy=-12.6;player.onGround=false;player.coyote=0;
    player.jumps=1;sfx.jump();particles(parts,player.x+15,player.y+42,"#ffffff",8,1.6)}
  else if(player.jumps<2){player.vy=-11;player.jumps=2;sfx.jump();
    particles(parts,player.x+15,player.y+42,"#7dd3fc",16,2.4)}
}
function step(dt){
  frame++;
  const acc=player.onGround?.55:.38,max=3.9;
  if(keys.ArrowLeft||keys.left){player.vx=Math.max(-max,player.vx-acc*dt);player.face=-1}
  else if(keys.ArrowRight||keys.right){player.vx=Math.min(max,player.vx+acc*dt);player.face=1}
  else player.vx*=Math.pow(player.onGround?.72:.94,dt);
  player.vy=Math.min(15,player.vy+.58*dt);
  const prevBottom=player.y+42;
  player.x+=player.vx*dt;player.y+=player.vy*dt;
  player.x=Math.max(0,player.x);
  const wasGround=player.onGround;player.onGround=false;
  plats.forEach(p=>{
    if(player.x+30>p.x&&player.x<p.x+p.w){
      if(player.vy>=0&&prevBottom<=p.y+10&&player.y+42>=p.y){
        player.y=p.y-42;player.vy=0;player.onGround=true;player.jumps=0;
      }else if(player.vy<0&&player.y<p.y+p.h&&player.y+42>p.y+p.h&&p.h>24){
        player.y=p.y+p.h;player.vy=1;
      }
    }
  });
  if(player.onGround){player.coyote=7;
    if(frame%36===0&&Math.abs(player.vx)<2.4)safe={x:player.x,y:player.y};
    if(Math.abs(player.vx)>2.6&&frame%7===0)
      particles(parts,player.x+15-player.face*10,player.y+42,"#e7d8b7",2,1);
  }else if(wasGround&&player.coyote>0)player.coyote-=dt;
  else if(player.coyote>0)player.coyote-=dt;
  if(invuln>0)invuln-=dt;
  cam=clamp(player.x-W*.38,0,Math.max(0,flagX-W+260));
  coins.forEach(c=>{if(!c.taken&&Math.hypot(c.x-(player.x+15),c.y-(player.y+21))<34){
    c.taken=true;coinCount++;score+=30;sfx.coin();
    particles(parts,c.x-cam,c.y,"#f5c451",12,2.4);hudUp()}});
  enemies.forEach(e=>{
    if(!e.alive)return;
    if(e.squash>0){e.squash-=dt;if(e.squash<=0)e.alive=false;return}
    e.x+=e.dir*e.sp*dt;
    if(e.x<e.min){e.x=e.min;e.dir=1}if(e.x>e.max){e.x=e.max;e.dir=-1}
    if(player.x+28>e.x&&player.x+2<e.x+34&&player.y+42>e.y&&player.y<e.y+30){
      if(player.vy>1.2&&prevBottom<=e.y+16){
        e.squash=16;score+=100;player.vy=-9.5;player.jumps=1;sfx.stomp();
        particles(parts,e.x-cam+17,e.y+12,e.kind?"#a855f7":"#22c55e",20,3);hudUp();
      }else hurtPlayer(false);
    }
  });
  if(player.y>H+70)hurtPlayer(true);
  if(state==="play"&&player.x+30>=flagX){
    score+=500*level;sfx.win();level++;hudUp();buildLevel();
    showMsg($("#pfMsg"),t("🎉 أكملت المستوى! التالي: ","🎉 Level complete! Next: ")+level,true);
    particles(parts,W/2,150,"#f5c451",50,4.4);
  }
}
function draw(){
  x.save();if(shake>0){x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
    shake*=.86;if(shake<.4)shake=0}
  const sky=x.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,"#38bdf8");sky.addColorStop(.62,"#bae6fd");sky.addColorStop(1,"#fef9c3");
  x.fillStyle=sky;x.fillRect(0,0,W,H);
  const sg=x.createRadialGradient(416,58,4,416,58,64);
  sg.addColorStop(0,"#fff7d6");sg.addColorStop(.5,"#fde047");sg.addColorStop(1,"rgba(253,224,71,0)");
  x.fillStyle=sg;x.beginPath();x.arc(416,58,64,0,7);x.fill();
  x.fillStyle="rgba(255,255,255,.92)";
  for(let i=0;i<6;i++){const cx=((i*173-cam*.28)%(W+180)+(W+180))%(W+180)-90,cy=42+(i*47)%92;
    x.beginPath();x.ellipse(cx,cy,42,16,0,0,7);x.ellipse(cx+28,cy+4,30,13,0,0,7);
    x.ellipse(cx-30,cy+5,28,12,0,0,7);x.fill()}
  x.fillStyle="#86c98a";x.beginPath();x.moveTo(0,392);
  for(let i=0;i<=10;i++)x.lineTo(i*W/10,392-44-Math.sin(i*1.35+cam*.004)*34);
  x.lineTo(W,H);x.lineTo(0,H);x.closePath();x.fill();
  x.fillStyle="#5da864";x.beginPath();x.moveTo(0,412);
  for(let i=0;i<=10;i++)x.lineTo(i*W/10,412-22-Math.cos(i*1.1+cam*.007)*20);
  x.lineTo(W,H);x.lineTo(0,H);x.closePath();x.fill();
  plats.forEach(p=>{
    const px=p.x-cam;if(px+p.w<-20||px>W+20)return;
    const dg=x.createLinearGradient(0,p.y,0,p.y+p.h);
    dg.addColorStop(0,"#a16207");dg.addColorStop(.35,"#854d0e");dg.addColorStop(1,"#713f12");
    x.fillStyle=dg;rr(x,px,p.y,p.w,p.h,9);x.fill();
    x.fillStyle="rgba(0,0,0,.16)";
    for(let i=0;i<p.w/44;i++){x.beginPath();
      x.arc(px+22+i*44,p.y+34+((i*29)%26),5,0,7);x.fill()}
    const gg=x.createLinearGradient(0,p.y,0,p.y+18);
    gg.addColorStop(0,"#4ade80");gg.addColorStop(1,"#16a34a");
    x.fillStyle=gg;rr(x,px-2,p.y-3,p.w+4,19,9);x.fill();
    x.fillStyle="#86efac";
    for(let i=0;i<p.w/26;i++){const gx=px+10+i*26;
      x.beginPath();x.moveTo(gx,p.y-2);x.lineTo(gx+3,p.y-11-((i*13)%6));x.lineTo(gx+6,p.y-2);x.fill()}
  });
  const fx=flagX-cam;
  if(fx>-60&&fx<W+80){
    x.fillStyle="#78716c";x.fillRect(fx,238,6,136);
    x.fillStyle="#f5c451";x.beginPath();x.arc(fx+3,234,8,0,7);x.fill();
    const wave=Math.sin(frame*.16)*6,fg=x.createLinearGradient(fx,242,fx+64,242);
    fg.addColorStop(0,"#e11d48");fg.addColorStop(1,"#f97316");
    x.fillStyle=fg;x.beginPath();x.moveTo(fx+6,242);
    x.quadraticCurveTo(fx+38,238+wave,fx+68,250+wave);
    x.quadraticCurveTo(fx+38,260-wave,fx+6,272);x.closePath();x.fill();
    x.fillStyle="#fff";x.font="900 19px Cairo,sans-serif";x.textAlign="center";
    x.fillText("★",fx+30,261+wave*.4);
  }
  coins.forEach(c=>{if(c.taken)return;const cx=c.x-cam;if(cx<-30||cx>W+30)return;
    const sq=Math.abs(Math.cos(frame*.1+c.x*.02))*.8+.2,bob=Math.sin(frame*.08+c.x)*2.5;
    x.save();x.translate(cx,c.y+bob);x.scale(sq,1);
    const cg=x.createRadialGradient(-4,-4,1,0,0,13);
    cg.addColorStop(0,"#fff7d6");cg.addColorStop(.6,"#f5c451");cg.addColorStop(1,"#b45309");
    x.fillStyle=cg;x.shadowColor="#f5c451";x.shadowBlur=10;
    x.beginPath();x.arc(0,0,12,0,7);x.fill();x.shadowBlur=0;
    x.strokeStyle="#92400e";x.lineWidth=2;x.beginPath();x.arc(0,0,7.5,0,7);x.stroke();
    x.restore()});
  enemies.forEach(e=>{if(!e.alive)return;const ex=e.x-cam;if(ex<-50||ex>W+50)return;
    const sq=e.squash>0?.32:1+Math.sin(frame*.22+e.x)*.07;
    x.save();x.translate(ex+17,e.y+30);x.scale(2-sq,sq);
    const c1=e.kind?"#c084fc":"#4ade80",c2=e.kind?"#7e22ce":"#15803d";
    const eg=x.createRadialGradient(-6,-20,3,0,-12,30);
    eg.addColorStop(0,c1);eg.addColorStop(1,c2);
    x.fillStyle=eg;x.shadowColor=c2;x.shadowBlur=8;
    x.beginPath();x.ellipse(0,-14,18,16,0,Math.PI,0);x.lineTo(18,0);x.lineTo(-18,0);x.closePath();x.fill();
    x.shadowBlur=0;x.fillStyle="#fff";
    x.beginPath();x.arc(-6,-17,5,0,7);x.arc(7,-17,5,0,7);x.fill();
    x.fillStyle="#111827";
    x.beginPath();x.arc(-6+e.dir*2,-17,2.5,0,7);x.arc(7+e.dir*2,-17,2.5,0,7);x.fill();
    x.strokeStyle="#14532d";x.lineWidth=2.4;x.beginPath();
    x.moveTo(-11,-25);x.lineTo(-2,-21);x.moveTo(12,-25);x.lineTo(3,-21);x.stroke();
    x.restore()});
  if(player&&!(invuln>0&&Math.floor(frame/5)%2)){
    const px=player.x-cam,py=player.y,run=player.onGround&&Math.abs(player.vx)>.5;
    const leg=run?Math.sin(frame*.5)*8:0;
    x.save();x.translate(px+15,py+21);x.scale(player.face,1);
    x.fillStyle="rgba(0,0,0,.22)";x.beginPath();x.ellipse(0,22,17,5,0,0,7);x.fill();
    x.strokeStyle="#1d4ed8";x.lineWidth=8;x.lineCap="round";
    x.beginPath();x.moveTo(-3,10);x.lineTo(-3+leg,20);x.moveTo(5,10);x.lineTo(5-leg,20);x.stroke();
    x.fillStyle="#7c2d12";
    x.beginPath();x.ellipse(-3+leg,21,7,4,0,0,7);x.ellipse(5-leg,21,7,4,0,0,7);x.fill();
    const bg=x.createLinearGradient(-13,0,13,0);
    bg.addColorStop(0,"#2563eb");bg.addColorStop(.55,"#60a5fa");bg.addColorStop(1,"#1e40af");
    x.fillStyle=bg;rr(x,-13,-8,26,21,8);x.fill();
    x.fillStyle="#f5c451";rr(x,-13,3,26,5,2);x.fill();
    x.strokeStyle="#f2c29b";x.lineWidth=7;
    x.beginPath();x.moveTo(9,-3);x.lineTo(17,player.onGround?-leg*.7:-13);x.stroke();
    const hg=x.createRadialGradient(-4,-24,2,0,-18,16);
    hg.addColorStop(0,"#ffe3c2");hg.addColorStop(1,"#f2c29b");
    x.fillStyle=hg;x.beginPath();x.arc(1,-18,13,0,7);x.fill();
    x.fillStyle="#e11d48";x.beginPath();x.arc(0,-23,13.5,Math.PI,0);x.fill();
    rr(x,2,-26,19,6,3);x.fill();
    x.fillStyle="#fff";x.beginPath();x.arc(0,-30,5,0,7);x.fill();
    x.fillStyle="#111827";x.beginPath();x.arc(7,-18,2.4,0,7);x.fill();
    x.strokeStyle="#9a3412";x.lineWidth=2;x.beginPath();x.arc(7,-13,4.5,.15,2.4);x.stroke();
    x.restore();
  }
  drawParticles(x,parts);
  const prog=clamp(player?player.x/flagX:0,0,1);
  x.fillStyle="rgba(0,0,0,.35)";rr(x,70,14,W-140,11,6);x.fill();
  x.fillStyle="#f5c451";rr(x,72,16,(W-144)*prog,7,4);x.fill();
  x.font="15px sans-serif";x.textAlign="center";x.fillText("🚩",W-58,25);
  if(state==="idle"||state==="pause")
    overlay(x,W,H,state==="pause"?t("إيقاف مؤقت ⏸","Paused ⏸"):t("مغامرة المنصات 🍄","Platform Adventure 🍄"));
  x.restore();
}
function loop(now){
  if(cv._ts===now)return;cv._ts=now;
  if(state!=="play"){draw();return}
  const dt=Math.min(2.2,(now-last)/16.7||1);last=now;
  if(isActive("platform"))step(dt);
  draw();if(state==="play")requestAnimationFrame(loop);
}
document.addEventListener("keydown",e=>{if(!isActive("platform"))return;keys[e.key]=true;
  if(e.key.startsWith("Arrow")||e.key===" ")e.preventDefault();
  if((e.key==="ArrowUp"||e.key===" ")&&!e.repeat)doJump()});
document.addEventListener("keyup",e=>keys[e.key]=false);
holdBtn("pfLeft",keys,"left");holdBtn("pfRight",keys,"right");
holdBtn("pfJump",keys,"jump",doJump);
$("#pfStart").addEventListener("click",start);
pauseWire("pfPause",()=>state,v=>state=v,draw,loop);
buildLevel();hudUp();draw();
})();

/* ================= TOWER DEFENSE ================= */
(function(){
const cv=$("#twCanvas"),x=cv.getContext("2d"),W=480,H=480,CELL=48;
const WAY=[[-30,120],[360,120],[360,312],[120,312],[120,408],[510,408]];
const PATH=new Set();
(function(){for(let c=0;c<=7;c++)PATH.add(c+",2");
  for(let r=2;r<=6;r++)PATH.add("7,"+r);
  for(let c=2;c<=7;c++)PATH.add(c+",6");
  for(let r=6;r<=8;r++)PATH.add("2,"+r);
  for(let c=2;c<=9;c++)PATH.add(c+",8");})();
const TYPES=[
  {cost:50,range:118,dmg:11,rate:26,color:"#f59e0b",icon:"🏹"},
  {cost:100,range:104,dmg:34,rate:72,splash:52,color:"#ef4444",icon:"💣"},
  {cost:80,range:112,dmg:5,rate:34,slow:130,color:"#38bdf8",icon:"❄️"}];
let state="idle",score=0,wave=1,lives=5,gold=160,best=store.get("rozsh-tower-best",0);
let towers=[],enemies=[],shots=[],parts=[],keys={},frame=0,last=0,shake=0;
let selType=0,cursor={c:4,r:4},spawnLeft=0,spawnT=0,waveActive=false,hover=null;
function hudUp(){$("#twScore").textContent=score;$("#twLevel").textContent=wave;
  $("#twLives").textContent="❤".repeat(Math.max(0,lives))||"—";
  $("#twGold").textContent=gold;$("#twBest").textContent=best;
  [0,1,2].forEach(i=>{const b=$("#twType"+i);if(b)
    b.style.outline=i===selType?"3px solid var(--accent3,#f5c451)":""})}
function startWave(){
  spawnLeft=6+wave*2;spawnT=10;waveActive=true;
  showMsg($("#twMsg"),wave%5===0?t("⚠️ موجة الزعيم ","⚠️ Boss wave ")+wave+"!"
    :t("الموجة ","Wave ")+wave+t(" قادمة!"," incoming!"),true);
}
function start(){score=0;wave=1;lives=5;gold=160;towers=[];enemies=[];shots=[];parts=[];
  state="play";hudUp();startWave();last=performance.now();loop(last)}
function gameOver(){state="over";waveActive=false;
  if(score>best){best=score;store.set("rozsh-tower-best",best)}
  hudUp();sfx.lose();
  showMsg($("#twMsg"),t("سقطت القلعة في الموجة ","The castle fell on wave ")+wave+
    t("! نقاطك ","! Score ")+score+t(" — اضغط ابدأ الدفاع مجددًا."," — press Start defense again."),false)}
function spawnEnemy(){
  const boss=wave%5===0&&spawnLeft===1;
  const kind=boss?"boss":Math.random()<.24?"fast":Math.random()<.26?"tank":"normal";
  const hpBase=(34+wave*17)*(kind==="boss"?26:kind==="tank"?3.4:kind==="fast"?.62:1);
  enemies.push({x:WAY[0][0],y:WAY[0][1],seg:0,dist:0,kind,hp:hpBase,maxhp:hpBase,
    sp:(kind==="boss"?.42:kind==="tank"?.58:kind==="fast"?1.55:.95)*(1+wave*.025),
    r:kind==="boss"?30:kind==="tank"?21:16,slowT:0,
    reward:kind==="boss"?220:kind==="tank"?26:kind==="fast"?13:11,
    dmg:kind==="boss"?5:kind==="tank"?2:1,wob:Math.random()*9});
}
function towerAt(c,r){return towers.find(tw=>tw.c===c&&tw.r===r)}
function tryBuild(c,r){
  if(state!=="play")return;
  cursor={c,r};
  if(PATH.has(c+","+r)){showMsg($("#twMsg"),t("لا يمكن البناء على الطريق!","Can't build on the path!"),false);sfx.hurt();return}
  const ex=towerAt(c,r);
  if(ex){
    if(ex.level>=3){showMsg($("#twMsg"),t("هذا البرج في أقصى مستوى ⭐","This tower is max level ⭐"),true);return}
    const cost=Math.round(TYPES[ex.type].cost*.8*ex.level);
    if(gold<cost){showMsg($("#twMsg"),t("تحتاج ","You need ")+cost+t(" ذهبًا للترقية."," gold to upgrade."),false);sfx.hurt();return}
    gold-=cost;ex.level++;sfx.power();
    particles(parts,c*CELL+24,r*CELL+24,"#f5c451",22,3);
    showMsg($("#twMsg"),t("تمت الترقية إلى المستوى ","Upgraded to level ")+ex.level+" ⭐",true);
  }else{
    const cfg=TYPES[selType];
    if(gold<cfg.cost){showMsg($("#twMsg"),t("تحتاج ","You need ")+cfg.cost+t(" ذهبًا لهذا البرج."," gold for this tower."),false);sfx.hurt();return}
    gold-=cfg.cost;
    towers.push({c,r,type:selType,level:1,cool:0,angle:-Math.PI/2});
    sfx.build();particles(parts,c*CELL+24,r*CELL+24,cfg.color,18,2.6);
  }
  hudUp();draw();
}
function step(dt){
  frame++;
  if(spawnLeft>0){spawnT-=dt;
    if(spawnT<=0){spawnT=Math.max(22,58-wave*3);spawnEnemy();spawnLeft--}}
  enemies.forEach(e=>{
    const slow=e.slowT>0?.45:1;if(e.slowT>0)e.slowT-=dt;
    let move=e.sp*slow*dt;
    while(move>0&&e.seg<WAY.length-1){
      const tx=WAY[e.seg+1][0],ty=WAY[e.seg+1][1];
      const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy);
      if(d<=move){e.x=tx;e.y=ty;e.seg++;move-=d}
      else{e.x+=dx/d*move;e.y+=dy/d*move;move=0}
      e.dist+=e.sp*slow*dt;
    }
  });
  for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];
    if(e.seg>=WAY.length-1){
      lives-=e.dmg;shake=10;sfx.hurt();enemies.splice(i,1);hudUp();
      particles(parts,W-26,e.y,"#ef4444",26,3.4);
      if(lives<=0)return gameOver();
      showMsg($("#twMsg"),t("وصل وحش إلى القلعة! بقي ","A monster reached the castle! Lives: ")+lives,false);
    }
  }
  towers.forEach(tw=>{
    const cfg=TYPES[tw.type],cx=tw.c*CELL+24,cy=tw.r*CELL+24;
    const range=cfg.range+(tw.level-1)*14;
    tw.cool-=dt;
    let target=null,bestD=-1;
    enemies.forEach(e=>{if(Math.hypot(e.x-cx,e.y-cy)<=range&&e.dist>bestD){bestD=e.dist;target=e}});
    if(target){
      tw.angle=Math.atan2(target.y-cy,target.x-cx);
      if(tw.cool<=0){tw.cool=cfg.rate;
        shots.push({x:cx+Math.cos(tw.angle)*20,y:cy+Math.sin(tw.angle)*20,
          target,type:tw.type,dmg:cfg.dmg*(1+(tw.level-1)*.75),sp:7.5});
        sfx.shoot();}
    }
  });
  for(let i=shots.length-1;i>=0;i--){const s=shots[i],e=s.target;
    if(!e||e.hp<=0||!enemies.includes(e)){shots.splice(i,1);continue}
    const dx=e.x-s.x,dy=e.y-s.y,d=Math.hypot(dx,dy);
    if(d<e.r+6){
      const cfg=TYPES[s.type];
      const victims=cfg.splash?enemies.filter(o=>Math.hypot(o.x-e.x,o.y-e.y)<=cfg.splash):[e];
      victims.forEach(o=>{o.hp-=s.dmg;if(cfg.slow)o.slowT=cfg.slow});
      particles(parts,e.x,e.y,cfg.color,cfg.splash?26:9,cfg.splash?3.6:2.2);
      if(cfg.splash)sfx.boom();else sfx.hit();
      shots.splice(i,1);
    }else{s.x+=dx/d*s.sp*dt;s.y+=dy/d*s.sp*dt}
  }
  for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];
    if(e.hp<=0){score+=e.reward*5;gold+=e.reward;
      particles(parts,e.x,e.y,e.kind==="boss"?"#ec4899":"#84cc16",e.kind==="boss"?70:20,3.6);
      if(e.kind==="boss"){shake=13;sfx.boom()}
      enemies.splice(i,1);hudUp()}
  }
  if(waveActive&&spawnLeft===0&&!enemies.length&&state==="play"){
    waveActive=false;const bonus=40+wave*6;gold+=bonus;score+=100*wave;sfx.win();hudUp();
    showMsg($("#twMsg"),t("🎉 صدّدت الموجة ","🎉 Wave ")+wave+
      t("! مكافأة "," repelled! Bonus ")+bonus+t(" ذهبًا — ابنِ ثم اضغط الموجة التالية."," gold — build, then press Next wave."),true);
    wave++;hudUp();
  }
}
function drawTower(tw){
  const cfg=TYPES[tw.type],cx=tw.c*CELL+24,cy=tw.r*CELL+24;
  x.save();x.translate(cx,cy);
  x.fillStyle="rgba(0,0,0,.28)";x.beginPath();x.ellipse(0,17,20,6,0,0,7);x.fill();
  const bg=x.createLinearGradient(-18,0,18,0);
  bg.addColorStop(0,"#78716c");bg.addColorStop(.5,"#d6d3d1");bg.addColorStop(1,"#57534e");
  x.fillStyle=bg;rr(x,-17,-8,34,27,6);x.fill();
  x.fillStyle="#44403c";
  [-17,-6,6].forEach(o=>x.fillRect(o,-15,9,9));
  const tg=x.createRadialGradient(-4,-16,2,0,-12,17);
  tg.addColorStop(0,"#ffffff");tg.addColorStop(.35,cfg.color);tg.addColorStop(1,"rgba(0,0,0,.45)");
  x.fillStyle=tg;x.shadowColor=cfg.color;x.shadowBlur=12;
  x.beginPath();x.arc(0,-11,14,0,7);x.fill();x.shadowBlur=0;
  x.save();x.rotate(tw.angle);x.fillStyle="#292524";
  rr(x,8,-3.5,19,7,3);x.fill();x.restore();
  x.font="14px sans-serif";x.textAlign="center";x.fillText(cfg.icon,0,-6);
  x.fillStyle="#f5c451";
  for(let i=0;i<tw.level;i++){x.beginPath();x.arc(-9+i*9,14,3.2,0,7);x.fill()}
  x.restore();
}
function drawEnemy(e){
  const bob=Math.sin(frame*.28+e.wob)*2.4;
  x.save();x.translate(e.x,e.y+bob*.4);
  x.fillStyle="rgba(0,0,0,.3)";x.beginPath();x.ellipse(0,e.r*.85,e.r*.9,5,0,0,7);x.fill();
  const cols=e.kind==="boss"?["#f472b6","#9d174d"]:e.kind==="tank"?["#fb923c","#9a3412"]:
             e.kind==="fast"?["#fde047","#a16207"]:["#a3e635","#3f6212"];
  const g=x.createRadialGradient(-e.r*.35,-e.r*.4,2,0,0,e.r*1.15);
  g.addColorStop(0,cols[0]);g.addColorStop(1,cols[1]);
  x.fillStyle=g;x.shadowColor=cols[1];x.shadowBlur=10;
  x.beginPath();x.ellipse(0,0,e.r,e.r*.88+bob*.5,0,0,7);x.fill();x.shadowBlur=0;
  if(e.slowT>0){x.strokeStyle="rgba(125,211,252,.95)";x.lineWidth=3;
    x.beginPath();x.arc(0,0,e.r+3,0,7);x.stroke()}
  x.fillStyle="#fff";
  x.beginPath();x.arc(-e.r*.34,-e.r*.18,e.r*.24,0,7);x.arc(e.r*.34,-e.r*.18,e.r*.24,0,7);x.fill();
  x.fillStyle="#111827";
  x.beginPath();x.arc(-e.r*.3,-e.r*.15,e.r*.11,0,7);x.arc(e.r*.38,-e.r*.15,e.r*.11,0,7);x.fill();
  x.strokeStyle="rgba(0,0,0,.55)";x.lineWidth=2.4;x.beginPath();
  x.moveTo(-e.r*.55,-e.r*.52);x.lineTo(-e.r*.14,-e.r*.34);
  x.moveTo(e.r*.55,-e.r*.52);x.lineTo(e.r*.14,-e.r*.34);x.stroke();
  x.fillStyle="#fff";
  x.beginPath();x.moveTo(-e.r*.3,e.r*.34);x.lineTo(-e.r*.18,e.r*.58);x.lineTo(-e.r*.05,e.r*.34);
  x.moveTo(e.r*.08,e.r*.34);x.lineTo(e.r*.2,e.r*.58);x.lineTo(e.r*.32,e.r*.34);x.fill();
  if(e.kind==="boss"){x.font="22px sans-serif";x.textAlign="center";x.fillText("👑",0,-e.r-4)}
  x.restore();
  const w=e.r*2;
  x.fillStyle="rgba(0,0,0,.5)";rr(x,e.x-w/2,e.y-e.r-13,w,6,3);x.fill();
  x.fillStyle=e.hp/e.maxhp>.45?"#4ade80":e.hp/e.maxhp>.2?"#facc15":"#ef4444";
  rr(x,e.x-w/2,e.y-e.r-13,w*clamp(e.hp/e.maxhp,0,1),6,3);x.fill();
}
function draw(){
  x.save();if(shake>0){x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
    shake*=.86;if(shake<.4)shake=0}
  for(let r=0;r<10;r++)for(let c=0;c<10;c++){
    const g=x.createLinearGradient(c*CELL,r*CELL,c*CELL,(r+1)*CELL);
    if((c+r)%2){g.addColorStop(0,"#2f7d3a");g.addColorStop(1,"#256b30")}
    else{g.addColorStop(0,"#379145");g.addColorStop(1,"#2b7a38")}
    x.fillStyle=g;x.fillRect(c*CELL,r*CELL,CELL,CELL);
  }
  x.strokeStyle="rgba(255,255,255,.07)";x.lineWidth=1;
  for(let i=0;i<=10;i++){x.beginPath();x.moveTo(i*CELL,0);x.lineTo(i*CELL,H);x.stroke();
    x.beginPath();x.moveTo(0,i*CELL);x.lineTo(W,i*CELL);x.stroke()}
  x.lineCap="round";x.lineJoin="round";
  x.strokeStyle="#8a6a3b";x.lineWidth=CELL-4;x.beginPath();
  WAY.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();
  x.strokeStyle="#b08a4f";x.lineWidth=CELL-16;x.beginPath();
  WAY.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();
  x.fillStyle="rgba(0,0,0,.14)";
  for(let i=0;i<26;i++){const seg=i%(WAY.length-1),k=(i*37%100)/100;
    x.beginPath();x.arc(lerp(WAY[seg][0],WAY[seg+1][0],k)+((i*53)%25)-12,
      lerp(WAY[seg][1],WAY[seg+1][1],k)+((i*29)%25)-12,3.4,0,7);x.fill()}
  const pg=x.createRadialGradient(14,120,2,14,120,34);
  pg.addColorStop(0,"#f0abfc");pg.addColorStop(.55,"#a855f7");pg.addColorStop(1,"rgba(88,28,135,0)");
  x.fillStyle=pg;x.beginPath();x.arc(14,120,34+Math.sin(frame*.14)*4,0,7);x.fill();
  x.font="24px sans-serif";x.textAlign="center";x.fillText("🌀",14,129);
  x.save();x.translate(W-24,408);
  x.fillStyle="rgba(0,0,0,.3)";x.beginPath();x.ellipse(0,26,26,7,0,0,7);x.fill();
  const cg=x.createLinearGradient(-24,0,24,0);
  cg.addColorStop(0,"#94a3b8");cg.addColorStop(.5,"#e2e8f0");cg.addColorStop(1,"#64748b");
  x.fillStyle=cg;rr(x,-23,-18,46,44,6);x.fill();
  [-23,-8,8].forEach(o=>x.fillRect(o,-29,13,13));
  x.fillStyle="#334155";rr(x,-8,2,16,24,8);x.fill();
  x.fillStyle="#f5c451";x.fillRect(-1.5,-52,3,24);
  x.fillStyle="#e11d48";x.beginPath();x.moveTo(1,-52);
  x.quadraticCurveTo(18,-48+Math.sin(frame*.16)*3,26,-44);
  x.quadraticCurveTo(14,-40,1,-38);x.closePath();x.fill();
  x.restore();
  const focus=hover||cursor;
  if(state==="play"&&focus){
    const ex=towerAt(focus.c,focus.r);
    const range=ex?TYPES[ex.type].range+(ex.level-1)*14:TYPES[selType].range;
    if(!PATH.has(focus.c+","+focus.r)){
      x.fillStyle="rgba(255,255,255,.1)";x.strokeStyle="rgba(255,255,255,.55)";
      x.lineWidth=2;x.beginPath();
      x.arc(focus.c*CELL+24,focus.r*CELL+24,range,0,7);x.fill();x.stroke();
    }
    x.strokeStyle="#f5c451";x.lineWidth=3;
    rr(x,focus.c*CELL+2,focus.r*CELL+2,CELL-4,CELL-4,9);x.stroke();
  }
  towers.forEach(drawTower);
  enemies.forEach(drawEnemy);
  shots.forEach(s=>{const cfg=TYPES[s.type];
    x.fillStyle=cfg.color;x.shadowColor=cfg.color;x.shadowBlur=11;
    x.beginPath();x.arc(s.x,s.y,s.type===1?6:4.2,0,7);x.fill();x.shadowBlur=0});
  drawParticles(x,parts);
  if(state==="idle"||state==="pause")
    overlay(x,W,H,state==="pause"?t("إيقاف مؤقت ⏸","Paused ⏸"):t("دفاع البرج 🏰","Tower Defense 🏰"));
  x.restore();
}
function loop(now){
  if(cv._ts===now)return;cv._ts=now;
  if(state!=="play"){draw();return}
  const dt=Math.min(2.2,(now-last)/16.7||1);last=now;
  if(isActive("tower"))step(dt);
  draw();if(state==="play")requestAnimationFrame(loop);
}
function cellFromEvent(e){const p=canvasPos(cv,e,W,H);
  return{c:clamp(Math.floor(p.x/CELL),0,9),r:clamp(Math.floor(p.y/CELL),0,9)}}
cv.addEventListener("pointermove",e=>{hover=cellFromEvent(e);if(state!=="play")draw()});
cv.addEventListener("pointerleave",()=>hover=null);
cv.addEventListener("pointerdown",e=>{const c=cellFromEvent(e);tryBuild(c.c,c.r)});
document.addEventListener("keydown",e=>{
  if(!isActive("tower"))return;keys[e.key]=true;
  if(e.key.startsWith("Arrow")||e.key===" ")e.preventDefault();
  if(e.key==="ArrowLeft")cursor.c=clamp(cursor.c-1,0,9);
  if(e.key==="ArrowRight")cursor.c=clamp(cursor.c+1,0,9);
  if(e.key==="ArrowUp")cursor.r=clamp(cursor.r-1,0,9);
  if(e.key==="ArrowDown")cursor.r=clamp(cursor.r+1,0,9);
  if(e.key>="1"&&e.key<="3"){selType=Number(e.key)-1;hudUp()}
  if(e.key==="Enter"||e.key===" ")tryBuild(cursor.c,cursor.r);
  hover=null;if(state!=="play")draw();
});
document.addEventListener("keyup",e=>keys[e.key]=false);
[0,1,2].forEach(i=>$("#twType"+i).addEventListener("click",()=>{selType=i;sfx.build();hudUp();draw()}));
$("#twWave").addEventListener("click",()=>{
  if(state!=="play"||waveActive)return;
  startWave();hudUp();
});
$("#twStart").addEventListener("click",start);
pauseWire("twPause",()=>state,v=>state=v,draw,loop);
hudUp();draw();
})();

/* ================= FRUIT SLICE ================= */
(function(){
const cv=$("#frCanvas"),x=cv.getContext("2d"),W=480,H=520;
const KINDS=[
  {name:"melon",c1:"#4ade80",c2:"#166534",inner:"#f43f5e",pts:10},
  {name:"orange",c1:"#fdba74",c2:"#ea580c",inner:"#ffedd5",pts:10},
  {name:"apple",c1:"#fca5a5",c2:"#b91c1c",inner:"#fef3c7",pts:10},
  {name:"lemon",c1:"#fde68a",c2:"#ca8a04",inner:"#fef9c3",pts:15},
  {name:"kiwi",c1:"#a3e635",c2:"#713f12",inner:"#d9f99d",pts:15},
  {name:"peach",c1:"#fda4af",c2:"#e11d48",inner:"#ffe4e6",pts:20}];
let state="idle",score=0,level=1,lives=3,timeLeft=60,best=store.get("rozsh-fruit-best",0);
let fruits=[],parts=[],halves=[],splats=[],trail=[],keys={},frame=0,last=0,shake=0,flash=0;
let spawnT=0,combo=0,comboT=0,blade={x:W/2,y:H/2},bladePrev=null,pointerDown=false,elapsed=0;
function hudUp(){$("#frScore").textContent=score;$("#frLevel").textContent=level;
  $("#frLives").textContent="❤".repeat(Math.max(0,lives))||"—";
  $("#frTime").textContent=Math.ceil(timeLeft);
  $("#frCombo").textContent="×"+combo;$("#frBest").textContent=best}
function start(){score=0;level=1;lives=3;timeLeft=60;elapsed=0;combo=0;comboT=0;
  fruits=[];parts=[];halves=[];splats=[];trail=[];spawnT=18;state="play";hudUp();
  showMsg($("#frMsg"),t("قطّع الفاكهة واحذر القنابل 🍉","Slice fruit, dodge bombs 🍉"),true);
  last=performance.now();loop(last)}
function gameOver(reason){state="over";
  if(score>best){best=score;store.set("rozsh-fruit-best",best)}
  hudUp();reason==="time"?sfx.win():sfx.lose();
  showMsg($("#frMsg"),(reason==="time"?t("انتهى الوقت! ","Time up! "):t("انتهت اللعبة! ","Game over! "))+
    t("نقاطك ","Score ")+score+t(" — اضغط ابدأ التقطيع مجددًا."," — press Start slicing again."),
    reason==="time")}
function spawn(){
  const batch=1+Math.floor(Math.random()*(level>=3?3:2));
  for(let i=0;i<batch;i++){
    const bomb=Math.random()<.13+level*.012;
    const fx=60+Math.random()*(W-120);
    fruits.push({x:fx,y:H+36,vx:(W/2-fx)*.006+(Math.random()*2-1),
      vy:-(11.4+Math.random()*2.6+level*.18),r:bomb?25:27+Math.random()*7,
      kind:bomb?-1:Math.floor(Math.random()*KINDS.length),
      rot:Math.random()*7,vr:(Math.random()-.5)*.14,sliced:false});
  }
}
function segDist(px,py,a,b){
  const dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy||1;
  const k=clamp(((px-a.x)*dx+(py-a.y)*dy)/len2,0,1);
  return Math.hypot(px-(a.x+dx*k),py-(a.y+dy*k));
}
function sliceAt(a,b){
  if(state!=="play")return;
  const speed=Math.hypot(b.x-a.x,b.y-a.y);
  if(speed<7)return;
  fruits.forEach(f=>{
    if(f.sliced||segDist(f.x,f.y,a,b)>f.r+7)return;
    f.sliced=true;
    if(f.kind<0){
      lives--;shake=15;flash=12;combo=0;sfx.boom();hudUp();
      particles(parts,f.x,f.y,"#f97316",46,4.6);
      particles(parts,f.x,f.y,"#facc15",28,3.4);
      fruits.forEach(o=>{if(o.kind>=0)o.sliced=true});
      showMsg($("#frMsg"),t("💣 قنبلة! بقي ","💣 Bomb! Lives left: ")+lives,false);
      if(lives<=0)gameOver("bomb");
      return;
    }
    const k=KINDS[f.kind];
    combo++;comboT=42;
    let gained=k.pts;
    if(combo>=3)gained+=(combo-2)*5;
    score+=gained;sfx.slice();sfx.pop(Math.min(combo,6));
    splats.push({x:f.x,y:f.y,r:f.r*1.25,color:k.inner,life:.75});
    particles(parts,f.x,f.y,k.inner,26,3.4);
    particles(parts,f.x,f.y,k.c2,12,2.4);
    [-1,1].forEach(side=>halves.push({x:f.x,y:f.y,vx:f.vx+side*2.6,vy:f.vy*.45,
      r:f.r,kind:f.kind,rot:f.rot,vr:side*.13,side}));
    if(combo>=3)showMsg($("#frMsg"),t("🔥 كومبو ×","🔥 Combo ×")+combo+"! +"+gained,true);
    hudUp();
  });
  fruits=fruits.filter(f=>!f.sliced);
}
function step(dt){
  frame++;elapsed+=dt/60;timeLeft-=dt/60;
  const nl=1+Math.floor(elapsed/20);
  if(nl>level){level=nl;sfx.power();
    showMsg($("#frMsg"),t("⚡ المستوى ","⚡ Level ")+level+t(" — فاكهة أسرع!"," — faster fruit!"),true)}
  if(timeLeft<=0){timeLeft=0;hudUp();return gameOver("time")}
  if(comboT>0){comboT-=dt;if(comboT<=0){combo=0;hudUp()}}
  spawnT-=dt;
  if(spawnT<=0){spawnT=Math.max(30,64-level*7)+Math.random()*26;spawn()}
  const kb={x:blade.x,y:blade.y};
  if(keys.ArrowLeft)blade.x-=9*dt;if(keys.ArrowRight)blade.x+=9*dt;
  if(keys.ArrowUp)blade.y-=9*dt;if(keys.ArrowDown)blade.y+=9*dt;
  blade.x=clamp(blade.x,8,W-8);blade.y=clamp(blade.y,8,H-8);
  if(keys[" "]&&(blade.x!==kb.x||blade.y!==kb.y)){
    sliceAt(kb,blade);
    trail.push({x:blade.x,y:blade.y,life:1});
  }
  for(let i=fruits.length-1;i>=0;i--){const f=fruits[i];
    f.vy+=.27*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.rot+=f.vr*dt;
    if(f.x<f.r){f.x=f.r;f.vx=Math.abs(f.vx)}
    if(f.x>W-f.r){f.x=W-f.r;f.vx=-Math.abs(f.vx)}
    if(f.y>H+52){
      fruits.splice(i,1);
      if(f.kind>=0&&state==="play"){
        lives--;combo=0;shake=8;sfx.hurt();hudUp();
        showMsg($("#frMsg"),t("سقطت فاكهة! بقي ","Fruit dropped! Lives left: ")+lives,false);
        if(lives<=0)return gameOver("miss");
      }
    }
  }
  halves.forEach(h=>{h.vy+=.3*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.rot+=h.vr*dt});
  halves=halves.filter(h=>h.y<H+60);
  splats.forEach(s=>s.life-=.016*dt);splats=splats.filter(s=>s.life>0);
  trail.forEach(p=>p.life-=.09*dt);trail=trail.filter(p=>p.life>0);
  if(frame%12===0)hudUp();
}
function drawFruit(f){
  x.save();x.translate(f.x,f.y);x.rotate(f.rot);
  x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.ellipse(3,f.r*.92,f.r*.82,7,0,0,7);x.fill();
  if(f.kind<0){
    const g=x.createRadialGradient(-8,-9,2,0,0,f.r+4);
    g.addColorStop(0,"#6b7280");g.addColorStop(.55,"#1f2937");g.addColorStop(1,"#030712");
    x.fillStyle=g;x.shadowColor="#ef4444";x.shadowBlur=14;
    x.beginPath();x.arc(0,0,f.r,0,7);x.fill();x.shadowBlur=0;
    x.fillStyle="#9ca3af";rr(x,-7,-f.r-8,14,11,3);x.fill();
    x.strokeStyle="#d6a94f";x.lineWidth=3;x.beginPath();
    x.moveTo(0,-f.r-8);x.quadraticCurveTo(11,-f.r-20,19,-f.r-15);x.stroke();
    const sp=4+Math.random()*5;
    x.fillStyle="#fde047";x.shadowColor="#f59e0b";x.shadowBlur=16;
    x.beginPath();x.arc(20,-f.r-15,sp,0,7);x.fill();x.shadowBlur=0;
    x.font="900 19px Cairo,sans-serif";x.textAlign="center";x.fillStyle="#f8fafc";
    x.fillText("💣",0,7);
  }else{
    const k=KINDS[f.kind];
    const g=x.createRadialGradient(-f.r*.38,-f.r*.42,2,0,0,f.r*1.18);
    g.addColorStop(0,k.c1);g.addColorStop(1,k.c2);
    x.fillStyle=g;x.shadowColor=k.c2;x.shadowBlur=12;
    x.beginPath();
    if(k.name==="lemon")x.ellipse(0,0,f.r*1.16,f.r*.82,0,0,7);
    else x.arc(0,0,f.r,0,7);
    x.fill();x.shadowBlur=0;
    if(k.name==="melon"){x.strokeStyle="rgba(20,83,45,.75)";x.lineWidth=5;
      [-.55,-.2,.2,.55].forEach(o=>{x.beginPath();
        x.ellipse(o*f.r,0,f.r*.2,f.r*.94,0,-1.2,1.2);x.stroke()})}
    if(k.name==="orange"){x.fillStyle="rgba(154,52,18,.5)";
      for(let i=0;i<12;i++){x.beginPath();
        x.arc(((i*37)%41)-20,((i*53)%41)-20,1.8,0,7);x.fill()}}
    x.strokeStyle="#78350f";x.lineWidth=4;x.lineCap="round";
    x.beginPath();x.moveTo(0,-f.r+3);x.quadraticCurveTo(3,-f.r-9,9,-f.r-12);x.stroke();
    x.fillStyle="#22c55e";x.beginPath();
    x.ellipse(15,-f.r-8,12,6,-.55,0,7);x.fill();
    x.fillStyle="rgba(255,255,255,.55)";
    x.beginPath();x.ellipse(-f.r*.36,-f.r*.42,f.r*.24,f.r*.13,-.65,0,7);x.fill();
  }
  x.restore();
}
function draw(){
  x.save();if(shake>0){x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
    shake*=.86;if(shake<.4)shake=0}
  const g=x.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#2b1408");g.addColorStop(.55,"#4a2410");g.addColorStop(1,"#1c0d05");
  x.fillStyle=g;x.fillRect(0,0,W,H);
  const glow=x.createRadialGradient(W/2,150,10,W/2,150,330);
  glow.addColorStop(0,"rgba(245,196,81,.34)");glow.addColorStop(1,"rgba(245,196,81,0)");
  x.fillStyle=glow;x.fillRect(0,0,W,H);
  for(let i=0;i<7;i++){const bx=18+i*74;
    x.fillStyle=i%2?"rgba(101,163,13,.34)":"rgba(77,124,15,.42)";
    rr(x,bx,-10,15,H-58,7);x.fill();
    x.fillStyle="rgba(0,0,0,.3)";
    for(let j=0;j<6;j++)x.fillRect(bx,54+j*76,15,4);}
  x.fillStyle="#713f12";x.fillRect(0,H-48,W,48);
  x.fillStyle="#92400e";for(let i=0;i<8;i++)x.fillRect(i*64,H-48,58,48);
  x.strokeStyle="rgba(0,0,0,.4)";x.lineWidth=2;
  for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*64,H-48);x.lineTo(i*64,H);x.stroke()}
  splats.forEach(s=>{x.globalAlpha=Math.max(0,s.life)*.55;x.fillStyle=s.color;
    x.beginPath();x.arc(s.x,s.y,s.r,0,7);x.fill();
    x.beginPath();x.arc(s.x+s.r*.8,s.y+8,s.r*.34,0,7);x.fill()});
  x.globalAlpha=1;
  halves.forEach(h=>{const k=KINDS[h.kind];
    x.save();x.translate(h.x,h.y);x.rotate(h.rot);
    x.fillStyle=k.c2;x.beginPath();
    x.arc(0,0,h.r,h.side>0?-Math.PI/2:Math.PI/2,h.side>0?Math.PI/2:Math.PI*1.5);
    x.closePath();x.fill();
    x.fillStyle=k.inner;x.beginPath();
    x.arc(0,0,h.r*.82,h.side>0?-Math.PI/2:Math.PI/2,h.side>0?Math.PI/2:Math.PI*1.5);
    x.closePath();x.fill();
    x.fillStyle="rgba(0,0,0,.55)";
    for(let i=0;i<5;i++){x.beginPath();
      x.arc(h.side*(6+(i*13)%17),-15+i*8,2.2,0,7);x.fill()}
    x.restore()});
  fruits.forEach(drawFruit);
  if(trail.length>1){
    x.lineCap="round";x.lineJoin="round";
    for(let i=1;i<trail.length;i++){
      x.strokeStyle=`rgba(186,230,253,${trail[i].life*.85})`;
      x.lineWidth=2+trail[i].life*7;x.shadowColor="#38bdf8";x.shadowBlur=14;
      x.beginPath();x.moveTo(trail[i-1].x,trail[i-1].y);
      x.lineTo(trail[i].x,trail[i].y);x.stroke();
    }
    x.shadowBlur=0;
  }
  if(state==="play"){
    x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=2;
    x.beginPath();x.arc(blade.x,blade.y,11,0,7);x.stroke();
    x.fillStyle="#e0f2fe";x.beginPath();x.arc(blade.x,blade.y,3,0,7);x.fill();
  }
  drawParticles(x,parts);
  if(flash>0){x.fillStyle=`rgba(255,190,80,${flash/26})`;x.fillRect(0,0,W,H);flash--}
  if(state==="idle"||state==="pause")
    overlay(x,W,H,state==="pause"?t("إيقاف مؤقت ⏸","Paused ⏸"):t("تقطيع الفاكهة 🍉","Fruit Slice 🍉"));
  x.restore();
}
function loop(now){
  if(cv._ts===now)return;cv._ts=now;
  if(state!=="play"){draw();return}
  const dt=Math.min(2.2,(now-last)/16.7||1);last=now;
  if(isActive("fruit"))step(dt);
  draw();if(state==="play")requestAnimationFrame(loop);
}
cv.addEventListener("pointerdown",e=>{pointerDown=true;
  blade=canvasPos(cv,e,W,H);bladePrev={...blade};trail.push({...blade,life:1})});
cv.addEventListener("pointermove",e=>{
  const p=canvasPos(cv,e,W,H);
  if(pointerDown&&bladePrev)sliceAt(bladePrev,p);
  blade=p;bladePrev={...p};
  if(pointerDown)trail.push({...p,life:1});
});
["pointerup","pointerleave","pointercancel"].forEach(ev=>
  cv.addEventListener(ev,()=>{pointerDown=false;bladePrev=null}));
document.addEventListener("keydown",e=>{if(!isActive("fruit"))return;keys[e.key]=true;
  if(e.key.startsWith("Arrow")||e.key===" ")e.preventDefault()});
document.addEventListener("keyup",e=>keys[e.key]=false);
$("#frStart").addEventListener("click",start);
pauseWire("frPause",()=>state,v=>state=v,draw,loop);
hudUp();draw();
})();

/* ================= BUBBLE SHOOTER ================= */
(function(){
const cv=$("#bbCanvas"),x=cv.getContext("2d"),W=480,H=560,R=20,COLS=12,ROWS=17;
const PALETTE=[
  {c1:"#fda4af",c2:"#e11d48",sym:"♥"},
  {c1:"#93c5fd",c2:"#2563eb",sym:"◆"},
  {c1:"#86efac",c2:"#16a34a",sym:"●"},
  {c1:"#fde68a",c2:"#d97706",sym:"★"},
  {c1:"#d8b4fe",c2:"#9333ea",sym:"⬟"},
  {c1:"#67e8f9",c2:"#0891b2",sym:"▲"}];
const SHOOT={x:W/2,y:H-52};
let state="idle",score=0,level=1,best=store.get("rozsh-bubble-best",0);
let grid=[],parts=[],falling=[],proj=null,angle=0,current=0,next=1;
let frame=0,last=0,shake=0,offsetY=0,shotsLeft=6,keys={},colorCount=4;
const colsInRow=r=>r%2?COLS-1:COLS;
const cellPos=(r,c)=>({x:R+c*R*2+(r%2?R:0),y:R+offsetY+r*R*1.72});
function neighbors(r,c){
  const dirs=r%2?[[-1,0],[-1,1],[0,-1],[0,1],[1,0],[1,1]]
                :[[-1,-1],[-1,0],[0,-1],[0,1],[1,-1],[1,0]];
  return dirs.map(([dr,dc])=>[r+dr,c+dc])
    .filter(([nr,nc])=>nr>=0&&nr<ROWS&&nc>=0&&nc<colsInRow(nr));
}
function hudUp(){$("#bbScore").textContent=score;$("#bbLevel").textContent=level;
  $("#bbShots").textContent=shotsLeft;$("#bbBest").textContent=best}
function randColor(){
  const present=new Set();
  grid.forEach(row=>row.forEach(v=>{if(v>=0)present.add(v)}));
  const pool=[...present].filter(v=>v<colorCount);
  if(pool.length&&Math.random()<.82)return pool[Math.floor(Math.random()*pool.length)];
  return Math.floor(Math.random()*colorCount);
}
function buildLevel(){
  colorCount=Math.min(4+Math.floor((level-1)/1),6);
  if(level===1)colorCount=4;else if(level===2)colorCount=5;else colorCount=6;
  grid=Array.from({length:ROWS},(_,r)=>Array(colsInRow(r)).fill(-1));
  const startRows=Math.min(5+level,8);
  for(let r=0;r<startRows;r++)for(let c=0;c<colsInRow(r);c++){
    if(r>2&&Math.random()<.14)continue;
    grid[r][c]=Math.floor(Math.random()*colorCount);
  }
  offsetY=0;shotsLeft=6;proj=null;falling=[];
  current=Math.floor(Math.random()*colorCount);
  next=Math.floor(Math.random()*colorCount);
}
function start(){score=0;level=1;parts=[];angle=0;buildLevel();state="play";hudUp();
  showMsg($("#bbMsg"),t("صوّب وطابِق 3 فقاعات 🫧","Aim and match 3 bubbles 🫧"),true);
  last=performance.now();loop(last)}
function gameOver(){state="over";
  if(score>best){best=score;store.set("rozsh-bubble-best",best)}
  hudUp();sfx.lose();
  showMsg($("#bbMsg"),t("وصلت الفقاعات إلى الأسفل! نقاطك ","The bubbles reached the bottom! Score ")+score+
    t(" — اضغط ابدأ اللعب مجددًا."," — press Start game again."),false)}
function boardEmpty(){return grid.every(row=>row.every(v=>v<0))}
function checkLose(){
  for(let r=0;r<ROWS;r++)for(let c=0;c<colsInRow(r);c++)
    if(grid[r][c]>=0&&cellPos(r,c).y+R>SHOOT.y-58)return true;
  return false;
}
function fire(){
  if(state!=="play"||proj||!isActive("bubble"))return;
  proj={x:SHOOT.x+Math.sin(angle)*38,y:SHOOT.y-Math.cos(angle)*38,
    vx:Math.sin(angle)*11.5,vy:-Math.cos(angle)*11.5,color:current};
  current=next;next=randColor();sfx.shoot();
  particles(parts,proj.x,proj.y,PALETTE[proj.color].c2,8,1.8);
}
function snapAndResolve(){
  let bestCell=null,bestD=1e9;
  for(let r=0;r<ROWS;r++)for(let c=0;c<colsInRow(r);c++){
    if(grid[r][c]>=0)continue;
    const p=cellPos(r,c),d=Math.hypot(p.x-proj.x,p.y-proj.y);
    const anchored=r===0||neighbors(r,c).some(([nr,nc])=>grid[nr][nc]>=0);
    if(anchored&&d<bestD){bestD=d;bestCell=[r,c]}
  }
  if(!bestCell){proj=null;return}
  const [r,c]=bestCell,color=proj.color;
  grid[r][c]=color;proj=null;sfx.hit();
  const seen=new Set([r+","+c]),stack=[[r,c]],group=[];
  while(stack.length){
    const [cr,cc]=stack.pop();group.push([cr,cc]);
    neighbors(cr,cc).forEach(([nr,nc])=>{
      const key=nr+","+nc;
      if(!seen.has(key)&&grid[nr][nc]===color){seen.add(key);stack.push([nr,nc])}
    });
  }
  let popped=0;
  if(group.length>=3){
    popped=group.length;
    group.forEach(([gr,gc])=>{const p=cellPos(gr,gc);
      particles(parts,p.x,p.y,PALETTE[color].c2,13,2.8);grid[gr][gc]=-1});
    score+=popped*20;sfx.pop(Math.min(popped,7));
    const attached=new Set(),queue=[];
    for(let cc=0;cc<colsInRow(0);cc++)if(grid[0][cc]>=0){
      attached.add("0,"+cc);queue.push([0,cc])}
    while(queue.length){
      const [cr,cc]=queue.pop();
      neighbors(cr,cc).forEach(([nr,nc])=>{
        const key=nr+","+nc;
        if(grid[nr][nc]>=0&&!attached.has(key)){attached.add(key);queue.push([nr,nc])}
      });
    }
    let dropped=0;
    for(let rr2=0;rr2<ROWS;rr2++)for(let cc=0;cc<colsInRow(rr2);cc++){
      if(grid[rr2][cc]>=0&&!attached.has(rr2+","+cc)){
        const p=cellPos(rr2,cc);
        falling.push({x:p.x,y:p.y,vy:1.5,vx:(Math.random()-.5)*2,color:grid[rr2][cc]});
        grid[rr2][cc]=-1;dropped++;
      }
    }
    if(dropped){score+=dropped*30;sfx.power();
      showMsg($("#bbMsg"),t("🎉 أسقطت ","🎉 Dropped ")+dropped+
        t(" فقاعة منفصلة!"," detached bubbles!"),true)}
    else showMsg($("#bbMsg"),t("انفجرت ","Popped ")+popped+t(" فقاعات! +"," bubbles! +")+(popped*20),true);
  }
  shotsLeft--;
  if(boardEmpty()){
    score+=400*level;sfx.win();level++;buildLevel();hudUp();
    showMsg($("#bbMsg"),t("🏆 نظّفت اللوحة! المستوى ","🏆 Board cleared! Level ")+level,true);
    particles(parts,W/2,190,"#f5c451",60,4.4);
    return;
  }
  if(shotsLeft<=0){
    shotsLeft=6;offsetY+=R*.92;shake=6;sfx.hurt();
    showMsg($("#bbMsg"),t("⬇️ نزل السقف! أسرع!","⬇️ The ceiling dropped! Hurry!"),false);
  }
  hudUp();
  if(checkLose())gameOver();
}
function step(dt){
  frame++;
  if(keys.ArrowLeft||keys.left)angle=clamp(angle-.032*dt,-1.25,1.25);
  if(keys.ArrowRight||keys.right)angle=clamp(angle+.032*dt,-1.25,1.25);
  if(proj){
    proj.x+=proj.vx*dt;proj.y+=proj.vy*dt;
    if(proj.x<R){proj.x=R;proj.vx=Math.abs(proj.vx);sfx.hit()}
    if(proj.x>W-R){proj.x=W-R;proj.vx=-Math.abs(proj.vx);sfx.hit()}
    let hit=proj.y<=R+offsetY;
    if(!hit)outer:
      for(let r=0;r<ROWS;r++)for(let c=0;c<colsInRow(r);c++){
        if(grid[r][c]<0)continue;
        const p=cellPos(r,c);
        if(Math.hypot(p.x-proj.x,p.y-proj.y)<R*2-5){hit=true;break outer}
      }
    if(hit)snapAndResolve();
  }
  falling.forEach(f=>{f.vy+=.34*dt;f.x+=f.vx*dt;f.y+=f.vy*dt});
  falling=falling.filter(f=>f.y<H+40);
}
function drawBubble(cx,cy,color,rad){
  const p=PALETTE[color];
  const g=x.createRadialGradient(cx-rad*.38,cy-rad*.42,2,cx,cy,rad*1.12);
  g.addColorStop(0,"#ffffff");g.addColorStop(.28,p.c1);g.addColorStop(1,p.c2);
  x.fillStyle=g;x.shadowColor=p.c2;x.shadowBlur=9;
  x.beginPath();x.arc(cx,cy,rad,0,7);x.fill();x.shadowBlur=0;
  x.strokeStyle="rgba(255,255,255,.5)";x.lineWidth=1.6;
  x.beginPath();x.arc(cx,cy,rad-1.4,0,7);x.stroke();
  x.fillStyle="rgba(255,255,255,.9)";x.font="900 "+Math.round(rad*.82)+"px Cairo,sans-serif";
  x.textAlign="center";x.fillText(p.sym,cx,cy+rad*.3);
  x.fillStyle="rgba(255,255,255,.75)";
  x.beginPath();x.ellipse(cx-rad*.4,cy-rad*.48,rad*.26,rad*.14,-.65,0,7);x.fill();
}
function draw(){
  x.save();if(shake>0){x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
    shake*=.86;if(shake<.4)shake=0}
  const g=x.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#171233");g.addColorStop(.6,"#1e1b4b");g.addColorStop(1,"#0b0a18");
  x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0;i<46;i++){x.globalAlpha=.2+((i*37)%10)/16;x.fillStyle="#fff";
    x.fillRect((i*113)%W,(i*197)%H,2,2)}
  x.globalAlpha=1;
  const cg=x.createLinearGradient(0,0,W,0);
  cg.addColorStop(0,"#7c3aed");cg.addColorStop(.5,"#ec4899");cg.addColorStop(1,"#06b6d4");
  x.fillStyle=cg;rr(x,-6,-8,W+12,20+offsetY,9);x.fill();
  x.strokeStyle="rgba(239,68,68,.65)";x.setLineDash([9,8]);x.lineWidth=2.4;
  x.beginPath();x.moveTo(8,SHOOT.y-58);x.lineTo(W-8,SHOOT.y-58);x.stroke();x.setLineDash([]);
  for(let r=0;r<ROWS;r++)for(let c=0;c<colsInRow(r);c++){
    if(grid[r][c]<0)continue;
    const p=cellPos(r,c);drawBubble(p.x,p.y,grid[r][c],R-1.5);
  }
  falling.forEach(f=>drawBubble(f.x,f.y,f.color,R-1.5));
  if(state==="play"&&!proj){
    let px=SHOOT.x+Math.sin(angle)*42,py=SHOOT.y-Math.cos(angle)*42;
    let vx=Math.sin(angle),vy=-Math.cos(angle);
    x.fillStyle="rgba(255,255,255,.85)";
    for(let i=0;i<26;i++){
      px+=vx*17;py+=vy*17;
      if(px<R){px=R;vx=Math.abs(vx)}if(px>W-R){px=W-R;vx=-Math.abs(vx)}
      if(py<26)break;
      x.globalAlpha=.9-i*.03;
      x.beginPath();x.arc(px,py,3.6,0,7);x.fill();
    }
    x.globalAlpha=1;
  }
  if(proj)drawBubble(proj.x,proj.y,proj.color,R-1.5);
  x.save();x.translate(SHOOT.x,SHOOT.y);
  const bg=x.createRadialGradient(-8,-10,3,0,0,42);
  bg.addColorStop(0,"#e0e7ff");bg.addColorStop(.5,"#6366f1");bg.addColorStop(1,"#312e81");
  x.fillStyle=bg;x.shadowColor="#818cf8";x.shadowBlur=18;
  x.beginPath();x.arc(0,34,40,Math.PI,0);x.closePath();x.fill();x.shadowBlur=0;
  x.save();x.rotate(angle);
  const barrel=x.createLinearGradient(-10,0,10,0);
  barrel.addColorStop(0,"#475569");barrel.addColorStop(.5,"#e2e8f0");barrel.addColorStop(1,"#334155");
  x.fillStyle=barrel;rr(x,-10,-46,20,46,8);x.fill();
  x.fillStyle="#f5c451";rr(x,-13,-50,26,11,5);x.fill();
  x.restore();
  x.restore();
  if(state!=="over")drawBubble(SHOOT.x,SHOOT.y-6,current,R+1);
  x.fillStyle="rgba(255,255,255,.14)";rr(x,W-96,H-76,82,62,14);x.fill();
  x.fillStyle="#d8d2ff";x.font="900 13px Cairo,sans-serif";x.textAlign="center";
  x.fillText(t("التالي","Next"),W-55,H-56);
  drawBubble(W-55,H-32,next,R-4);
  drawParticles(x,parts);
  if(state==="idle"||state==="pause")
    overlay(x,W,H,state==="pause"?t("إيقاف مؤقت ⏸","Paused ⏸"):t("فقاعات ملونة 🫧","Bubble Shooter 🫧"));
  x.restore();
}
function loop(now){
  if(cv._ts===now)return;cv._ts=now;
  if(state!=="play"){draw();return}
  const dt=Math.min(2.2,(now-last)/16.7||1);last=now;
  if(isActive("bubble"))step(dt);
  draw();if(state==="play")requestAnimationFrame(loop);
}
function aimAt(e){const p=canvasPos(cv,e,W,H);
  angle=clamp(Math.atan2(p.x-SHOOT.x,SHOOT.y-p.y),-1.25,1.25)}
cv.addEventListener("pointermove",e=>{aimAt(e);if(state!=="play")draw()});
cv.addEventListener("pointerdown",e=>{aimAt(e);fire()});
document.addEventListener("keydown",e=>{if(!isActive("bubble"))return;keys[e.key]=true;
  if(e.key.startsWith("Arrow")||e.key===" ")e.preventDefault();
  if((e.key===" "||e.key==="ArrowUp")&&!e.repeat)fire()});
document.addEventListener("keyup",e=>keys[e.key]=false);
holdBtn("bbLeft",keys,"left");holdBtn("bbRight",keys,"right");
document.getElementById("bbFire").addEventListener("click",fire);
$("#bbStart").addEventListener("click",start);
pauseWire("bbPause",()=>state,v=>state=v,draw,loop);
buildLevel();hudUp();draw();
})();

/* ================= TANK BATTLE ================= */
(function(){
const cv=$("#tkCanvas"),x=cv.getContext("2d"),W=480,H=480;
const WALLS=[
  {x:96,y:96,w:72,h:28},{x:312,y:96,w:72,h:28},
  {x:96,y:356,w:72,h:28},{x:312,y:356,w:72,h:28},
  {x:226,y:176,w:28,h:128},{x:56,y:226,w:96,h:28},{x:328,y:226,w:96,h:28}];
let state="idle",score=0,wave=1,lives=3,bombs=1,best=store.get("rozsh-tank-best",0);
let player=null,enemies=[],bullets=[],ebullets=[],parts=[],powers=[],tracks=[];
let keys={},frame=0,last=0,shake=0,spawnLeft=0,spawnT=0,waveWait=0,rapidT=0,shieldT=0;
let mouse={x:W/2,y:80,down:false},drag=null;
function hudUp(){$("#tkScore").textContent=score;$("#tkLevel").textContent=wave;
  $("#tkLives").textContent="❤".repeat(Math.max(0,lives))||"—";
  $("#tkBombs").textContent="💣×"+bombs;$("#tkBest").textContent=best}
function startWave(){
  spawnLeft=3+wave*2;spawnT=20;waveWait=0;
  showMsg($("#tkMsg"),t("الموجة ","Wave ")+wave+t(" — دمّر كل الدبابات!"," — destroy every tank!"),true);
}
function start(){score=0;wave=1;lives=3;bombs=1;rapidT=0;shieldT=0;
  player={x:W/2,y:H-64,angle:-Math.PI/2,turret:-Math.PI/2,cool:0,invuln:0};
  enemies=[];bullets=[];ebullets=[];parts=[];powers=[];tracks=[];
  state="play";hudUp();startWave();last=performance.now();loop(last)}
function gameOver(){state="over";
  if(score>best){best=score;store.set("rozsh-tank-best",best)}
  hudUp();sfx.lose();sfx.boom();
  showMsg($("#tkMsg"),t("دُمرت دبابتك في الموجة ","Your tank was destroyed on wave ")+wave+
    t("! نقاطك ","! Score ")+score+t(" — اضغط ابدأ المعركة مجددًا."," — press Start battle again."),false)}
function collideWalls(o,r){
  WALLS.forEach(w=>{
    const nx=clamp(o.x,w.x,w.x+w.w),ny=clamp(o.y,w.y,w.y+w.h);
    const dx=o.x-nx,dy=o.y-ny,d=Math.hypot(dx,dy);
    if(d<r){
      if(d<.01){o.y=w.y-r;return}
      o.x=nx+dx/d*r;o.y=ny+dy/d*r;
    }
  });
  o.x=clamp(o.x,r+4,W-r-4);o.y=clamp(o.y,r+4,H-r-4);
}
function lineBlocked(x1,y1,x2,y2){
  for(let k=.08;k<.96;k+=.08){
    const px=lerp(x1,x2,k),py=lerp(y1,y2,k);
    if(WALLS.some(w=>px>w.x&&px<w.x+w.w&&py>w.y&&py<w.y+w.h))return true;
  }
  return false;
}
function spawnEnemy(){
  const spots=[[44,44],[W-44,44],[44,H-44],[W-44,H-44],[W/2,42]];
  const s=spots[Math.floor(Math.random()*spots.length)];
  const kind=Math.random()<.22?"fast":Math.random()<.24+wave*.012?"heavy":"normal";
  const hp=kind==="heavy"?7+wave:kind==="fast"?2:3+Math.floor(wave/2);
  enemies.push({x:s[0],y:s[1],angle:Math.PI/2,turret:Math.PI/2,kind,hp,maxhp:hp,
    sp:kind==="fast"?1.75:kind==="heavy"?.72:1.12,cool:70+Math.random()*80,
    strafe:Math.random()<.5?-1:1,strafeT:0});
  particles(parts,s[0],s[1],"#f97316",16,2.6);
}
function hurtPlayer(){
  if(player.invuln>0)return;
  if(shieldT>0){shieldT=0;player.invuln=90;sfx.hurt();
    particles(parts,player.x,player.y,"#22d3ee",24,3.2);return}
  lives--;player.invuln=130;shake=12;sfx.boom();hudUp();
  particles(parts,player.x,player.y,"#f97316",38,4.2);
  if(lives<=0)return gameOver();
  showMsg($("#tkMsg"),t("أُصبت! بقي ","Hit! Lives left: ")+lives,false);
}
function useBomb(){
  if(state!=="play"||bombs<=0||!isActive("tank"))return;
  if(!enemies.length){showMsg($("#tkMsg"),t("لا أعداء على الساحة الآن.","No enemies on the field right now."),false);return}
  bombs--;shake=16;sfx.boom();hudUp();
  enemies.forEach(e=>{score+=e.kind==="heavy"?220:e.kind==="fast"?130:160;
    particles(parts,e.x,e.y,"#f97316",42,4.6);
    particles(parts,e.x,e.y,"#facc15",24,3.4)});
  enemies=[];ebullets=[];
  showMsg($("#tkMsg"),t("💥 انفجار شامل! نُظفت الساحة.","💥 Massive blast! Arena cleared."),true);
  hudUp();
}
function step(dt){
  frame++;
  if(spawnLeft>0&&enemies.length<5){spawnT-=dt;
    if(spawnT<=0){spawnT=64;spawnEnemy();spawnLeft--}}
  let mx=0,my=0;
  if(keys.ArrowLeft||keys.a)mx-=1;if(keys.ArrowRight||keys.d)mx+=1;
  if(keys.ArrowUp||keys.w)my-=1;if(keys.ArrowDown||keys.s)my+=1;
  if(drag){
    const dx=drag.x-player.x,dy=drag.y-player.y,d=Math.hypot(dx,dy);
    if(d>16){mx=dx/d;my=dy/d}
  }
  if(mx||my){
    const len=Math.hypot(mx,my),sp=3.1*dt;
    player.x+=mx/len*sp;player.y+=my/len*sp;
    player.angle=Math.atan2(my,mx);
    if(frame%5===0)tracks.push({x:player.x,y:player.y,a:player.angle,life:1});
  }
  collideWalls(player,22);
  if(drag&&enemies.length){
    let near=null,nd=1e9;
    enemies.forEach(e=>{const d=Math.hypot(e.x-player.x,e.y-player.y);
      if(d<nd){nd=d;near=e}});
    if(near)player.turret=Math.atan2(near.y-player.y,near.x-player.x);
  }else if(!drag){
    player.turret=Math.atan2(mouse.y-player.y,mouse.x-player.x);
  }
  if(player.cool>0)player.cool-=dt;
  if(rapidT>0)rapidT-=dt;if(shieldT>0)shieldT-=dt;
  if(player.invuln>0)player.invuln-=dt;
  const firing=mouse.down||keys[" "]||keys.fire||(drag&&enemies.length);
  if(firing&&player.cool<=0){
    player.cool=rapidT>0?11:23;
    bullets.push({x:player.x+Math.cos(player.turret)*34,
      y:player.y+Math.sin(player.turret)*34,
      vx:Math.cos(player.turret)*8.6,vy:Math.sin(player.turret)*8.6});
    sfx.shoot();
    particles(parts,player.x+Math.cos(player.turret)*38,
      player.y+Math.sin(player.turret)*38,"#fde68a",5,1.8);
  }
  enemies.forEach(e=>{
    const dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy);
    e.turret=Math.atan2(dy,dx);
    e.strafeT-=dt;
    if(e.strafeT<=0){e.strafeT=90+Math.random()*110;if(Math.random()<.5)e.strafe*=-1}
    let vx=0,vy=0;
    if(d>168){vx=dx/d;vy=dy/d}
    else if(d<104){vx=-dx/d*.7;vy=-dy/d*.7}
    vx+=-dy/d*e.strafe*.55;vy+=dx/d*e.strafe*.55;
    const len=Math.hypot(vx,vy)||1;
    e.x+=vx/len*e.sp*dt;e.y+=vy/len*e.sp*dt;
    e.angle=Math.atan2(vy,vx);
    collideWalls(e,21);
    if(frame%7===0)tracks.push({x:e.x,y:e.y,a:e.angle,life:.7});
    e.cool-=dt;
    if(e.cool<=0&&d<360&&!lineBlocked(e.x,e.y,player.x,player.y)){
      e.cool=(e.kind==="heavy"?118:e.kind==="fast"?82:98)-Math.min(30,wave*3)+Math.random()*36;
      ebullets.push({x:e.x+Math.cos(e.turret)*32,y:e.y+Math.sin(e.turret)*32,
        vx:Math.cos(e.turret)*(e.kind==="heavy"?4.4:5.2),
        vy:Math.sin(e.turret)*(e.kind==="heavy"?4.4:5.2),heavy:e.kind==="heavy"});
      sfx.shoot();
    }
    if(d<43)hurtPlayer();
  });
  const moveBullets=(list,isEnemy)=>{
    for(let i=list.length-1;i>=0;i--){const b=list[i];
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      let dead=b.x<4||b.x>W-4||b.y<4||b.y>H-4||
        WALLS.some(w=>b.x>w.x&&b.x<w.x+w.w&&b.y>w.y&&b.y<w.y+w.h);
      if(dead)particles(parts,b.x,b.y,"#d6d3d1",6,1.8);
      if(!dead&&isEnemy&&Math.hypot(b.x-player.x,b.y-player.y)<23){
        dead=true;hurtPlayer();
      }
      if(!dead&&!isEnemy){
        for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];
          if(Math.hypot(b.x-e.x,b.y-e.y)<23){
            dead=true;e.hp--;sfx.hit();
            particles(parts,b.x,b.y,"#f5c451",10,2.4);
            if(e.hp<=0){
              score+=e.kind==="heavy"?220:e.kind==="fast"?130:160;
              sfx.boom();shake=Math.max(shake,7);
              particles(parts,e.x,e.y,"#f97316",36,4);
              particles(parts,e.x,e.y,"#78716c",20,2.6);
              if(Math.random()<.3)powers.push({x:e.x,y:e.y,
                kind:["rapid","shield","life","bomb"][Math.floor(Math.random()*4)]});
              enemies.splice(j,1);hudUp();
            }
            break;
          }
        }
      }
      if(dead)list.splice(i,1);
    }
  };
  moveBullets(bullets,false);
  moveBullets(ebullets,true);
  for(let i=powers.length-1;i>=0;i--){const p=powers[i];
    if(Math.hypot(p.x-player.x,p.y-player.y)<36){
      sfx.power();
      if(p.kind==="rapid")rapidT=520;
      if(p.kind==="shield")shieldT=900;
      if(p.kind==="life")lives=Math.min(6,lives+1);
      if(p.kind==="bomb")bombs++;
      showMsg($("#tkMsg"),
        p.kind==="rapid"?t("⚡ إطلاق سريع!","⚡ Rapid fire!"):
        p.kind==="shield"?t("🛡️ درع مفعّل!","🛡️ Shield up!"):
        p.kind==="life"?t("♥ حياة إضافية!","♥ Extra life!"):
        t("💣 قنبلة إضافية!","💣 Extra bomb!"),true);
      powers.splice(i,1);hudUp();
    }
  }
  tracks.forEach(tr=>tr.life-=.008*dt);
  tracks=tracks.filter(tr=>tr.life>0);
  if(state==="play"&&spawnLeft===0&&!enemies.length){
    waveWait+=dt;
    if(waveWait===dt){score+=200*wave;if(wave%2===0)bombs++;sfx.win();hudUp();
      showMsg($("#tkMsg"),t("🎉 أُبيدت الموجة ","🎉 Wave ")+wave+
        t("! الموجة التالية قادمة…"," wiped out! Next wave incoming…"),true)}
    if(waveWait>130){wave++;hudUp();startWave()}
  }
}
function drawTank(o,c1,c2,isPlayer){
  x.save();x.translate(o.x,o.y);
  x.fillStyle="rgba(0,0,0,.32)";x.beginPath();x.ellipse(2,6,27,20,0,0,7);x.fill();
  x.save();x.rotate(o.angle);
  x.fillStyle="#292524";
  rr(x,-22,-24,44,13,6);x.fill();rr(x,-22,11,44,13,6);x.fill();
  x.fillStyle="#57534e";
  for(let i=0;i<5;i++){x.fillRect(-19+i*9,-23,4,11);x.fillRect(-19+i*9,12,4,11)}
  const hg=x.createLinearGradient(0,-17,0,17);
  hg.addColorStop(0,c1);hg.addColorStop(1,c2);
  x.fillStyle=hg;x.shadowColor=c2;x.shadowBlur=isPlayer?13:7;
  rr(x,-23,-16,46,32,9);x.fill();x.shadowBlur=0;
  x.fillStyle="rgba(255,255,255,.28)";rr(x,-19,-13,30,8,4);x.fill();
  x.restore();
  x.save();x.rotate(o.turret);
  x.fillStyle="#1c1917";rr(x,10,-4,30,8,4);x.fill();
  x.fillStyle=c2;rr(x,34,-5.5,9,11,3);x.fill();
  const tg=x.createRadialGradient(-5,-6,2,0,0,19);
  tg.addColorStop(0,c1);tg.addColorStop(1,c2);
  x.fillStyle=tg;x.beginPath();x.arc(0,0,16,0,7);x.fill();
  x.fillStyle="rgba(255,255,255,.75)";x.beginPath();x.arc(-5,-6,4.5,0,7);x.fill();
  x.restore();
  if(isPlayer&&shieldT>0){
    x.strokeStyle="rgba(103,232,249,.92)";x.lineWidth=3;
    x.shadowColor="#22d3ee";x.shadowBlur=16;
    x.beginPath();x.arc(0,0,36+Math.sin(frame*.18)*2,0,7);x.stroke();x.shadowBlur=0;
  }
  x.restore();
  if(!isPlayer){
    x.fillStyle="rgba(0,0,0,.5)";rr(x,o.x-22,o.y-38,44,6,3);x.fill();
    x.fillStyle=o.hp/o.maxhp>.45?"#4ade80":"#ef4444";
    rr(x,o.x-22,o.y-38,44*clamp(o.hp/o.maxhp,0,1),6,3);x.fill();
  }
}
function draw(){
  x.save();if(shake>0){x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
    shake*=.86;if(shake<.4)shake=0}
  const g=x.createRadialGradient(W/2,H/2,40,W/2,H/2,380);
  g.addColorStop(0,"#4d5b35");g.addColorStop(.62,"#3c4a2a");g.addColorStop(1,"#27331c");
  x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0;i<34;i++){
    x.fillStyle=i%3?"rgba(101,122,62,.5)":"rgba(87,83,58,.55)";
    x.beginPath();x.ellipse((i*137)%W,(i*211)%H,34+(i%5)*13,18+(i%4)*9,i,0,7);x.fill();
  }
  x.strokeStyle="rgba(255,255,255,.06)";x.lineWidth=1;
  for(let i=0;i<=10;i++){x.beginPath();x.moveTo(i*48,0);x.lineTo(i*48,H);x.stroke();
    x.beginPath();x.moveTo(0,i*48);x.lineTo(W,i*48);x.stroke()}
  tracks.forEach(tr=>{x.save();x.translate(tr.x,tr.y);x.rotate(tr.a);
    x.globalAlpha=tr.life*.28;x.fillStyle="#1c2413";
    x.fillRect(-16,-20,32,7);x.fillRect(-16,13,32,7);x.restore()});
  x.globalAlpha=1;
  WALLS.forEach(w=>{
    x.fillStyle="rgba(0,0,0,.35)";rr(x,w.x+4,w.y+6,w.w,w.h,7);x.fill();
    const wg=x.createLinearGradient(w.x,w.y,w.x,w.y+w.h);
    wg.addColorStop(0,"#a8a29e");wg.addColorStop(.45,"#78716c");wg.addColorStop(1,"#44403c");
    x.fillStyle=wg;rr(x,w.x,w.y,w.w,w.h,7);x.fill();
    x.strokeStyle="rgba(0,0,0,.4)";x.lineWidth=2;rr(x,w.x+2,w.y+2,w.w-4,w.h-4,6);x.stroke();
    x.strokeStyle="rgba(255,255,255,.22)";
    const horiz=w.w>w.h;
    for(let i=1;i<(horiz?w.w:w.h)/24;i++){x.beginPath();
      if(horiz){x.moveTo(w.x+i*24,w.y+3);x.lineTo(w.x+i*24,w.y+w.h-3)}
      else{x.moveTo(w.x+3,w.y+i*24);x.lineTo(w.x+w.w-3,w.y+i*24)}
      x.stroke()}
  });
  powers.forEach(p=>{
    const bob=Math.sin(frame*.14+p.x)*3;
    x.fillStyle="rgba(245,196,81,.28)";x.shadowColor="#f5c451";x.shadowBlur=16;
    x.beginPath();x.arc(p.x,p.y+bob,20,0,7);x.fill();x.shadowBlur=0;
    x.font="23px sans-serif";x.textAlign="center";
    x.fillText(p.kind==="rapid"?"⚡":p.kind==="shield"?"🛡️":p.kind==="life"?"♥":"💣",
      p.x,p.y+bob+8);
  });
  enemies.forEach(e=>drawTank(e,
    e.kind==="heavy"?"#fca5a5":e.kind==="fast"?"#fde68a":"#fdba74",
    e.kind==="heavy"?"#7f1d1d":e.kind==="fast"?"#92400e":"#9a3412",false));
  if(player&&!(player.invuln>0&&Math.floor(frame/5)%2))
    drawTank(player,"#93c5fd","#1d4ed8",true);
  bullets.forEach(b=>{x.fillStyle="#fde68a";x.shadowColor="#f59e0b";x.shadowBlur=12;
    x.beginPath();x.arc(b.x,b.y,4.6,0,7);x.fill();x.shadowBlur=0});
  ebullets.forEach(b=>{x.fillStyle="#fb7185";x.shadowColor="#e11d48";x.shadowBlur=12;
    x.beginPath();x.arc(b.x,b.y,b.heavy?6.4:4.6,0,7);x.fill();x.shadowBlur=0});
  drawParticles(x,parts);
  if(state==="idle"||state==="pause")
    overlay(x,W,H,state==="pause"?t("إيقاف مؤقت ⏸","Paused ⏸"):t("معركة الدبابات 🛡️","Tank Battle 🛡️"));
  x.restore();
}
function loop(now){
  if(cv._ts===now)return;cv._ts=now;
  if(state!=="play"){draw();return}
  const dt=Math.min(2.2,(now-last)/16.7||1);last=now;
  if(isActive("tank"))step(dt);
  draw();if(state==="play")requestAnimationFrame(loop);
}
cv.addEventListener("pointermove",e=>{const p=canvasPos(cv,e,W,H);
  mouse.x=p.x;mouse.y=p.y;if(drag)drag=p});
cv.addEventListener("pointerdown",e=>{const p=canvasPos(cv,e,W,H);
  mouse.x=p.x;mouse.y=p.y;
  if(e.pointerType==="touch")drag=p;else mouse.down=true});
["pointerup","pointerleave","pointercancel"].forEach(ev=>
  cv.addEventListener(ev,()=>{mouse.down=false;drag=null}));
document.addEventListener("keydown",e=>{
  if(!isActive("tank"))return;
  keys[e.key]=true;keys[e.key.toLowerCase()]=true;
  if(e.key.startsWith("Arrow")||e.key===" ")e.preventDefault();
  if((e.key==="b"||e.key==="B")&&!e.repeat)useBomb();
});
document.addEventListener("keyup",e=>{keys[e.key]=false;keys[e.key.toLowerCase()]=false});
holdBtn("tkFire",keys,"fire");
document.getElementById("tkBomb").addEventListener("click",useBomb);
$("#tkStart").addEventListener("click",start);
pauseWire("tkPause",()=>state,v=>state=v,draw,loop);
player={x:W/2,y:H-64,angle:-Math.PI/2,turret:-Math.PI/2,cool:0,invuln:0};
hudUp();draw();
})();
})();
