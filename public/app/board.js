function drawBoard(el,fen,o={}){
  const pos=parseFen(fen),flip=o.flip;el.innerHTML="";const chk=o.check===undefined?checkSquare(fen):o.check;el.classList.toggle("live",!!o.onSquare);
  for(let r=0;r<8;r++)for(let f=0;f<8;f++){
    const file=flip?7-f:f, rank=flip?r+1:8-r, name=FILES[file]+rank;
    const s=document.createElement(o.onSquare?"button":"div");
    s.className="sq"+((file+rank)%2===0?" d":"");
    if(o.hi&&o.hi.includes(name))s.classList.add("hi");
    if(o.hint&&o.hint.includes(name))s.classList.add("hint");
    if(o.mark&&o.mark.includes(name))s.classList.add("mark");
    if(o.sel===name)s.classList.add("sel");
    if(chk===name)s.classList.add("check");
    if(o.bad&&o.bad.includes(name))s.classList.add("bad");
    if(o.miss===name)s.classList.add("miss");
    if(o.dots&&o.dots.includes(name))s.classList.add("dot");
    const p=pos.b[name];
    if(o.onSquare){s.type="button";s.dataset.s=name;s.setAttribute("aria-label",name+(p?" "+(p===p.toUpperCase()?"white ":"black ")+NAMES[p.toLowerCase()]:" empty")+(o.dots?.includes(name)?", legal move":""));s.onclick=()=>o.onSquare(name)}
    if(p){const g=document.createElement("span");g.className="pc "+(p===p.toUpperCase()?"w":"b")+" pk-"+p.toLowerCase();s.appendChild(g)}
    if(o.miss===name){const x=document.createElement("span");x.className="missx";x.setAttribute("aria-hidden","true");x.textContent="✗";s.appendChild(x)}
    if(r===7){const c=document.createElement("span");c.className="coord f";c.textContent=FILES[file];s.appendChild(c)}
    if(f===0){const c=document.createElement("span");c.className="coord r";c.textContent=rank;s.appendChild(c)}
    el.appendChild(s);
  }
  if(o.anim){const [a,b]=o.anim;const to=el.children[idx(b,flip)],pc=to&&to.querySelector(".pc");
    if(pc){const fa=FILES.indexOf(a[0]),ra=+a[1],fb=FILES.indexOf(b[0]),rb=+b[1];
      const cs=(flip?-1:1),w=el.clientWidth/8;const dx=(fa-fb)*w*cs,dy=(rb-ra)*w*cs;
      to.classList.add("moving");pc.style.transform=`translate(${dx}px,${dy}px)`;pc.getBoundingClientRect();
      requestAnimationFrame(()=>{pc.classList.add("slide");pc.style.transform="";setTimeout(()=>to.classList.remove("moving"),300)})}}
}
function idx(sq,flip){const f=FILES.indexOf(sq[0]),r=+sq[1];const col=flip?7-f:f,row=flip?r-1:8-r;return row*8+col}


function boardKeyboard(previous){
  for(const board of document.querySelectorAll("#app .board")){
    const squares=[...board.querySelectorAll("button.sq")];
    if(squares.length!==64)continue;
    let current=squares.find(b=>previous?.board===board.id&&b.dataset.s===previous.square)||squares.find(b=>b.classList.contains("sel"))||squares[0];
    const select=b=>{current.tabIndex=-1;current=b;current.tabIndex=0};
    squares.forEach(b=>{b.tabIndex=b===current?0:-1;b.onfocus=()=>select(b)});
    board.onkeydown=e=>{
      const i=squares.indexOf(e.target),row=i>>3,col=i%8;
      const target={ArrowUp:i-(row>0?8:0),ArrowDown:i+(row<7?8:0),ArrowLeft:i-(col>0?1:0),ArrowRight:i+(col<7?1:0)}[e.key];
      if(i>=0&&target!==undefined){e.preventDefault();e.stopPropagation();squares[target].focus()}
    };
    if(previous?.board===board.id&&current.dataset.s===previous.square)current.focus({preventScroll:true});
  }
}

// The king of the side to move, when it is in check ("" otherwise). Every board shows it the same way.
function checkSquare(fen){try{if(typeof Chess!=="function"||!fen||fen.split(" ").length<2)return "";const g=new Chess();if(!g.load(fen)||!g.in_check())return "";
  const t=g.turn(),b=g.board();for(let i=0;i<8;i++)for(let f=0;f<8;f++){const x=b[i][f];if(x&&x.type==="k"&&x.color===t)return "abcdefgh"[f]+(8-i)}}catch(e){}return ""}

// Drag a piece to move it (mouse, pen or finger); tapping still works. canDrag(square) says which pieces may be picked up,
// drop(from,to) plays the move. Call again after every drawBoard (the squares are new each time).
function boardDrag(board,canDrag,drop){
  if(!board)return;
  board.querySelectorAll("button.sq[data-s]").forEach(q=>{if(q.querySelector(".pc")&&canDrag(q.dataset.s))q.classList.add("drag-ok")});
  if(!board._dragInit){board._dragInit=true;   // swallow the click that follows a real drag, so it doesn't re-select the piece
    board.addEventListener("click",e=>{if(board._dragSkip&&e.detail!==0){board._dragSkip=false;e.preventDefault();e.stopImmediatePropagation()}},true)}
  let d=null;const end=()=>{if(!d)return;d.o.classList.remove("dragging");d.p.style.removeProperty("transform");d=null};
  board.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;board._dragSkip=false;const o=e.target.closest(".drag-ok"),p=o?.querySelector(".pc");if(!p)return;
    d={id:e.pointerId,o,p,x:e.clientX,y:e.clientY,mv:false};try{o.setPointerCapture(e.pointerId)}catch(err){}};
  board.onpointermove=e=>{if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(!d.mv){if(Math.hypot(dx,dy)<6)return;d.mv=true;d.o.classList.add("dragging")}d.p.style.transform=`translate(${dx}px,${dy}px)`};
  board.onpointerup=e=>{if(!d||e.pointerId!==d.id)return;const {o,mv}=d;end();if(!mv)return;board._dragSkip=true;
    const t=document.elementFromPoint(e.clientX,e.clientY)?.closest(".sq[data-s]");if(!t||!board.contains(t)||t===o)return;
    if(typeof dbg==="function")dbg("drag",o.dataset.s+"-"+t.dataset.s);drop(o.dataset.s,t.dataset.s)};
  board.onpointercancel=board.onlostpointercapture=e=>{if(d&&d.id===e.pointerId)end()};
}

/* One look for every wrong move (Practice, Puzzles, Daily 3, Rush, Basics): a soft red card with a ✗,
   a short heading, one line, then Try again. */
const MFB_HEAD=["Not quite","Not the best move","Look again","Try another idea"];
function mfbHead(seed){return MFB_HEAD[Math.abs(seed|0)%MFB_HEAD.length]}
function mfbHtml(o){return `<div class="mfb${o.small?" sm":""}" role="status" aria-live="polite"><span class="mfb-x" aria-hidden="true">✗</span>
  <div class="mfb-t"><b>${o.title||"Not quite"}</b>${o.line?`<span>${o.line}</span>`:""}</div>
  ${o.actions?`<div class="mfb-a">${o.actions}</div>`:""}</div>`}
