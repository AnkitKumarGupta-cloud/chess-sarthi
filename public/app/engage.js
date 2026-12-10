/* ---------- Engagement: kinder streak, Daily 3, Puzzle Rush, skill badges, class challenges ----------
   Saved in S.eg and synced with the rest of progress ("eg" in PROG_KEYS here and STATE_KEYS in api/progress.js):
   S.eg = { d3:{ "YYYY-MM-DD":1 }, d3p:{ d:day, ids:[3 puzzle ids] }, rush:{ best, n, last:[[day,score]] }, bdg:{ badgeId: day }, bdgInit:1 }
   Rules from the research plan: rewards for skill, not time spent; nothing is ever taken away; leaderboards stay inside one class. */
const egState=()=>{S.eg=S.eg||{};const e=S.eg;e.d3=e.d3||{};e.bdg=e.bdg||{};e.rush=e.rush||{best:0,n:0,last:[]};return e};

/* Kinder streak: one missed day per week (Monday to Sunday) is covered by a freeze, automatically.
   Nothing to buy or switch on. A streak only ends after two missed days, or a second miss in the same week. */
const egWeek=d=>{const y=new Date(d);y.setHours(12,0,0,0);y.setDate(y.getDate()-((y.getDay()+6)%7));return dayKey(y)};
function streakInfo(){const d=S.days||{},t=new Date(),frozen=[];let n=0;
  const today=dayKey(t);if(!d[today])t.setDate(t.getDate()-1);
  for(let i=0;i<4000;i++){const k=dayKey(t);
    if(d[k]){n++;t.setDate(t.getDate()-1);continue}
    const prev=new Date(t);prev.setDate(prev.getDate()-1);
    if((n>0||i===0)&&d[dayKey(prev)]&&!frozen.some(f=>f.w===egWeek(t))){frozen.push({k,w:egWeek(t)});t.setDate(t.getDate()-1);continue}
    break}
  if(!n)frozen.length=0;
  const thisWeek=egWeek(new Date());
  return {n,frozen:frozen.map(f=>f.k),freezeReady:!frozen.some(f=>f.w===thisWeek),savedYesterday:frozen.some(f=>{const y=new Date();y.setDate(y.getDate()-1);return f.k===dayKey(y)})}}

/* ---------- Daily 3: three fresh puzzles a day near the student's rating (easy, medium, a bit harder) ---------- */
const d3Count=()=>Object.keys(egState().d3).length;
const d3Done=()=>!!egState().d3[dayKey()];
function d3Pick(){const e=egState(),today=dayKey(),byId=new Map();LVD.forEach(l=>l.forEach(p=>byId.set(p[0],p)));
  if(e.d3p&&e.d3p.d===today){const list=(e.d3p.ids||[]).map(id=>byId.get(id)).filter(Boolean);if(list.length===3)return list}
  const r=prState().r,seen=prState().seen||{};let h=0;for(const c of today+(AUTH.user&&AUTH.user.username||""))h=(h*31+c.charCodeAt(0))>>>0;
  const key=id=>{let x=h;for(const c of id)x=(x*33+c.charCodeAt(0))>>>0;return x};
  const fresh=[...byId.values()].filter(p=>!seen[p[0]]&&p[2].split(" ").length<=6).sort((a,b)=>key(a[0])-key(b[0]));
  const bands=[[r-200,r-60],[r-60,r+60],[r+60,r+220]],pick=[],themes=new Set();
  for(const [lo,hi] of bands){const main=p=>(themesOf(p)[0]||"");
    const p=fresh.find(x=>x[3]>=lo&&x[3]<hi&&!pick.includes(x)&&!themes.has(main(x)))||fresh.find(x=>x[3]>=lo-150&&x[3]<hi+150&&!pick.includes(x));
    if(p){pick.push(p);themes.add(main(p))}}
  while(pick.length<3&&fresh.length>pick.length){const p=fresh.find(x=>!pick.includes(x));if(!p)break;pick.push(p)}
  pick.sort((a,b)=>a[3]-b[3]);e.d3p={d:today,ids:pick.map(p=>p[0])};save();return pick}
function d3Finish(){const e=egState(),k=dayKey();if(e.d3[k])return false;e.d3[k]=1;save();return true}
function d3Tile(){if(!isStudent())return "";const done=d3Done(),n=d3Count(),si=streakInfo();
  return `<article class="tile t-d3${done?" done":""}"><div class="tile-top"><span class="eyebrow">Daily 3</span>${done?`<span class="pill ok">${ico("check")} Done today</span>`:`<span class="pill">+10 XP</span>`}</div>
    <h3 class="tile-h">${done?"See you tomorrow":"Three puzzles for today"}</h3>
    <p class="li-m">${done?`You've finished ${n} Daily 3${n===1?"":"s"}. New puzzles arrive at midnight.`:"Picked for your rating: one easy, one medium, one a bit harder."}</p>
    <div class="row t-d3-foot"><a class="btn${done?" ghost":""}" href="#wdrill?t=daily">${done?"Play again":"Start Daily 3"}</a><span class="li-m t-freeze" title="One missed day a week is covered automatically">${ico("snow")} ${si.freezeReady?"Streak freeze ready":"Freeze used this week"}</span></div></article>`}

/* ---------- Puzzle Rush: 3 minutes, puzzles get harder, three mistakes and it's over ---------- */
const RUSH_MS=180000,RUSH_LIVES=3;
let RUSH={state:"intro"};
function rushList(){const r=prState().r,base=Math.max(400,Math.min(1500,r-350)),all=[];LVD.forEach(l=>l.forEach(p=>{if(p[2].split(" ").length<=4)all.push(p)}));
  all.sort((a,b)=>a[3]-b[3]);const used=new Set(),out=[];
  for(let i=0;i<80;i++){const target=base+i*28,near=all.filter(p=>!used.has(p[0])&&Math.abs(p[3]-target)<=70);
    const p=near.length?near[Math.floor(Math.random()*near.length)]:all.find(p=>!used.has(p[0])&&p[3]>=target);if(!p)break;used.add(p[0]);out.push(p)}
  return out}
function rushStart(){if(!LVD)return;clearInterval(RUSH.tick);RUSH={state:"play",list:rushList(),i:-1,score:0,lives:RUSH_LIVES,t0:Date.now(),end:Date.now()+RUSH_MS,miss:[],combo:0,bestCombo:0,tok:{}};
  rushNext();RUSH.tick=setInterval(rushTick,250)}
function rushTick(){if(RUSH.state!=="play"){clearInterval(RUSH.tick);return}
  if(route()!=="rush"){clearInterval(RUSH.tick);RUSH={state:"intro"};return}
  const left=Math.max(0,RUSH.end-Date.now()),el=$("#rushClock");
  if(el){el.textContent=rushFmt(left);el.classList.toggle("low",left<20000)}
  if(!left)rushOver()}
const rushFmt=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
function rushNext(){const R=RUSH;R.i++;const p=R.list[R.i];if(!p){rushOver();return}
  R.g=new Chess(p[1]);R.moves=p[2].split(" ");R.ply=0;R.sel=null;R.last=[];R.bad=[];R.wait=true;R.color=R.g.turn()==="w"?"b":"w";R.anim=null;const tok=R.tok={};render();
  setTimeout(()=>{if(RUSH.tok!==tok||RUSH.state!=="play")return;rushPlay(R.moves[0]);R.ply=1;R.wait=false;render()},280)}
function rushPlay(u){const mv=RUSH.g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});if(mv){moveSound(mv,RUSH.g);RUSH.last=[mv.from,mv.to];RUSH.anim=[mv.from,mv.to]}return mv}
function rushUser(m){const R=RUSH,g=R.g,want=R.moves[R.ply],last=R.ply===R.moves.length-1;
  const cand=g.moves({square:m.from,verbose:true}).find(x=>x.to===m.to);if(!cand)return;
  if(cand.promotion)m.promotion=want&&want.slice(0,4)===m.from+m.to&&want[4]?want[4]:"q";
  const mv=g.move(m);R.sel=null;if(!mv)return render();
  const ok=mv.from+mv.to+(mv.promotion||"")===want||(mv.from+mv.to===want.slice(0,4)&&!want[4])||(last&&g.in_checkmate());
  if(!ok){R.lives--;R.combo=0;R.bad=[mv.from,mv.to];R.miss.push(R.list[R.i]);sfx("wrong");R.wait=true;render();const tok=R.tok;
    setTimeout(()=>{if(RUSH.tok!==tok||RUSH.state!=="play")return;if(R.lives<=0)rushOver();else rushNext()},650);return}
  moveSound(mv,g);R.last=[mv.from,mv.to];R.anim=[mv.from,mv.to];R.ply++;
  if(R.ply>=R.moves.length){R.score++;R.combo++;R.bestCombo=Math.max(R.bestCombo,R.combo);sfx("right");R.wait=true;R.flash=1;render();const tok=R.tok;setTimeout(()=>{if(RUSH.tok===tok&&RUSH.state==="play")rushNext()},350);return}
  R.wait=true;render();const tok=R.tok;setTimeout(()=>{if(RUSH.tok!==tok||RUSH.state!=="play")return;rushPlay(R.moves[R.ply]);R.ply++;R.wait=false;render()},300)}
function rushOver(){const R=RUSH;if(R.state!=="play")return;clearInterval(R.tick);R.state="over";R.tok={};
  const e=egState(),prev=e.rush.best||0;e.rush.n=(e.rush.n||0)+1;e.rush.last=(e.rush.last||[]).concat([[dayKey(),R.score]]).slice(-10);
  R.newBest=R.score>prev;if(R.newBest)e.rush.best=R.score;save();
  if(R.score>0)award(Math.min(30,R.score*2));
  if(R.newBest&&prev>0)celebrate("bolt",`New Rush best: ${R.score}!`,`Your old best was ${prev}.`);
  bdgCheck();render()}
function vRush(){
  if(!LVD){lvLoad().then(()=>route()==="rush"&&render()).catch(()=>{});return skel("board")}
  const e=egState(),R=RUSH;
  if(R.state==="intro"){const runs=(e.rush.last||[]).slice(-5).reverse();
    return `<section class="view rush-intro"><a class="back" href="#puzzles">← Puzzles</a>
    <div class="card rush-card"><span class="rush-ic">${ico("bolt")}</span><div class="stack"><span class="eyebrow">Puzzle Rush</span><h1>How many can you solve in 3 minutes?</h1>
      <ul class="rush-rules"><li>Puzzles start easy and get harder.</li><li>Three wrong moves and the run ends.</li><li>Fast is good, but a careful move beats a quick mistake.</li></ul>
      <div class="row"><button class="btn big" id="rushGo">Start</button><span class="li-m">${e.rush.best?`Your best: <b>${e.rush.best}</b>`:"No runs yet"}</span></div>
      ${runs.length?`<p class="li-m">Last runs: ${runs.map(r=>r[1]).join(" · ")}</p>`:""}</div></div></section>`}
  if(R.state==="over")return `<section class="view rush-intro"><a class="back" href="#puzzles">← Puzzles</a>
    <div class="card rush-card rush-over"><span class="rush-ic">${ico(R.newBest?"trophy":"bolt")}</span><div class="stack"><span class="eyebrow">${R.lives<=0?"Three mistakes":"Time's up"}</span>
      <h1><b class="rush-big">${R.score}</b> solved</h1>
      <p class="li-m">${R.newBest?"That's your new best!":`Your best is ${e.rush.best}.`} Longest run without a mistake: ${R.bestCombo}.</p>
      ${R.miss.length?`<p class="li-m">Missed ideas: ${[...new Set(R.miss.map(p=>themeName(themesOf(p)[0]||"tactic")))].slice(0,4).map(esc).join(", ")}.</p>`:""}
      <div class="row"><button class="btn big" id="rushGo">Play again</button><a class="btn ghost" href="#puzzles">Back to puzzles</a></div></div></div></section>`;
  const col=R.color==="w"?"White":"Black",p=R.list[R.i]||[];
  return `<section class="drill view rush-play" data-sec="puzzles">
    <div class="drill-board"><div class="board" id="rushBoard"></div></div>
    <aside class="drill-side">
      <header class="ds-head"><button class="ds-back link" id="rushQuit">← <span>Stop</span></button><div class="ds-ht"><span class="eyebrow">Puzzle Rush</span><h1>${R.score} solved</h1></div></header>
      <div class="rush-hud"><div class="rush-clock" id="rushClock">${rushFmt(Math.max(0,R.end-Date.now()))}</div>
        <div class="rush-lives" aria-label="${R.lives} of ${RUSH_LIVES} lives left">${Array.from({length:RUSH_LIVES},(_,i)=>`<i class="${i<R.lives?"on":""}">${ico(i<R.lives?"check":"cross")}</i>`).join("")}</div></div>
      <div class="ds-status${R.bad.length?" no":R.flash?" ok":""}" role="status">${R.bad.length?"Not that one. Next puzzle!":R.wait&&R.ply===0?"Watch the move…":`<i class="tm ${R.color}" aria-hidden="true"></i> ${col} to move${R.combo>=3?` · ${R.combo} in a row`:""}`}</div>
      <p class="li-m rush-diff">Puzzle ${R.i+1} · difficulty ${p[3]||"–"}</p>
    </aside></section>`}
function afterRush(){const go=$("#rushGo");if(go)go.onclick=rushStart;
  const q=$("#rushQuit");if(q)q.onclick=()=>{if(RUSH.state==="play")rushOver()};
  const el=$("#rushBoard");if(!el||RUSH.state!=="play")return;const R=RUSH,g=R.g;R.flash=0;
  const live=!R.wait&&g.turn()===R.color,dots=R.sel?g.moves({square:R.sel,verbose:true}).map(m=>m.to):[],anim=R.anim;R.anim=null;
  drawBoard(el,g.fen(),{flip:R.color==="b",anim,sel:R.sel,dots,hi:R.last,bad:R.bad,onSquare:live?sq=>{const pc=g.get(sq);
    if(pc&&pc.color===g.turn()){R.sel=R.sel===sq?null:sq;return render()}
    if(!R.sel)return;ac();rushUser({from:R.sel,to:sq})}:null})}
function rushTile(){if(!isStudent())return "";const e=egState();
  return `<a class="tile t-rush" href="#rush"><div class="tile-top"><span class="eyebrow">Puzzle Rush</span>${e.rush.best?`<span class="pill">Best ${e.rush.best}</span>`:""}</div>
    <h3 class="tile-h">How many in 3 minutes?</h3><p class="li-m">Puzzles start easy and get harder. Three mistakes and the run ends.</p>
    <div class="t-rush-foot"><span class="btn ghost">${e.rush.best?"Beat your best":"Start a run"}</span><span class="scan-i">${ico("bolt")}</span></div></a>`}

/* ---------- Skill badges: earned once, kept for good ---------- */
const thClean=t=>((pmState().th||{})[t]||[0,0])[1];
const lnStageDone=id=>{const s=lnStage(id);return !!s&&lnDone(s)};
const BADGES=[
  {id:"streak-3",ic:"flame",n:"3-day streak",how:"Practise 3 days in a row",ok:()=>streakInfo().n>=3},
  {id:"streak-7",ic:"flame",n:"7-day streak",how:"Practise 7 days in a row",ok:()=>streakInfo().n>=7},
  {id:"streak-30",ic:"flame",n:"30-day streak",how:"Practise 30 days in a row",ok:()=>streakInfo().n>=30},
  {id:"daily-1",ic:"target",n:"First Daily 3",how:"Finish a Daily 3",ok:()=>d3Count()>=1},
  {id:"daily-7",ic:"target",n:"Daily 3 × 7",how:"Finish Daily 3 on 7 days",ok:()=>d3Count()>=7},
  {id:"daily-30",ic:"target",n:"Daily 3 × 30",how:"Finish Daily 3 on 30 days",ok:()=>d3Count()>=30},
  {id:"rush-10",ic:"bolt",n:"Rush 10",how:"Solve 10 in one Puzzle Rush",ok:()=>egState().rush.best>=10},
  {id:"rush-20",ic:"bolt",n:"Rush 20",how:"Solve 20 in one Puzzle Rush",ok:()=>egState().rush.best>=20},
  {id:"rush-30",ic:"bolt",n:"Rush 30",how:"Solve 30 in one Puzzle Rush",ok:()=>egState().rush.best>=30},
  {id:"free-piece",ic:"star",n:"Free-piece hunter",how:"Solve 10 hanging-piece puzzles first try",ok:()=>thClean("hangingPiece")>=10},
  {id:"piece-saver",ic:"star",n:"Piece saver",how:"Solve 8 save-your-piece puzzles first try",ok:()=>thClean("savePiece")>=8},
  {id:"mate-spotter",ic:"star",n:"Mate spotter",how:"Solve 15 mate-in-one puzzles first try",ok:()=>thClean("mateIn1")>=15},
  {id:"fork",ic:"star",n:"Fork finder",how:"Solve 10 fork puzzles first try",ok:()=>thClean("fork")>=10},
  {id:"pin",ic:"star",n:"Pin master",how:"Solve 10 pin puzzles first try",ok:()=>thClean("pin")>=10},
  {id:"skewer",ic:"star",n:"Skewer",how:"Solve 8 skewer puzzles first try",ok:()=>thClean("skewer")>=8},
  {id:"back-rank",ic:"star",n:"Back-rank hero",how:"Solve 8 back-rank mates first try",ok:()=>thClean("backRankMate")>=8},
  {id:"pieces",ic:"medal",n:"Knows every piece",how:"Finish all six piece stages in Chess basics",ok:()=>["rook","bishop","queen","king","knight","pawn"].every(lnStageDone)},
  {id:"rules",ic:"medal",n:"Rules expert",how:"Finish Castling, En passant, Promotion and Stalemate",ok:()=>["castle","ep","promo","stale"].every(lnStageDone)},
  {id:"queen-mate",ic:"medal",n:"Queen mate",how:"Finish the Queen mate stage",ok:()=>lnStageDone("qmate")},
  {id:"level-10",ic:"trend",n:"Level 10",how:"Unlock puzzle level 10",ok:()=>lvState().unlocked>=10},
  {id:"level-25",ic:"trend",n:"Level 25",how:"Unlock puzzle level 25",ok:()=>lvState().unlocked>=25},
  {id:"level-50",ic:"trend",n:"Level 50",how:"Unlock puzzle level 50",ok:()=>lvState().unlocked>=50},
  {id:"perfect-test",ic:"trophy",n:"Perfect test",how:"Get every question right in a test",ok:()=>(S.tests||[]).some(t=>t.score>=testTotal(t))},
];
/* The first check after this update only records what is already earned (no burst of celebrations). */
function bdgCheck(quiet){if(!isStudent())return [];const e=egState(),today=dayKey(),fresh=[],first=!e.bdgInit;
  for(const b of BADGES){if(e.bdg[b.id])continue;let ok=false;try{ok=b.ok()}catch(err){}if(ok){e.bdg[b.id]=today;fresh.push(b)}}
  if(first)e.bdgInit=1;
  if(fresh.length||first)save();
  if(!quiet&&!first&&fresh.length){celebrate(fresh[0].ic,`Badge: ${fresh[0].n}`,fresh[0].how+".");fresh.slice(1).forEach((b,i)=>setTimeout(()=>toast("New badge: "+b.n),3400+i*1900))}
  return fresh}
const bdgEarned=()=>BADGES.filter(b=>egState().bdg[b.id]);
function badgesCard(ids,who){const own=!ids;const have=new Set(own?bdgEarned().map(b=>b.id):ids);
  const list=own?BADGES:BADGES.filter(b=>have.has(b.id));
  if(!own&&!list.length)return `<article class="card stack"><h2 class="par-h">Badges</h2><p class="li-m">${esc(who)} hasn't earned a badge yet. Daily 3 and Puzzle Rush are quick ways to start.</p></article>`;
  return `<article class="card stack bdg-card"><div class="row" style="justify-content:space-between;align-items:baseline"><h2 class="par-h">Badges</h2><span class="li-m">${have.size} of ${BADGES.length}</span></div>
    <ul class="bdg-grid">${list.map(b=>{const on=have.has(b.id),d=own&&egState().bdg[b.id];return `<li class="bdg${on?" on":""}" title="${esc(b.how)}"><span class="bdg-ic">${ico(b.ic)}</span><span class="stack"><b>${esc(b.n)}</b><span class="li-m">${on?(d?"Earned "+new Date(d+"T12:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short"}):"Earned"):esc(b.how)}</span></span></li>`}).join("")}</ul></article>`}

/* ---------- Class challenges (teacher runs them per batch; see api/_challenges.js) ---------- */
const chDays=(a,b)=>Math.round((Date.parse(b+"T12:00:00")-Date.parse(a+"T12:00:00"))/864e5);
function chWhen(c){const t=dayKey();if(t<c.start){const n=chDays(t,c.start);return n===1?"Starts tomorrow":`Starts in ${n} days`}
  if(t>c.end)return "Finished";const n=chDays(t,c.end);return n===0?"Last day today":n===1?"Ends tomorrow":`${n+1} days left`}
function chBoard(c,teacher,max=5){const b=c.board||[],me=b.findIndex(r=>r.me);let rows=b.slice(0,max).map((r,i)=>[i,r]);
  if(me>=max)rows.push([me,b[me]]);
  let rank=0,prevVal=null;const ranks=b.map((r,i)=>{if(r.value!==prevVal){rank=i+1;prevVal=r.value}return rank});
  return `<ol class="ch-board">${rows.map(([i,r])=>`<li class="${r.me?"me":""}"><span class="ch-rank">${ranks[i]}</span><span class="ch-name">${esc(r.name)}${r.me?" (you)":""}</span><b class="ch-val">${r.value}</b></li>`).join("")}</ol>
    ${teacher&&b.length>max?`<details><summary>All ${b.length} students</summary><ol class="ch-board">${b.slice(max).map((r,j)=>`<li><span class="ch-rank">${ranks[j+max]}</span><span class="ch-name">${esc(r.name)}</span><b class="ch-val">${r.value}</b></li>`).join("")}</ol></details>`:""}`}
function chCard(c,teacher){const me=(c.board||[]).find(r=>r.me),live=dayKey()>=c.start&&dayKey()<=c.end;
  return `<article class="tile t-ch${live?" live":""}"><div class="tile-top"><span class="eyebrow">Class challenge${teacher?" · "+esc(c.batchName||c.batch):""}</span><span class="pill${live?" ok":""}">${esc(chWhen(c))}</span></div>
    <h3 class="tile-h">${esc(c.title)}</h3><p class="li-m">Counts: ${esc(c.label||"")} · ${esc(c.start)} to ${esc(c.end)}${me&&live&&!me.value?". Your first one puts you on the board!":""}</p>
    ${(c.board||[]).length?chBoard(c,teacher):`<p class="li-m">No students in this batch yet.</p>`}
    ${teacher?`<div class="row"><button class="btn ghost sm" data-ch-rm="${esc(c.id)}">Remove</button></div>`:""}</article>`}
async function loadStudentChallenges(){const node=$("#studentChallenges"),token=S.liveToken;if(!node)return;
  try{const d=await liveApi("/challenges?today="+dayKey());if(!node.isConnected||token!==S.liveToken)return;
    node.innerHTML=(d.challenges||[]).map(c=>chCard(c,false)).join("")}catch(e){}}
function chForm(){const t=dayKey();
  return `<form class="card stack adm-form" id="chNew"><h2>Start a class challenge</h2><p class="li-m">A short contest for one batch. Students see a leaderboard with first names only, inside their own batch. Short challenges (3 to 7 days) work best.</p>
    <div class="adm-fields"><label class="fld"><span>Title</span><input name="title" required maxlength="60" placeholder="Fork week"></label>
    <label class="fld"><span>Batch</span><input name="batch" required maxlength="40" list="lvBatches" placeholder="Beginners Saturday"></label>
    <label class="fld"><span>What counts</span><select name="metric"><option value="puzzles">Puzzles solved first try</option><option value="daily">Daily 3 days</option><option value="xp">XP earned</option></select></label>
    <label class="fld"><span>Starts</span><input name="start" type="date" required value="${t}"></label>
    <label class="fld"><span>Days</span><select name="days">${[3,5,7,10,14].map(n=>`<option value="${n}"${n===7?" selected":""}>${n} days</option>`).join("")}</select></label></div>
    <div class="row"><button class="btn" type="submit">Start challenge</button><p class="li-m" id="chMsg" role="status"></p></div></form><div class="stack" id="chList" aria-live="polite">${skel("rows")}</div>`}
async function chTeacherBind(root){const form=root.querySelector("#chNew");if(!form)return;const list=root.querySelector("#chList");
  const load=async()=>{try{const d=await liveApi("/challenges?today="+dayKey());if(!list.isConnected)return;
      list.innerHTML=(d.challenges||[]).length?d.challenges.map(c=>chCard(c,true)).join(""):'<p class="li-m">No challenges yet.</p>';
      list.querySelectorAll("[data-ch-rm]").forEach(b=>b.onclick=async()=>{if(!window.confirm("Remove this challenge?"))return;
        try{await liveApi("/challenges?id="+encodeURIComponent(b.dataset.chRm),{method:"DELETE"});load()}catch(e){toast(e.message)}})}
    catch(e){if(list.isConnected)list.textContent=e.message}};
  load();
  form.onsubmit=async e=>{e.preventDefault();const f=form.elements,btn=form.querySelector("button"),msg=$("#chMsg");btn.disabled=true;
    try{await liveApi("/challenges",{method:"POST",body:{title:f.title.value,batch:f.batch.value,metric:f.metric.value,start:f.start.value,days:+f.days.value}});
      f.title.value="";msg.textContent="Challenge started.";load()}catch(err){msg.textContent=err.message}finally{btn.disabled=false}}}
