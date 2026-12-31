/* ROZSH games: memory, 2048, snake, tic-tac-toe, sudoku, reaction.
   Loaded after rozsh.js / rozsh-en.js; uses its globals: lang, $, $$, t, L, showMsg.
   Everything runs locally in the browser — no servers, no keys. */
(function(){
"use strict";
const host=$("#panels");
if(!host||$("#panel-memory"))return;

const stat=(id,ar,en)=>`<div class="stat"><b id="${id}">0</b><span>${L(ar,en)}</span></div>`;
const dpad=p=>`<div class="g-dpad" aria-label="${t("أزرار الاتجاه","Direction buttons")}">
 <button type="button" class="g-up" data-${p}="up" aria-label="${t("أعلى","Up")}">▲</button>
 <button type="button" class="g-left" data-${p}="left" aria-label="${t("يسار","Left")}">◀</button>
 <button type="button" class="g-down" data-${p}="down" aria-label="${t("أسفل","Down")}">▼</button>
 <button type="button" class="g-right" data-${p}="right" aria-label="${t("يمين","Right")}">▶</button></div>`;
const fmtTime=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
const store={
 get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
const isActive=id=>{const p=$("#panel-"+id);return !!p&&p.classList.contains("active")};
function swipe(el,fn){
 let x=0,y=0;
 el.addEventListener("touchstart",e=>{const c=e.changedTouches[0];x=c.clientX;y=c.clientY},{passive:true});
 el.addEventListener("touchend",e=>{
  const c=e.changedTouches[0],dx=c.clientX-x,dy=c.clientY-y;
  if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
  fn(Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up"));
 },{passive:true});
}

host.insertAdjacentHTML("beforeend",`
<div class="panel" id="panel-memory"><div class="g-wrap">
 <p class="g-how">${L("اقلب البطاقات وابحث عن كل زوجين متطابقين بأقل عدد من المحاولات.","Flip the cards and find every matching pair in as few tries as you can.")}</p>
 <div class="stats">${stat("memTries","المحاولات","Tries")}${stat("memPairs","الأزواج","Pairs")}${stat("memTime","الوقت","Time")}</div>
 <div class="g-board g-mem" id="memBoard" role="grid" aria-label="${t("لوحة بطاقات الذاكرة","Memory card board")}"></div>
 <div class="g-bar"><button class="btn" type="button" id="memRestart">${L("لعبة جديدة","New game")}</button></div>
 <div class="msg" id="memMsg"></div>
</div></div>

<div class="panel" id="panel-game2048"><div class="g-wrap">
 <p class="g-how">${L("ادمج الأرقام المتساوية بالأسهم أو السحب أو الأزرار حتى تصل إلى 2048.","Merge equal numbers with arrow keys, swipes or buttons to reach 2048.")}</p>
 <div class="stats">${stat("g2Score","النقاط","Score")}${stat("g2Best","أفضل نتيجة","Best")}</div>
 <div class="g-board g-2048" id="g2Board" aria-label="${t("لوحة 2048","2048 board")}"></div>
 ${dpad("g2")}
 <div class="g-bar"><button class="btn" type="button" id="g2Restart">${L("لعبة جديدة","New game")}</button></div>
 <div class="msg" id="g2Msg"></div>
</div></div>

<div class="panel" id="panel-snake"><div class="g-wrap">
 <p class="g-how">${L("كُل الطعام لتكبر وتزيد سرعتك، وتجنّب الجدران وجسمك. الأسهم أو WASD أو السحب أو الأزرار.","Eat to grow and speed up; avoid the walls and yourself. Use arrows, WASD, swipes or buttons.")}</p>
 <div class="stats">${stat("snScore","النقاط","Score")}${stat("snBest","أفضل نتيجة","Best")}${stat("snLen","الطول","Length")}</div>
 <canvas class="g-board g-snake" id="snCanvas" width="440" height="440" aria-label="${t("لوحة الثعبان","Snake board")}"></canvas>
 ${dpad("sn")}
 <div class="g-bar">
  <button class="btn" type="button" id="snToggle">${L("ابدأ","Start")}</button>
  <button class="btn ghost" type="button" id="snRestart">${L("من جديد","Restart")}</button>
 </div>
 <div class="msg" id="snMsg"></div>
</div></div>

<div class="panel" id="panel-tictactoe"><div class="g-wrap">
 <p class="g-how">${L("العب ضد الكمبيوتر: يفوز إن استطاع، ويحظر فوزك، ويختار أفضل حركة. اختر رمزك وابدأ.","Play against the computer: it takes wins, blocks yours and picks its best move. Choose your mark.")}</p>
 <div class="g-choices" role="group" aria-label="${t("اختيار الرمز","Choose your mark")}">
  <button class="g-choice" type="button" id="ttPickX" aria-pressed="true">${L("ألعب بـ X (أبدأ)","Play X (I start)")}</button>
  <button class="g-choice" type="button" id="ttPickO" aria-pressed="false">${L("ألعب بـ O","Play O")}</button>
 </div>
 <div class="stats">${stat("ttYou","أنت","You")}${stat("ttCpu","الكمبيوتر","Computer")}${stat("ttDraws","تعادل","Draws")}</div>
 <div class="g-board g-ttt" id="ttBoard" role="grid" aria-label="${t("لوحة إكس أو","Tic-tac-toe board")}"></div>
 <div class="g-bar"><button class="btn" type="button" id="ttRestart">${L("جولة جديدة","New round")}</button></div>
 <div class="msg" id="ttMsg"></div>
</div></div>

<div class="panel" id="panel-sudoku"><div class="g-wrap">
 <p class="g-how">${L("املأ الشبكة بحيث يحتوي كل صف وعمود ومربع 3×3 على الأرقام 1 إلى 9 دون تكرار. اختر خلية ثم رقمًا.","Fill the grid so every row, column and 3×3 box holds 1–9 with no repeats. Pick a cell, then a number.")}</p>
 <div class="g-choices" role="group" aria-label="${t("مستوى الصعوبة","Difficulty")}">
  <button class="g-choice" type="button" data-sudiff="easy" aria-pressed="true">${L("سهل","Easy")}</button>
  <button class="g-choice" type="button" data-sudiff="medium" aria-pressed="false">${L("متوسط","Medium")}</button>
  <button class="g-choice" type="button" data-sudiff="hard" aria-pressed="false">${L("صعب","Hard")}</button>
 </div>
 <div class="stats">${stat("suTime","الوقت","Time")}${stat("suHints","التلميحات","Hints")}${stat("suLeft","خلايا باقية","Cells left")}</div>
 <div class="g-board g-sudoku" id="suBoard" role="grid" aria-label="${t("لوحة سودوكو","Sudoku board")}"></div>
 <div class="g-numpad" id="suPad" aria-label="${t("لوحة الأرقام","Number pad")}"></div>
 <div class="g-bar">
  <button class="btn small" type="button" id="suCheck">${L("فحص","Check")}</button>
  <button class="btn small ghost" type="button" id="suHint">${L("تلميح","Hint")}</button>
  <button class="btn small ghost" type="button" id="suClear">${L("مسح إجاباتي","Clear mine")}</button>
  <button class="btn small ghost" type="button" id="suSolve">${L("الحل الكامل","Solve")}</button>
  <button class="btn small" type="button" id="suNew">${L("لغز جديد","New puzzle")}</button>
 </div>
 <div class="msg" id="suMsg"></div>
</div></div>

<div class="panel" id="panel-reaction"><div class="g-wrap">
 <p class="g-how">${L("اضغط اللوحة للبدء، وانتظر حتى تصبح خضراء ثم اضغط بأسرع ما يمكن. الضغط المبكر يلغي المحاولة.","Tap the pad to start, wait for green, then tap as fast as you can. Tapping early cancels the try.")}</p>
 <div class="stats">${stat("reBest","الأفضل (ms)","Best (ms)")}${stat("reAvg","المتوسط (ms)","Average (ms)")}${stat("reCount","المحاولات","Tries")}</div>
 <button class="g-pad" type="button" id="rePad"><b id="reTitle"></b><span id="reSub"></span></button>
 <div class="msg" id="reMsg"></div>
</div></div>`);

/* ================= Memory ================= */
(function(){
 const SYMS=["🍎","🍐","🍇","🍓","🍊","🍋","🍉","🍒"];
 const board=$("#memBoard"),msg=$("#memMsg");
 let open=[],lock=false,tries=0,pairs=0,secs=0,timer=null,started=false;
 function tick(){secs++;$("#memTime").textContent=fmtTime(secs)}
 function start(){
  clearInterval(timer);timer=null;started=false;open=[];lock=false;tries=0;pairs=0;secs=0;
  $("#memTries").textContent="0";$("#memPairs").textContent="0 / 8";$("#memTime").textContent="0:00";
  msg.className="msg";msg.textContent="";
  const deck=SYMS.concat(SYMS).map(s=>({s,r:Math.random()})).sort((a,b)=>a.r-b.r);
  board.innerHTML=deck.map((c,i)=>
   `<button type="button" class="g-card" data-i="${i}" data-sym="${c.s}" aria-label="${t("بطاقة مقلوبة","Face-down card")} ${i+1}">✦</button>`).join("");
  $$("#memBoard .g-card").forEach(card=>card.addEventListener("click",()=>flip(card)));
 }
 function flip(card){
  if(lock||card.classList.contains("flipped")||card.classList.contains("matched"))return;
  if(!started){started=true;timer=setInterval(tick,1000)}
  card.classList.add("flipped");card.textContent=card.dataset.sym;
  card.setAttribute("aria-label",card.dataset.sym);
  open.push(card);
  if(open.length<2)return;
  tries++;$("#memTries").textContent=tries;
  const[a,b]=open;open=[];
  if(a.dataset.sym===b.dataset.sym){
   a.classList.add("matched");b.classList.add("matched");
   pairs++;$("#memPairs").textContent=pairs+" / 8";
   if(pairs===SYMS.length){
    clearInterval(timer);timer=null;
    showMsg(msg,t(`أحسنت! أكملتها في ${tries} محاولة و${fmtTime(secs)} 🎉`,
                  `Well done! Finished in ${tries} tries and ${fmtTime(secs)} 🎉`),true);
   }
  }else{
   lock=true;
   setTimeout(()=>{
    [a,b].forEach(c=>{c.classList.remove("flipped");c.textContent="✦"});
    lock=false;
   },750);
  }
 }
 $("#memRestart").addEventListener("click",start);
 start();
})();

/* ================= 2048 ================= */
(function(){
 const board=$("#g2Board"),msg=$("#g2Msg");
 let grid=[],score=0,best=store.get("rozsh-2048-best",0),won=false,over=false;
 const emptyCells=()=>{const e=[];grid.forEach((v,i)=>{if(!v)e.push(i)});return e};
 function spawn(){
  const e=emptyCells();if(!e.length)return;
  grid[e[Math.floor(Math.random()*e.length)]]=Math.random()<0.9?2:4;
 }
 function render(){
  board.innerHTML=grid.map(v=>
   `<div class="g-tile" ${v?`data-v="${v}"`:""}>${v||""}</div>`).join("");
  $("#g2Score").textContent=score;$("#g2Best").textContent=best;
 }
 function start(){
  grid=Array(16).fill(0);score=0;won=false;over=false;
  msg.className="msg";msg.textContent="";
  spawn();spawn();render();
 }
 function slideLine(line){
  const vals=line.filter(v=>v),out=[];
  for(let i=0;i<vals.length;i++){
   if(vals[i]===vals[i+1]){out.push(vals[i]*2);score+=vals[i]*2;i++}
   else out.push(vals[i]);
  }
  while(out.length<4)out.push(0);
  return out;
 }
 function move(dir){
  if(over)return;
  const before=grid.join(",");
  const next=Array(16).fill(0);
  for(let k=0;k<4;k++){
   let idx=[];
   for(let j=0;j<4;j++){
    if(dir==="left")idx.push(k*4+j);
    else if(dir==="right")idx.push(k*4+(3-j));
    else if(dir==="up")idx.push(j*4+k);
    else idx.push((3-j)*4+k);
   }
   const slid=slideLine(idx.map(i=>grid[i]));
   idx.forEach((cell,j)=>{next[cell]=slid[j]});
  }
  if(next.join(",")===before)return;
  grid=next;spawn();
  if(score>best){best=score;store.set("rozsh-2048-best",best)}
  render();
  if(!won&&grid.includes(2048)){
   won=true;
   showMsg(msg,t("وصلت إلى 2048! 🎉 تابع اللعب لرقم أكبر أو ابدأ من جديد.",
                 "You reached 2048! 🎉 Keep going for a bigger tile or start again."),true);
  }
  if(!emptyCells().length&&!canMove()){
   over=true;
   showMsg(msg,t(`انتهت اللعبة! نتيجتك ${score}. اضغط «لعبة جديدة» للمحاولة مجددًا.`,
                 `Game over! Your score is ${score}. Tap “New game” to try again.`),false);
  }
 }
 function canMove(){
  for(let r=0;r<4;r++)for(let c=0;c<4;c++){
   const v=grid[r*4+c];
   if(c<3&&grid[r*4+c+1]===v)return true;
   if(r<3&&grid[(r+1)*4+c]===v)return true;
  }
  return false;
 }
 $$("[data-g2]").forEach(b=>b.addEventListener("click",()=>move(b.dataset.g2)));
 swipe(board,move);
 document.addEventListener("keydown",e=>{
  if(!isActive("game2048"))return;
  const map={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down",
             a:"left",d:"right",w:"up",s:"down",A:"left",D:"right",W:"up",S:"down"};
  if(map[e.key]){e.preventDefault();move(map[e.key])}
 });
 $("#g2Restart").addEventListener("click",start);
 start();
})();

/* ================= Snake ================= */
(function(){
 const cv=$("#snCanvas"),ctx=cv.getContext("2d"),msg=$("#snMsg"),toggle=$("#snToggle");
 const N=20,CELL=cv.width/N;
 let snake=[],dir={x:1,y:0},pending=null,food={x:15,y:10},score=0,
     best=store.get("rozsh-snake-best",0),running=false,dead=false,timer=null;
 function placeFood(){
  do{food={x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*N)}}
  while(snake.some(s=>s.x===food.x&&s.y===food.y));
 }
 function draw(){
  ctx.fillStyle="#0e0c1d";ctx.fillRect(0,0,cv.width,cv.height);
  ctx.fillStyle="rgba(255,255,255,.045)";
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if((i+j)%2===0)ctx.fillRect(i*CELL,j*CELL,CELL,CELL);
  ctx.font=(CELL-3)+"px serif";ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("🍎",food.x*CELL+CELL/2,food.y*CELL+CELL/2+1);
  snake.forEach((s,i)=>{
   const head=i===0;
   ctx.fillStyle=head?"#34d399":(i%2?"#10b981":"#059669");
   const pad=head?1.5:2.5,r=6;
   ctx.beginPath();
   ctx.roundRect(s.x*CELL+pad,s.y*CELL+pad,CELL-pad*2,CELL-pad*2,r);
   ctx.fill();
   if(head){
    ctx.fillStyle="#06281c";
    const ex=dir.y!==0?[-4,4]:[dir.x*4,dir.x*4],ey=dir.x!==0?[-4,4]:[dir.y*4,dir.y*4];
    ctx.beginPath();
    ctx.arc(s.x*CELL+CELL/2+ex[0],s.y*CELL+CELL/2+ey[0],2.4,0,7);
    ctx.arc(s.x*CELL+CELL/2+ex[1],s.y*CELL+CELL/2+ey[1],2.4,0,7);
    ctx.fill();
   }
  });
 }
 function stats(){
  $("#snScore").textContent=score;$("#snBest").textContent=best;$("#snLen").textContent=snake.length;
 }
 function speed(){return Math.max(65,175-score*4)}
 function loop(){if(!running)return;step();timer=setTimeout(loop,speed())}
 function setRunning(on){
  running=on;clearTimeout(timer);
  toggle.innerHTML=on?L("إيقاف مؤقت","Pause"):L(dead?"العب مجددًا":"تابع","Resume");
  if(!on&&!dead&&score===0&&snake.length===3)toggle.innerHTML=L("ابدأ","Start");
  if(on)timer=setTimeout(loop,speed());
 }
 function reset(){
  snake=[{x:9,y:10},{x:8,y:10},{x:7,y:10}];
  dir={x:1,y:0};pending=null;score=0;dead=false;
  msg.className="msg";msg.textContent="";
  placeFood();stats();draw();setRunning(false);
 }
 function step(){
  if(pending){dir=pending;pending=null}
  const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
  const eats=head.x===food.x&&head.y===food.y;
  const body=eats?snake:snake.slice(0,-1);
  if(head.x<0||head.y<0||head.x>=N||head.y>=N||body.some(s=>s.x===head.x&&s.y===head.y)){
   dead=true;setRunning(false);
   toggle.innerHTML=L("العب مجددًا","Play again");
   showMsg(msg,t(`انتهت اللعبة! نتيجتك ${score} وأفضل نتيجة ${best}.`,
                 `Game over! Your score is ${score}; best is ${best}.`),false);
   draw();return;
  }
  snake.unshift(head);
  if(eats){
   score+=10;
   if(score>best){best=score;store.set("rozsh-snake-best",best)}
   placeFood();
  }else snake.pop();
  stats();draw();
 }
 function turn(name){
  const d={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}}[name];
  if(!d)return;
  const cur=pending||dir;
  if(d.x===-cur.x&&d.y===-cur.y)return; /* no instant reverse */
  if(d.x===cur.x&&d.y===cur.y)return;
  pending=d;
  if(!running&&!dead)setRunning(true);
 }
 toggle.addEventListener("click",()=>{
  if(dead){reset();setRunning(true);return}
  setRunning(!running);
 });
 $("#snRestart").addEventListener("click",()=>{reset();setRunning(true)});
 $$("[data-sn]").forEach(b=>b.addEventListener("click",()=>turn(b.dataset.sn)));
 swipe(cv,turn);
 document.addEventListener("keydown",e=>{
  if(!isActive("snake"))return;
  const map={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down",
             a:"left",d:"right",w:"up",s:"down",A:"left",D:"right",W:"up",S:"down"};
  if(map[e.key]){e.preventDefault();turn(map[e.key])}
  else if(e.key===" "){e.preventDefault();toggle.click()}
 });
 reset();
})();

/* ================= Tic-tac-toe vs computer (minimax) ================= */
(function(){
 const board=$("#ttBoard"),msg=$("#ttMsg");
 const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 let cells=Array(9).fill(""),human="X",cpu="O",over=false,
     tally={you:0,cpu:0,draws:0};
 function winner(b){
  for(const ln of LINES){
   const[a,c,d]=ln;
   if(b[a]&&b[a]===b[c]&&b[a]===b[d])return{mark:b[a],line:ln};
  }
  return b.every(v=>v)?{mark:"draw",line:[]}:null;
 }
 /* Minimax: takes the win, blocks the loss, otherwise the best move. */
 function minimax(b,isCpu,depth){
  const w=winner(b);
  if(w)return w.mark===cpu?10-depth:w.mark===human?depth-10:0;
  let best=isCpu?-Infinity:Infinity;
  for(let i=0;i<9;i++){
   if(b[i])continue;
   b[i]=isCpu?cpu:human;
   const v=minimax(b,!isCpu,depth+1);
   b[i]="";
   best=isCpu?Math.max(best,v):Math.min(best,v);
  }
  return best;
 }
 function cpuMove(){
  let bestVal=-Infinity,moves=[];
  for(let i=0;i<9;i++){
   if(cells[i])continue;
   cells[i]=cpu;
   const v=minimax(cells,false,0);
   cells[i]="";
   if(v>bestVal){bestVal=v;moves=[i]}else if(v===bestVal)moves.push(i);
  }
  if(moves.length)cells[moves[Math.floor(Math.random()*moves.length)]]=cpu;
 }
 function render(winLine){
  board.innerHTML=cells.map((v,i)=>
   `<button type="button" class="g-cell ${v?v.toLowerCase():""}${winLine&&winLine.includes(i)?" win":""}"
     data-i="${i}" ${v||over?"disabled":""} aria-label="${t("خلية","Cell")} ${i+1}${v?": "+v:""}">${v}</button>`).join("");
  $$("#ttBoard .g-cell").forEach(c=>c.addEventListener("click",()=>play(+c.dataset.i)));
  $("#ttYou").textContent=tally.you;$("#ttCpu").textContent=tally.cpu;$("#ttDraws").textContent=tally.draws;
 }
 function finish(w){
  over=true;
  if(w.mark===human){tally.you++;showMsg(msg,t("فزت! 🎉 أحسنت، هزمت الكمبيوتر.","You win! 🎉 You beat the computer."),true)}
  else if(w.mark===cpu){tally.cpu++;showMsg(msg,t("فاز الكمبيوتر هذه الجولة. جرّب جولة جديدة!","The computer takes this round. Try a new round!"),false)}
  else{tally.draws++;showMsg(msg,t("تعادل! لا فائز هذه الجولة.","Draw! Nobody wins this round."),true)}
  render(w.line);
 }
 function play(i){
  if(over||cells[i])return;
  cells[i]=human;
  let w=winner(cells);
  if(w)return finish(w);
  cpuMove();
  w=winner(cells);
  if(w)return finish(w);
  render(null);
 }
 function start(){
  cells=Array(9).fill("");over=false;
  msg.className="msg";msg.textContent="";
  $("#ttPickX").setAttribute("aria-pressed",human==="X"?"true":"false");
  $("#ttPickO").setAttribute("aria-pressed",human==="O"?"true":"false");
  if(cpu==="X")cpuMove(); /* X always opens */
  render(null);
 }
 $("#ttPickX").addEventListener("click",()=>{human="X";cpu="O";start()});
 $("#ttPickO").addEventListener("click",()=>{human="O";cpu="X";start()});
 $("#ttRestart").addEventListener("click",start);
 start();
})();

/* ================= Sudoku (unique-solution generator) ================= */
(function(){
 const board=$("#suBoard"),pad=$("#suPad"),msg=$("#suMsg");
 const REMOVE={easy:36,medium:46,hard:54};
 let solution=[],puzzle=[],given=[],hinted=[],sel=-1,diff="easy",
     secs=0,timer=null,hints=0,done=false;
 const shuffled=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 function candidates(b,i){
  const used=new Set(),r=Math.floor(i/9),c=i%9;
  for(let k=0;k<9;k++){used.add(b[r*9+k]);used.add(b[k*9+c])}
  const br=r-r%3,bc=c-c%3;
  for(let dr=0;dr<3;dr++)for(let dc=0;dc<3;dc++)used.add(b[(br+dr)*9+bc+dc]);
  const out=[];
  for(let n=1;n<=9;n++)if(!used.has(n))out.push(n);
  return out;
 }
 function fill(b){
  const i=b.indexOf(0);
  if(i<0)return true;
  for(const n of shuffled(candidates(b,i))){
   b[i]=n;
   if(fill(b))return true;
   b[i]=0;
  }
  return false;
 }
 /* Count solutions up to 2 (MRV) — used to keep the puzzle unique. */
 function countSolutions(b,limit){
  let best=-1,bestCands=null;
  for(let i=0;i<81;i++){
   if(b[i])continue;
   const cands=candidates(b,i);
   if(!cands.length)return 0;
   if(!bestCands||cands.length<bestCands.length){best=i;bestCands=cands;if(cands.length===1)break}
  }
  if(best<0)return 1;
  let total=0;
  for(const n of bestCands){
   b[best]=n;
   total+=countSolutions(b,limit);
   b[best]=0;
   if(total>=limit)return total;
  }
  return total;
 }
 function generate(){
  solution=Array(81).fill(0);
  fill(solution);
  puzzle=solution.slice();
  let removed=0;
  for(const i of shuffled([...Array(81).keys()])){
   if(removed>=REMOVE[diff])break;
   const keep=puzzle[i];
   puzzle[i]=0;
   if(countSolutions(puzzle.slice(),2)!==1)puzzle[i]=keep;
   else removed++;
  }
  given=puzzle.map(v=>v!==0);
  hinted=Array(81).fill(false);
 }
 function render(errors){
  const selVal=sel>=0?puzzle[sel]:0;
  board.innerHTML=puzzle.map((v,i)=>{
   const cls=["g-scell"];
   if(given[i])cls.push("given");
   if(hinted[i])cls.push("hinted");
   if(errors&&errors.has(i))cls.push("err");
   else if(i===sel)cls.push("sel");
   else if(selVal&&v===selVal)cls.push("same");
   return `<button type="button" class="${cls.join(" ")}" data-i="${i}"
     aria-label="${t("صف","Row")} ${Math.floor(i/9)+1} ${t("عمود","column")} ${i%9+1}${v?": "+v:""}">${v||""}</button>`;
  }).join("");
  $$("#suBoard .g-scell").forEach(c=>c.addEventListener("click",()=>{sel=+c.dataset.i;render(null)}));
  $("#suLeft").textContent=puzzle.filter(v=>!v).length;
  $("#suHints").textContent=hints;
 }
 function start(){
  clearInterval(timer);secs=0;hints=0;done=false;sel=-1;
  $("#suTime").textContent="0:00";
  msg.className="msg";msg.textContent="";
  $$("[data-sudiff]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.sudiff===diff?"true":"false"));
  generate();render(null);
  timer=setInterval(()=>{secs++;$("#suTime").textContent=fmtTime(secs)},1000);
 }
 function checkWin(){
  if(puzzle.some(v=>!v))return false;
  if(puzzle.every((v,i)=>v===solution[i])){
   done=true;clearInterval(timer);
   showMsg(msg,t(`مبروك! حللت السودوكو في ${fmtTime(secs)}${hints?` وبـ${hints} تلميح`:" دون تلميحات"} 🎉`,
                 `Congratulations! Solved in ${fmtTime(secs)}${hints?` with ${hints} hint(s)`:" with no hints"} 🎉`),true);
   return true;
  }
  return false;
 }
 function enter(n){
  if(done||sel<0||given[sel]||hinted[sel])return;
  puzzle[sel]=n;
  render(null);checkWin();
 }
 pad.innerHTML=[1,2,3,4,5,6,7,8,9].map(n=>
  `<button type="button" data-n="${n}" aria-label="${n}">${n}</button>`).join("")+
  `<button type="button" data-n="0" aria-label="${t("مسح الخلية","Erase cell")}">⌫</button>`;
 $$("#suPad button").forEach(b=>b.addEventListener("click",()=>enter(+b.dataset.n)));
 $$("[data-sudiff]").forEach(b=>b.addEventListener("click",()=>{diff=b.dataset.sudiff;start()}));
 $("#suNew").addEventListener("click",start);
 $("#suCheck").addEventListener("click",()=>{
  const errors=new Set();
  puzzle.forEach((v,i)=>{if(v&&!given[i]&&v!==solution[i])errors.add(i)});
  render(errors);
  const left=puzzle.filter(v=>!v).length;
  if(errors.size)
   showMsg(msg,t(`يوجد ${errors.size} خطأ مظلَّل بالأحمر. صحّحها وتابع.`,
                 `${errors.size} wrong cell(s) highlighted in red. Fix them and keep going.`),false);
  else if(left)
   showMsg(msg,t(`كل ما أدخلته صحيح حتى الآن ✓ باقي ${left} خلية.`,
                 `Everything so far is correct ✓ ${left} cells left.`),true);
  else checkWin();
 });
 $("#suHint").addEventListener("click",()=>{
  if(done)return;
  const wrongOrEmpty=puzzle.map((v,i)=>i).filter(i=>!given[i]&&puzzle[i]!==solution[i]);
  if(!wrongOrEmpty.length)return;
  const i=(sel>=0&&wrongOrEmpty.includes(sel))?sel
         :wrongOrEmpty[Math.floor(Math.random()*wrongOrEmpty.length)];
  puzzle[i]=solution[i];hinted[i]=true;sel=i;hints++;
  render(null);checkWin();
 });
 $("#suClear").addEventListener("click",()=>{
  if(done)return;
  puzzle=puzzle.map((v,i)=>(given[i]||hinted[i])?v:0);
  render(null);
  showMsg(msg,t("مُسحت إجاباتك وبقيت الأرقام المعطاة والتلميحات.",
                "Your entries were cleared; givens and hints remain."),true);
 });
 $("#suSolve").addEventListener("click",()=>{
  puzzle=solution.slice();done=true;clearInterval(timer);render(null);
  showMsg(msg,t("هذا هو الحل الكامل. جرّب لغزًا جديدًا!","Here is the full solution. Try a new puzzle!"),true);
 });
 document.addEventListener("keydown",e=>{
  if(!isActive("sudoku"))return;
  if(/^[1-9]$/.test(e.key)){enter(+e.key);return}
  if(e.key==="Backspace"||e.key==="Delete"||e.key==="0"){e.preventDefault();enter(0);return}
  const move={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[e.key];
  if(move!==undefined){
   e.preventDefault();
   if(sel<0)sel=40;
   else{
    let n=sel+move;
    if(move===-1&&sel%9===0)n=sel+8;
    if(move===1&&sel%9===8)n=sel-8;
    if(n<0)n=sel+72;
    if(n>80)n=sel-72;
    sel=n;
   }
   render(null);
  }
 });
 start();
})();

/* ================= Reaction speed ================= */
(function(){
 const pad=$("#rePad"),title=$("#reTitle"),sub=$("#reSub"),msg=$("#reMsg");
 let state="idle",timer=null,readyAt=0,tries=[];
 let best=store.get("rozsh-reaction-best",0);
 function stats(){
  $("#reBest").textContent=best||"—";
  $("#reAvg").textContent=tries.length?Math.round(tries.reduce((a,b)=>a+b,0)/tries.length):"—";
  $("#reCount").textContent=tries.length;
 }
 function setPad(cls,arT,enT,arS,enS){
  pad.className="g-pad"+(cls?" "+cls:"");
  title.textContent=t(arT,enT);sub.textContent=t(arS,enS);
 }
 function idle(){
  state="idle";clearTimeout(timer);
  setPad("","اضغط هنا للبدء","Tap here to start",
         "ثم انتظر اللون الأخضر واضغط بأسرع ما يمكن","Then wait for green and tap as fast as you can");
 }
 function press(){
  if(state==="idle"||state==="done"||state==="soon"){
   state="waiting";
   msg.className="msg";msg.textContent="";
   setPad("waiting","انتظر الأخضر…","Wait for green…",
          "لا تضغط الآن!","Do not tap yet!");
   timer=setTimeout(()=>{
    state="ready";readyAt=performance.now();
    setPad("ready","اضغط الآن!","Tap now!","","");
   },1500+Math.random()*3000);
  }else if(state==="waiting"){
   clearTimeout(timer);state="soon";
   setPad("soon","مبكر جدًا! 😅","Too soon! 😅",
          "اضغط هنا للمحاولة مجددًا وانتظر الأخضر","Tap here to retry, and wait for green");
   showMsg(msg,t("ضغطت قبل اللون الأخضر، فأُلغيت المحاولة.","You tapped before green, so the try was cancelled."),false);
  }else if(state==="ready"){
   const ms=Math.round(performance.now()-readyAt);
   state="done";tries.push(ms);
   const isBest=!best||ms<best;
   if(isBest){best=ms;store.set("rozsh-reaction-best",best)}
   stats();
   setPad("",ms+" ms",ms+" ms",
          isBest?"رقم قياسي جديد! اضغط للمحاولة مجددًا":"اضغط للمحاولة مجددًا",
          isBest?"New best! Tap to try again":"Tap to try again");
   showMsg(msg,t(`زمن رد فعلك ${ms} مللي ثانية${isBest?" — وهو الأفضل لك 🎉":`، وأفضلك ${best}`}.`,
                 `Your reaction time is ${ms} ms${isBest?" — your best yet 🎉":`; your best is ${best} ms`}.`),true);
  }
 }
 pad.addEventListener("pointerdown",e=>{e.preventDefault();press()});
 pad.addEventListener("keydown",e=>{
  if(e.key===" "||e.key==="Enter"){e.preventDefault();press()}
 });
 stats();idle();
})();
})();

/* Open this page's tool after its panel is registered */
if(window.ROZSH_TOOL&&document.getElementById('panel-'+window.ROZSH_TOOL)&&typeof openTool==='function')openTool(window.ROZSH_TOOL);
