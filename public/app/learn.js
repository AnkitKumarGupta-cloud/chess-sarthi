/* Learn engine for single-piece levels. A level: {w:"Rd4", s:"d7 g7", b:"nf6 pc5", cap:1}
   White has one piece. Stars are collected by landing on them. Black pieces never move, but they
   capture anything that lands on a square they attack. With cap:1 every black piece must be taken. */
const LF="abcdefgh";
const lxy=s=>[LF.indexOf(s[0]),+s[1]-1];
const lsq=(f,r)=>f<0||f>7||r<0||r>7?"":LF[f]+(r+1);
const LD={r:[[1,0],[-1,0],[0,1],[0,-1]],b:[[1,1],[1,-1],[-1,1],[-1,-1]]};LD.q=LD.r.concat(LD.b);LD.k=LD.q;
const LN8=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
function lAtt(t,col,sq,occ){const [f,r]=lxy(sq),o=[];
  if(t==="p"){const d=col==="w"?1:-1;[-1,1].forEach(x=>{const s=lsq(f+x,r+d);if(s)o.push(s)});return o}
  if(t==="n"||t==="k"){(t==="n"?LN8:LD.k).forEach(([x,y])=>{const s=lsq(f+x,r+y);if(s)o.push(s)});return o}
  LD[t].forEach(([x,y])=>{let a=f+x,b=r+y,s;while((s=lsq(a,b))){o.push(s);if(occ[s])break;a+=x;b+=y}});return o}
function lParse(L){const w=L.w,b={};(L.b||"").split(" ").filter(Boolean).forEach(x=>b[x.slice(1)]=x[0]);
  return {t:w[0].toLowerCase(),at:w.slice(1),stars:(L.s||"").split(" ").filter(Boolean),en:b,cap:!!L.cap}}
/* squares black attacks, given where white stands */
function lDanger(st){const occ={...st.en};occ[st.at]=1;const d=new Set();
  for(const [s,t] of Object.entries(st.en))lAtt(t,"b",s,occ).forEach(x=>d.add(x));return d}
function lGuards(st,sq){const occ={...st.en};occ[sq]=1;return Object.entries(st.en).filter(([s,t])=>s!==sq&&lAtt(t,"b",s,occ).includes(sq)).map(([s])=>s)}
/* where white may go from here: {to, cap} (squares only, no safety check) */
function lMoves(st){const {t,at,en}=st,o=[];
  if(t==="p"){const [f,r]=lxy(at),a=lsq(f,r+1);
    if(a&&!en[a]){o.push(a);const b=lsq(f,r+2);if(r===1&&b&&!en[b])o.push(b)}
    lAtt("p","w",at,en).forEach(s=>{if(en[s])o.push(s)});return o}
  return lAtt(t,"w",at,en)}
/* play a move: returns {st, lost:[guard squares], won} */
function lPlay(st,to){const en={...st.en};delete en[to];let t=st.t;if(t==="p"&&to[1]==="8")t="q";
  const n={t,at:to,stars:st.stars.filter(s=>s!==to),en,cap:st.cap};
  const g=lGuards(n,to);return {st:n,lost:g,won:!g.length&&!n.stars.length&&(!n.cap||!Object.keys(en).length)}}
const lKey=st=>st.t+st.at+"|"+st.stars.join(",")+"|"+Object.keys(st.en).sort().join(",");
/* fewest moves to finish from st, plus the path. Losing moves are never used. */
function lSolve(st,limit=30){const seen=new Map([[lKey(st),null]]);let q=[st],d=0;
  while(q.length&&d<limit){d++;const nq=[];
    for(const s of q)for(const to of lMoves(s)){const r=lPlay(s,to);if(r.lost.length)continue;const k=lKey(r.st);if(seen.has(k))continue;seen.set(k,[lKey(s),to,s]);
      if(r.won){const path=[];let c=k;while(seen.get(c)){const e=seen.get(c);path.unshift([e[2].at,e[1]]);c=e[0]}return {par:d,path}}
      nq.push(r.st)}
    q=nq}
  return null}

/* ---------- Learn stages ----------
   Chess Sathi's own Basics course, laid out like a stage map: every stage has short levels with one goal each.
   Piece stages ("go"): one white piece, stars to collect, and a few black pieces that never move but take anything
   that lands next to them. "cap" levels: take every black piece. Position stages ("fen"): real positions played with chess.js.
   Every level is checked by test/learn.test.mjs (solvable, legal, the right number of answers). */
const LN_CATS=["The pieces","Fundamentals","Special moves"];
const go=(w,s,b,x)=>({w,s,b:b||"",...x});
const LN_ST=[
 {id:"rook",cat:0,pc:"r",name:"The rook",sub:"Straight lines, any distance",kind:"go",
  intro:"The rook slides up, down and sideways as far as it likes. It never moves diagonally.",
  lv:[
    go("Ra2","a5","pb2"),
    go("Rh1","h4 e4","ng1"),
    go("Rc2","f2 b2 b6"),
    go("Rb5","b4 b7 g7 h7"),
    go("Rg5","g7 d7 d8 a8 a6","bc5 pf5"),
    go("Rd8","d7 g7 g5 h5 h3 e3","be4"),
    go("Rb2","b3 e3 e5 h5 h7 f7 f8","na8"),
    go("Rh6","h4 e4 e7 b7 b6 d6 d3 g3","be8")
  ]},
 {id:"bishop",cat:0,pc:"b",name:"The bishop",sub:"Diagonals only",kind:"go",
  intro:"The bishop slides diagonally. It stays on the same colour of square for the whole game.",
  lv:[
    go("Bb2","d4","ne5"),
    go("Bf1","d3 b1","ng2"),
    go("Bc1","e3 f4 h2"),
    go("Be2","b5 a2 b1 d3"),
    go("Bh5","f3 d5 b3 a4 c6","ne8 ng6"),
    go("Bg1","e3 c1 a3 b4 d6 f4","nd8"),
    go("Bf2","d4 b6 a7 c5 e7 g5 h6","nh8"),
    go("Bh5","f3 d5 b3 a4 c6 e4 g2 h3","na8")
  ]},
 {id:"queen",cat:0,pc:"q",name:"The queen",sub:"Rook plus bishop",kind:"go",
  intro:"The queen moves like a rook and a bishop together: any distance, in any straight line.",
  lv:[
    go("Qd1","d6","ne1"),
    go("Qa1","a5 e5","pa2"),
    go("Qd4","d6 a5 e5"),
    go("Qb6","d4 e3 g5 g8"),
    go("Qf8","f6 c6 c3 h3 h5","na8 nc8"),
    go("Qh6","h3 e3 c5 c8 e8 e5","bh4"),
    go("Qc5","c7 e7 f8 h6 h3 g2 g5","rb1"),
    go("Qf1","b1 b5 e8 h5 h3 e3 c5 c7","bg8")
  ]},
 {id:"king",cat:0,pc:"k",name:"The king",sub:"One step at a time",kind:"go",
  intro:"The king moves one square in any direction. It may never step onto a square a black piece attacks.",
  lv:[
    go("Ke1","e2","nf1"),
    go("Kd2","c3 b4","pe2"),
    go("Kb1","b2 c2 d2"),
    go("Kd3","e4 f5 g4 e3"),
    go("Kg6","h6 h7 g8 f8 e7","nc4"),
    go("Kb2","c3 d4 e5 f6 e7 d8","na8"),
    go("Kc2","d3 e4 f4 g3 h4 g5 h6","bh8"),
    go("Kc7","d6 e5 f4 g3 h2 h1 g1 f1","ra8")
  ]},
 {id:"knight",cat:0,pc:"n",name:"The knight",sub:"The L-shaped jump",kind:"go",
  intro:"The knight jumps in an L: two squares one way, then one to the side. It hops over anything in between.",
  lv:[
    go("Nb1","c3","pd2"),
    go("Ng1","f3 e5","ph3"),
    go("Na2","b4 d5 f6","pc3"),
    go("Nd2","e4 c5 b3 a5"),
    go("Nf6","h7 f8 d7 c5 a4","pb7"),
    go("Nc5","e6 f8 h7 g5 f3 d4","na8"),
    go("Na7","c8 e7 f5 h4 f3 d4 b5","rg6"),
    go("Nc7","e8 f6 g4 h2 f1 d2 b3 a5","nh8")
  ]},
 {id:"pawn",cat:0,pc:"p",name:"The pawn",sub:"Forward, and capture diagonally",kind:"go",
  intro:"Pawns move straight ahead, two squares on their first move. They capture one square diagonally forward. On the last row a pawn becomes a queen.",
  lv:[
    go("Pe2","e4","nd3"),
    go("Pg3","g4 g5","nf4"),
    go("Pc2","c4 b5 b6","nb3 nb5"),
    go("Pf2","f4 g5 g6 g7","ng3 ng5"),
    go("Pe2","e4 d5 d6 d7 d8","nd3 nd5"),
    go("Pc2","d3 d4 d5 d6 d7 d8","nd3"),
    go("Pf2","f3 f4 f5 f6 f7 f8 h8"),
    go("Pb2","b3 b4 b5 b6 b7 b8 e8 h5")
  ]},
 {id:"capture",cat:1,pc:"x",name:"Capture",sub:"Take pieces without losing yours",kind:"go",
  intro:"Take every black piece. Black's pieces protect each other: never capture a piece that is guarded.",
  lv:[go("Ra1","","na7",{cap:1}),go("Rc5","","bb3 ng4",{cap:1}),go("Bb6","","ph4 pc3",{cap:1}),go("Nf1","","rb4 bc8",{cap:1}),go("Qd1","","nd6 bf5 pb5",{cap:1}),go("Re8","","pb2 nc1 ba3",{cap:1}),go("Kh5","","nd6 ng4 be1",{cap:1}),go("Nb7","","rh3 ba2 bh5",{cap:1})]},
 {id:"check",cat:1,pc:"check",name:"Check",sub:"Attack the king",kind:"fen",intro:"Check means the king is attacked. Find the move that gives check.",lv:[
  {fen:"4k3/8/8/8/8/8/8/R3K3 w - - 0 1",g:"check",t:"Give check with the rook."},
  {fen:"6k1/8/8/8/8/8/8/4KB2 w - - 0 1",g:"check",t:"Give check with the bishop."},
  {fen:"4k3/8/8/3N4/8/8/8/4K3 w - - 0 1",g:"check",t:"Give check with the knight."},
  {fen:"r3k3/8/8/8/8/8/8/3QK3 w - - 0 1",g:"check safe",t:"Give check where Black can't take your queen.",no:"That gives check, but Black can capture the queen."},
  {fen:"4k3/8/8/1q6/4N3/8/8/4R1K1 w - - 0 1",g:"check disc forkq",t:"Move the knight so the rook gives check, and attack the queen with the knight."},
  {fen:"q3k3/8/8/1N6/8/8/8/4K3 w - - 0 1",g:"check forkq",t:"Give check and attack the queen at the same time."},
  {fen:"4k3/3N4/8/1B6/8/8/8/4K3 w - - 0 1",g:"check double",t:"Double check: make two pieces check the king at once."}]},
 {id:"escape",cat:1,pc:"shield",name:"Out of check",sub:"Move, capture or block",kind:"fen",intro:"Your king is in check. You must get out of it right now: move the king, capture the attacker, or block.",lv:[
  {fen:"4r1k1/8/8/8/8/8/8/4K3 w - - 0 1",g:"escape",t:"Move your king out of check."},
  {fen:"6k1/8/8/8/8/8/3q4/4K3 w - - 0 1",g:"escape cap",t:"Get out of check by capturing the attacker."},
  {fen:"4r1k1/8/8/8/8/8/R2P1P2/3QKB2 w - - 0 1",g:"escape block",t:"The king can't move. Block the check."},
  {fen:"7k/8/8/8/8/5n2/5PPP/6K1 w - - 0 1",g:"escape cap",t:"Get out of check by taking the knight."},
  {fen:"6k1/8/8/8/8/Q7/2n5/1B2K3 w - - 0 1",g:"escape keepq",t:"Get out of check without losing your queen."},
  {fen:"6k1/5ppp/8/8/8/8/5PP1/r5K1 w - - 0 1",g:"escape",t:"Only one move saves your king. Find it."},
  {fen:"6k1/8/1b6/8/8/5n2/6PP/6K1 w - - 0 1",g:"escape",t:"Double check! Two pieces attack your king. Only a king move works."}]},
 {id:"mate1",cat:1,pc:"crown",name:"Mate in one",sub:"Win the game in one move",kind:"fen",intro:"Checkmate: the king is in check and has no way out. That wins the game.",lv:[
  {fen:"6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1",g:"mate",t:"Checkmate in one move."},
  {fen:"7k/8/6K1/8/8/8/8/1Q6 w - - 0 1",g:"mate",t:"Checkmate in one move."},
  {fen:"6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1",g:"mate",t:"Checkmate with the knight."},
  {fen:"5rk1/5ppp/8/8/6Q1/8/1B6/6K1 w - - 0 1",g:"mate",t:"Checkmate in one move."},
  {fen:"7k/6pp/8/6NQ/8/8/8/6K1 w - - 0 1",g:"mate",t:"Checkmate in one move."},
  {fen:"r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",g:"mate",t:"Checkmate in one move."},
  {fen:"7k/7p/5N2/8/8/8/8/6RK w - - 0 1",g:"mate",t:"Checkmate in one move."},
  {fen:"4r1k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1",g:"mate",t:"Checkmate in one move."}]},
 {id:"mate2",cat:1,pc:"crown2",name:"Mate in two",sub:"Plan two moves ahead",kind:"fen",intro:"Make a move, see Black's answer, then give checkmate. Every Black answer must lose.",lv:[
  {fen:"7k/8/8/8/8/8/R7/1R4K1 w - - 0 1",g:"mate2",t:"Checkmate in two moves."},
  {fen:"6k1/5ppp/8/3N4/8/8/8/3Q2K1 w - - 0 1",g:"mate2",t:"Checkmate in two moves."},
  {fen:"r6k/6pp/7N/8/8/1Q6/8/6K1 w - - 0 1",g:"mate2",t:"Checkmate in two moves. A sacrifice helps."},
  {fen:"7k/5ppp/5R2/6Q1/8/8/8/7K w - - 0 1",g:"mate2",t:"Checkmate in two moves."},
  {fen:"2k5/5Q2/8/2K5/8/8/8/8 w - - 0 1",g:"mate2",t:"Checkmate in two moves. The first move is quiet."},
  {fen:"K5k1/8/8/R7/8/8/2R5/8 w - - 0 1",g:"mate2",t:"Checkmate in two moves. The first move is not a check."},
  {fen:"7k/5p1p/1R6/8/R7/8/8/7K w - - 0 1",g:"mate2",t:"Checkmate in two moves. Black has four answers: beat them all."}]},
 {id:"qmate",cat:1,pc:"qm",name:"Queen mate",sub:"King and queen against a lone king",kind:"fen",intro:"With a king and queen you can always checkmate a lone king. Push it to the edge, bring your king close, and watch out for stalemate.",lv:[
  {fen:"7k/8/6K1/8/8/Q7/8/8 w - - 0 1",g:"mate",t:"Checkmate on the edge. Your king guards the escape squares."},
  {fen:"8/8/8/8/4Q3/4K3/8/4k3 w - - 0 1",g:"mate",t:"The king is on the edge. Checkmate in one, but don't take away all its moves without check."},
  {fen:"8/7Q/8/8/8/7K/8/7k w - - 0 1",g:"mate",t:"Only one queen move mates here. Four others are stalemate."},
  {fen:"8/8/6Q1/8/8/K7/8/k7 w - - 0 1",g:"mate",t:"Checkmate in the corner. Seven moves here are stalemate!"},
  {fen:"4k3/8/8/4K3/8/8/8/3Q4 w - - 0 1",g:"mate2",t:"Checkmate in two. First bring your king closer: a quiet move."},
  {fen:"8/8/8/8/8/k7/8/1QK5 w - - 0 1",g:"mate2",t:"Checkmate in two. Box the king in with a quiet queen move, without stalemate."}]},
 {id:"castle",cat:2,pc:"castle",name:"Castling",sub:"King to safety, rook to work",kind:"fen",intro:"Castling moves the king two squares toward a rook, and the rook jumps over it. Not allowed once the king or that rook has moved, and never out of, through, or into check.",lv:[
  {fen:"4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1",g:"castle",t:"Castle on the short side: move the king two squares right."},
  {fen:"4k3/8/8/8/8/8/PPP5/R3K3 w Q - 0 1",g:"castle",t:"Castle on the long side."},
  {fen:"4k3/8/8/8/8/8/5PPP/4K2R w - - 0 1",q:1,v:"nocastle",t:"Earlier in this game your king stepped to f1 and came back to e1. Can White castle short now?",a:["Yes, castle short","No, castling is gone"],ok:1,
   no:"Look again: the king has already moved once.",why:"Once the king has moved, it can never castle again, even after it walks back to e1."},
  {fen:"4k3/8/b7/8/8/8/8/R3K2R w KQ - 0 1",g:"castle",t:"Only one way of castling is allowed here. Find it.",no:"The king may not pass through a square the bishop attacks."},
  {fen:"2r1k3/8/8/8/8/8/8/R3K2R w KQ - 0 1",g:"castle",t:"Castle, but look where the rook on c8 is aiming.",no:"Long castling would put your king on c1, which the rook attacks."},
  {fen:"2rkr3/2p1p3/8/8/8/8/8/R3K3 w Q - 0 1",g:"castle mate",t:"Checkmate by castling!"}]},
 {id:"ep",cat:2,pc:"p",name:"En passant",sub:"The sneaky pawn capture",kind:"fen",intro:"When a pawn jumps two squares and lands beside your pawn, you may take it as if it moved one. Only on the very next move.",lv:[
  {fen:"4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1",g:"ep",t:"Black's pawn just jumped from d7 to d5. Capture it en passant."},
  {fen:"4k3/8/8/8/3Pp3/8/8/4K3 b - d3 0 1",g:"ep",t:"You play Black. White's pawn jumped to d4. Take it en passant."},
  {fen:"4k3/8/8/3pP3/8/7P/8/4K3 w - - 0 1",q:1,v:"noep",t:"Black's pawn jumped from d7 to d5 two moves ago. Since then you played h3 and Black moved the king. Can you still take it en passant?",a:["Yes, take on d6","No, the chance has passed"],ok:1,
   no:"Count the moves: the jump was not Black's last move.",why:"En passant is only allowed on the very next move after the jump. Wait one move and it's gone."},
  {fen:"8/8/8/3pP3/4K3/8/8/k7 w - d6 0 1",g:"ep",t:"The pawn that just jumped gives check! Escape by taking it en passant."},
  {fen:"4k3/8/8/3pP3/8/8/8/4RK2 w - d6 0 1",g:"ep check",t:"Take en passant and give check with the rook."},
  {fen:"k7/2K5/8/Pp6/R7/8/8/8 w - b6 0 1",g:"ep mate",t:"Black's pawn just jumped to b5. Take it en passant and checkmate!"}]},
 {id:"promo",cat:2,pc:"q",name:"Promotion",sub:"A pawn becomes a new piece",kind:"fen",intro:"A pawn that reaches the last row turns into a queen, rook, bishop or knight. Usually a queen, but not always.",lv:[
  {fen:"8/4P3/8/8/8/k7/8/4K3 w - - 0 1",g:"promo q",t:"Promote your pawn to a queen."},
  {fen:"3r4/4P3/8/8/8/k7/8/4K3 w - - 0 1",g:"promo cap",t:"Promote by capturing the rook."},
  {fen:"k7/4P3/8/8/8/8/8/4K3 w - - 0 1",g:"promo check",t:"Promote and give check."},
  {fen:"8/2q1P1k1/8/8/8/8/8/4K3 w - - 0 1",g:"promo n forkq",t:"Promote to the piece that checks the king and attacks the queen."},
  {fen:"8/5P1k/8/6K1/8/8/8/8 w - - 0 1",g:"promo r nostale",t:"Promote, but a queen here would be stalemate. Pick the piece that keeps winning.",no:"Not that piece. A queen is stalemate here; a rook keeps the win."},
  {fen:"8/5P1R/6k1/4B3/5K2/8/8/8 w - - 0 1",g:"promo n mate",t:"Promote and checkmate at once. A queen won't do it.",no:"That doesn't mate. Which new piece could jump to give check?"}]},
 {id:"stale",cat:2,pc:"stale",name:"Stalemate",sub:"No moves, no check: a draw",kind:"fen",intro:"Stalemate: it's your opponent's turn, they are not in check, and they have no legal move. The game is a draw.",lv:[
  {fen:"k7/8/8/8/8/8/8/2Q2K2 w - - 0 1",g:"draw",t:"Make a stalemate: leave the black king with no moves, without check."},
  {fen:"3K1k2/8/Q7/8/8/8/8/8 w - - 0 1",g:"draw",t:"Make a stalemate with one queen move."},
  {fen:"7k/5Q2/6K1/8/8/8/p7/8 b - - 0 1",q:1,v:"notstale",t:"Black to move. The black king has no safe square and is not in check. Is it stalemate?",a:["Yes, it's a draw","No, Black can still move"],ok:1,
   no:"Look at every black piece, not just the king.",why:"The pawn on a2 can still move, so it isn't stalemate. Stalemate means no legal move for any piece."},
  {fen:"7k/5K2/8/1Q6/8/8/8/8 w - - 0 1",g:"mate",t:"Checkmate, and watch out: three queen moves here are stalemate.",no:"Careful: that is a draw by stalemate, not checkmate."},
  {fen:"k1K5/8/8/8/8/8/8/6Q1 w - - 0 1",g:"mate",t:"Only one move checkmates. Seven other moves are stalemate!"},
  {fen:"8/8/k7/8/8/4q2p/1Q5P/7K w - - 0 1",g:"sacdraw",t:"You're losing: Black has a queen and your king is stuck. Give away your queen with check so any capture leaves you stalemated.",no:"Black doesn't have to take that. Find a check Black can only answer by capturing."}]}];
const lnStage=id=>LN_ST.find(s=>s.id===id);
const lnStars=()=>{const p=p0();return p.ln||(p.ln={})};
const lnStageStars=s=>(lnStars()[s.id]||[]).slice(0,s.lv.length).reduce((a,v)=>a+(v||0),0);
const lnTotal=()=>LN_ST.reduce((a,s)=>a+lnStageStars(s),0),lnMax=()=>LN_ST.reduce((a,s)=>a+s.lv.length*3,0);
const lnDone=s=>(lnStars()[s.id]||[]).filter(Boolean).length>=s.lv.length;
const LN_ICON={x:"⚔",check:"+",shield:"⛨",crown:"#",crown2:"##",castle:"O-O",stale:"½",qm:"♛#"};
const lnIcon=s=>"kqrbnp".includes(s.pc)&&s.pc.length===1?`<span class="pc w pk-${s.pc}"></span>`:`<span class="ln-glyph">${LN_ICON[s.pc]||"?"}</span>`;

/* ---------- position goals (same rules as test/learn.test.mjs) ---------- */
function lnBoardMap(g){const B={};g.board().forEach((row,i)=>row.forEach((x,f)=>{if(x)B[LF[f]+(8-i)]=x.color+x.type.toUpperCase()}));return B}
function lnKing(B,c){return Object.keys(B).find(s=>B[s]===c+"K")}
function lnCheckers(g){const B=lnBoardMap(g),me=g.turn(),them=me==="w"?"b":"w",k=lnKing(B,me);if(!k)return [];
  return Object.keys(B).filter(s=>B[s][0]===them&&lAtt(B[s][1].toLowerCase(),them,s,B).includes(k))}
function lnGoal(lv,before,m,after){const t=lv.g.split(" "),k=t[0],has=x=>t.slice(1).includes(x),f=m.flags;
  let ok=k==="mate"?after.in_checkmate():k==="check"?after.in_check():k==="draw"?after.in_stalemate():k==="castle"?/[kq]/.test(f):
    k==="ep"?f.includes("e"):k==="sacdraw"?lnSacOk(after):k==="promo"?!!m.promotion&&(!t.some(x=>/^[qrbn]$/.test(x))||has(m.promotion)):k==="escape"?before.in_check():false;
  if(!ok)return false;
  if(has("mate")&&!after.in_checkmate())return false;
  if(has("check")&&!after.in_check())return false;
  if(has("cap")&&!m.captured)return false;
  if(has("block")&&(m.piece==="k"||m.captured))return false;
  if(has("nostale")&&after.in_stalemate())return false;
  const replies=()=>after.moves({verbose:true});
  if(has("safe")&&replies().some(r=>r.to===m.to))return false;
  if(has("disc")){const c=lnCheckers(after);if(!c.length||c.includes(m.to))return false}
  if(has("double")&&lnCheckers(after).length<2)return false;
  if(has("forkq")){const B=lnBoardMap(after),them=after.turn();if(!lAtt(m.promotion||m.piece,m.color,m.to,B).some(s=>B[s]===them+"Q"))return false}
  if(has("keepq")&&replies().some(r=>r.captured==="q"))return false;
  return true}
/* stalemate rescue: after the move Black is in check and every answer leaves the mover stalemated */
function lnSacOk(after){if(!after.in_check())return false;const rs=after.moves({verbose:true});if(!rs.length)return false;
  return rs.every(r=>{after.move(r);const x=after.in_stalemate();after.undo();return x})}
const lnMates=g=>g.moves({verbose:true}).filter(m=>{g.move(m);const x=g.in_checkmate();g.undo();return x});
/* mate in two: after the first move, does every Black answer leave a mate in one? */
function lnMate2Ok(g){if(g.in_checkmate()||g.in_stalemate())return false;
  for(const r of g.moves({verbose:true})){g.move(r);const ok=lnMates(g).length>0;g.undo();if(!ok)return false}return true}
function lnBestReply(g){let best=null;for(const r of g.moves({verbose:true})){g.move(r);const n=lnMates(g).length;g.undo();if(!best||n<best.n||n===best.n&&r.piece==="k")best={r,n}}return best&&best.r}
function lnSolutions(lv,g){if(lv.q)return [];if(lv.g==="mate2"){return g.moves({verbose:true}).filter(m=>{g.move(m);const ok=lnMate2Ok(g);g.undo();return ok})}
  return g.moves({verbose:true}).filter(m=>{const b=new Chess(g.fen());const a=new Chess(g.fen());a.move(m);return lnGoal(lv,b,m,a)})}
const lnName=t=>({p:"pawn",n:"knight",b:"bishop",r:"rook",q:"queen",k:"king"})[t];
/* Why a wrong move failed, in plain words */
function lnWhy(lv,before,m,after){const t=lv.g.split(" "),k=t[0],has=x=>t.includes(x);if(lv.no&&!(k==="mate"&&!after.in_check()))return lv.no;
  const rs=after.moves({verbose:true});
  if(k==="mate"||has("mate")||k==="mate2"){
    if(after.in_stalemate())return "That's stalemate, a draw. The black king has no move but isn't in check.";
    if(!after.in_check())return k==="mate2"?"Black has a defence after that. Look for a stronger first move.":"That's not check, so it can't be checkmate.";
    const km=rs.find(r=>r.piece==="k"&&!r.captured),cp=rs.find(r=>r.captured),bl=rs.find(r=>r.piece!=="k"&&!r.captured);
    if(cp)return `Check, but Black takes your ${lnName(cp.captured)} on ${cp.to}.`;
    if(km)return `Check, but the king escapes to ${km.to}.`;
    if(bl)return `Check, but Black blocks with ${bl.san}.`;
    return "Not checkmate yet."}
  if(k==="check"){if(!after.in_check())return "That doesn't attack the king.";
    if(has("safe"))return "Check, but Black can capture that piece.";if(has("disc"))return "Check, but from the piece you moved. Uncover a check from the rook instead.";
    if(has("double"))return "Only one piece is giving check. Find the move where two pieces check together.";if(has("forkq"))return "Check, but the queen isn't attacked too.";}
  if(k==="escape"){if(has("cap"))return "Out of check, but you can do better: capture the attacker.";if(has("block"))return "Put a piece in the way of the check.";
    if(has("keepq"))return "Your king is safe, but now Black takes your queen.";}
  if(k==="sacdraw")return after.in_check()?"Check, but Black can step out of it instead of taking.":"Black doesn't have to take that. Find a check Black can only answer by capturing.";
  if(k==="draw"){if(after.in_checkmate())return "That's checkmate! Here we want stalemate.";if(after.in_check())return "That's check, not stalemate.";
    const r=rs[0];return r?`Black can still move: ${r.san}.`:"Not quite.";}
  if(k==="castle")return /[kq]/.test(m.flags)?(has("check")?"That castles, but gives no check.":"Castling that way isn't the answer here."):"That isn't castling. Move the king two squares toward a rook.";
  if(k==="ep")return "Capture en passant: your pawn moves diagonally to the square right behind the black pawn.";
  if(k==="promo")return m.promotion?(has("cap")?"Promote by capturing instead.":has("check")?"That piece doesn't give check from there.":has("n")?"Think about which piece jumps to attack two things.":"Pick a different piece."):"Push the pawn to the last row.";
  return "Not quite. Try again."}

/* ---------- state ---------- */
let LNS={v:"map",id:"",i:0};
function lnOpen(id,i){const s=lnStage(id);if(!s)return;BAS.tok++;BAS.mode="ln";const done=lnStars()[id]||[];
  LNS={v:"play",id,i:i!=null?i:Math.max(0,s.lv.findIndex((_,j)=>!done[j]))};if(LNS.i<0)LNS.i=0;lnLoad();render();window.scrollTo(0,0)}
function lnLoad(){const s=lnStage(LNS.id),L=s.lv[LNS.i];Object.assign(LNS,{seq:(LNS.seq||0)+1,fin:null,msg:"",hint:0,miss:0,moves:0,hist:[],sel:"",lock:false,anim:null,gone:null,pop:"",arrow:null,warn:[],last:[],promo:null,phase:0,picked:[]});
  if(s.kind==="go"){LNS.st=lParse(L);LNS.par=lSolve(LNS.st,30).par;LNS.B=lnGoBoard(LNS.st);LNS.flip=false}
  else{LNS.g=new Chess(L.fen);LNS.B=lnBoardMap(LNS.g);LNS.flip=!L.q&&LNS.g.turn()==="b";LNS.me=LNS.g.turn()}}
function lnGoBoard(st){const B={};Object.entries(st.en).forEach(([s,t])=>B[s]="b"+t.toUpperCase());B[st.at]="w"+st.t.toUpperCase();return B}
function lnLater(fn,ms){const k=BAS.tok,me=LNS,q=LNS.seq;setTimeout(()=>{if(k===BAS.tok&&me===LNS&&q===LNS.seq&&BAS.mode==="ln"&&route()==="basics")fn()},ms)}
function lnSave(stars){const a=lnStars()[LNS.id]||(lnStars()[LNS.id]=[]);if(stars>(a[LNS.i]||0))a[LNS.i]=stars;save()}
function lnWin(stars,line){LNS.lock=true;LNS.fin={stars,line};lnSave(stars);sfx("win");render()}

/* ---------- piece stages ---------- */
function lnOpeningChoice(){return !LNS.st.cap&&LNS.i<5}
function lnGoTargets(){
  const st=LNS.st,moves=lMoves(st);
  if(!lnOpeningChoice())return moves;
  if(LNS.moves>=LNS.par)return [];
  return moves.filter(s=>st.stars.includes(s)||st.en[s]);
}
function lnGoTap(sq){if(LNS.lock||LNS.fin)return;const st=LNS.st,n=lnName(st.t);
  if(lnOpeningChoice()&&LNS.moves>=LNS.par)return;
  if(sq===st.at){LNS.sel=LNS.sel?"":sq;LNS.msg="";render();return}
  if(!LNS.sel){if(LNS.B[sq])return;LNS.sel=st.at}
  if(!lnGoTargets().includes(sq)){
    LNS.msg=lnOpeningChoice()&&lMoves(st).includes(sq)?"Choose a star or capture a piece.":`The ${n} can't move there.`;
    LNS.wrongMsg=LNS.msg,sfx("wrong");render();return
  }
  const r=lPlay(st,sq);LNS.arrow=null;LNS.warn=[];
  if(r.lost.length){const g=r.lost[0],gt=lnName(st.en[g]);
    if(st.t==="k"){LNS.msg=`Your king can't step onto ${sq}: the ${gt} on ${g} attacks it.`;LNS.wrongMsg=LNS.msg,sfx("wrong");render();return}
    const before={...LNS.B};LNS.B=lnGoBoard(r.st);LNS.B[sq]="w"+r.st.t.toUpperCase();lnAnim(before);LNS.lock=true;LNS.sel="";render();
    lnLater(()=>{const b2={...LNS.B};LNS.B[sq]=b2[g];delete LNS.B[g];lnAnim(b2);sfx("capture");
      LNS.msg=`The ${gt} on ${g} takes your ${n}! The level starts again.`;render();
      lnLater(()=>{const m=LNS.msg;lnLoad();LNS.msg=m;render()},1500)},380);return}
  LNS.hist.push({st:LNS.st,moves:LNS.moves});
  const before={...LNS.B};LNS.st=r.st;LNS.B=lnGoBoard(r.st);LNS.moves++;LNS.sel="";LNS.msg="";
  if(st.stars.includes(sq))LNS.pop=sq;lnAnim(before);sfx(st.en[sq]?"capture":"move");
  if(st.t==="p"&&r.st.t==="q")LNS.msg="Your pawn reached the last row and became a queen!";
  if(r.won){const p=LNS.par,m=LNS.moves,s=m<=p&&LNS.hint<2?3:m<=p+Math.max(1,Math.ceil(p/4))?2:1;lnWin(LNS.hint&&s===3?2:s);return}
  if(lnOpeningChoice()&&!lnGoTargets().length)LNS.msg="This route leaves stars behind. Undo a move or restart.";
  render()}
function lnAnim(before){if(LNS.dragged){LNS.anim=null;LNS.gone=null;return}const d=pbDiff(before,LNS.B);LNS.anim=d.anim;LNS.gone=d.gone}
function lnGoHint(){const r=lSolve(LNS.st,lnOpeningChoice()?LNS.par-LNS.moves:30);LNS.hint++;LNS.sel="";
  if(!r){LNS.msg="This route is stuck. Press Undo or Restart.";render();return}
  if(LNS.hint===1){LNS.warn=[...lDanger(LNS.st)];LNS.msg=Object.keys(LNS.st.en).length?"Red squares are guarded. Landing there loses your piece.":`The best route takes ${r.par} more move${r.par===1?"":"s"}.`;
    if(!Object.keys(LNS.st.en).length){LNS.arrow=r.path[0];LNS.hint=2}}
  else{LNS.arrow=r.path[0];LNS.msg=`Try ${r.path[0][0]} to ${r.path[0][1]}.`}
  render()}
function lnGoUndo(){const h=LNS.hist.pop();if(!h)return;const before={...LNS.B};LNS.st=h.st;LNS.moves=h.moves;LNS.B=lnGoBoard(h.st);LNS.sel="";LNS.msg="";LNS.arrow=null;LNS.warn=[];lnAnim(before);render()}

/* ---------- position stages ---------- */
function lnFenTargets(from){return LNS.g.moves({square:from,verbose:true})}
function lnFenTap(sq){if(LNS.lock||LNS.fin||LNS.promo||lnStage(LNS.id).lv[LNS.i].q)return;const g=LNS.g,me=LNS.me,pc=g.get(sq);
  if(pc&&pc.color===me){LNS.sel=LNS.sel===sq?"":sq;LNS.msg="";render();return}
  if(!LNS.sel)return;
  const ms=lnFenTargets(LNS.sel).filter(m=>m.to===sq);
  if(!ms.length){LNS.msg="That move isn't allowed.";LNS.wrongMsg=LNS.msg,sfx("wrong");LNS.sel="";render();return}
  if(ms[0].promotion){LNS.promo={from:LNS.sel,to:sq};render();return}
  lnFenMove({from:LNS.sel,to:sq})}
function lnFenMove(mv){const s=lnStage(LNS.id),L=s.lv[LNS.i],g=LNS.g,before=new Chess(g.fen()),B0={...LNS.B};
  const m=g.move(mv);LNS.promo=null;LNS.sel="";LNS.arrow=null;if(!m)return;
  LNS.B=lnBoardMap(g);LNS.last=[m.from,m.to];lnAnim(B0);sfx(m.captured?"capture":"move");
  const two=L.g==="mate2"&&LNS.phase===0;
  const ok=two?lnMate2Ok(g):LNS.phase===1?g.in_checkmate():lnGoal(L,before,m,g);
  if(!ok){LNS.miss++;LNS.lock=true;LNS.msg=lnWhy(LNS.phase===1?{g:"mate"}:L,before,m,g);LNS.wrongMsg=LNS.msg,sfx("wrong");render();
    lnLater(()=>{g.undo();const B1={...LNS.B};LNS.B=lnBoardMap(g);LNS.last=[];lnAnim(B1);LNS.lock=false;render()},1300);return}
  if(two){LNS.phase=1;LNS.lock=true;LNS.msg="Good first move. Here comes Black's answer...";render();
    lnLater(()=>{const r=lnBestReply(g),B1={...LNS.B};g.move(r);LNS.B=lnBoardMap(g);LNS.last=[r.from,r.to];lnAnim(B1);sfx(r.captured?"capture":"move");LNS.lock=false;LNS.msg=`Black played ${r.san}. Now checkmate!`;render()},700);return}
  const st=LNS.miss===0&&!LNS.hint?3:LNS.miss<=1&&LNS.hint<2?2:1;
  if(L.g==="sacdraw"){LNS.lock=true;LNS.msg="Check! Black has to take...";render();
    lnLater(()=>{const r=g.moves({verbose:true})[0],B1={...LNS.B};g.move(r);LNS.B=lnBoardMap(g);LNS.last=[r.from,r.to];lnAnim(B1);sfx("capture");
      lnWin(st,m.san);LNS.fin.why=`Black played ${r.san}. Now you have no legal move and you're not in check: stalemate, a draw!`;render()},800);return}
  lnWin(st,m.san)}
/* rule questions: the board is a picture, the answer is a button */
function lnAnswer(i){const L=lnStage(LNS.id).lv[LNS.i];if(LNS.fin||LNS.lock)return;
  if(i===L.ok){lnWin(LNS.miss?(LNS.miss>1?1:2):3,"");LNS.fin.why=L.why;render();return}
  LNS.miss++;LNS.picked=(LNS.picked||[]).concat(i);LNS.msg=L.no||"Not quite. Look again.";LNS.wrongMsg=LNS.msg,sfx("wrong");render()}
function lnFenHint(){const L=lnStage(LNS.id).lv[LNS.i],sol=LNS.phase===1?lnMates(LNS.g):lnSolutions(L,LNS.g);LNS.hint++;LNS.sel="";
  if(!sol.length){LNS.msg="Press Restart.";render();return}
  if(LNS.hint===1){LNS.sel="";LNS.arrow=null;LNS.hiFrom=sol[0].from;LNS.msg=`Look at your ${lnName(sol[0].piece)} on ${sol[0].from}.`}
  else{LNS.arrow=[sol[0].from,sol[0].to];LNS.msg=`Try ${sol[0].san}.`}
  render()}

/* ---------- views ---------- */
function lnBoard(o){const flip=o.flip,B=o.B,mv={};let h="";
  (o.anim||[]).forEach(([f,t])=>{const [a,b]=lxy(f),[c,d]=lxy(t);mv[t]=flip?[c-a,b-d]:[a-c,d-b]});
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){const f=flip?7-c:c,rk=flip?r:7-r,s=LF[f]+(rk+1),p=B[s],cls=["sq"];
    if((f+rk)%2===0)cls.push("d");if(o.sel===s)cls.push("sel");if((o.dots||[]).includes(s))cls.push(p?"capd":"dot");if((o.warn||[]).includes(s))cls.push("warn");if((o.last||[]).includes(s))cls.push("last");if(o.hi===s)cls.push("hi");if(o.bad===s)cls.push("bad");if(o.check===s)cls.push("check");
    const pc=p?`<span class="pc ${p[0]} pk-${p[1].toLowerCase()}${mv[s]?" slide":""}"${mv[s]?` style="--dx:${mv[s][0]};--dy:${mv[s][1]}"`:""}></span>`:"",
      gh=(o.gone||{})[s]?`<span class="pc ${o.gone[s][0]} pk-${o.gone[s][1].toLowerCase()} ghost"></span>`:"",
      st=(o.stars||[]).includes(s)||o.pop===s?`<span class="pb-star${o.pop===s?" pop":p?" occupied":""}">★</span>`:"";
    h+=`<button class="${cls.join(" ")}" data-s="${s}" aria-label="${s}${p?(p[0]==="w"?" white ":" black ")+lnName(p[1].toLowerCase()):" empty"}${(o.stars||[]).includes(s)?", star":""}">${gh}${pc}${st}${r===7?`<span class="coord f">${LF[f]}</span>`:""}${c===0?`<span class="coord r">${rk+1}</span>`:""}</button>`}
  let ar="";if(o.arrow){const P=s=>{const [x,y]=lxy(s);return flip?[7-x,y]:[x,7-y]},[a,b]=P(o.arrow[0]),[c,d]=P(o.arrow[1]),len=Math.hypot(c-a,d-b)||1,ux=(c-a)/len,uy=(d-b)/len;
    ar=`<svg class="pb-guide-arrow" viewBox="0 0 8 8" aria-hidden="true"><defs><marker id="ln-tip" markerUnits="userSpaceOnUse" markerWidth=".35" markerHeight=".35" refX=".31" refY=".175" orient="auto"><path d="M0 0 .35 .175 0 .35Z" fill="currentColor"/></marker></defs><line x1="${a+.5+.3*ux}" y1="${b+.5+.3*uy}" x2="${c+.5-.24*ux}" y2="${d+.5-.24*uy}" stroke="currentColor" stroke-width=".085" stroke-linecap="round" marker-end="url(#ln-tip)"/></svg>`}
  return `<div class="board live bas-board pb-board ln-board" id="lnBoard">${h}${ar}</div>`}
function lnMap(lead=""){const tot=lnTotal(),max=lnMax(),pct=Math.round(tot/max*100);
  const next=LN_ST.find(s=>!lnDone(s));
  return `<div class="bm-top">${lead}<div class="ln-top card"><div class="stack"><span class="eyebrow">Your course</span><b class="ln-tot">★ ${tot} <small>of ${max}</small></b></div>
    <div class="ln-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
    ${next?`<button class="btn" data-ln="open" data-id="${next.id}">${tot?"Continue":"Start"}: ${next.name}</button>`:'<span class="pill done">Course complete</span>'}</div></div>
  ${LN_CATS.map((c,ci)=>`<h2 class="ln-cat">${c}</h2><div class="ln-grid">${LN_ST.filter(s=>s.cat===ci).map(s=>{const n=lnStageStars(s),m=s.lv.length*3,done=lnDone(s),cur=next===s;
    return `<button class="ln-stage${done?" done":""}${cur?" cur":""}" data-ln="open" data-id="${s.id}"><span class="ln-ic">${lnIcon(s)}</span><span class="stack ln-txt"><b>${s.name}</b><span class="li-m">${s.sub}</span>
      <span class="ln-meta"><span>${s.lv.length} levels</span><span class="ln-sc">★ ${n}/${m}</span></span></span><span class="ln-prog" aria-hidden="true"><i style="width:${Math.round(n/m*100)}%"></i></span>${done?'<span class="ln-ok" aria-label="Done">✓</span>':cur?'<span class="pill">Next</span>':""}</button>`}).join("")}</div>`).join("")}`}
function lnPlay(){const s=lnStage(LNS.id),L=s.lv[LNS.i],tot=s.lv.length,done=lnStars()[s.id]||[],go=s.kind==="go",f=LNS.fin;
  let goal,stats,board;
  if(go){const st=LNS.st,left=st.stars.length,en=Object.keys(st.en).length;
    const total=lParse(L).stars.length;
    goal=st.cap?`Capture all ${Object.keys(lParse(L).en).length} black pieces. Never take a piece that is guarded.`:
      `Collect ${total===1?"the star":"all "+total+" stars"} in ${total} move${total===1?"":"s"}.${en?" Watch for guarded squares.":""}`;
    stats=[["Moves",LNS.moves],["Best",LNS.par],[st.cap?"Pieces left":"Stars left",st.cap?en:left]];
    board=lnBoard({B:LNS.B,sel:LNS.sel,dots:LNS.sel?lnGoTargets():[],stars:st.stars,warn:LNS.warn,anim:LNS.anim,gone:LNS.gone,pop:LNS.pop,arrow:LNS.arrow})}
  else{goal=L.t;
    stats=L.q?[["Tries",LNS.miss]]:[["Tries",LNS.miss],["Hints",LNS.hint]];
    board=lnBoard({B:LNS.B,flip:LNS.flip,sel:LNS.sel,dots:LNS.sel?lnFenTargets(LNS.sel).map(m=>m.to):[],last:LNS.last,hi:LNS.hint===1&&!LNS.arrow?LNS.hiFrom:"",check:LNS.g.in_check()?lnKing(LNS.B,LNS.g.turn()):"",anim:LNS.anim,gone:LNS.gone,arrow:LNS.arrow})}
  const status=f?"":LNS.msg||(L.q?"Choose an answer.":go?(LNS.sel?(lnOpeningChoice()?"Choose a star or capture a piece.":"Tap a dot to move."):`Tap or drag your ${lnName(LNS.st.t)}.`):LNS.phase===1?"Now checkmate!":"Your move.");
  const idx=LN_ST.indexOf(s),nextStage=LN_ST[idx+1];
  return `<section class="view pb-challenge ln-play">
    <header class="pb-challenge-head">
      <button class="back" data-ln="map">← Chess Basics</button>
      <h1><span class="ln-ic sm">${lnIcon(s)}</span> ${s.name}</h1>
      <span class="pb-challenge-score">★ ${lnStageStars(s)} / ${tot*3}</span>
      <div class="ln-dots" role="list">${s.lv.map((_,j)=>`<button role="listitem" class="ln-dot${j===LNS.i?" cur":""}${done[j]?" s"+done[j]:""}" data-ln="lvl" data-i="${j}" aria-label="Level ${j+1}${done[j]?", "+done[j]+" stars":""}">${j+1}</button>`).join("")}</div>
    </header>
    <div class="pb-challenge-grid">
      <div class="pb-challenge-board">${board}
        ${LNS.promo?`<div class="promo pb-promo ln-promo" role="group" aria-label="Choose a piece"><span class="li-m">Promote to:</span>${["q","r","b","n"].map(p=>`<button class="chip" data-ln="promo" data-v="${p}"><i class="pc inline ${LNS.me} pk-${p}" aria-hidden="true"></i> ${lnName(p)}</button>`).join("")}</div>`:""}</div>
      <aside class="pb-challenge-panel">
        ${LNS.i===0&&!f?`<p class="ln-intro">${s.intro}</p>`:""}
        <div><span class="pb-challenge-level">Level ${LNS.i+1} of ${tot}</span><h2>${goal}</h2></div>
        <dl class="pb-challenge-stats">${stats.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
        ${f?`<div class="ln-win" role="status"><div class="ln-win-st">${basStars(f.stars)}</div><b>${f.stars===3?"Perfect!":"Level cleared!"}</b>
            <p class="li-m">${go?`${LNS.moves} move${LNS.moves===1?"":"s"}, best is ${LNS.par}.`:f.why?esc(f.why):f.line?`${f.line} was the move.`:""}${f.stars<3?" Try again for 3 stars.":""}</p>
            <div class="row">${f.stars<3?`<button class="btn ghost" data-ln="retry">Try again</button>`:""}${LNS.i<tot-1?`<button class="btn" data-ln="next">Next level</button>`:nextStage?`<button class="btn" data-ln="open" data-id="${nextStage.id}">Next: ${nextStage.name}</button>`:`<button class="btn" data-ln="map">Back to the map</button>`}</div></div>`
          :`${LNS.msg&&LNS.wrongMsg===LNS.msg?mfbHtml({title:mfbHead(Math.max(0,LNS.miss-1)),line:esc(LNS.msg),small:1}):`<p class="pb-challenge-status" role="status" aria-live="polite">${esc(status)}</p>`}
        ${L.q?`<div class="ln-quiz" role="group" aria-label="Answers">${L.a.map((a,j)=>`<button class="btn ${LNS.picked.includes(j)?"ghost ln-no":"ghost"}" data-ln="ans" data-i="${j}" ${LNS.picked.includes(j)?"disabled":""}>${esc(a)}</button>`).join("")}</div>`:`<div class="pb-challenge-actions"><button class="btn" data-ln="hint" ${LNS.lock?"disabled":""}>Hint</button>
          <div class="pb-challenge-secondary">${go?`<button class="btn ghost" data-ln="undo" ${LNS.hist.length&&!LNS.lock?"":"disabled"}>Undo</button>`:""}<button class="btn ghost" data-ln="retry" ${LNS.lock?"disabled":""}>Restart</button></div></div>`}`}
      </aside>
    </div></section>`}
function lnView(){return LNS.v==="play"?lnPlay():basMenu()}
function lnTap(sq){const s=lnStage(LNS.id);if(!s)return;s.kind==="go"?lnGoTap(sq):lnFenTap(sq)}
function lnAfter(){
  const H={map:()=>{BAS.tok++;BAS.mode="menu";LNS.v="map";render();window.scrollTo(0,0)},open:b=>lnOpen(b.dataset.id),lvl:b=>{BAS.tok++;LNS.i=+b.dataset.i;lnLoad();render()},
    retry:()=>{BAS.tok++;lnLoad();render()},next:()=>{BAS.tok++;LNS.i++;lnLoad();render()},
    hint:()=>lnStage(LNS.id).kind==="go"?lnGoHint():lnFenHint(),ans:b=>lnAnswer(+b.dataset.i),undo:lnGoUndo,promo:b=>LNS.promo&&lnFenMove({...LNS.promo,promotion:b.dataset.v})};
  document.querySelectorAll("#app [data-ln]").forEach(b=>{const h=H[b.dataset.ln];if(h)b.onclick=()=>h(b)});
  const bd=$("#lnBoard");if(bd){bd.querySelectorAll(".sq").forEach(q=>q.onclick=()=>lnTap(q.dataset.s));lnDrag(bd)}
  LNS.anim=null;LNS.gone=null;LNS.pop=""}
function lnDrag(board){const s=lnStage(LNS.id),go=s.kind==="go";if(LNS.lock||LNS.fin||LNS.promo||s.lv[LNS.i].q)return;
  const mine=sq=>go?sq===LNS.st.at:LNS.g.get(sq)?.color===LNS.me;
  board.querySelectorAll(".sq[data-s]").forEach(q=>{if(mine(q.dataset.s))q.classList.add("pb-draggable")});
  let d=null,skip=false;
  board.addEventListener("click",e=>{if(skip&&e.detail!==0){skip=false;e.preventDefault();e.stopImmediatePropagation()}},true);
  board.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;skip=false;const o=e.target.closest(".pb-draggable"),p=o?.querySelector(".pc:not(.ghost)");if(!p)return;d={id:e.pointerId,o,p,x:e.clientX,y:e.clientY,mv:false};o.setPointerCapture(e.pointerId)};
  board.onpointermove=e=>{if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.mv){if(Math.hypot(dx,dy)<6)return;d.mv=true;d.o.classList.add("pb-dragging")}d.p.style.transform=`translate(${dx}px,${dy}px)`};
  board.onpointerup=e=>{if(!d||e.pointerId!==d.id)return;const {o,p,mv}=d;d=null;o.classList.remove("pb-dragging");p.style.removeProperty("transform");if(!mv)return;skip=true;
    const t=document.elementFromPoint(e.clientX,e.clientY)?.closest(".sq[data-s]");if(!t||!board.contains(t)||t===o)return;
    LNS.sel=o.dataset.s;LNS.dragged=true;try{lnTap(t.dataset.s)}finally{LNS.dragged=false}};
  board.onpointercancel=board.onlostpointercapture=e=>{if(d&&d.id===e.pointerId){d.o.classList.remove("pb-dragging");d.p.style.removeProperty("transform");d=null}}}
if(typeof module!=="undefined")module.exports={LN_ST,lParse,lSolve,lPlay,lMoves,lDanger,lAtt,lnGoal,lnMate2Ok,lnSolutions,lnBoardMap,lnCheckers};
