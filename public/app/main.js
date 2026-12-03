/* ---------- Storage (safe) ---------- */
const KEY="targetchess.v2";
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
let S=Object.assign({puzzles:{},tests:[],practice:{},liveToken:""},load());
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}try{progQueue()}catch(e){}}
function themeGet(){const t=document.documentElement.dataset.theme;return t==="light"||t==="dark"?t:"auto"}
function themeSet(t){const r=document.documentElement;if(t==="light"||t==="dark")r.dataset.theme=t;else delete r.dataset.theme;
  try{t==="auto"?localStorage.removeItem("cs-theme"):localStorage.setItem("cs-theme",t)}catch(e){}
  const dark=t==="dark"||(t==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches);
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=dark?"#0E1218":"#C8323C"}
delete S.sound;delete S.voice; /* old on/off settings, no longer used */

/* ---------- Content ---------- */
const DATA={"puzzles":[{"id":"p1","fen":"6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1","line":["d1d8"],"mate":true,"theme":"Back-rank checkmate","level":"Beginner","hint":"Black's king is stuck behind its own pawns.","pts":10},{"id":"p2","fen":"6k1/5ppp/8/8/8/8/5PPP/4Q1K1 w - - 0 1","line":["e1e8"],"mate":true,"theme":"Queen to the back row","level":"Beginner","hint":"Your queen can reach Black's back row in one move.","pts":10},{"id":"p3","fen":"1r4k1/8/8/8/8/8/5PPP/6K1 b - - 0 1","line":["b8b1"],"mate":true,"theme":"Back-rank checkmate","level":"Beginner","hint":"White's king is stuck behind its own pawns too.","pts":10},{"id":"p4","fen":"r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1","line":["h5f7"],"mate":true,"theme":"Attack the weak f7 pawn","level":"Beginner","hint":"Only the king guards f7, and your bishop on c4 helps your queen.","pts":10},{"id":"p5","fen":"rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 1","line":["d8h4"],"mate":true,"theme":"Fastest checkmate","level":"Beginner","hint":"White's pawn moves opened a path straight to the king.","pts":10},{"id":"p6","fen":"k7/8/1K6/8/8/8/7Q/8 w - - 0 1","line":["h2h8"],"mate":true,"theme":"King and queen team-up","level":"Beginner","hint":"Your king already guards a7 and b7. Give check on the back row.","pts":10},{"id":"p7","fen":"k7/2P5/1K6/8/8/8/8/8 w - - 0 1","line":["c7c8q"],"mate":true,"theme":"New queen, checkmate","level":"Beginner","hint":"Push the pawn and make a new queen.","pts":10},{"id":"p8","fen":"k7/7R/8/8/8/8/8/2R3K1 w - - 0 1","line":["c1c8"],"mate":true,"theme":"Two-rook ladder","level":"Beginner","hint":"One rook blocks the 7th row. Use the other rook on the 8th row.","pts":10},{"id":"p9","fen":"7k/8/6K1/8/8/8/Q7/8 w - - 0 1","line":["a2a8"],"mate":true,"theme":"Queen finishes the job","level":"Beginner","hint":"Your king guards g7 and h7. Slide the queen all the way up.","pts":10},{"id":"p10","fen":"2q3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1","line":["d5e7"],"mate":false,"theme":"Knight fork","level":"Intermediate","hint":"Find a knight move that attacks the king and the queen together.","pts":15},{"id":"p11","fen":"q7/8/2k5/8/8/8/8/1B4K1 w - - 0 1","line":["b1e4"],"mate":false,"theme":"Skewer: check, then win the queen","level":"Intermediate","hint":"Give check on the same diagonal as the queen.","pts":15},{"id":"p12","fen":"r3k3/8/8/8/8/8/8/1Q2K3 w - - 0 1","line":["b1e4"],"mate":false,"theme":"Queen fork: check and win the rook","level":"Intermediate","hint":"Give a check that also attacks the rook in the corner.","pts":15},{"id":"p13","fen":"6rk/6pp/8/4N3/8/8/8/6K1 w - - 0 1","line":["e5f7"],"mate":true,"theme":"Smothered mate (king boxed in)","level":"Intermediate","hint":"Black's king has no room. Its own pieces block it in.","pts":15},{"id":"p14","fen":"7k/4N1p1/8/8/8/2R5/8/6K1 w - - 0 1","line":["c3h3"],"mate":true,"theme":"Rook and knight team-up","level":"Intermediate","hint":"Your knight guards g8, and the h-file is open for your rook.","pts":15},{"id":"p15","fen":"7k/1R6/5N2/8/8/8/8/6K1 w - - 0 1","line":["b7h7"],"mate":true,"theme":"Rook and knight corner mate","level":"Intermediate","hint":"Your knight guards g8 and can protect a rook on h7.","pts":15},{"id":"p16","fen":"5rk1/5p2/6P1/8/8/8/8/6KQ w - - 0 1","line":["h1h7"],"mate":true,"theme":"Queen guarded by a pawn","level":"Intermediate","hint":"Your pawn on g6 can protect your queen right next to the king.","pts":15},{"id":"p17","fen":"6k1/8/8/8/8/5b1q/7P/6K1 b - - 0 1","line":["h3g2"],"mate":true,"theme":"Queen and bishop team-up","level":"Intermediate","hint":"Your bishop on f3 can protect your queen right next to the king.","pts":15},{"id":"p18","fen":"3rkr2/8/8/8/8/1Q6/8/6K1 w - - 0 1","line":["b3e6"],"mate":true,"theme":"King blocked by its own rooks","level":"Intermediate","hint":"Black's rooks block their own king on both sides.","pts":15},{"id":"p19","fen":"r6k/6pp/7N/8/8/1Q6/6PP/6K1 w - - 0 1","line":["b3g8","a8g8","h6f7"],"mate":true,"theme":"Smothered mate in 2 (king boxed in)","level":"Advanced","hint":"Start with a check. Your queen moves first.","pts":25},{"id":"p20","fen":"1r4k1/q4ppp/8/8/8/8/1Q3PPP/1R4K1 w - - 0 1","line":["b2b8","a7b8","b1b8"],"mate":true,"theme":"Pull the defender away","level":"Advanced","hint":"Start with a check. Your queen moves first.","pts":25},{"id":"p21","fen":"rn1qkbnr/ppp2p1p/3p2p1/4N3/2B1P3/2N5/PPPP1PPP/R1BbK2R w KQkq - 0 6","line":["c4f7","e8e7","c3d5"],"mate":true,"theme":"Opening trap: punish a greedy move","level":"Advanced","hint":"Start with a check. Your bishop moves first.","pts":25},{"id":"p22","fen":"2k5/ppp2R2/3q2Q1/7R/8/8/PPP5/2K5 w - - 0 1","line":["g6d6","c8b8","f7f8"],"mate":true,"theme":"Mate in 2","level":"Advanced","hint":"The first move is not a check, but it sets up a checkmate. Your queen moves first.","pts":25},{"id":"p23","fen":"7k/6p1/1p5p/6Q1/8/2R5/6PP/7K w - - 0 1","line":["g5g6","h8g8","c3c8"],"mate":true,"theme":"Mate in 2","level":"Advanced","hint":"The first move is not a check, but it sets up a checkmate. Your queen moves first.","pts":25},{"id":"p24","fen":"7k/n5pp/8/8/2R5/RQ6/5PPP/6K1 w - - 0 1","line":["b3b8","a7c8","b8c8"],"mate":true,"theme":"Mate in 2","level":"Advanced","hint":"Start with a check. Your queen moves first.","pts":25},{"id":"p25","fen":"6k1/6pp/Q4p2/2r5/3B4/1N6/6PP/7K w - - 0 1","line":["a6e6","g8h8","e6e8"],"mate":true,"theme":"Mate in 2","level":"Advanced","hint":"Start with a check. Your queen moves first.","pts":25},{"id":"p26","fen":"6k1/6pp/R4p1p/8/1B4B1/8/PPP5/2K5 w - - 0 1","line":["g4e6","g8h8","a6a8"],"mate":true,"theme":"Mate in 2","level":"Advanced","hint":"Start with a check. Your bishop moves first.","pts":25},{"id":"p27","fen":"2k5/ppp3r1/3Q4/1Br1q3/8/8/6PP/7K w - - 0 1","line":["d6f8","e5e8","f8e8"],"mate":true,"theme":"Mate in 2","level":"Advanced","hint":"Start with a check. Your queen moves first.","pts":25},{"id":"p28","fen":"1k6/ppp5/3R4/7R/2b1N3/8/3r1PPP/6K1 w - - 0 1","line":["h5h8","c4g8","h8g8"],"mate":true,"theme":"Mate in 2","level":"Advanced","hint":"Start with a check. Your rook moves first.","pts":25},{"id":"p29","fen":"2k5/ppp5/4r3/8/R7/7B/3R2PP/7K w - - 0 1","line":["h3e6","c8b8","d2d8"],"mate":true,"theme":"Mate in 2","level":"Advanced","hint":"Start with a check. Your bishop moves first.","pts":25},{"id":"p30","fen":"6k1/3N1ppp/4r3/rQ6/8/8/5PPP/6K1 w - - 0 1","line":["b5b8","e6e8","b8e8"],"mate":true,"theme":"Mate in 2","level":"Advanced","hint":"Start with a check. Your queen moves first.","pts":25},{"id":"p31","fen":"2k5/ppp2B2/3R4/8/1p6/R7/6PP/7K w - - 0 1","line":["f7e6","c8b8","d6d8"],"mate":true,"theme":"Mate in 2","level":"Advanced","hint":"Start with a check. Your bishop moves first.","pts":25},{"id":"p32","fen":"6k1/5pp1/8/2Q1B3/3R4/1r6/6PP/7K w - - 0 1","line":["c5c8","g8h7","d4h4","h7g6","c8g4"],"mate":true,"theme":"Mate in 3","level":"Expert","hint":"Start with a check. Your queen moves first.","pts":40},{"id":"p33","fen":"6kn/5p1p/6p1/8/5Q1p/3R4/6PP/7K w - - 0 1","line":["f4f6","h7h6","d3d8","g8h7","d8h8"],"mate":true,"theme":"Mate in 3","level":"Expert","hint":"The first move is not a check, but it sets up a checkmate. Your queen moves first.","pts":40},{"id":"p34","fen":"7k/6pp/4N3/3B4/8/1p1R4/PPP5/2K5 w - - 0 1","line":["d5e4","h8g8","d3f3","g8h8","f3f8"],"mate":true,"theme":"Mate in 3","level":"Expert","hint":"The first move is not a check, but it sets up a checkmate. Your bishop moves first.","pts":40},{"id":"p35","fen":"2k5/ppp5/2r3R1/b7/8/8/PP5R/1K6 w - - 0 1","line":["h2h8","c8d7","h8h7","d7e8","g6g8"],"mate":true,"theme":"Mate in 3","level":"Expert","hint":"Start with a check. Your rook moves first.","pts":40},{"id":"p36","fen":"6k1/5pp1/8/8/p1Q1N3/8/PPP5/2K5 w - - 0 1","line":["e4g5","g7g6","c4f7","g8h8","f7f8"],"mate":true,"theme":"Mate in 3","level":"Expert","hint":"The first move is not a check, but it sets up a checkmate. Your knight moves first.","pts":40},{"id":"p37","fen":"2k5/ppp5/1Q6/4b3/1N6/1N6/6PP/7K w - - 0 1","line":["b6e6","c8d8","b3c5","e5h8","e6d7"],"mate":true,"theme":"Mate in 3","level":"Expert","hint":"Start with a check. Your queen moves first.","pts":40},{"id":"p38","fen":"6k1/rRr2ppp/8/8/8/1N6/3q2PP/7K w - - 0 1","line":["b7b8","c7c8","b8c8","d2d8","c8d8"],"mate":true,"theme":"Mate in 3","level":"Expert","hint":"Start with a check. Your rook moves first.","pts":40},{"id":"p39","fen":"7k/6pp/4r3/1R6/8/6r1/B1q3PP/7K w - - 0 1","line":["b5b8","c2c8","b8c8","e6e8","c8e8"],"mate":true,"theme":"Mate in 3","level":"Expert","hint":"Start with a check. Your rook moves first.","pts":40}]};
const PUZZLES=DATA.puzzles;
/* Test knowledge questions, 4 tiers (Beginner → Expert). Answer index a is for the order written here; options are shuffled per test. */
const QBANK=[
 [
 {q:"Which piece can jump over other pieces?",o:["Bishop","Knight","Rook","Queen"],a:1},
 {q:"How many points is a rook worth?",o:["3","5","9","1"],a:1},
 {q:"Which of these means you can't castle right now?",o:["Your rook is attacked","You moved your queen","Your king is in check","You castled in an earlier game"],a:2},
 {q:"Which 4 squares are the centre of the board?",o:["a1, h1, a8, h8","c3, f3, c6, f6","d4, e4, d5, e5","e1, e8, d1, d8"],a:2},
 {q:"A pawn reaches the last row. Which piece can it NOT become?",o:["Queen","Knight","King","Rook"],a:2},
 {q:"Why is bringing your queen out early often a mistake?",o:["It is against the rules","Enemy pieces develop while chasing it","It can't capture yet","It blocks castling"],a:1}
 ],[
 {q:"It's your turn. You're not in check, but you have no legal move. What happens?",o:["Checkmate, you lose","You lose on time","Stalemate, it's a draw","You skip your turn"],a:2},
 {q:"When can you make an en passant capture?",o:["Any time later","Only on the very next move","Only in the endgame","Only by the king's pawn"],a:1},
 {q:"A piece can't move at all because it's pinned. Which piece is hiding behind it?",o:["Queen","Rook","King","Pawn"],a:2},
 {q:"Why push a pawn like h3 in front of your castled king?",o:["To give the king an escape square","To castle again","To protect the queen","To attack the other king"],a:0},
 {q:"Two kings face each other with one square between them. The player who does NOT have to move has…",o:["Zugzwang","The opposition","A fortress","The tempo"],a:1},
 {q:"In a rook ending, where does your rook usually work best?",o:["In front of your king","Cutting off the enemy king along a file","Next to the enemy king","On its starting square"],a:1}
 ],[
 {q:"In the Lucena position, which idea wins for the side with the pawn?",o:["Building a bridge with the rook","Checking from behind forever","Trading rooks at once","Walking the king to a corner"],a:0},
 {q:"In the Philidor defence, where does the defender first put the rook?",o:["On its own back rank","On its third rank, keeping the enemy king out","Behind its own king","In a corner"],a:1},
 {q:"In king and pawn against king, what are the squares called that win if your king reaches them?",o:["Key squares","Dark squares","Outposts","Holes"],a:0},
 {q:"What does zugzwang mean?",o:["Every move you make makes your position worse","A double attack","A pawn about to promote","A draw by repetition"],a:0},
 {q:"Which of these can NOT force checkmate against a lone king?",o:["King and two knights","King and rook","King, bishop and knight","King and two bishops"],a:0},
 {q:"What is an outpost?",o:["A square enemy pawns can't attack, supported by your own pawn","Any square in the enemy half","The square in front of a passed pawn","A corner square"],a:0},
 {q:"In the classic 'Greek gift' sacrifice, White's bishop takes on…",o:["h7","f7","e6","g2"],a:0}
 ],[
 {q:"White has king, bishop and h-pawn. The bishop can't reach h8, and Black's king gets to h8. Result?",o:["Draw","White wins","Black wins","White wins only if it is White's move"],a:0},
 {q:"What is triangulation used for?",o:["To lose a move and pass the turn to your opponent","To attack three pieces","To guard the king with three pawns","To trap a knight"],a:0},
 {q:"Queen against a pawn on the 7th rank, enemy king far away. Which pawns can often hold a draw?",o:["Bishop and rook pawns (a, c, f, h)","Centre pawns (d, e)","Knight pawns (b, g)","None of them"],a:0},
 {q:"Endings with bishops of opposite colours and only pawns are often…",o:["Drawn even a pawn or two down","Always won by the side with more pawns","Lost by the side to move","Won by trading the bishops"],a:0},
 {q:"With rooks on the board, where does a rook usually belong next to a passed pawn?",o:["Behind the passed pawn","In front of the passed pawn","Beside the pawn","On the first rank"],a:0},
 {q:"A minority attack means…",o:["Pushing two pawns against three to create a weak pawn","Attacking the king with fewer pieces","Giving a pawn for development","Pushing the e-pawn early"],a:0},
 {q:"In chess, a fortress is…",o:["A setup the stronger side can't break, so the game is a draw","Castling on both sides","A king left in the centre","Two rooks on one file"],a:0}
 ]];
const TIERS=["Beginner","Intermediate","Advanced","Expert"];
const LEVELS=["Beginner","Intermediate","Advanced","Expert"];
const HAS_CHESS=typeof Chess==="function";

/* ---------- Sound (synthesised, no files) ---------- */
let AC=null;
function ac(){try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();sndLoad()}if(AC.state==="suspended")AC.resume();return AC}catch(e){return null}}
function tap(t0,freq,gain,dur){const c=AC;
  const len=Math.floor(c.sampleRate*dur),buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,6);
  const n=c.createBufferSource();n.buffer=buf;const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=freq;bp.Q.value=1.4;
  const g=c.createGain();g.gain.value=gain;n.connect(bp).connect(g).connect(c.destination);n.start(t0);
}
function tone(t0,f,dur,gain=.12,type="triangle"){const c=AC,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(gain,t0+.01);g.gain.exponentialRampToValueAtTime(.001,t0+dur);o.connect(g).connect(c.destination);o.start(t0);o.stop(t0+dur+.02)}
/* Move sounds: wooden knocks from Kenney "Impact Sounds" (CC0), public/sounds/. tap() is only a fallback until they load. */
const SND={},SND_FILES={move:"sounds/move.mp3",move2:"sounds/move2.mp3",capture:"sounds/capture.mp3"};let SND_RAW=null;
try{SND_RAW=Object.fromEntries(Object.entries(SND_FILES).map(([k,u])=>[k,fetch(u).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)]))}catch(e){}
function sndLoad(){if(!SND_RAW||!AC||SND._started)return;SND._started=true;
  for(const [k,pr] of Object.entries(SND_RAW))pr.then(ab=>ab&&new Promise((res,rej)=>AC.decodeAudioData(ab,res,rej))).then(b=>{if(b)SND[k]=b}).catch(()=>{})}
function knock(t0,name,gain=1){const c=AC,b=SND[name];
  if(!b){tap(t0,1800,.5,.06);return}
  const n=c.createBufferSource();n.buffer=b;const g=c.createGain();g.gain.value=gain;n.connect(g).connect(c.destination);n.start(t0)}
function sfx(kind){const c=ac();if(!c)return;sndLoad();const t=c.currentTime+.01;
  if(kind==="move")knock(t,"move");
  else if(kind==="capture")knock(t,"capture",1.1);
  else if(kind==="castle"){knock(t,"move");knock(t+.12,"move2")}
  else if(kind==="check")knock(t,"move");
  else if(kind==="mate")knock(t,"capture",1.1);
  else if(kind==="wrong"){tone(t,330,.18,.08,"sine");tone(t+.1,262,.25,.07,"sine")}
  else if(kind==="right"){tone(t,784,.15,.08,"sine");tone(t+.09,1047,.25,.08,"sine")}
  else if(kind==="solved"){tone(t,784,.22,.045,"sine");tone(t+.11,1175,.4,.04,"sine")}
  else if(kind==="cheer"){[523,659,784,1047].forEach((f,i)=>tone(t+i*.09,f,i===3?.5:.18,.05,"sine"))}}
const SOLVED_DELAY=380; /* after the ~200ms knock has finished, so the two never overlap */
function moveSound(m,g){if(!m)return;if(g&&g.in_checkmate())return sfx("mate");if(g&&g.in_check())return sfx("check");
  if(m.flags&&(m.flags.includes("k")||m.flags.includes("q")))return sfx("castle");sfx(m.captured?"capture":"move")}
function sanSound(san){if(!san)return;if(san.includes("#"))sfx("mate");else if(san.includes("+"))sfx("check");else if(san.startsWith("O-O"))sfx("castle");else if(san.includes("x"))sfx("capture");else sfx("move")}

/* ---------- Board ---------- */
const FILES="abcdefgh";
const NAMES={k:"king",q:"queen",r:"rook",b:"bishop",n:"knight",p:"pawn"};
function parseFen(f){const [rows,turn]=f.split(" ");const b={};rows.split("/").forEach((r,ri)=>{let fi=0;for(const ch of r){if(/\d/.test(ch))fi+=+ch;else{b[FILES[fi]+(8-ri)]=ch;fi++}}});return{b,turn:turn||"w"}}
/* ---------- Helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* Line icons (paths from Lucide, ISC licence) so rewards match the outline icons in the menu */
const UI_ICONS={
 search:'<path d="m21 21-4.34-4.34"/> <circle cx="11" cy="11" r="8"/>',
 scan:'<path d="M3 7V5a2 2 0 0 1 2-2h2"/> <path d="M17 3h2a2 2 0 0 1 2 2v2"/> <path d="M21 17v2a2 2 0 0 1-2 2h-2"/> <path d="M7 21H5a2 2 0 0 1-2-2v-2"/> <path d="M7 12h10"/>',
 play:'<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
 pause:'<rect x="14" y="3" width="5" height="18" rx="1"/> <rect x="5" y="3" width="5" height="18" rx="1"/>',
 restart:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/> <path d="M3 3v5h5"/>',
 prev:'<path d="M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z"/> <path d="M3 20V4"/>',
 next:'<path d="M21 4v16"/> <path d="M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"/>',
 check:'<path d="M20 6 9 17l-5-5"/>',
 cross:'<path d="M18 6 6 18"/> <path d="m6 6 12 12"/>',
 flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3 0 1.4.9 2.5 2.5 2.5z"/>',
 bolt:'<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
 trophy:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
 trend:'<path d="M22 7 13.5 15.5 8.5 10.5 2 17"/><path d="M16 7h6v6"/>',
 target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
 star:'<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
 medal:'<circle cx="12" cy="14" r="6"/><path d="M8.2 9.3 5 2h4l3 6 3-6h4l-3.2 7.3"/><path d="m12 11.5.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z"/>'};
const ico=(k,c="")=>`<svg class="ic${c?" "+c:""}" viewBox="0 0 24 24" aria-hidden="true">${UI_ICONS[k]||""}</svg>`;
/* Grey placeholder shapes shown while a page's data loads */
const skel=(kind)=>`<section class="stack view sk-page" role="status" aria-label="Loading"><div class="sk sk-e"></div><div class="sk sk-h"></div>${kind==="board"?`<div class="sk-split"><div class="sk sk-board"></div><div class="stack" style="gap:12px;flex:1"><div class="sk sk-l"></div><div class="sk sk-l s"></div><div class="sk sk-btn"></div></div></div>`:kind==="rows"?[1,2,3,4,5].map(()=>`<div class="sk sk-row"></div>`).join(""):`<div class="sk-grid">${[1,2,3,4,5,6].map(()=>`<div class="sk sk-card"></div>`).join("")}</div>`}</section>`;
function toast(t){const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),1800)}
/* Celebrations: confetti + a card for real milestones only (level, test, topic, rank, rating).
   Queued so two at once play one after another. No confetti when the device asks for less motion. */
const CELEQ=[];let celeOn=false;
function celebrate(icon,title,sub){CELEQ.push([icon,title,sub]);if(!celeOn)celeNext()}
function celeNext(){const it=CELEQ.shift();if(!it){celeOn=false;return}celeOn=true;const [icon,title,sub]=it;
  const calm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,cols=["#F5B300","#E4572E","#2BB673","#3A86FF","#9B5DE5","#FF7AB6"];
  let bits="";if(!calm)for(let i=0;i<70;i++)bits+=`<i style="left:${(Math.random()*100).toFixed(1)}%;background:${cols[i%cols.length]};animation-delay:${(Math.random()*.5).toFixed(2)}s;animation-duration:${(1.8+Math.random()*1.4).toFixed(2)}s;--dx:${Math.round(Math.random()*180-90)}px;--r:${Math.round(Math.random()*900)}deg"></i>`;
  const d=document.createElement("div");d.className="cele";d.setAttribute("role","status");
  d.innerHTML=`<div class="cele-bits" aria-hidden="true">${bits}</div><div class="cele-card"><em class="cele-ic">${ico(icon)}</em><b>${esc(title)}</b>${sub?`<span>${esc(sub)}</span>`:""}</div>`;
  document.body.appendChild(d);setTimeout(()=>sfx("cheer"),SOLVED_DELAY+550);
  setTimeout(()=>d.classList.add("out"),2700);setTimeout(()=>{d.remove();celeNext()},3150)}
const points=()=>PUZZLES.reduce((a,p)=>a+(S.puzzles[p.id]?p.pts:0),0);
const bestTest=()=>S.tests.length?Math.max(...S.tests.map(t=>t.score)):null;
const movesLeft=p=>Math.ceil(p.line.length/2);
const label=p=>p.line.length===1?(p.mate?"Checkmate in 1":"Win a piece"):`Checkmate in ${movesLeft(p)}`;
const fmt=ms=>{const s=Math.round(ms/1000);return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`};

/* ---------- XP, rank and streak (Duolingo / Chess.com style) ---------- */
const RANKS=[{n:"Pawn",xp:0,g:"♟"},{n:"Knight",xp:150,g:"♞"},{n:"Bishop",xp:450,g:"♝"},{n:"Rook",xp:1000,g:"♜"},{n:"Queen",xp:2000,g:"♛"},{n:"King",xp:3500,g:"♚"}];
const DAILY_GOAL=30;
const dayKey=(d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const totalXP=()=>points()+(bestTest()||0)*5+Object.keys(S.practice||{}).length*10+Object.values((S.lv||{}).done||{}).reduce((a,d)=>a+d.stars*10,0);
function rankOf(xp){let i=0;RANKS.forEach((r,j)=>{if(xp>=r.xp)i=j});const cur=RANKS[i],nxt=RANKS[i+1];return{cur,nxt,i,pct:nxt?Math.round((xp-cur.xp)/(nxt.xp-cur.xp)*100):100}}
const todayXP=()=>(S.days&&S.days[dayKey()])||0;
function streak(){const d=S.days||{};let n=0;const t=new Date();if(!d[dayKey(t)])t.setDate(t.getDate()-1);while(d[dayKey(t)]){n++;t.setDate(t.getDate()-1)}return n}
function award(x){if(!x)return;S.days=S.days||{};const k=dayKey(),before=S.days[k]||0;S.days[k]=before+x;
  {const rk=rankOf(totalXP());if(S.rankSeen==null)S.rankSeen=rk.i;else if(rk.i>S.rankSeen){S.rankSeen=rk.i;celebrate("medal",`You're now a ${rk.cur.n}!`,"New rank unlocked. Keep learning!")}}
  save();
  const p=document.createElement("div");p.className="xppop";p.textContent="+"+x+" XP";document.body.appendChild(p);setTimeout(()=>p.remove(),1600);
  if(before<DAILY_GOAL&&before+x>=DAILY_GOAL)setTimeout(()=>toast("Daily goal done! Streak: "+streak()+" day"+(streak()===1?"":"s")),900)}
function week(){const out=[],t=new Date();t.setDate(t.getDate()-6);for(let i=0;i<7;i++){out.push({k:dayKey(t),d:t.toLocaleDateString([], {weekday:"narrow"}),xp:(S.days||{})[dayKey(t)]||0,today:i===6});t.setDate(t.getDate()+1)}return out}
const ring=(pct,size=56,stroke=6)=>{const r=(size-stroke)/2,c=2*Math.PI*r;return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size/2}" cy="${size/2}" r="${r}" stroke-width="${stroke}" class="ring-bg"/><circle cx="${size/2}" cy="${size/2}" r="${r}" stroke-width="${stroke}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-Math.min(1,pct/100))}" transform="rotate(-90 ${size/2} ${size/2})"/></svg>`};

/* ---------- Views ---------- */
function vHome(){
  const xp=totalXP(),rk=rankOf(xp),st=streak(),tx=todayXP(),wk=week(),maxw=Math.max(DAILY_GOAL,...wk.map(w=>w.xp));
  const daily=PUZZLES.filter(p=>p.level==="Advanced")[new Date().getDate()%13];
  const name=AUTH.user&&AUTH.user.role!=="teacher"?AUTH.user.name.split(" ")[0]:"";
  const hr=new Date().getHours(),greet=hr<12?"Good morning":hr<17?"Good afternoon":"Good evening";
  const lu=lvState().unlocked,lstage=(LV_STAGES.find(([,x,y])=>lu>=x&&lu<=y)||LV_STAGES[LV_STAGES.length-1])[0];
  const next=isStudent()&&!p0().firstGame&&(p0().learn||!lvSolvedCount())?basNextStep():null;
  return `<section class="hello view">
    <div><div class="eyebrow">${greet}${name?", "+esc(name):""}</div><h1>${st?`You're on a ${st}-day streak. Keep it going!`:"Let's learn one chess idea today."}</h1></div>
    <div class="hello-chips"><span class="hchip streak${tx>0?" lit":""}" title="Days in a row you practised">${ico("flame")}<b>${st}</b> day streak</span><span class="hchip xp" title="Total experience points">${ico("bolt")}<b>${xp}</b> XP</span><span class="hchip rank" title="Your rank"><b>${rk.cur.g}</b> ${rk.cur.n}</span></div>
  </section>
  <section class="bento view"><div class="b-col b-main">
    ${next?`<article class="tile t-continue"><div class="eyebrow">Your next lesson</div><h2 class="tile-h">${next.title}</h2><p class="li-m">${next.detail}</p><div class="row" style="margin-top:auto"><a class="btn big" href="${next.link}">Continue learning</a></div></article>`:`<article class="tile t-continue">
      <div class="tile-top"><span class="pill level">${lstage}</span><span class="li-m">Puzzle map · level ${lu} of 115</span></div>
      <h2 class="tile-h">${lvSolvedCount()?"Continue":"Start"}: Level ${lu}</h2>
      <p class="li-m">Earn stars and XP as you solve puzzles.</p>
      <div class="row" style="margin-top:auto"><a class="btn big" href="#puzzles">▶ ${lvSolvedCount()?"Continue puzzles":"Start puzzles"}</a></div>
      <div class="tile-art" aria-hidden="true">♞</div>
    </article>`}
    <div id="studentAssignments"></div>
    ${isStudent()&&"serviceWorker" in navigator?`<article class="tile stack"><h3>Offline practice</h3><p class="li-m">Save the chess engine on this device. Progress will sync when you reconnect.</p><button class="btn ghost" id="dlPractice">Save for offline</button><span class="li-m" id="dlPracticeStatus" role="status"></span></article>`:""}
    ${isStudent()?`<article class="tile stack"><h3>Daily review</h3><p class="li-m">Revisit tricky puzzles, recall an opening, and practise one mistake from a game.</p><a class="btn ghost" href="#review">Open daily review</a></article>`:""}
    ${docPill()}${weakTile()}${scTile()}${trTile()}
    <div class="b-pair">
    <article class="tile t-goal">
      <div class="goal">${ring(tx/DAILY_GOAL*100,72,8)}<div class="goal-n"><b class="mono">${Math.min(tx,DAILY_GOAL)}</b><span>/${DAILY_GOAL}</span></div></div>
      <div class="stack" style="gap:4px"><h3>Daily goal</h3><p class="li-m">${tx>=DAILY_GOAL?"Done for today. Great work!":`${DAILY_GOAL-tx} XP to go`}</p></div>
      <div class="week" aria-label="XP this week">${wk.map(w=>`<div class="wd${w.today?" today":""}${w.xp?" on":""}" title="${w.k}: ${w.xp} XP"><i style="height:${Math.max(6,w.xp/maxw*100)}%"></i><span>${w.d}</span></div>`).join("")}</div>
    </article>
    <article class="tile t-live" id="homeLive">
      <span class="eyebrow">Live class</span>
      ${AUTH.user?`<div class="sk sk-l" style="height:20px"></div><div class="sk sk-l s"></div>`:`<h3>Live classes</h3><p class="li-m">Join your teacher's live class from the Live tab.</p>`}
      <a class="btn ghost" href="#live" style="margin-top:auto">Open Live</a>
    </article>
    </div>
    <article class="tile t-stats">
      <div class="kpi"><b>${prAll()}</b><span>Practice positions</span></div>
      <div class="kpi"><b>${lvSolvedCount()}</b><span>Puzzles solved</span></div>
      <div class="kpi"><b>${prState().r}</b><span>Puzzle rating</span></div>
      <div class="kpi"><b>${bestTest()??"–"}${bestTest()!=null?`<small>/${TEST_N}</small>`:""}</b><span>Best test</span></div>
    </article>
    <a class="tile t-scan" href="#basics"><span class="scan-i">${ico("target")}</span><div><h3>Chess basics</h3><p class="li-m">New to chess? Squares, pieces and special rules, one short game at a time.</p></div></a>
    <a class="tile t-scan" href="/reader/"><span class="scan-i">${ico("scan")}</span><div><h3>Scan a score sheet</h3><p class="li-m">Photo of your tournament sheet → the game on a board, ready to analyse.</p></div></a>
    <a class="tile t-scan" href="#doctor"><span class="scan-i">${ico("search")}</span><div><h3>Game doctor</h3><p class="li-m">Paste a game. We find your biggest mistakes and give you puzzles for them.</p></div></a>
  </div><div class="b-col b-side">
    <article class="tile t-rank">
      <div class="rank-g" aria-hidden="true">${rk.cur.g}</div>
      <div class="stack" style="gap:6px;min-width:0;flex:1"><span class="eyebrow">Your rank</span><h3>${rk.cur.n}</h3>
        <div class="bar gold"><i style="width:${rk.pct}%"></i></div>
        <span class="li-m">${rk.nxt?`${rk.nxt.xp-xp} XP to become a ${rk.nxt.n} ${rk.nxt.g}`:"Top rank reached. You're the King!"}</span></div>
    </article>
    <article class="tile t-puzzle">
      <div class="tile-top"><span class="eyebrow">Puzzle of the day</span><span class="pill mono">+${daily.pts} XP</span></div>
      <div class="board" id="heroBoard"></div>
      <p class="li-m">${label(daily)} · ${daily.fen.split(" ")[1]==="w"?"White":"Black"} to move</p>
      <button class="btn ghost" id="dailyGo">${S.puzzles[daily.id]?"Solved ✓ · Try more":"Solve it"}</button>
    </article>
  </div>
  </section>`;
}
function afterHome(){
  if(isStudent())loadStudentAssignments();
  const download=$("#dlPractice");
  if(download)download.onclick=async()=>{
    const status=$("#dlPracticeStatus");download.disabled=true;
    status.textContent="Saving practice…";
    try{
      if(!await workerReady)throw new Error("Offline storage is unavailable");
      const registration=await navigator.serviceWorker.ready;
      await new Promise((resolve,reject)=>{
        const channel=new MessageChannel();
        const timer=setTimeout(()=>{channel.port1.close();reject(new Error("Download timed out"))},30000);
        channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();e.data.ok?resolve():reject(new Error("Could not save"))};
        registration.active.postMessage("download-practice",[channel.port2]);
      });
      status.textContent="Practice is ready for offline use.";
    }catch(e){status.textContent="Could not save practice. Check your connection and try again."}
    finally{download.disabled=false}
  };
  scTileBind();
  const d=PUZZLES.filter(p=>p.level==="Advanced")[new Date().getDate()%13];
  const go=()=>{pzStart=d.id;location.hash="classic"};
  drawBoard($("#heroBoard"),d.fen,{flip:d.fen.split(" ")[1]==="b",onSquare:go});$("#dailyGo").onclick=go;
  /* The puzzle map is the likely next stop: fetch the picture of the student's current world while the page is idle. */
  try{const u=lvState().unlocked,wi=LV_STAGES.findIndex(([,a,b])=>u>=a&&u<=b);if(wi>=0){const f=()=>{new Image().src=worldImg(wi)};window.requestIdleCallback?requestIdleCallback(f,{timeout:5000}):setTimeout(f,2000)}}catch(e){}
  const box=$("#homeLive");if(!box||!AUTH.user)return;
  /* Draw last time's classes at once (saved on this device), then the fresh list when it arrives. */
  const ck="cs-classes:"+AUTH.user.username;
  const drawLive=r=>{const cs=r.classes||[];const live=cs.find(c=>c.live),up=cs.filter(c=>!c.live&&!c.ended).sort((a,b)=>a.startsAt<b.startsAt?-1:1)[0];
    if(!$("#homeLive"))return;
    box.classList.remove("is-live");
    if(live)prefetchClass();
    if(live)box.innerHTML=`<span class="eyebrow">Live class</span><span class="pill live" style="align-self:flex-start">● Live now</span><h3>${esc(live.title)}</h3><a class="btn" href="/class.html?c=${encodeURIComponent(live.id)}" style="margin-top:auto">${AUTH.user.role==="teacher"?"Rejoin class":"Join now"}</a>`,box.classList.add("is-live");
    else if(up)box.innerHTML=`<span class="eyebrow">Next live class</span><h3>${esc(up.title)}</h3><p class="li-m">${esc(whenText(up.startsAt))}</p><a class="btn ghost" href="#live" style="margin-top:auto">See schedule</a>`;
    else box.innerHTML=`<span class="eyebrow">Live class</span><h3>No class scheduled</h3><p class="li-m">${AUTH.user.role==="teacher"?"Schedule one from the Live tab.":"Your teacher will add the next class soon."}</p><a class="btn ghost" href="#live" style="margin-top:auto">Open Live</a>`;
  };
  try{const c=JSON.parse(localStorage.getItem(ck)||"null");if(c&&Date.now()-c.at<6*3600e3)drawLive(c.r)}catch(e){}
  liveApi("/classes").then(r=>{try{localStorage.setItem(ck,JSON.stringify({at:Date.now(),r}))}catch(e){}drawLive(r)}).catch(()=>{const b=$("#homeLive");if(b)b.innerHTML=`<span class="eyebrow">Live class</span><h3>Live classes</h3><p class="li-m">Couldn't check right now. Open the Live tab to see your classes.</p><a class="btn ghost" href="#live" style="margin-top:auto">Open Live</a>`});
}
function assignmentLink(a){
  if(a.kind==="test")return "#tests";
  if(a.kind==="basics")return a.target==="first-game"?"#drill?t=first-game":"#basics?step="+encodeURIComponent(a.target);
  if(a.kind==="practice")return "#drill?t="+encodeURIComponent(a.topic)+"&pos="+(+a.target.split("/")[1]+1);
  return "#plevel?l="+a.target;
}
function assignmentCards(jobs,teacher){
  if(!jobs.length)return teacher?'<p class="li-m">No assignments yet.</p>':"";
  return jobs.map(a=>`<article class="card stack"><div class="row"><b>${esc(a.title)}</b><span class="pill">${teacher?esc(a.batch)+" · ":""}Due ${esc(a.due)}</span></div>
    ${teacher?`<p class="li-m">${a.students.filter(s=>s.status==="done").length}/${a.students.length} complete</p>
      ${a.students.length?`<details><summary>Student status</summary><ul>${a.students.map(s=>`<li>${esc(s.name)} · ${s.status==="done"?"Complete":s.status==="started"?"Started":"To do"}</li>`).join("")}</ul></details>`:""}
      <button class="btn ghost" data-remove-assignment="${esc(a.id)}">Remove assignment</button>`:
      `<div class="row"><span>${a.status==="done"?"Complete":a.status==="started"?"Started":"To do"}</span><a class="btn ghost" href="${assignmentLink(a)}">${a.status==="done"?"Review":"Open assignment"}</a></div>`}</article>`).join("");
}
async function loadStudentAssignments(){
  const node=$("#studentAssignments"),token=S.liveToken;
  try{const data=await liveApi("/assignments");if(node?.isConnected&&token===S.liveToken&&data.assignments.length){
    node.className="stack";node.innerHTML="<h2>Assignments</h2>"+assignmentCards(data.assignments,false)
  }}catch(e){if(node?.isConnected&&token===S.liveToken)node.textContent="Assignments are temporarily unavailable."}
}
async function loadTeacherAssignments(root){
  const board=root.querySelector("#assignmentList");
  if(!board)return;
  try{const data=await liveApi("/assignments");if(!board.isConnected)return;
    board.innerHTML=assignmentCards(data.assignments,true);
    board.querySelectorAll("[data-remove-assignment]").forEach(button=>button.onclick=async()=>{
      if(!window.confirm("Remove this assignment from the batch?"))return;
      try{await liveApi("/assignments?id="+encodeURIComponent(button.dataset.removeAssignment),{method:"DELETE"});loadTeacherAssignments(root)}
      catch(e){toast(e.message)}
    });
  }catch(e){if(board.isConnected)board.textContent=e.message}
}

/* ---------- Practice (positions from Lichess practice, CC0 database; explanations are our own) ---------- */
let PR=null;            // loaded data {sections, topics:[{id,section,title,intro,chapters:[{name,fen,goal,line,orient}]}]}
let PRS=null;           // current session
// topics rebuilt later carry v (e.g. 2) so old ticks from the earlier puzzles do not count for the new ones
const prKey=(t,i)=>t.id+(t.v?"v"+t.v:"")+"/"+i;
const FIRST_GAME={id:"first-game",section:"checkmates",title:"Your first full game",intro:"You play White from the starting position. Put a pawn in the centre, bring out your knights and bishops, and look for a safe castle. The computer plays at an easy level.",
  chapters:[{name:"Full game against the computer",fen:"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",orient:"white",goal:{type:"first-game"},line:[]}]};
// Starting positions are from the CC0 game positions already in levels.json, after the setup move.
const BASICS_PRACTICE={id:"basics-starter",section:"fundamental-tactics",icon:"target",title:"Chess Basics puzzles",tag:"Mate, loose pieces and forks",
  intro:"Start with mate in one, then win loose pieces and try a knight fork. Finish by planning a mate in two.",
  chapters:[
    ["nGDAl","Rook mate for Black","8/1P6/8/1R1p4/3P4/2r1PkB1/5P1P/7K b - - 0 45","c3c1","Find checkmate in one. Your king already covers the escape squares.",1],
    ["OcROl","Rook mate for White","1r6/5ppp/4p3/4Pk2/5P2/4K3/1p6/6R1 w - - 4 51","g1g5","Find checkmate in one. Check which squares the white pawns cover.",1],
    ["hzaEr","Take two loose pieces","8/2p3p1/p2k3p/1p6/3b2P1/1B1Rr3/P4K2/8 w - - 0 36","d3d4 d6e7 f2e3","Take an unguarded piece with check, then find the second capture."],
    ["KNH1u","Skewer the rooks","1rk4r/2p1p3/2p1qppR/Q1Pp4/5P2/2P1P3/P3K1P1/R7 w - - 0 29","h6h8 c8d7 h8b8","Take with check to drive the king away from the other rook."],
    ["qO6Ha","Fork a king and bishop","8/8/8/8/4p2p/7k/4b1NP/6K1 w - - 2 44","g2f4 h3g4 f4e2","Find a knight move that checks the king and attacks the bishop."],
    ["epUrM","Fork a king and rook","8/8/5k2/5p1p/5N2/2rp1KP1/5P2/8 w - - 0 44","f4d5 f6e5 d5c3","Check the king and attack the rook with the same knight move."],
    ["tHNM3","Fork from Black’s side","8/6pp/1R6/5Pk1/8/2n1K3/P7/8 b - - 0 46","c3d5 e3d4 d5b6","You are Black. Fork the white king and rook, then collect the rook."],
    ["v8wze","Force a rook block","3k4/6r1/3PP2R/1p1K4/1P6/8/6p1/4r3 w - - 1 61","h6h8 g7g8 h8g8","Find mate in two. Work out what Black can put between your rook and king.",2],
    ["yYnOL","Finish the rook ending","8/8/8/8/3R3P/5kP1/1r6/5K2 b - - 0 52","b2b1 d4d1 b1d1","You are Black. Find a rook check that leaves White only one way to block.",2],
  ].map(([source,name,fen,line,instruction,mate])=>({source,name,fen,line:line.split(" "),instruction,
    orient:fen.split(" ")[1]==="b"?"black":"white",...(mate?{goal:{type:"mate",n:mate}}:{})}))};
const prTopic=id=>id===FIRST_GAME.id?FIRST_GAME:PR.topics.find(t=>t.id===id);
const prDone=t=>t.chapters.filter((c,i)=>S.practice&&S.practice[prKey(t,i)]).length;
const prAll=()=>PR?PR.topics.reduce((a,t)=>a+prDone(t),0):Object.keys(S.practice||{}).length;
async function prLoad(){
  if(!PR){const catalog=await loadCatalog("/practice.json?v=6");PR||={...catalog,topics:[...catalog.topics,BASICS_PRACTICE]}}
  return PR;
}
const prBackToBasics=t=>t===FIRST_GAME||t===BASICS_PRACTICE&&opHq("from")==="basics";

/* Stockfish runs in the browser (Web Worker). One request at a time. */
const SF={w:null,ready:null,busy:Promise.resolve()};
addEventListener("load",()=>setTimeout(()=>{prLoad().catch(()=>{})},2500));   // Practice data ready before the first visit
function sfReset(){SF.w?.terminate();SF.w=null;SF.ready=null}
function sfStart(){if(SF.ready)return SF.ready;
  SF.ready=new Promise((res,rej)=>{try{SF.w=new Worker("/stockfish/stockfish-18-lite-single.js")}catch(e){return rej(e)}
    const t=setTimeout(()=>rej(new Error("engine timeout")),30000);
    SF.w.onmessage=e=>{if(String(e.data).startsWith("uciok")){clearTimeout(t);SF.w.postMessage("setoption name Hash value 16");res()}};
    SF.w.onerror=e=>{clearTimeout(t);rej(e)};SF.w.postMessage("uci")}).catch(e=>{sfReset();throw e});
  return SF.ready}
function sfAsk(fen,{depth=12,movetime}={}){
  const run=()=>new Promise(async(res,rej)=>{try{await sfStart()}catch(e){return rej(e)}
    const fail=()=>{clearTimeout(timer);sfReset();rej(new Error("engine timeout"))};
    const timer=setTimeout(fail,20000);
    SF.w.onerror=fail;
    let last=null;SF.w.onmessage=e=>{const l=String(e.data);
      if(l.startsWith("info")&&l.includes(" score ")&&l.includes(" pv "))last=l;
      if(l.startsWith("bestmove")){clearTimeout(timer);const m=last&&last.match(/score (cp|mate) (-?\d+)/);const stm=fen.split(" ")[1]==="w"?1:-1;
        const raw=m?(m[1]==="mate"?(+m[2]>0?100000-+m[2]:-100000-+m[2]):+m[2]):0;
        res({best:l.split(" ")[1],white:raw*stm,mate:m&&m[1]==="mate"?+m[2]*stm:null})}};
    SF.w.postMessage("position fen "+fen);SF.w.postMessage(movetime?"go movetime "+movetime:"go depth "+depth)});
  const p=SF.busy.then(run,run);SF.busy=p.catch(()=>{});return p}

const PR_SEC_ORDER=["checkmates","fundamental-tactics","advanced-tactics","pawn-endgames","rook-endgames"];
function goalText(c,color){const g=c.goal,side=color==="w"?"White":"Black";
  if(c.instruction)return c.instruction;
  if(g?.type==="first-game")return "Play to the end. Use Hint any time. A win, draw or loss completes this lesson.";
  if(!g)return c.line.length?"Play the right moves. The computer answers.":"Checkmate the computer.";
  if(g.type==="mate")return g.n>=99?"Checkmate the computer.":`Checkmate in ${g.n} move${g.n>1?"s":""}.`;
  if(g.type==="eval"&&(color==="w"?g.cp<0:g.cp>0))return `Defend well: don't let your opponent get far ahead in the next ${g.n} moves.`;
  if(g.type==="eval"){const amt=Math.abs(g.cp);const what=amt>=900?"a big advantage (like winning the queen)":amt>=450?"a piece or more":amt>=250?"a clear advantage (about a piece)":amt>=90?"an advantage (about a pawn)":"a small edge";return `Win ${what} in ${g.n} move${g.n>1?"s":""}.`}
  if(g.type==="promote")return "Promote a pawn and keep the win.";
  if(g.type==="draw")return `Hold the draw for ${g.n} moves.`;
  if(g.type==="equalize")return `Defend and stay level for ${g.n} moves.`;
  return "Find the best plan."}
const prColor=c=>c.goal||!c.line.length?c.fen.split(" ")[1]:(c.orient==="black"?"b":"w");

function vPractice(){
  if(!PR)return skel("cards");
  const total=PR.topics.reduce((a,t)=>a+t.chapters.length,0);
  return `<section class="stack view"><div class="eyebrow">Practice · ${prAll()}/${total} done</div><h1>Practice makes perfect</h1></section>
  ${PR_SEC_ORDER.map(sid=>{const sec=PR.sections[sid],ts=PR.topics.filter(t=>t.section===sid);return `<section class="stack view prsec" data-sec="${sid}">
    <div class="prsec-h"><div class="stack" style="gap:2px"><h2>${esc(sec.title)}</h2><span class="li-m">${esc(sec.blurb)}</span></div></div>
    <div class="prgrid">${ts.map(t=>{const d=prDone(t),n=t.chapters.length,c0=t.chapters.find(c=>c.goal)||t.chapters[0];return `<a class="prcard${d===n?" done":""}" href="#drill?t=${t.id}">
      <span class="pricon" aria-hidden="true"><svg viewBox="0 0 24 24">${(PR.icons||{})[t.icon]||""}</svg></span>
      <span class="prcard-body"><b>${esc(t.title)}</b><span class="prcard-tag">${esc(t.tag)}</span>
      <span class="prcard-foot"><span class="bar"><i style="width:${d/n*100}%"></i></span><span class="mono">${d}/${n}</span></span></span></a>`}).join("")}</div></section>`}).join("")}
`;
}
function sfWarm(){sfStart().catch(()=>{})}                       // load the engine in the background (no waiting)
function afterPractice(){sfWarm();if(!PR)prLoad().then(()=>{if(route()==="practice")try{render()}catch(e){console.error(e)}}).catch(()=>{const a=$("#app");if(a)a.insertAdjacentHTML("beforeend",`<p class="feedback no">Couldn't load practice. Check your internet and try again.</p>`)})}

function prParam(){const m=location.hash.match(/[?&]t=([^&]+)/);return m?decodeURIComponent(m[1]):""}
function prOpen(t,i){const c=t.chapters[i],g=new Chess(c.fen);PRS={tid:t.id,entry:location.hash,i,g,color:prColor(c),moves:0,ply:0,sel:null,state:"idle",msg:"",last:[],bad:[],hint:null,promo:null,anim:null,hist:[],hn:0,hintSan:"",fb:null};
  if(!c.goal&&c.line.length&&g.turn()!==PRS.color)prAuto()}
function vDrill(){
  if(!PR)return skel("board");
  const t=prTopic(prParam())||PR.topics[0];
  if(!PRS||PRS.tid!==t.id||PRS.entry!==location.hash){
    const pos=Number(opHq("pos")),first=t.chapters.findIndex((c,i)=>!(S.practice||{})[prKey(t,i)]);
    prOpen(t,Number.isInteger(pos)&&pos>=1&&pos<=t.chapters.length?pos-1:first<0?0:first);
  }
  const c=t.chapters[PRS.i],done=t===FIRST_GAME?!!p0().firstGame:(S.practice||{})[prKey(t,PRS.i)],n=t.chapters.length;
  const fromBasics=prBackToBasics(t);
  const st=PRS.state,col=PRS.color==="w"?"White":"Black",g=c.goal;
  const ICON=k=>`<svg viewBox="0 0 24 24">${(PR.icons||{})[k]||""}</svg>`;
  let stat="",scls="";
  if(st==="ok"){stat=t===FIRST_GAME?esc(PRS.msg||"Game finished! Job done."):`<b>Goal reached!</b> ${done&&!PRS.fresh?"Well played again.":"+10 XP"}`;scls="ok"}
  else if(st==="fail"){stat=esc(PRS.msg||"Not quite. Try again!");scls="no"}
  else if(st==="no"){stat="Not quite. Try another move!";scls="no"}
  else if(st==="think"){stat=`<span class="spin sm" aria-hidden="true"></span> ${esc(PRS.msg||"The computer is thinking…")}`;scls="think"}
  else if(PRS.g.turn()===PRS.color&&PRS.hint&&PRS.hn===1){stat="Move the glowing piece. Tap Hint again to see the move.";scls="think"}
  else if(PRS.g.turn()===PRS.color&&PRS.hint&&PRS.hn>=2){stat=`Best move: <b>${esc(PRS.hintSan||"")}</b>`;scls="think"}
  else if(PRS.fb&&PRS.g.turn()===PRS.color){stat=esc(PRS.fb.text);scls=PRS.fb.cls}
  else stat=PRS.g.turn()===PRS.color?"":"Waiting for the computer…";
  const ti=PR.topics.indexOf(t),nt=ti>=0?PR.topics[ti+1]:null;
  return `<section class="drill view" data-sec="${t.section}">
  <div class="drill-board">
    <div class="board" id="prBoard"></div>
    ${PRS.promo?`<div class="promo" role="group" aria-label="Choose a piece"><span class="li-m">Promote to:</span>${["q","r","b","n"].map(p=>`<button class="chip" data-promo="${p}" aria-label="${NAMES[p]}"><i class="pc inline ${PRS.color} pk-${p}" aria-hidden="true"></i> ${NAMES[p]}</button>`).join("")}</div>`:""}
  </div>
  <aside class="drill-side">
    <header class="ds-head"><a class="ds-back" href="${fromBasics?"#basics":"#practice"}">← <span>${fromBasics?"Chess Basics":"Practice"}</span></a>
      <div class="ds-ht"><span class="eyebrow">${fromBasics?"Chess Basics":esc(PR.sections[t.section].title)}</span><h1>${esc(t.title)}</h1></div></header>
    <details class="ds-about"${window.innerWidth>900?" open":""}><summary><span class="ds-about-i" aria-hidden="true">i</span>About this topic</summary><p>${esc(t.intro)}</p></details>
    <div class="ds-goal${st==="ok"?" ok":""}"><span class="ds-goal-i" aria-hidden="true">${st==="ok"?"✓":ICON("target")}</span>
      <div><b class="ds-pos">${esc(c.name)}</b><span class="ds-goal-t">${esc(goalText(c,PRS.color))}</span></div></div>
    <div class="ds-status prs ${scls}${stat?"":" idle"}" role="status">${stat}</div>
    <div class="coach" id="lvCoach">${coachHtml()}</div>
    <div class="ds-tools lv-tools">
      <button class="tbtn" id="prHint" ${st==="idle"||st==="no"?"":"disabled"} title="Show a hint"><svg viewBox="0 0 24 24"><path d="M9 21h6M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5v1h6v-1c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/></svg><span>Hint${PRS.hn?` ${PRS.hn}/2`:""}</span></button>
      <button class="tbtn" id="prUndo" ${PRS.hist.length&&st!=="think"?"":"disabled"} title="Take back your last move"><svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg><span>Take back</span></button>
      <button class="tbtn" id="prReset" title="Start this position again"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg><span>Restart</span></button>
      <button class="tbtn" id="prAna" type="button" title="Open the analysis board on this position"><svg viewBox="0 0 24 24"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg><span>Analyse</span></button>
    </div>
    <button class="btn big ds-next${st==="ok"?" pulse":""}" id="prNext">${PRS.i<n-1?"Next position →":fromBasics?"Back to Chess Basics":nt?"Next topic →":"Back to practice"}</button>
    <div class="ds-dots" aria-label="Positions in this topic">${t.chapters.map((x,i)=>`<button data-ch="${i}" class="${i===PRS.i?"cur ":""}${(S.practice||{})[prKey(t,i)]?"solved":""}" title="${esc(x.name)}" aria-label="Position ${i+1}: ${esc(x.name)}">${i+1}</button>`).join("")}</div>
  </aside>
</section>`;
}
function prSolved(){const t=prTopic(PRS.tid),k=prKey(t,PRS.i);PRS.state="ok";setTimeout(()=>sfx("solved"),SOLVED_DELAY);
  if(t===FIRST_GAME){p0().firstGame=1;save();render();return}
  S.practice=S.practice||{};if(!S.practice[k]){S.practice[k]=true;PRS.fresh=true;save();award(10);
    if(t.chapters.every((_,i)=>S.practice[prKey(t,i)]))celebrate("target","Topic complete!",`You finished every position in ${t.title}.`)}render()}
// The fen before the student's last move is the newest entry in PRS.hist.
function prCoachLater(mv){const tok=PRS,f=PRS.hist[PRS.hist.length-1];setTimeout(()=>{if(PRS===tok)prCoach(f,mv)},0)}
function prFail(msg){PRS.state="fail";PRS.msg=msg;sfx("wrong");render()}
function prPlay(m){const mv=PRS.g.move(m);if(!mv)return null;moveSound(mv,PRS.g);PRS.anim=[mv.from,mv.to];PRS.last=[mv.from,mv.to];return mv}
function prAuto(){const session=PRS,c=prTopic(session.tid).chapters[session.i];const u=c.line[session.ply];if(!u)return;
  session.state="think";session.msg="";setTimeout(()=>{if(PRS!==session)return;prPlay({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});PRS.ply++;
    PRS.state=PRS.ply>=c.line.length?"ok":"idle";if(PRS.state==="ok")return prSolved();render()},550)}
/** Feedback on the player's move (scores are capped at +-6 pawns: any move that keeps a clearly won position counts as good). base = engine result BEFORE the move, after = result for the position AFTER it. Returns {cls,text} or null. */
function prFeedback(base,after,fenBefore,me,mv){
  if(!base||!after||!fenBefore)return null;
  const sg=me==="w"?1:-1,cl=x=>Math.max(-600,Math.min(600,x)),loss=cl(base.white*sg)-cl(after.white*sg);
  const played=mv.from+mv.to+(mv.promotion||"");
  let best="";try{if(base.best&&base.best!==played&&base.best!=="(none)"){const m=new Chess(fenBefore).move({from:base.best.slice(0,2),to:base.best.slice(2,4),promotion:base.best[4]});best=m?m.san:""}}catch(e){}
  if(loss<=40)return {cls:"ok",text:"Good move!"};
  if(loss<=120)return {cls:"",text:`Playable, but there was a stronger move${best?": "+best:""}.`};
  const pw=Math.max(1,Math.round(loss/100));return {cls:"no",text:`That gives up about ${pw} pawn${pw===1?"":"s"} of advantage${best?`. The computer prefers ${best}`:""}. Press Take back to try again, or Analyse to see why.`}}
/** The strongest move in the position before the player's last move, in words ("Qg3+"), or "" if the engine cannot say. */
async function prBestSan(fenBefore){
  try{const r=await sfAsk(fenBefore,{depth:12,movetime:600});if(!r.best||r.best==="(none)")return "";
    const m=new Chess(fenBefore).move({from:r.best.slice(0,2),to:r.best.slice(2,4),promotion:r.best[4]});return m?m.san:""}catch(e){return ""}}
// Sathi on a practice mistake. pre = facts already worked out from the engine results, so no extra thinking is needed.
function prCoach(fenBefore,mv,pre){if(!PRS||!fenBefore||!mv)return;const t=prTopic(PRS.tid),c=t.chapters[PRS.i],seen=PRS.mkSeen=PRS.mkSeen||{};
  if(route()==="drill")coachMistake(fenBefore,mv.from+mv.to+(mv.promotion||""),{src:"pr",where:"practice",goal:goalText(c,PRS.color),themes:[t.title],hl:PRS.hn||0,record:true,shouldRecord:()=>!seen[fenBefore],onRecord:()=>{seen[fenBefore]=1}},pre)}
const prEnd=g=>g.in_checkmate()||g.in_draw()||g.in_stalemate()||g.insufficient_material()||g.in_threefold_repetition();
async function prAfterUser(mv){
  const t=prTopic(PRS.tid),c=t.chapters[PRS.i],g=PRS.g,goal=c.goal,me=PRS.color,tok=PRS;
  if(t===FIRST_GAME){
    const finish=()=>{tok.msg=g.in_checkmate()?(g.turn()===me?"The computer won. You finished your first game!":"Checkmate! You won your first game!"):"Draw. You finished your first game!";prSolved()};
    if(prEnd(g)||g.in_checkmate())return finish();
    tok.state="think";tok.msg="The computer is thinking…";render();
    setTimeout(()=>{
      if(PRS!==tok)return;
      const moves=g.moves({verbose:true});
      const values={p:1,n:3,b:3,r:5,q:9};
      const ranked=moves.map(move=>({move,score:(values[move.captured]||0)+(move.promotion==="q"?7:0)+
        ("cdef".includes(move.to[0])&&"3456".includes(move.to[1])?1:0)+Math.random()*5}));
      ranked.sort((a,b)=>b.score-a.score);
      prPlay(ranked[0].move);
      if(prEnd(g)||g.in_checkmate())return finish();
      tok.state="idle";tok.msg="";render();
    },350);
    return;
  }
  // Guided line: must match the next move of the line.
  if(!goal&&c.line.length){const want=c.line[PRS.ply];
    if(want&&mv.from+mv.to===want.slice(0,4)&&(!want[4]||mv.promotion===want[4])){PRS.ply++;if(PRS.ply>=c.line.length)return prSolved();PRS.state="idle";render();return prAuto()}
    g.undo();const fb0=PRS.hist.pop();PRS.moves--;PRS.state="no";PRS.bad=[mv.from,mv.to];PRS.last=[];sfx("wrong");render();return prCoach(fb0,mv)}
  const type=goal?goal.type:"mate";
  if(g.in_checkmate())return prSolved();   // you delivered mate: always a win
  if(prEnd(g))return (type==="draw"||type==="equalize")?prSolved():prFail("That ended in a draw, but this one needs a win. Press Restart and keep more pressure on.");
  const meets=w=>me==="w"?w>=goal.cp:w<=goal.cp;
  PRS.state="think";PRS.msg="Checking your move…";render();
  try{
    if(type==="eval"&&PRS.moves>=goal.n){const r=await sfAsk(g.fen(),{depth:13});if(PRS!==tok)return;if(meets(r.white))return prSolved();const b=await prBestSan(PRS.hist[PRS.hist.length-1]);if(PRS!==tok)return;prCoachLater(mv);return prFail(b?`That move didn't win enough. The strongest move here was ${b}. Press Take back to undo and try it.`:"That move didn't win enough. Press Take back and look for a check, capture or threat.")}
    if(type==="promote"&&mv.promotion){const r=await sfAsk(g.fen(),{depth:13});if(PRS!==tok)return;if(meets(r.white))return prSolved();const b=await prBestSan(PRS.hist[PRS.hist.length-1]);if(PRS!==tok)return;return prFail(`You promoted, but the position still isn't winning, because the new piece can be lost or the game drawn.${b?" The strongest move here was "+b+".":""} Press Take back and try again.`)}
    if(type==="mate"&&goal&&goal.n<99&&PRS.moves>=goal.n){prCoachLater(mv);return prFail(`That was not checkmate in ${goal.n}. Press Take back and look for a faster way to trap the king.`)}
    if((type==="draw"||type==="equalize")&&PRS.moves>=goal.n){const r=await sfAsk(g.fen(),{depth:12});if(PRS!==tok)return;const mine=me==="w"?r.white:-r.white;return mine>-150?prSolved():prFail("You held on for a while, but the position slipped and you are worse now. Press Take back and look for a safer move.")}
    // How good was YOUR move? Compare the engine score before it with the score after it (from your side).
    const fenBefore=PRS.hist[PRS.hist.length-1];let base=null;
    if(fenBefore){PRS.msg="Checking your move…";render();try{base=await sfAsk(fenBefore,{depth:11,movetime:400})}catch(e){}if(PRS!==tok)return}
    // The computer answers with its best move.
    PRS.msg="The computer is thinking…";render();
    const r=await sfAsk(g.fen(),{depth:type==="mate"?14:12,movetime:type==="mate"?undefined:700});if(PRS!==tok)return;
    PRS.fb=prFeedback(base,r,fenBefore,me,mv);
    const facts=PRS.fb&&PRS.fb.cls==="no"?moveFacts(fenBefore,mv.from+mv.to+(mv.promotion||""),base,r):null;
    if(!r.best||r.best==="(none)")return prFail("The computer has no legal moves and it is not checkmate. That is stalemate, a draw. Press Take back and leave the king a move.");
    prPlay({from:r.best.slice(0,2),to:r.best.slice(2,4),promotion:r.best[4]});
    if(facts)setTimeout(()=>{if(PRS===tok)prCoach(fenBefore,mv,facts)},0);
    if(g.in_checkmate())return prFail("You were checkmated. Press Take back and look for a safer move.");
    if(prEnd(g))return (type==="draw"||type==="equalize")?prSolved():prFail("That ended in a draw, but this one needs a win. Press Restart and keep more pressure on.");
    if(type==="mate"&&goal&&goal.n<99){const left=goal.n-PRS.moves;if(left>0){const e=await sfAsk(g.fen(),{depth:Math.min(20,left*2+8)});if(PRS!==tok)return;
      const mateFor=me==="w"?e.mate:(e.mate==null?null:-e.mate);if(!(mateFor>0&&mateFor<=left)){if(!facts)prCoachLater(mv);return prFail(`That lets the king slip away, so checkmate in ${goal.n} is no longer possible. Press Take back and try another move.`)}}}
    PRS.state="idle";PRS.msg="";render();
  }catch(e){PRS.state="fail";PRS.msg="The chess engine couldn't start on this device. Try reloading the page.";render()}
}
function afterDrill(){sfWarm();
  if(!PR){prLoad().then(()=>{if(route()==="drill")render()}).catch(()=>{});return}
  const t=prTopic(PRS.tid),c=t.chapters[PRS.i],g=PRS.g,flip=PRS.color==="b";
  const live=(PRS.state==="idle"||PRS.state==="no")&&!PRS.promo&&g.turn()===PRS.color;
  const dots=PRS.sel?g.moves({square:PRS.sel,verbose:true}).map(m=>m.to):[];
  const anim=PRS.anim;PRS.anim=null;
  drawBoard($("#prBoard"),g.fen(),{flip,anim,sel:PRS.sel,dots,bad:PRS.bad,hi:PRS.hint?[]:PRS.last,hint:PRS.hint?(PRS.hn>=2?[PRS.hint.slice(0,2),PRS.hint.slice(2,4)]:[PRS.hint.slice(0,2)]):null,
    onSquare:live?sq=>{const pc=g.get(sq);
      if(pc&&pc.color===g.turn()){PRS.sel=PRS.sel===sq?null:sq;PRS.bad=[];if(PRS.state==="no")PRS.state="idle";return render()}
      if(!PRS.sel)return;ac();
      const cand=g.moves({square:PRS.sel,verbose:true}).filter(m=>m.to===sq);if(!cand.length){PRS.sel=null;return render()}
      if(cand.some(m=>m.promotion)){PRS.promo={from:PRS.sel,to:sq};PRS.sel=null;return render()}
      prMove({from:PRS.sel,to:sq})}:null});
  function prMove(m){if(PRS.coach){PRS.coach.msg="";PRS.coach.seq++;PRS.coach.busy=false}PRS.hist.push(g.fen());const mv=prPlay(m);PRS.sel=null;PRS.bad=[];PRS.hint=null;PRS.hn=0;PRS.fb=null;if(!mv){PRS.hist.pop();return render()}PRS.moves++;prAfterUser(mv)}
  document.querySelectorAll("[data-promo]").forEach(b=>b.onclick=()=>{const p=PRS.promo;PRS.promo=null;prMove({...p,promotion:b.dataset.promo})});
  // Hint, step by step: click 1 = which piece to move (glows), click 2 = the best move itself (arrow squares + move name)
  const hintShow=u=>{PRS.hint=u;PRS.hn=1;render()};
  const hintMore=()=>{const m=new Chess(g.fen()).move({from:PRS.hint.slice(0,2),to:PRS.hint.slice(2,4),promotion:PRS.hint[4]});PRS.hintSan=m?m.san:"";PRS.hn=2;render()};
  $("#prHint").onclick=async()=>{
    if(PRS.hint&&PRS.g.turn()===PRS.color)return PRS.hn<2?hintMore():0;           // second click (a third does nothing)
    if(!c.goal&&c.line.length)return hintShow(c.line[PRS.ply]);
    PRS.state="think";PRS.msg="Looking for a hint…";render();const tok=PRS;
    try{const r=await sfAsk(g.fen(),{depth:14});if(PRS!==tok)return;PRS.state="idle";PRS.msg="";hintShow(r.best)}catch(e){PRS.state="idle";render()}};
  $("#prAna").onclick=()=>anaOpen(PRS.g.fen(),[],PRS.color);
  $("#prUndo").onclick=()=>{const f=PRS.hist.pop();if(!f)return;PRS.g=new Chess(f);PRS.moves=Math.max(0,PRS.moves-1);
    if(!c.goal&&c.line.length){const back=PRS.g.history().length;/* guided: recompute ply from line */let ply=0;const g2=new Chess(c.fen);while(ply<c.line.length&&g2.fen()!==PRS.g.fen()){const u=c.line[ply];g2.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});ply++}PRS.ply=ply}
    PRS.state="idle";PRS.msg="";PRS.last=[];PRS.hint=null;PRS.hn=0;PRS.fb=null;PRS.bad=[];render()};
  $("#prReset").onclick=()=>{prOpen(t,PRS.i);render()};
  $("#prNext").onclick=()=>{if(PRS.i<t.chapters.length-1){prOpen(t,PRS.i+1);render();window.scrollTo(0,0)}else{const nt=PR.topics[PR.topics.indexOf(t)+1];PRS=null;location.hash=prBackToBasics(t)?"basics":nt?"drill?t="+nt.id:"practice"}};
  document.querySelectorAll("[data-ch]").forEach(b=>b.onclick=()=>{prOpen(t,+b.dataset.ch);render()});
  coachBind();sfStart().catch(()=>{});
}


/* Full screen / present mode for screen sharing */
/* ---------- Puzzle levels (Lichess puzzle database, CC0). One path, 10 puzzles per level, getting harder. ---------- */
let LVD=null, LVS=null;
const LV_STAGES=[["Beginner",1,20],["Improver",21,40],["Intermediate",41,60],["Club player",61,80],["Advanced",81,100],["Expert",101,115]];
async function lvLoad(){return LVD||=(await loadCatalog("/levels.json?v=3")).levels}
const lvState=()=>{S.lv=S.lv||{unlocked:1,done:{}};return S.lv};
// Stars by share of clean solves (levels can hold more than 10 puzzles now): 90% = 3 stars, 70% = 2 stars
const lvStars=r=>{const q=r.filter(x=>x==="ok").length/Math.max(1,r.length);return q>=.9?3:q>=.7?2:1};
const starsHtml=n=>`<span class="stars" aria-label="${n} of 3 stars">${[1,2,3].map(i=>`<i class="${i<=n?"on":""}">★</i>`).join("")}</span>`;
const lvRating=l=>LVD&&LVD[l-1]?Math.round(LVD[l-1].reduce((a,p)=>a+p[3],0)/LVD[l-1].length):500+(l-1)*20;

/* ---------- Puzzle map: six illustrated worlds, levels on a winding trail (our own artwork) ---------- */
const WORLDS=[
 {name:"Green Meadow",sky:["#9BE07A","#5DBB4F"],trail:"#EAD7A4",edge:"#B8925A"},
 {name:"Whispering Forest",sky:["#4E9A5B","#2D6B3E"],trail:"#D9BE86",edge:"#8E6B3A"},
 {name:"Golden Desert",sky:["#F7D98B","#E9B65A"],trail:"#F7E2B0",edge:"#C08A3E"},
 {name:"Snow Peaks",sky:["#DDEFFC","#A8CDEB"],trail:"#F4FAFF",edge:"#8FB6D8"},
 {name:"Fire Mountain",sky:["#5A2430","#2A1218"],trail:"#5A3A33",edge:"#FF8A3D"},
 {name:"Royal Castle",sky:["#3C2A6E","#1B1440"],trail:"#E9D59A",edge:"#9A7A3A"},
];
/* Puzzle map art: a tiny blurred preview is drawn at once (inline, ~250 bytes each); the full picture loads for the
   world you are in first and for the others only as they scroll near. Change ?v= when a picture is replaced. */
const WORLD_TINY=["UklGRtoAAABXRUJQVlA4IM4AAABQBQCdASoQABgAPtFUo0uoJKMhsAgBABoJbACdOUE4CmAepmOUsZWHDm7odWaT0Ynvv4AA++RrVg+LVTPUVcVg3fKfMyYEExiJ3heanRwOQ45g+yqRz3syt0sI8h76RGTclj563uNRKC8beyHj3yjdk8K+YjJjEhg9ogY6Qdt4Wviqmh99i4VlCOSMsRPCch7ukbwO9gsrpnpcH7Z80eL9tz9477as7P158W+emLE9OrGwTeph2Xymd6nPueIu0e9/lkpcuC97RCBlyXkgAA==", "UklGRr4AAABXRUJQVlA4ILIAAABQBACdASoQABgAPtFUo0uoJKMhsAgBABoJbACdAdwA3b7Mx8LOjOeYaJqAAP7doU8Zoe5hpI85EYSsyyMLCgsAxXoprPUf9WyK49itTDIrEVBj5Hip+6oCP3+N5Q7HOS2XMZ+2cb0Sq70luojX6qX13Lrt1bV2/7u2TQespp4O71uc0hQlDLM0usA3nyAcxBYEs7jGGq7klXB+H6QU4SM0/3imlHsQeEkIzmJGWCAqQAAA", "UklGRsgAAABXRUJQVlA4ILwAAABwBACdASoQABgAPtFUo0uoJKMhsAgBABoJbACdMoR3JoAD4id7V95j/C+JgADOOJu96nFrM/WI5ZTnTxE+1nsK5XYXsY+gHn5qvHp6Yv3PvXpnq0u3eymzYHqzonsPx2x0zioRNM6iyw1p4xMVCvDtmo3iZFwABFgW3NBbtU+3pNb/7YHdSpHIeacTRWmyWABD/2VXaHyg4zryFNS/mfUznBFU4LgUiMEi6z7g9TLP50PQjRtsonzNIAAAAA==", "UklGRtQAAABXRUJQVlA4IMgAAACQBACdASoQABgAPtFUo0uoJKMhsAgBABoJbACdMoHgAFOkKfrhO+nO/zsbwjAA/gpkkFjYZJdwmHs8uGmn+/8VAHY1rhtN5PiXgFicVkehjT9uqnWFnE+xYlnE5rGHLuP/YGH9pcczOKPady6bxP5jGD/36Bxw/T09VAhlzfjnH7i2HOuZTAEirE/z0zWlPC3WN0rLaJRn+dnQ3OWY3jK98CkHAvSw0WwqtSUWLDxHSmlJCrAxiKhRfKP+0o2Yk0L8swdMEkUAAA==", "UklGRr4AAABXRUJQVlA4ILIAAADQBACdASoQABgAPtFUo0uoJKMhsAgBABoJbACdMoRwH1/AT/BHzJL+nsg7pFtIAAD+wGQZ2gIUkWshXZpBtxbCqSU77b/G/rG+RC1PhYUsn6EcMCspeLEeuqj/QjLXL7Vpd3UMU1uP4u5F8Z6MSJsPzpIkh0+rm1IE+7ymgFslNC7acZxXNSQWvc+H64t2QGcn8x4xs6HL7s+zgsmPU3kQqb0b1MPO6s6bU4F9S9ePXAAA", "UklGRsAAAABXRUJQVlA4ILQAAADwBACdASoQABgAPtFUo0uoJKMhsAgBABoJbACsLwG4ECADlVm0/e9vTHMoIsUOQwAA/uowlRgBY8XGzramfdlg+s6imKZ0VqzdEWM/oM2yM22IS2pPihkBW+PKNgcth/BF1AwCjiwcx0Qhg/sjD81bLpNhfknhwccjkSlTuozq+AtKaJOuDGNOBQd65pXxkV6r9u8Rnm4KoNlJZGiGVOgP1ZFo9zr3xvCYFQMqKUnnv52AAAA="];
const worldImg=wi=>`/worlds/w${wi}.webp?v=2`;
const worldBg=(wi,full)=>(full?`url(${worldImg(wi)}),`:"")+`url(data:image/webp;base64,${WORLD_TINY[wi]})`;
function worldScene(wi,from,to,st){
  // Height follows the artwork (2:3 portrait) on wide screens; phones get extra room so tiles never crowd.
  const mw=document.querySelector("main")?.clientWidth||window.innerWidth;
  // The first world sits behind the bottom bar (and the tab bar on phones), so it gets more room below level 1.
  const cur=st.unlocked;
  const W=WORLDS[wi],n=to-from+1,PAD=150,PADB=wi===0&&window.innerWidth<=720?250:PAD,STEP=Math.max(98,Math.round((1.5*mw-2*PAD)/Math.max(1,n-1))),H=(n-1)*STEP+PAD+PADB,pts=[];
  for(let j=0;j<n;j++){const x=50+24*Math.sin(j*0.85+wi*1.7),y=H-PADB-j*STEP;pts.push([x,y])}
  const path=pts.map((p,i)=>(i?"L":"M")+(p[0]*10).toFixed(1)+" "+p[1]).join(" ");
  // scenery: place on the side away from the trail
  const deco="";
  const nodes=pts.map((p,j)=>{const l=from+j,d=st.done[l],cur=l===st.unlocked,lock=l>st.unlocked;
    return `<button class="mtile${d?" done":""}${cur?" cur":""}${lock?" lock":""}" style="left:${p[0]}%;top:${p[1]}px" ${lock?"disabled":""} data-lv="${l}" aria-label="Level ${l}${d?`, ${d.stars} stars`:lock?", locked":cur?", your next level":""}">
      ${cur?`<span class="mpawn" aria-hidden="true">♟</span>`:""}<span class="mt-top">${d?"✓":l}</span>${d?`<span class="mt-stars">${"★".repeat(d.stars)}${"☆".repeat(3-d.stars)}</span>`:""}</button>`}).join("");
  return `<section class="world" data-w="${wi}" style="--sky1:${W.sky[0]};--sky2:${W.sky[1]};--trail:${W.trail};--edge:${W.edge};height:${H}px;background-image:${worldBg(wi,cur>=from&&cur<=to)}">
    <div class="world-sign"><b>${W.name}</b><span>Levels ${from}–${to} · difficulty ${lvRating(from)}–${lvRating(to)}</span></div>
    <svg class="trail" viewBox="0 0 1000 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" stroke="var(--edge)" stroke-width="46" fill="none" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="${path}" stroke="var(--trail)" stroke-width="34" fill="none" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="${path}" stroke="rgba(0,0,0,.12)" stroke-width="3" stroke-dasharray="2 16" fill="none" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
    ${deco}${nodes}</section>`;
}
function vPuzzles(){
  const st=lvState(),total=LVD?LVD.length:115,cur=Math.min(st.unlocked,total),done=Object.keys(st.done).length,stars=Object.values(st.done).reduce((a,d)=>a+d.stars,0);
  const ranges=LV_STAGES.map(([,a,b])=>[a,Math.min(b,total)]).filter(r=>r[0]<=total);
  return `<div class="pmap view">${ranges.map((r,i)=>worldScene(i,r[0],r[1],st)).reverse().join("")}
    </div>
  <div class="pbar" data-sec="puzzles"><div class="pbar-l"><span class="pbar-lv">Level ${cur}</span><span class="li-m">${WORLDS[ranges.findIndex(r=>cur>=r[0]&&cur<=r[1])]?.name||""} · ${done}/${total} done · ${stars} ★ · Your rating ${prState().r}</span></div>
    <button class="pbar-go" data-lv="${cur}">${done?"Solve puzzles":"Start puzzles"}</button></div>`;
}
let __mapW=0;window.addEventListener("resize",()=>{clearTimeout(window.__mapT);window.__mapT=setTimeout(()=>{const w=document.querySelector("main")?.clientWidth||0;if(route()==="puzzles"&&Math.abs(w-__mapW)>40){__mapW=w;render()}},250)});
function afterPuzzles(){__mapW=document.querySelector("main")?.clientWidth||0;
  document.querySelectorAll("[data-lv]").forEach(b=>b.onclick=()=>{atRecord();LVS=null;location.hash="plevel?l="+b.dataset.lv});
  if(!LVD)lvLoad().then(()=>{if(route()==="puzzles")render()}).catch(()=>{});
  const show=el=>{el.style.backgroundImage=worldBg(+el.dataset.w,true)};
  // Watch only after jumping to the current level, so worlds far above it don't start loading first.
  let tries=0;
  const watch=()=>{
    if(c&&!c.isConnected)return; // the map was drawn again; the new copy does its own watching
    if(c&&tries++<20){const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight){c.scrollIntoView({block:"center",behavior:"instant"});setTimeout(watch,60);return}}
    if(!("IntersectionObserver" in window)){document.querySelectorAll(".world").forEach(show);return}
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){show(e.target);io.unobserve(e.target)}}),{rootMargin:"800px 0px"});
    document.querySelectorAll(".world").forEach(w=>io.observe(w));
  };
  const c=document.querySelector(".mtile.cur");setTimeout(()=>{if(c)c.scrollIntoView({block:"center",behavior:"instant"});requestAnimationFrame(watch)},30);
}

function lvParam(){const m=location.hash.match(/[?&]l=(\d+)/);return m?+m[1]:lvState().unlocked}
function lvPart(l){const saved=lvState().part?.[l]||{};
  return LVD[l-1].map(([id],i)=>saved[id]??saved[i]??null)}
function lvOpen(l,k){atRecord();const p=lvList(l)[k];const prev=LVS&&LVS.l===l?LVS.res:l===0?DRILL.list.map(()=>null):lvPart(l);
  LVS={l,k,res:prev,g:new Chess(p[1]),moves:p[2].split(" "),ply:0,sel:null,state:"think",msg:"",last:[],bad:[],hint:null,promo:null,anim:null,miss:false,shown:false,hinted:false,wrongs:0};
  LVS.color=LVS.g.turn()==="w"?"b":"w";const tok=LVS;
  setTimeout(()=>{if(LVS!==tok)return;lvPlay(LVS.moves[0]);LVS.ply=1;LVS.state="idle";LVS.t0=Date.now();scStart();render()},650)}
function lvPlay(u){const mv=LVS.g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});if(mv){moveSound(mv,LVS.g);LVS.anim=[mv.from,mv.to];LVS.last=[mv.from,mv.to]}return mv}
/* Puzzle rating (Elo-style). Each puzzle counts once. Score: clean solve 1, used a hint 0.6,
   one wrong move 0.35, more wrong moves or "show solution" 0. So a hint only costs a few points.
   Starts at 600 (level 1 puzzles are rated about 500). Moves faster for the first puzzles, then settles. */
const PR_START=600;
const prState=()=>{S.pr=S.pr||{r:PR_START,n:0,seen:{},hist:[]};return S.pr};
const THEME_NAME={mateIn1:"Mate in 1",mateIn2:"Mate in 2",mateIn3:"Mate in 3",mateIn4:"Mate in 4",mateIn5:"Mate in 5+",fork:"Fork",pin:"Pin",skewer:"Skewer",sacrifice:"Sacrifice",attraction:"Attraction",deflection:"Deflection",discoveredAttack:"Discovered attack",discoveredCheck:"Discovered check",doubleCheck:"Double check",backRankMate:"Back-rank mate",hangingPiece:"Hanging piece",trappedPiece:"Trapped piece",clearance:"Clearance",quietMove:"Quiet move",defensiveMove:"Defensive move",advancedPawn:"Advanced pawn",promotion:"Promotion",exposedKing:"Exposed king",kingsideAttack:"Kingside attack",queensideAttack:"Queenside attack",attackingF2F7:"Attack on f2/f7",intermezzo:"In-between move",capturingDefender:"Remove the defender",zugzwang:"Zugzwang",xRayAttack:"X-ray",interference:"Interference",rookEndgame:"Rook endgame",pawnEndgame:"Pawn endgame",queenEndgame:"Queen endgame",bishopEndgame:"Bishop endgame",knightEndgame:"Knight endgame",queenRookEndgame:"Queen & rook endgame",anastasiaMate:"Anastasia's mate",arabianMate:"Arabian mate",smotheredMate:"Smothered mate",hookMate:"Hook mate",bodenMate:"Boden's mate",doubleBishopMate:"Two-bishop mate",dovetailMate:"Dovetail mate",operaMate:"Opera mate",epauletteMate:"Epaulette mate",enPassant:"En passant",castling:"Castling",pillsburysMate:"Pillsbury's mate",blindSwineMate:"Blind swine mate",cornerMate:"Corner mate",collinearMove:"Collinear move",killBoxMate:"Kill box mate",balestraMate:"Balestra mate",triangleMate:"Triangle mate",morphysMate:"Morphy's mate",swallowstailMate:"Swallow's tail mate",vukovicMate:"Vukovic mate"};
const themeName=t=>THEME_NAME[t]||t.replace(/([A-Z])/g," $1").toLowerCase();
/* Puzzle mistakes, for the teacher's insight. Recorded once per puzzle, on the first attempt.
   S.pm = { n:[tries, clean, hints, solutions], th:{theme:[tries, clean]}, miss:[[level, index, how, day]] }
   how: "w" one wrong move, "ww" several wrong moves, "h" used a hint, "s" opened the solution. */
const pmState=()=>{S.pm=S.pm||{n:[0,0,0,0],th:{},miss:[]};return S.pm};
function pmRecord(l,k,themes,how){const pm=pmState();pm.n[0]++;if(!how)pm.n[1]++;if(how==="h")pm.n[2]++;if(how==="s")pm.n[3]++;
  (themes||"").split(" ").filter(Boolean).forEach(t=>{const x=pm.th[t]=pm.th[t]||[0,0];x[0]++;if(!how)x[1]++});
  if(how){pm.miss.push([l,k,how,dayKey()]);if(pm.miss.length>40)pm.miss=pm.miss.slice(-40)}}
const PM_HOW={w:"1 wrong move",ww:"Several wrong moves",h:"Used a hint",s:"Opened the solution"};
// Where to practise each weak theme (Practice topic titles)
const PM_PRACTICE={fork:"The Fork",pin:"The Pin",skewer:"The Skewer",discoveredAttack:"Discovered Attacks",discoveredCheck:"Discovered Attacks",doubleCheck:"Double Check",deflection:"Deflection",attraction:"Attraction",clearance:"Clearance",interference:"Interference",intermezzo:"Zwischenzug",xRayAttack:"X-Ray",zugzwang:"Zugzwang",capturingDefender:"Undermining",backRankMate:"Checkmate Patterns I",hookMate:"Checkmate Patterns I",smotheredMate:"Checkmate Patterns I",anastasiaMate:"Checkmate Patterns II",arabianMate:"Checkmate Patterns II",bodenMate:"Checkmate Patterns II",operaMate:"Checkmate Patterns III",dovetailMate:"Checkmate Patterns III",epauletteMate:"Checkmate Patterns III",mateIn1:"Piece Checkmates I",mateIn2:"Checkmate Patterns I",rookEndgame:"Basic Rook Endgames",pawnEndgame:"Key Squares",promotion:"Underpromotion"};
// Turns the numbers into plain sentences. s = {first:[tries,clean,hints,solutions], themes:[[theme,tries,clean]]}
function pmInsight(s){const n=s&&s.first||[0,0,0,0],out={ready:n[0]>=5,tries:n[0],lines:[],weak:[],strong:[]};
  if(!out.ready)return out;
  const th=(s.themes||[]).filter(t=>t[1]>=3).map(t=>({t:t[0],tries:t[1],clean:t[2],rate:t[2]/t[1]}));
  out.weak=th.filter(x=>x.rate<.6).sort((a,b)=>a.rate-b.rate||b.tries-a.tries).slice(0,3);
  out.strong=th.filter(x=>x.rate>=.8).sort((a,b)=>b.tries-a.tries).slice(0,2);
  const pct=Math.round(n[1]/n[0]*100);
  out.lines.push(`Solves ${pct}% of puzzles on the first try (${n[1]} of ${n[0]}).`);
  if(out.weak.length)out.lines.push(`Needs work on: ${out.weak.map(x=>`${themeName(x.t)} (${x.clean} of ${x.tries} first try)`).join(", ")}.`);
  else out.lines.push("No clear weak spot yet. Mistakes are spread across different ideas.");
  if(out.strong.length)out.lines.push(`Strong at: ${out.strong.map(x=>themeName(x.t)).join(", ")}.`);
  if(n[3]/n[0]>=.25)out.lines.push("Opens the solution often. Encourage trying a little longer before looking.");
  else if(n[2]/n[0]>=.4)out.lines.push("Leans on hints a lot. Ask them to name the idea before pressing Hint.");
  const pr=[...new Set(out.weak.map(x=>PM_PRACTICE[x.t]).filter(Boolean))];
  if(pr.length)out.lines.push(`Suggested practice: ${pr.join(", ")}.`);
  return out}
const pmSummary=()=>{const pm=pmState();return {first:pm.n,themes:Object.entries(pm.th).sort((a,b)=>b[1][0]-a[1][0]).slice(0,24).map(([t,v])=>[t,v[0],v[1]]),misses:pm.miss.slice(-15)}};
function prRate(id,puzzleRating,score){const pr=prState();if(!id||pr.seen[id])return null;
  const e=1/(1+Math.pow(10,(puzzleRating-pr.r)/400)),k=pr.n<20?40:pr.n<60?24:16,d=Math.round(k*(score-e));
  pr.r=Math.max(100,pr.r+d);pr.n++;pr.seen[id]=1;pr.hist.push(pr.r);if(pr.hist.length>60)pr.hist=pr.hist.slice(-60);return d}
function lvSolved(){const st=lvState();LVS.state="ok";atRecord();if(LVS.res[LVS.k]==null)LVS.res[LVS.k]=LVS.miss?"retry":"ok";
  const review= LVS.l===0&&DRILL?.t==="review";
  if(review){
    const scores=p0().review||={},id=lvPuz(0,LVS.k)[0],today=dayKey();
    scores[id]=nextPuzzleReview(scores[id],today,!(LVS.wrongs||LVS.hinted||LVS.shown));save()
  }
  {const p=lvPuz(LVS.l,LVS.k);LVS.rd=p?prRate(p[0],p[3],LVS.shown||LVS.wrongs>1?0:LVS.wrongs===1?.35:LVS.hinted?.6:1):null;
   if(p&&LVS.rd!==null)pmRecord(LVS.l,LVS.k,p[4],LVS.shown?"s":LVS.wrongs>1?"ww":LVS.wrongs===1?"w":LVS.hinted?"h":"")}
  {const pr=prState(),m=Math.floor(pr.r/100)*100;if(pr.mile==null)pr.mile=Math.max(m,Math.floor(PR_START/100)*100);
   if(LVS.rd>0&&m>pr.mile){pr.mile=m;LVS.mile=m}else LVS.mile=0}if(LVS.l>0&&!st.done[LVS.l]){st.part=st.part||{};st.part[LVS.l]=Object.fromEntries(lvList(LVS.l).flatMap(([id],i)=>LVS.res[i]?[[id,LVS.res[i]]]:[]))}save();if(LVS.res[LVS.k]==="ok"&&!LVS.replay)award(5);setTimeout(()=>sfx("solved"),SOLVED_DELAY);
  if(LVS.l===0)drillSolved();else if(LVS.res.every(x=>x)){if(st.part)delete st.part[LVS.l];const stars=lvStars(LVS.res),prev=st.done[LVS.l];st.done[LVS.l]={stars:Math.max(stars,prev?.stars||0),count:Math.max(LVS.res.length,prev?.count||0)};if(st.unlocked<=LVS.l)st.unlocked=LVS.l+1;LVS.complete=stars;save();
    celebrate("trophy",`Level ${LVS.l} complete!`,"★".repeat(stars)+"☆".repeat(3-stars)+(stars===3?" Perfect!":" Well played!"))}
  if(LVS.mile)celebrate("trend",`Your rating hit ${LVS.mile}!`,"A new best. Your puzzle skills are growing.");
  render()}
/* ---------- Sathi, the puzzle coach ----------
   Stockfish (in this browser) checks every wrong move: what the opponent can answer and how much the move lost.
   Those FACTS get a plain template message at once, and /api/coach (a free open model on Groq/Cerebras) turns them
   into friendly English. The model never calculates and is never given the winning move before the student has seen it. */
const PIECE_N={p:"pawn",n:"knight",b:"bishop",r:"rook",q:"queen",k:"king"};
const THEME_SKIP=/^(short|long|veryLong|oneMove|middlegame|endgame|opening|advantage|crushing|equality|master|masterVsMaster|superGM|mate)$/;
const themesOf=p=>(p&&p[4]||"").split(" ").filter(t=>t&&!THEME_SKIP.test(t));
const HINT1={mateIn1:"There is a checkmate in one move. Which of your pieces can give check?",mateIn2:"You can force checkmate in two moves. Start by looking at every check you have.",mateIn3:"A forced checkmate is hiding here. Start with your checks, even the ones that look risky.",
  fork:"One of your pieces can attack two enemy pieces at the same time. Can you find it?",pin:"An enemy piece is stuck in front of something more valuable. How can you use that?",skewer:"A strong enemy piece is lined up with a weaker one behind it. Attack along that line.",
  discoveredAttack:"Moving one piece can open a line for another piece behind it. What is hiding there?",discoveredCheck:"Moving one piece can uncover a check from another piece. Look for it.",doubleCheck:"Is there one move that gives check with two pieces at once?",
  backRankMate:"Their king is trapped behind its own pawns. Look at the back row.",hangingPiece:"One of their pieces is not protected. Which one?",trappedPiece:"One of their pieces has no safe square to go. Can you attack it?",
  sacrifice:"Giving up a piece can win more later. Think about what the sacrifice opens up.",deflection:"One enemy piece is guarding something important. Can you force it to leave?",attraction:"Can you lure the enemy king or a piece onto a bad square?",
  capturingDefender:"One defender holds their position together. What happens if you take it away?",promotion:"One of your pawns is close to becoming a queen. Can you help it get there?",
  zugzwang:"Every move they make can make things worse. Can you wait with a useful move?",xRayAttack:"Look along the line, through the first piece. What is behind it?"};
const HINT_GENERIC="Before you move, look at all checks, captures and threats, for you and for your opponent. What is your opponent trying to do?";
let AI_OFF=false;
/* The coach works on three screens: puzzle levels (LVS), Practice (PRS) and Tests (TT, one chat per question). */
const coNew=()=>({msg:"",busy:false,log:[],seq:0,last:null});
function coachHost(){const r=route();return r==="drill"?PRS:r==="tests"?TT:LVS}
const cs=()=>{const H=coachHost();if(!H)return coNew();if(H===TT){if(!H.coach||H.coach.q!==tq)H.coach={...coNew(),q:tq};return H.coach}return H.coach||(H.coach=coNew())};
function coachCanAsk(){if(AI_OFF)return false;if(route()!=="tests")return true;const q=TT&&TT.qs[tq];return !!q&&q.kind==="pz"&&tAns[tq]!=null}
function coachHtml(){const c=cs(),r=route();
  const def=r==="drill"?"Play your move. If a move goes wrong, I'll tell you why. You can also ask me about this position."
    :r==="tests"?(tAns[tq]!=null?(tGood[tq]?"Nice, that's right. Ask me anything about this position.":"Let me look at that move…"):"Pick your answer. If you miss it, I'll explain what went wrong.")
    :"Play your move. If you get stuck, press Hint or ask me a question.";
  return `<div class="coach-h"><span class="coach-av" aria-hidden="true">S</span><span class="eyebrow">Sathi, your coach</span></div>
  <p class="coach-m" aria-live="polite">${esc(c.msg||def)}</p>${c.busy?`<span class="coach-b li-m"><span class="spin sm" aria-hidden="true"></span> Sathi is thinking…</span>`:""}
  ${coachCanAsk()?`<form class="coach-f" id="lvAsk" autocomplete="off"><input id="lvQ" maxlength="160" placeholder="Ask Sathi a question" aria-label="Ask Sathi a question"><button class="btn ghost" type="submit"${c.busy?" disabled":""}>Ask</button></form>`:""}`}
function coachPaint(){const el=$("#lvCoach");if(!el)return;el.innerHTML=coachHtml();coachBind()}
function coachSay(msg,busy){const c=cs();c.msg=msg;c.busy=!!busy;coachPaint()}
function coachBind(){const f=$("#lvAsk");if(f)f.onsubmit=e=>{e.preventDefault();const q=$("#lvQ").value;if(q.trim())coachAsk(q)}}
async function coachCall(body){if(AI_OFF)return null;
  try{return await liveApi("/coach",{method:"POST",body})}
  catch(e){if(e&&(e.code==="setup"||e.code==="role"||e.status===404))AI_OFF=true;
    if(e&&(e.code==="limit"||e.code==="busy"))return {error:e.message,limit:true};return null}}
// Stockfish check of one move: { san, cpLoss, hangs, reply:{san,captures,check,mate}, pieceMoved, to, mateIn, afterMate, best:{captures,check,mate} }
//   a = engine result for the position BEFORE the move, b = for the position AFTER it (both from sfAsk).
function moveFacts(fenBefore,uci,a,b){
  const g=new Chess(fenBefore),mover=g.turn(),mv=g.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||undefined});if(!mv)return null;
  const sign=mover==="w"?1:-1,cp=x=>Math.max(-1500,Math.min(1500,x.white*sign));
  const mateIn=a&&a.mate!=null&&a.mate*sign>0?a.mate*sign:0;
  let best=null;if(a&&a.best&&a.best!=="(none)"&&a.best!==mv.from+mv.to+(mv.promotion||"")){const bm=new Chess(fenBefore).move({from:a.best.slice(0,2),to:a.best.slice(2,4),promotion:a.best[4]||undefined});
    if(bm)best={captures:bm.captured?PIECE_N[bm.captured]:"",check:/[+#]/.test(bm.san),mate:/#/.test(bm.san)}}
  if(g.game_over()||!b){
    const mate=g.in_checkmate(),after=mate?1500:0;
    return {san:mv.san,cpLoss:a&&g.game_over()?Math.max(0,Math.min(1000,Math.round(cp(a)-after))):0,
      after,hangs:false,reply:null,pieceMoved:PIECE_N[mv.piece],to:mv.to,mateIn,best,afterMate:mate?1:null};
  }
  let reply=null,hangs=false;
  if(b.best&&b.best!=="(none)"){const rm=g.move({from:b.best.slice(0,2),to:b.best.slice(2,4),promotion:b.best[4]||undefined});
    if(rm){reply={san:rm.san,captures:rm.captured?PIECE_N[rm.captured]:"",check:/\+/.test(rm.san),mate:/#/.test(rm.san)};hangs=!!rm.captured&&rm.to===mv.to}}
  return {san:mv.san,cpLoss:a?Math.max(0,Math.min(1000,Math.round(cp(a)-cp(b)))):0,after:cp(b),hangs,reply,pieceMoved:PIECE_N[mv.piece],to:mv.to,
    mateIn,best,afterMate:b.mate!=null?b.mate*sign:null}}
async function lvAnalyse(fenBefore,uci){
  const g=new Chess(fenBefore),mv=g.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||undefined});if(!mv)return null;
  const a=await sfAsk(fenBefore,{depth:12});
  return moveFacts(fenBefore,uci,a,g.game_over()?null:await sfAsk(g.fen(),{depth:12}))}
/* ---------- Mistake types ----------
   Every clear mistake (in puzzles, Practice and Tests) gets one of these names. They are saved in S.mk and synced, so the
   parent and the teacher can see WHY points are lost, not just how many. */
const MK={
  hung:{n:"Hung a piece",why:"Moves a piece where the opponent can capture it and gain an advantage.",tip:"Before every move, ask: can my piece be captured on its new square?"},
  allowedMate:{n:"Missed a mate threat",why:"Makes a move that lets the opponent give checkmate.",tip:"Before moving, look at every check your opponent could give next."},
  missedMate:{n:"Missed a checkmate",why:"Had a checkmate on the board but played something else.",tip:"Look at all your checks first. One of them might be mate."},
  missedCapture:{n:"Missed a strong capture",why:"A capture would have kept more of the advantage.",tip:"Consider checks, then compare your captures."},
  lostMaterial:{n:"Left a piece unprotected",why:"After the move, the opponent can win one of the other pieces.",tip:"After choosing a move, check that all your pieces are still guarded."},
  bigMistake:{n:"Missed a tactic",why:"Plays a move that throws away a big part of the advantage.",tip:"Slow down when the position is sharp: checks, captures and threats first."},
};
const MK_SRC={pz:"puzzles",pr:"practice",ts:"tests"},MK_I={pz:0,pr:1,ts:2};
function mkType(m){if(!m)return "";const L=m.cpLoss||0;
  if((m.reply&&m.reply.mate)||(m.afterMate!=null&&m.afterMate<0&&m.afterMate>=-3&&L>=200))return "allowedMate";
  if(m.mateIn>0&&m.mateIn<=4&&!(m.afterMate>0))return "missedMate";
  if(m.hangs&&L>=150)return "hung";
  if(m.best&&["knight","bishop","rook","queen"].includes(m.best.captures)&&L>=150&&!(m.reply&&m.reply.captures))return "missedCapture";
  if(m.reply&&m.reply.captures&&m.reply.captures!=="pawn"&&L>=150)return "lostMaterial";
  return L>=200?"bigMistake":""}
let mistakeDevice=null;
function mkRecord(t,src){
  if(!Object.hasOwn(MK,t)||!Object.hasOwn(MK_SRC,src))return;
  if(!mistakeDevice){
    try{mistakeDevice=localStorage.getItem("cs.mistake-device")}catch(e){}
    if(!/^[0-9a-f-]{36}$/.test(mistakeDevice||"")){
      mistakeDevice=crypto.randomUUID();
      try{localStorage.setItem("cs.mistake-device",mistakeDevice)}catch(e){}
    }
  }
  const state=mergeMistakes(S.mk),counts=state.devices[mistakeDevice]||={};
  (counts[t]||=[0,0,0])[MK_I[src]]++;
  (state.c[t]||=[0,0,0])[MK_I[src]]++;
  state.r.push([t,src,dayKey(),Date.now().toString(36)+"-"+crypto.randomUUID()]);
  state.r=state.r.slice(-30);
  S.mk=state;save();
}
// Rows sorted by count: [type, [puzzles, practice, tests], total]
const mkRows=mk=>Object.entries((mk&&mk.c)||{}).filter(([t,v])=>Object.hasOwn(MK,t)&&Array.isArray(v)).map(([t,v])=>[t,v,v.reduce((a,b)=>a+(+b||0),0)]).filter(x=>x[2]>0).sort((a,b)=>b[2]-a[2]);
function mkCard(mk,who,you){const rows=mkRows(mk),tot=rows.reduce((a,x)=>a+x[2],0);
  const head=`<h2 class="par-h">${you?"Your mistake patterns":"Why points are lost"}</h2>`;
  if(!rows.length)return `<article class="card stack mkc">${head}<p class="li-m">${you?"Nothing yet. When a move goes wrong in puzzles, practice or tests, Sathi notes what kind of mistake it was and shows it here.":`Nothing yet. When ${who} makes a mistake in puzzles, practice or tests, Sathi notes what kind it was (like leaving a piece unprotected or missing a checkmate) and shows it here.`}</p></article>`;
  const top=MK[rows[0][0]],pct=Math.round(rows[0][2]/tot*100),since=new Date(Date.now()-14*864e5).toISOString().slice(0,10),recent=((mk&&mk.r)||[]).filter(x=>x[2]>=since).length;
  return `<article class="card stack mkc">${head}
    <p>${you?"Your":`${esc(who)}'s`} most common mistake is <b>${esc(top.n.toLowerCase())}</b> (${pct}% of ${tot} mistake${tot>1?"s":""}).</p>
    <p class="mk-tip"><b>Tip:</b> ${esc(top.tip)}</p>
    <ul class="mk-list">${rows.map(([t,v,n])=>`<li><div class="mk-r"><b>${esc(MK[t].n)}</b><span class="li-m">${n}×</span></div><div class="par-bar"><i style="width:${Math.round(n/rows[0][2]*100)}%"></i></div>
      <span class="li-m">${esc(MK[t].why)} ${["pz","pr","ts"].map((k,i)=>+v[i]>0?`${+v[i]} in ${MK_SRC[k]}`:"").filter(Boolean).join(" · ")}</span></li>`).join("")}</ul>
    <p class="li-m">${recent} of the most recent 30 were in the last 14 days.</p></article>`}
function coachLocal(m,opp,mk){const r=m.reply;
  if(r&&r.mate)return `After ${m.san}, ${opp} can play ${r.san}. That is checkmate.`;
  if(mk==="missedMate")return `You had a checkmate here${m.mateIn>1?` in ${m.mateIn} moves`:""}. Look at every check you have first.`;
  if(mk==="missedCapture")return `A stronger move captured a ${m.best.captures}. Compare your captures before you move.`;
  if(m.hangs&&r)return `Your ${m.pieceMoved} on ${m.to} can be captured by ${r.san}. Always check that the square you move to is safe.`;
  if(r&&r.captures&&m.cpLoss>=150)return `That lets ${opp} play ${r.san} and take your ${r.captures}.`;
  if(m.cpLoss>=300)return `That move gives ${opp} a big advantage. Check what ${opp} is threatening before you move.`;
  if(m.cpLoss>=100)return `That helps ${opp}. There is a stronger move here.`;
  return "That is not the move this puzzle wants, but it is not a blunder. Look for a more forcing move: a check, a capture or a threat."}
// x = {src:"pz"|"pr"|"ts", where, goal, themes, hl, winning, record, onRecord}
async function coachMistake(fenBefore,uci,x,pre){
  const H=coachHost(),c=cs(),my=++c.seq,opp=fenBefore.split(" ")[1]==="w"?"Black":"White";
  const token=S.liveToken,reset=S.resetAck,screen=route(),current=()=>!!token&&S.liveToken===token&&S.resetAck===reset;
  const alive=()=>current()&&route()===screen&&coachHost()===H&&cs()===c&&c.seq===my;
  coachSay("Checking your move…",true);
  let m=pre||null;if(!m)try{m=await lvAnalyse(fenBefore,uci)}catch(e){}
  const mk=mkType(m);
  if(current()&&isStudent()&&S.owner===AUTH.user.username&&x.record&&mk&&(!x.shouldRecord||x.shouldRecord())){
    mkRecord(mk,x.src);if(x.onRecord)x.onRecord(mk)
  }
  if(!alive())return;
  if(!m){coachSay("Not quite. Try another move!");return}
  c.last={fen:fenBefore,played:m};
  coachSay(coachLocal(m,opp,mk),!AI_OFF);
  if(AI_OFF)return;
  const r=await coachCall({kind:"mistake",fen:fenBefore,where:x.where||"puzzle",goal:x.goal||"",mk,themes:x.themes||[],hintLevel:x.hl||0,played:m,winning:x.winning||[]});
  if(!alive())return;
  coachSay(r&&r.text?r.text:c.msg,false)}
function coachFindMove(q,fen){const toks=q.match(/\b(?:O-O-O|O-O|[KQRBNkqrbn]?[a-hA-H]?[1-8]?x?[a-hA-H][1-8](?:=[QRBNqrbn])?[+#]?)\b/g)||[];
  for(let t of toks){const tries=[t,t[0]&&/[a-h]/.test(t[0])&&/[a-h]/.test(t[1]||"")?t:t[0].toUpperCase()+t.slice(1)];
    for(const x of tries){const g=new Chess(fen),m=g.move(x,{sloppy:true});if(m)return m.from+m.to+(m.promotion||"")}}return null}
// What the coach may see on the current screen when the student asks a question.
function coachCtx(){const r=route();
  if(r==="drill"){if(!PRS)return null;const t=prTopic(PRS.tid),ch=t.chapters[PRS.i];
    if(PRS.state==="think"||PRS.g.turn()!==PRS.color)return {wait:"Wait for the computer's move, then ask me."};
    return {fen:PRS.g.fen(),themes:[t.title],hl:PRS.hn||0,winning:[],where:"practice",goal:goalText(ch,PRS.color)}}
  if(r==="tests"){const q=TT&&TT.qs[tq];if(!q||q.kind!=="pz"||tAns[tq]==null)return {wait:"Answer the question first, then ask me about it."};
    return {fen:q.fen,themes:[],hl:0,winning:[q.o[q.a]],where:"test"}}
  if(!LVS)return null;if(LVS.state==="think")return {wait:"Wait for your opponent's move, then ask me."};
  const p=lvList(LVS.l)[LVS.k],over=LVS.state==="ok"||LVS.shown;let fen=LVS.g.fen(),winning=[];
  if(over){const g=new Chess(p[1]),mv=p[2].split(" ");g.move({from:mv[0].slice(0,2),to:mv[0].slice(2,4),promotion:mv[0][4]});fen=g.fen();
    for(const u of mv.slice(1)){const m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});if(m)winning.push(m.san)}}
  return {fen,themes:themesOf(p).map(themeName),hl:LVS.hl||0,winning,where:"puzzle"}}
async function coachAsk(q){
  const H=coachHost(),c=cs();q=q.trim().slice(0,160);if(!q||c.busy)return;
  const x=coachCtx();if(!x)return;if(x.wait){coachSay(x.wait);return}
  const my=++c.seq,alive=()=>coachHost()===H&&cs()===c&&c.seq===my;
  coachSay("",true);
  let asked=null;if(!x.winning.length){const u=coachFindMove(q,x.fen);if(u){try{asked=await lvAnalyse(x.fen,u)}catch(e){}}}
  if(!alive())return;
  const hist=c.log.filter(h=>h.a).slice(-3);
  const r=await coachCall({kind:"chat",fen:x.fen,where:x.where,goal:x.goal||"",themes:x.themes,hintLevel:x.hl,question:q,history:hist,winning:x.winning,asked,
    played:c.last&&c.last.fen===x.fen?c.last.played:null});
  if(!alive())return;
  if(r&&r.text){c.log.push({q,a:r.text});coachSay(r.text,false)}
  else coachSay(r&&r.limit?r.error:"I could not answer that right now. Try the Hint button.",false)}
function coachHint(p){const l=LVS.hl=Math.min(2,(LVS.hl||0)+1),mv=LVS.moves[LVS.ply],from=mv.slice(0,2),to=mv.slice(2,4),pc=LVS.g.get(from),th=themesOf(p),c=cs();c.seq++;
  // Two clicks: 1 = the piece to move glows (+ the idea), 2 = the move itself (both squares glow, move name shown)
  let msg;
  if(l===1){LVS.hint=from;LVS.hintTo=null;msg=`Move the glowing ${pc?PIECE_N[pc.type]:"piece"}.${th.length?` ${(th.map(t=>HINT1[t]).find(Boolean))||`The idea is: ${themeName(th[0])}.`}`:""} Press Hint again to see the move.`}
  else{const m=new Chess(LVS.g.fen()).move({from,to,promotion:mv[4]||undefined});LVS.hint=from;LVS.hintTo=to;msg=`The move is ${m?m.san:from+to}. Play it on the board.`}
  c.msg=msg;c.busy=false;render()}

/* ---------- Game doctor (Phase 3) ----------
   The child pastes a PGN or a Lichess link. Stockfish (the same Web Worker the rest of the app uses) checks ONLY the child's own moves at
   depth 12, one position at a time, so puzzles and Sathi keep working while it runs. The finished check (top 3-5 mistakes with tags) is saved
   to the child's account (api/_games.js) and tagged mistakes also count in the weakness tracker. The same game is never checked twice.
   The thinking lives in public/doctor/doctor.js (loaded only when this screen is used). */
const emptyDoctor=()=>({step:"input",text:"",err:"",game:null,color:"",pick:"",job:null,res:null,list:null,show:{},seen:true,note:"",saved:false,cache:null,cacheId:""});
let DOC=emptyDoctor();
function resetDoctor(){if(DOC.job)DOC.job.cancel=true;DOC=emptyDoctor()}
let DOCM=null;
function docMod(){return DOCM||(DOCM=new Promise((res,rej)=>{if(window.GameDoctor)return res(window.GameDoctor);
  const s=document.createElement("script");s.src="/doctor/doctor.js?v=1";s.onload=()=>res(window.GameDoctor);s.onerror=()=>{DOCM=null;rej(new Error("load"))};document.head.appendChild(s)}))}
const DOC_ERR={empty:"Paste a game first.",unreadable:"We couldn't read that as a chess game. Paste the whole PGN, or a Lichess game link.",short:"That game is very short. Paste a game with at least 3 moves each.",toolong:"That is too long. Paste just one game.",variant:"Only normal chess works here, not chess variants."};
function docList(){
  if(!isStudent()||DOC.list)return;
  const view=DOC;view.list=[];
  liveApi("/games").then(j=>{view.list=j.games||[];if(DOC===view&&route()==="doctor"&&view.step==="input")render()})
    .catch(()=>{view.list=null});
}
async function docResolve(txt){const t=txt.trim();
  if(!/^(https?:\/\/|(www\.)?(lichess\.org|chess\.com)\/)/i.test(t))return t;
  if(/chess\.com/i.test(t))throw new Error("chess.com doesn't let other websites read its games. On chess.com open your game, tap Share, then PGN, copy it and paste it here.");
  const m=!/lichess\.org\/(?:training|study|tournament|team|broadcast|analysis|practice|opening|swiss|@|api|coach|learn|puzzle)/i.test(t)&&t.match(/lichess\.org\/(?:game\/export\/|embed\/)?([A-Za-z0-9]{8})/i);
  if(!m)throw new Error("That doesn't look like a Lichess game link. It should look like lichess.org/AbCdEfGh. Or paste the PGN.");
  let r;try{r=await fetch(`https://lichess.org/game/export/${m[1]}?clocks=false&evals=false&opening=false`,{headers:{Accept:"application/x-chess-pgn"}})}catch(e){throw new Error("We couldn't reach Lichess. Check your internet, or paste the PGN instead.")}
  if(!r.ok)throw new Error(r.status===404?"Lichess couldn't find that game. Check the link, or paste the PGN.":"Lichess didn't send the game. Paste the PGN instead.");
  return r.text()}
const docTimeout=(p,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error("engine timeout")),ms);p.then(v=>{clearTimeout(t);res(v)},e=>{clearTimeout(t);rej(e)})});
function docKill(){try{SF.w&&SF.w.terminate()}catch(e){}SF.w=null;SF.ready=null;SF.busy=Promise.resolve()}   // a stuck engine is restarted on the next ask
async function docGo(){
  DOC.text=($("#dcText")||{}).value||DOC.text;DOC.err="";DOC.note="";
  const b=$("#dcGo");if(b){b.disabled=true;b.textContent="Reading…"}
  let D;try{D=await docMod()}catch(e){DOC.err="We couldn't load the game doctor. Check your internet and try again.";return render()}
  let txt;try{txt=await docResolve(DOC.text)}catch(e){DOC.err=e.message;return render()}
  const g=D.prepare(Chess,txt);if(g.error){DOC.err=DOC_ERR[g.error]||DOC_ERR.unreadable;return render()}
  DOC.game=g;DOC.color=DOC.pick||D.guessSide(g.headers,AUTH&&AUTH.user?AUTH.user.name:"")||"";
  if(!DOC.color){DOC.step="side";return render()}
  docCheck(12)}
function docCheck(depth){
  const g=DOC.game,D=window.GameDoctor,color=DOC.color,id=D.gameId(g,color);
  const old=(DOC.list||[]).find(x=>x.id===id);
  if(old){DOC.res=old;DOC.step="result";DOC.show={};DOC.saved=true;DOC.note="You already checked this game. Here are the saved results.";return render()}
  if(DOC.cacheId!==id){DOC.cache=new Map();DOC.cacheId=id}
  const cache=DOC.cache,job=DOC.job={running:true,i:0,total:g.moves.filter(m=>m.color===color).length,depth,cancel:false,asks:0,ms:0,slow:false};
  DOC.step="run";DOC.seen=false;DOC.err="";render();
  const ask=async fen=>{const k=fen+"|"+depth;if(cache.has(k))return cache.get(k);const t0=Date.now();let r;
    try{r=await docTimeout(sfAsk(fen,{depth}),depth>8?30000:15000)}catch(e){docKill();throw e}
    cache.set(k,r);job.asks++;job.ms+=Date.now()-t0;
    if(job.asks>=4&&job.ms/job.asks>2500&&depth>8&&!job.slow){job.slow=true;docTick()}return r};
  D.analyse(Chess,g,color,ask,{progress:(i,n)=>{job.i=i;job.total=n;docTick()},cancel:()=>job.cancel}).then(async out=>{
    job.running=false;if(DOC.job!==job)return;
    if(out.cancelled){DOC.step="input";if(route()==="doctor")render();return}
    const res={id,white:g.headers.white,black:g.headers.black,date:g.headers.date,result:g.headers.result,color,checked:out.checked,depth,mist:out.mistakes};
    DOC.res=res;DOC.show={};DOC.step="result";DOC.saved=false;DOC.note="";
    if(isStudent()&&S.owner===AUTH.user.username){
      try{await liveApi("/games",{method:"POST",body:{game:res,d:dayKey(),resetAck:S.resetAck||0}});DOC.saved=true;DOC.list=[res].concat(DOC.list||[]);AT=null;ATP=null}
      catch(e){if(e&&e.code==="reset")progPull()}}
    if(route()==="doctor"){DOC.seen=true;render()}else{toast("Your game check is ready");if(route()==="home")render()}
  }).catch(e=>{job.running=false;if(DOC.job!==job)return;DOC.step="fail";DOC.err=/timeout/.test(String(e&&e.message))?"This phone took too long to check a move.":"The chess engine stopped.";if(route()==="doctor"||route()==="home")render()})}
function docTick(){const j=DOC.job;if(!j)return;
  const pt=$("#dcPillT");if(pt)pt.textContent=`Checking move ${Math.min(j.i+1,j.total)} of ${j.total}`;
  if(route()!=="doctor")return;
  const b=$("#dcBar"),t=$("#dcTxt"),sl=$("#dcSlow");
  if(b){const pct=Math.round(j.i/Math.max(1,j.total)*100);b.style.width=pct+"%";if(b.parentNode)b.parentNode.setAttribute("aria-valuenow",pct)}
  if(t)t.textContent=`Checking move ${Math.min(j.i+1,j.total)} of ${j.total}`;
  if(sl)sl.hidden=!j.slow}
const docRunning=()=>DOC.job&&DOC.job.running&&DOC.step==="run";
function docPill(){if(!isStudent())return "";
  if(docRunning())return `<a class="tile t-doc" href="#doctor"><span class="eyebrow">Game doctor</span><b id="dcPillT">Checking move ${Math.min(DOC.job.i+1,DOC.job.total)} of ${DOC.job.total}</b><span class="li-m">Tap to see it</span></a>`;
  if(DOC.step==="result"&&!DOC.seen)return `<a class="tile t-doc ready" href="#doctor"><span class="eyebrow">Game doctor</span><b>Your game check is ready</b><span class="li-m">${DOC.res.mist.length?`${DOC.res.mist.length} move${DOC.res.mist.length>1?"s":""} to learn from`:"No big mistakes"}</span></a>`;
  return ""}
const docFoot=()=>`<p class="li-m dc-foot">Your moves are checked by <b>Stockfish</b>, free software under the GPLv3 licence. <a href="/about/licenses.html" target="_blank" rel="noopener">Licence and source code</a></p>`;
function vDoctor(){
  if(DOC.step==="input"){
    try{const payload=JSON.parse(sessionStorage.getItem("cs-reader.toDoctor"));if(payload){sessionStorage.removeItem("cs-reader.toDoctor");if(payload.owner===AUTH.user?.username&&typeof payload.pgn==="string")DOC.text=payload.pgn}}catch(e){}
  }
  docList();
  const back=`<a class="ds-back" href="#home">← <span>Back</span></a>`;
  if(DOC.step==="run"&&DOC.job){const j=DOC.job,pct=Math.round(j.i/Math.max(1,j.total)*100);
    return `<section class="stack view doc">${back}<div><div class="eyebrow">Game doctor</div><h1>Checking your game</h1></div>
    <div class="card stack"><div class="dc-prog" role="progressbar" aria-label="Game check progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i id="dcBar" style="width:${pct}%"></i></div>
      <p class="dc-t" id="dcTxt">Checking move ${Math.min(j.i+1,j.total)} of ${j.total}</p>
      <p class="li-m">This happens on your phone. You can use the rest of the app while it works. We will tell you when it is ready.</p>
      <p class="li-m" id="dcSlow" aria-live="polite"${j.slow?"":" hidden"}>This phone is a bit slow. <button class="link" id="dcQuick">Use a quicker check</button></p>
      <div class="row"><button class="btn ghost" id="dcCancel">Cancel</button></div></div>${docFoot()}</section>`}
  if(DOC.step==="fail")return `<section class="stack view doc">${back}<div><div class="eyebrow">Game doctor</div><h1>We couldn't finish</h1></div>
    <div class="card stack"><p>${esc(DOC.err||"Something went wrong.")}</p><p class="li-m">Your phone may be busy or low on memory. A quicker check looks less deeply but still finds the big mistakes. What was already checked is kept.</p>
      <div class="row"><button class="btn" id="dcRetry">Try a quicker check</button><button class="btn ghost" id="dcAgain">Start over</button></div></div>${docFoot()}</section>`;
  if(DOC.step==="side"&&DOC.game){const h=DOC.game.headers;
    return `<section class="stack view doc">${back}<div><div class="eyebrow">Game doctor</div><h1>Which side were you?</h1></div>
    <div class="card stack"><div class="dc-sides"><button class="btn ghost" data-pick="w"><b>White</b><span class="li-m">${esc(h.white||"")}</span></button><button class="btn ghost" data-pick="b"><b>Black</b><span class="li-m">${esc(h.black||"")}</span></button></div></div></section>`}
  if(DOC.step==="result"&&DOC.res){
    if(!window.GameDoctor){docMod().then(()=>route()==="doctor"&&render()).catch(()=>{});return skel("cards")}
    if(!TCH&&!TCHFAIL)tchLoad().then(()=>route()==="doctor"&&render()).catch(()=>{});
    if(!LVD&&!_wLv){_wLv=true;lvLoad().then(()=>{_wLv=false;if(route()==="doctor")render()}).catch(()=>{_wLv=false})}
    const D=window.GameDoctor,r=DOC.res,me=r.color==="w"?r.white:r.black,opp=(r.color==="w"?r.black:r.white)||"your opponent";
    return `<section class="stack view doc">${back}<div><div class="eyebrow">Game check</div><h1>${esc(r.white||"White")} vs ${esc(r.black||"Black")}</h1>
      <p class="li-m">You played ${r.color==="w"?"White":"Black"}${r.date?" · "+esc(r.date):""} · ${r.checked} of your moves checked</p></div>
      ${DOC.note?`<p class="dc-note">${esc(DOC.note)}</p>`:""}
      <article class="card stack"><h2 class="par-h">${r.mist.length?`${r.mist.length} move${r.mist.length>1?"s":""} to learn from`:"No big mistakes. Nice game!"}</h2>
        <p class="li-m">${r.mist.length?"Biggest first. Tap the buttons under a board to see your move and the better move. The tags are our best guess from the computer's move, so they say \"looks like\".":"The computer found nothing that lost a lot. Keep playing and check another game."}</p>
        ${isStudent()?`<p class="li-m">${DOC.saved?"Saved. These also count in your practice, so you will see them on your Home screen.":"Not saved yet."}</p>`:`<p class="li-m">Log in as a student to save game checks.</p>`}</article>
      ${r.mist.map((m,i)=>{const ex=D.explain(m,opp),t=m.tag,th=t&&tchTh(t.id),drill=t&&isStudent()&&drillCount(t.id)>=5;
        return `<article class="card stack dc-m" data-i="${i}"><div class="dc-mh"><span class="pill">Move ${m.no}</span>${ex.chip?`<span class="pill dc-chip">${esc(ex.chip)}</span>`:""}<span class="li-m">cost ${esc(D.pawns(m.loss))}</span></div>
          <div class="board dc-board" id="dcB${i}" role="img" aria-label="Position before your move ${esc(m.san)}"></div>
          <div class="dc-tg" role="group" aria-label="Board view"><button type="button" data-v="pos" aria-pressed="true">Before</button><button type="button" data-v="mine" aria-pressed="false">You: ${esc(m.san)}</button><button type="button" data-v="best" aria-pressed="false">Better: ${esc(m.best.san)}</button></div>
          <p class="dc-x">${esc(ex.text)}</p>
          ${t&&(th&&th.steps&&th.ex||drill)?`<div class="row">${th&&th.steps&&th.ex?`<a class="btn ghost" href="#theme?t=${esc(t.id)}">See the lesson</a>`:""}${drill?`<a class="btn" href="#wdrill?t=${esc(t.id)}">Practise 5 puzzles</a>`:""}</div>`:""}</article>`}).join("")}
      <div class="row"><button class="btn" id="dcNew">Check another game</button></div>${docFoot()}</section>`}
  const own=isStudent()?"":`<p class="li-m">You can try it without logging in. Log in as a student to keep your game checks.</p>`;
  return `<section class="stack view doc">${back}<div><div class="eyebrow">Game doctor</div><h1>Check your game</h1>
    <p class="li-m">Paste a game and we find your biggest mistakes, show the better move, and give you puzzles to practise. The checking happens on your phone.</p></div>
    <div class="card stack"><label class="eyebrow" for="dcText">Game (PGN or Lichess link)</label>
      <textarea id="dcText" rows="6" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="Paste a PGN, or a link like lichess.org/AbCdEfGh">${esc(DOC.text)}</textarea>
      <div class="dc-sd"><span class="li-m">I played</span><div class="seg" role="group" aria-label="I played"><button type="button" data-side="w" aria-pressed="${DOC.pick==="w"}">White</button><button type="button" data-side="b" aria-pressed="${DOC.pick==="b"}">Black</button></div></div>
      ${DOC.err?`<p class="feedback no" role="alert">${esc(DOC.err)}</p>`:""}
      <button class="btn" id="dcGo">Check my game</button>
      <p class="li-m">Using chess.com? Open the game, tap Share, then PGN, copy it and paste it here.</p>${own}</div>
    ${DOC.list&&DOC.list.length?`<article class="card stack"><h2 class="par-h">Games you checked</h2><div class="dc-old">${DOC.list.map(g=>`<button type="button" data-g="${esc(g.id)}"><b>${esc(g.white||"White")} vs ${esc(g.black||"Black")}</b><span class="li-m">${g.mist.length?`${g.mist.length} to learn`:"No big mistakes"}${g.date?" · "+esc(g.date):""}</span></button>`).join("")}</div></article>`:""}
    ${docFoot()}</section>`}
function docDraw(i){const r=DOC.res,m=r&&r.mist[i],el=$("#dcB"+i);if(!m||!el)return;
  const v=DOC.show[i]||"pos";let fen=m.fen,hi=[],bad=[],anim;
  if(v!=="pos"){const u=v==="mine"?m.uci:m.best.uci,g=new Chess(m.fen);g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});fen=g.fen();hi=[u.slice(0,2),u.slice(2,4)];anim=hi;
    if(v==="mine"&&m.tag&&m.tag.id==="hangingPiece"&&m.tag.sq)bad=[m.tag.sq]}
  drawBoard(el,fen,{flip:m.color==="b",hi,bad,anim});
  const card=el.closest(".dc-m");if(card)card.querySelectorAll(".dc-tg button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===v)))}
function afterDoctor(){
  const ta=$("#dcText");if(ta)ta.oninput=()=>{DOC.text=ta.value};
  document.querySelectorAll("[data-side]").forEach(b=>b.onclick=()=>{DOC.pick=DOC.pick===b.dataset.side?"":b.dataset.side;document.querySelectorAll("[data-side]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.side===DOC.pick)))});
  const go=$("#dcGo");if(go)go.onclick=docGo;
  document.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>{DOC.color=b.dataset.pick;docCheck(12)});
  const c=$("#dcCancel");if(c)c.onclick=()=>{if(DOC.job)DOC.job.cancel=true;DOC.step="input";render()};
  const q=$("#dcQuick");if(q)q.onclick=()=>{if(DOC.job)DOC.job.cancel=true;docCheck(8)};
  const rt=$("#dcRetry");if(rt)rt.onclick=()=>docCheck(8);
  const ag=$("#dcAgain");if(ag)ag.onclick=()=>{DOC.step="input";render()};
  const nw=$("#dcNew");if(nw)nw.onclick=()=>{DOC.step="input";DOC.text="";DOC.res=null;DOC.err="";DOC.note="";DOC.game=null;DOC.pick="";render();window.scrollTo(0,0)};
  document.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{const g=(DOC.list||[]).find(x=>x.id===b.dataset.g);if(g){DOC.res=g;DOC.step="result";DOC.show={};DOC.saved=true;DOC.note="";render();window.scrollTo(0,0)}});
  if(DOC.step==="result"&&DOC.res&&window.GameDoctor){DOC.res.mist.forEach((m,i)=>docDraw(i));
    document.querySelectorAll(".dc-tg button").forEach(b=>b.onclick=()=>{const i=+b.closest(".dc-m").dataset.i;DOC.show[i]=b.dataset.v;docDraw(i)})}}

/* ---------- Weakness tracker (Phase 2) ----------
   1. Every puzzle attempt is saved (atRecord -> /api/attempts): puzzle id, themes, solved or failed, seconds. A wrong first move is a
      FAILED attempt even if the second try works, and leaving a puzzle after a wrong move counts too. Attempts wait in S.atq (this phone) until
      the server has them, so nothing is lost offline.
   2. The server finds the weak themes (api/_weak.js). The "Practise this" tile shows the weakest one: its lesson card, then a 5-puzzle drill
      of that theme near the child's puzzle rating. The drill reuses the puzzle screen as "level 0" (no stars, no unlocks).
   3. A parent login (role "parent", linked to one child) sees the child's progress on the Progress tab, and can erase the child's data. */
const DRILL_BONUS=10;
let DRILL=null;                                   // {t, list:[puzzle...], paid}  the 5 puzzles being practised
const lvList=l=>l===0?(DRILL?DRILL.list:[]):LVD[l-1];
const lvPuz=(l,k)=>{const a=LVD&&lvList(l);return a&&a[k]||null};
const isParent=()=>AUTH&&AUTH.state==="in"&&AUTH.user&&AUTH.user.role==="parent";
let AT=null,ATP=null,atT=null,atBusy=false;      // AT = {stats, student, summary} from the server (null = not loaded yet)
const atQ=()=>{S.atq=S.atq||[];return S.atq};
function atRecord(){const v=LVS;if(!v||v.atDone||!isStudent()||S.owner!==AUTH.user.username)return;
  const done=v.state==="ok";if(!done&&!(v.wrongs>0))return;                  // nothing to count yet
  const p=lvPuz(v.l,v.k);if(!p)return;v.atDone=true;
  const q=atQ();q.push({k:Date.now().toString(36)+Math.random().toString(36).slice(2,7),id:p[0],th:p[4],ok:done&&!v.wrongs&&!v.shown&&!v.hinted?1:0,
    s:Math.min(600,Math.max(0,Math.round((Date.now()-(v.t0||Date.now()))/1000))),t:Date.now(),d:dayKey(),...(S.sc&&S.sc.used?{c:v.checked?1:0}:{})});
  if(q.length>300)S.atq=q.slice(-300);save();atQueue()}
function atQueue(){clearTimeout(atT);atT=setTimeout(atFlush,4000)}
async function atFlush(){clearTimeout(atT);atT=null;if(atBusy||!isStudent()||S.owner!==AUTH.user.username)return;const q=atQ();if(!q.length)return;
  atBusy=true;const sent=q.slice(0,60),token=S.liveToken;
  try{
    await liveApi("/attempts",{method:"POST",keepalive:true,body:{attempts:sent,resetAck:S.resetAck||0}});
    if(token!==S.liveToken)return;
    const ks=new Set(sent.map(a=>a.k));S.atq=atQ().filter(a=>!ks.has(a.k));save();AT=null;ATP=null;if(S.atq.length)atQueue()
  }catch(e){
    if(token!==S.liveToken)return;
    if(e.code==="reset")progPull();
    else if(e.code==="offline"||e.code==="write-conflict"||e.status>=500)atT=setTimeout(atFlush,15000)
  }finally{atBusy=false}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){atRecord();atFlush()}});
window.addEventListener("pagehide",()=>{atRecord();atFlush()});
window.addEventListener("online",()=>{atFlush()});
function atLoad(){if(!isStudent())return Promise.resolve(null);if(ATP)return ATP;
  ATP=atFlush().then(()=>liveApi("/attempts?today="+dayKey())).then(j=>(AT=j)).catch(()=>(AT={stats:null}));return ATP}
const _dc={};
const drillCount=t=>{if(!LVD)return 99;return _dc[t]!==undefined?_dc[t]:(_dc[t]=LVD.reduce((a,l)=>a+l.filter(p=>p[4].split(" ").includes(t)).length,0))};
const weakPick=()=>((AT&&AT.stats&&AT.stats.weak)||[]).find(x=>drillCount(x.id)>=5)||null;
const wkRender=()=>{const r=route();if(r==="home"||r==="progress")render()};
let _wLv=false;
function weakTile(){if(!isStudent())return "";
  if(AT===null)atLoad().then(wkRender);
  if(!LVD&&!_wLv){_wLv=true;lvLoad().then(()=>{_wLv=false;wkRender()}).catch(()=>{_wLv=false})}
  if(!TCH&&!TCHFAIL)tchLoad().then(wkRender).catch(()=>{});
  const w=weakPick();if(!w)return "";
  const th=tchTh(w.id),nm=th?th.name:themeName(w.id);
  return `<article class="tile t-weak"><div class="tile-top"><span class="eyebrow">Practise this</span><span class="pill">Missed ${w.fails} of ${w.tries}</span></div>
    <h3 class="tile-h">${esc(nm)}</h3><p class="li-m">${esc(th?th.remember:"This idea needs a little more practice.")}</p>
    <div class="row">${th&&th.steps&&th.ex?`<a class="btn ghost" href="#theme?t=${w.id}">See the lesson</a>`:""}<a class="btn" href="#wdrill?t=${w.id}">Practise 5 puzzles</a></div></article>`}
// 5 puzzles of one theme near the child's rating, easiest first; ones not seen recently are preferred
function drillMake(t){const r=prState().r,dr=S.dr=S.dr||{seen:{}},all=[];
  if(t==="review"){
    const list=duePuzzleReviews(pmState().miss,p0().review,dayKey(),lvPuz);
    return {t,list,paid:false,today:dayKey()};
  }
  LVD.forEach(l=>l.forEach(p=>{if(p[4].split(" ").includes(t))all.push(p)}));
  all.sort((a,b)=>Math.abs(a[3]-r)-Math.abs(b[3]-r));
  const near=all.slice(0,40),fresh=near.filter(p=>!dr.seen[p[0]]);
  const pick=(fresh.length>=5?fresh:near.slice().sort((a,b)=>(dr.seen[a[0]]||0)-(dr.seen[b[0]]||0))).slice(0,5).sort((a,b)=>a[3]-b[3]);
  pick.forEach(p=>{dr.seen[p[0]]=Date.now()});const ks=Object.keys(dr.seen);
  if(ks.length>300)ks.sort((a,b)=>dr.seen[a]-dr.seen[b]).slice(0,ks.length-300).forEach(k=>delete dr.seen[k]);
  save();return {t,list:pick,paid:false}}
function drillSolved(){if(!DRILL||DRILL.paid||!LVS.res.every(x=>x))return;
  if(opHq("review")==="1"&&DRILL.t!=="review"){const topics=p0().gameReview||={};topics[DRILL.t]=dayKey()}
  DRILL.paid=true;LVS.dcomplete=true;award(DRILL_BONUS);save();atFlush().then(()=>{AT=null;ATP=null});
  celebrate("target","Practice done!",`+${DRILL_BONUS} XP for finishing ${DRILL.list.length} puzzles`)}
function vWdrill(){
  if(!LVD){lvLoad().then(()=>route()==="wdrill"&&render()).catch(()=>{});return skel("board")}
  if(!isStudent())return `<section class="stack view"><div class="card stack"><h2>Practice is for students</h2><a class="btn" href="#home">Back</a></section>`;
  if(!TCH&&!TCHFAIL)tchLoad().then(()=>route()==="wdrill"&&render()).catch(()=>{});
  const t=(location.hash.match(/[?&]t=([A-Za-z0-9]+)/)||[])[1]||"";
  if(!DRILL||DRILL.t!==t||t==="review"&&DRILL.today!==dayKey()){atRecord();DRILL=drillMake(t);LVS=null}
  if(t==="review"&&!DRILL.list.length)return `<section class="card stack"><h2>Review done for today</h2><a class="btn" href="#puzzles">Open puzzles</a></section>`;
  if(t!=="review"&&DRILL.list.length<3)return `<section class="stack view"><a class="ds-back" href="#home">← <span>Back</span></a><div class="card stack"><h2>Not enough puzzles yet</h2><p class="li-m">We don't have enough ${esc(themeName(t))} puzzles to practise. Try the puzzle map instead.</p><a class="btn" href="#puzzles">Open puzzles</a></div></section>`;
  return vPlevel()}

let reviewGames={token:null,state:"idle",games:[]};
function vDailyReview(){
  if(!isStudent())return '<section class="card stack"><h1>Daily review</h1><p>Sign in as a student to review your practice.</p></section>';
  const due=duePuzzleReviews(pmState().miss,p0().review,dayKey(),lvPuz);
  const opening=p0().lastOpening;
  const openingLink=typeof opening?.link==="string"&&opening.link.startsWith("#opening?")?opening.link:"#opening?id=scholars";
  const gameTheme=(reviewGames.token===S.liveToken?reviewGames.games:[]).flatMap(game=>game.mist||[]).map(m=>m.tag?.id).find(
    theme=>theme&&drillCount(theme)>=3&&p0().gameReview?.[theme]!==dayKey()
  );
  return `<section class="stack view"><a class="back" href="#home">← Home</a><h1>Daily review</h1>
    <article class="card stack"><h2>Puzzle review</h2><p>${due.length?`${due.length} puzzle${due.length===1?"":"s"} ready from past mistakes or hints.`:"You’ve caught up on puzzle review for today."}</p>
      ${due.length?'<a class="btn" href="#wdrill?t=review">Review puzzles</a>':""}</article>
    <article class="card stack"><h2>Opening recall</h2><p>${p0().openingReviewed===dayKey()?"Completed today.":esc(opening?.title||"Scholar’s Mate")}</p>
      <a class="btn ghost" href="${esc(openingLink)}&recall=1">${p0().openingReviewed===dayKey()?"Practise again":"Recall the line"}</a></article>
    <article class="card stack"><h2>Game Doctor practice</h2>
      ${reviewGames.state==="error"?'<button class="btn ghost" id="reviewRetry">Retry loading checked games</button>':
        reviewGames.state!=="done"?'<p role="status">Loading checked games…</p>':
        gameTheme?`<p>Practise ${esc(themeName(gameTheme))} based on a mistake in a checked game.</p><a class="btn" href="#wdrill?t=${encodeURIComponent(gameTheme)}&review=1">Practise this theme</a>`:
        '<p>No game mistakes with practice puzzles are due today.</p><a class="btn ghost" href="#doctor">Open Game Doctor</a>'}</article>
  </section>`;
}
function afterDailyReview(){
  if(!isStudent())return;
  const token=S.liveToken;
  if(reviewGames.token!==token)reviewGames={token,state:"idle",games:[]};
  const retry=$("#reviewRetry");if(retry)retry.onclick=()=>{reviewGames.state="idle";render()};
  if(reviewGames.state!=="idle")return;
  const view=reviewGames;view.state="loading";
  liveApi("/games").then(data=>{view.games=data.games||[];view.state="done"},()=>{view.state="error"})
    .finally(()=>{if(token===S.liveToken&&reviewGames===view&&route()==="review")render()});
}

/* Parent view (Progress tab for a parent login): one child, read-only, plus "erase my child's data" */
let PAR={state:"idle",data:null,msg:"",ask:false};
function parLoad(){
  const view=PAR;view.state="loading";
  Promise.all([liveApi("/attempts?today="+dayKey()),liveApi("/assignments").catch(()=>null)])
    .then(([progress,assignments])=>{view.data={...progress,assignments:assignments?.assignments??null};view.state="ok"})
    .catch(e=>{view.state="err";view.msg=e.message})
    .finally(()=>{if(PAR===view&&route()==="progress")render()})
}
function vProgressParent(){
  if(PAR.state==="idle")parLoad();
  if(PAR.state==="idle"||PAR.state==="loading")return skel("cards");
  if(PAR.state==="err")return `<section class="stack view"><div class="eyebrow">Parent view</div><h1>Progress</h1><div class="card stack"><p class="li-m">${esc(PAR.msg)}</p><button class="btn" id="parRetry">Try again</button></div></section>`;
  if(!TCH&&!TCHFAIL)tchLoad().then(()=>{if(route()==="progress")render()}).catch(()=>{});
  const d=PAR.data,st=d.stats,sm=d.summary||{},first=esc(d.student.name.split(" ")[0]);
  const nm=id=>tchTh(id)?tchTh(id).name:themeName(id),dl=x=>["Su","Mo","Tu","We","Th","Fr","Sa"][new Date(x+"T12:00:00").getDay()];
  const mx=Math.max(1,...st.week.map(x=>x.n)),active=st.week.filter(x=>x.n).length;
  const kpi=(b,l)=>`<div class="kpi"><b>${b}</b><span>${l}</span></div>`;
  const last=sm.lastActive?new Date(sm.lastActive+"T12:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short"}):"";
  return `<section class="stack view par"><div><div class="eyebrow">Parent view</div><h1>${esc(d.student.name)}</h1><p class="li-m">${last?`Last practised ${esc(last)}`:`${first} hasn't practised yet`}</p></div>
    ${trCard()}
    <div class="par-k">${kpi(st.streak,"day streak")}${kpi(sm.puzzlesSolved!=null?sm.puzzlesSolved:0,"puzzles solved")}${kpi(sm.puzzleRating!=null?sm.puzzleRating:"–","puzzle rating")}${kpi(esc(sm.rank||"–"),"rank")}</div>
    <article class="card stack"><h2 class="par-h">This week</h2>
      <div class="par-w" role="img" aria-label="Puzzles per day this week">${st.week.map(x=>`<div class="${x.n?"on":""}"><i style="height:${x.n?Math.max(10,x.n/mx*100):6}%"></i><span>${dl(x.d)}</span></div>`).join("")}</div>
      <p class="li-m">${active?`Practised on ${active} of the last 7 days.`:"No puzzles in the last 7 days."}${st.firstTryRate!=null?` First-try rate: ${st.firstTryRate}%.`:""}</p>
      <p class="li-m">${d.attendance?.length||0} live class${d.attendance?.length===1?"":"es"} attended in the last 7 days.</p>
      ${d.attendance?.length?`<ul>${d.attendance.map(c=>`<li>${esc(c.title)} · ${esc(c.day)}</li>`).join("")}</ul>`:""}
      ${st.thinkFirst?`<p class="li-m">Thinks first on ${st.thinkFirst.with} of the last ${st.thinkFirst.of} puzzles.${st.thinkFirst.withRate!=null&&st.thinkFirst.withoutRate!=null?` First-try rate: ${st.thinkFirst.withRate}% with it, ${st.thinkFirst.withoutRate}% without.`:""}</p>`:""}</article>
    <article class="card stack"><h2 class="par-h">Assignments</h2>
      ${d.assignments===null?`<p class="li-m">Assignments could not load. <button id="parAssignmentsRetry" class="link">Try again</button></p>`:
        d.assignments?.length?`<ul>${d.assignments.map(a=>`<li><b>${esc(a.title)}</b> · due ${esc(a.due)} · ${a.status==="done"?"Complete":a.status==="started"?"Started":"To do"}</li>`).join("")}</ul>`:`<p class="li-m">No assignments for this batch yet.</p>`}</article>
    <article class="card stack"><h2 class="par-h">Needs practice</h2>
      ${st.weak.length?`<ul class="par-weak">${st.weak.map(x=>`<li><div><b>${esc(nm(x.id))}</b><span class="li-m">missed ${x.fails} of ${x.tries}</span></div><div class="par-bar"><i style="width:${Math.round(x.rate*100)}%"></i></div></li>`).join("")}</ul><p class="li-m">${first} sees these on the Home screen with a short lesson and 5 practice puzzles. You don't need to set anything up.</p>`
        :`<p class="li-m">${st.total>=8?"No weak spots right now. Nice work!":`Nothing to show yet. After ${first} has tried a theme 4 times, we can tell what to practise.`}</p>`}</article>
    ${mkCard(sm.mk,d.student.name.split(" ")[0],false)}
    ${st.recent.length?`<article class="card stack"><h2 class="par-h">Recent puzzles</h2><ul class="par-rec">${st.recent.map(x=>`<li><span class="par-ok ${x.ok?"yes":"no"}">${x.ok?"First try":"Missed"}</span><span>${esc(nm(x.themes[0]))}</span><span class="li-m">${x.secs}s</span></li>`).join("")}</ul></article>`:""}
    ${d.games?`<article class="card stack"><h2 class="par-h">Game doctor</h2><p class="li-m">${first} has checked ${d.games} game${d.games>1?"s":""}. The mistakes found are part of the practice above.</p></article>`:""}
    <article class="card stack"><h2 class="par-h">Privacy</h2><p class="li-m">Only you and the teacher can see ${first}'s progress. Nothing is shared publicly.</p>
      ${PAR.ask?`<div class="par-ask" role="alertdialog" aria-label="Erase data"><p><b>Erase all of ${first}'s progress and puzzle history?</b></p><p class="li-m">This cannot be undone. The login stays and ${first} starts fresh.</p><div class="row"><button class="btn" id="parYes">Yes, erase</button><button class="btn ghost" id="parNo">Cancel</button></div></div>`
        :`<button class="btn ghost" id="parErase">Erase ${first}'s data</button>`}</article></section>`}
function afterProgressParent(){
  const r=$("#parRetry");if(r)r.onclick=()=>{PAR.state="idle";render()};
  const retry=$("#parAssignmentsRetry");if(retry)retry.onclick=()=>{PAR.state="idle";render()};
  const e=$("#parErase");if(e)e.onclick=()=>{PAR.ask=true;render()};
  const n=$("#parNo");if(n)n.onclick=()=>{PAR.ask=false;render()};
  const y=$("#parYes");if(y)y.onclick=async()=>{y.disabled=true;y.textContent="Erasing…";
    try{await liveApi("/attempts",{method:"DELETE"});PAR.ask=false;PAR.state="idle";PAR.data=null;toast("Data erased");render()}catch(err){toast(err.message);y.disabled=false;y.textContent="Yes, erase"}}}

/* ---------- Tournament planner (Phase 5) ----------
   Karnataka tournaments are read once a day from the AICF "all events" page by the server (api/_aicf.js). A PARENT picks the ones
   the child is going to ("We're going" / "Maybe"), ticks a small checklist, chooses reminders and later writes the result.
   The child can look but not change; the teacher only looks after the shared list (hide wrong ones, add missing ones).
   Reminders: in the app (the cards on Progress / Home, worked out here from today's date) and by email (the daily server job).
   Nothing here is public. The family's plan is erased with the child's data. */
let TR={state:"idle",data:null,msg:"",tab:"mine",adding:false,askDel:null,emailEdit:false,busy:false};
const trD=s=>new Date(s+"T12:00:00");
const trLeft=s=>Math.round((trD(s)-trD(dayKey()))/864e5);
const trWhen=d=>d<0?"Over":d===0?"Today":d===1?"Tomorrow":"in "+d+" days";
const trFmt=(a,b)=>{const f=(d,o)=>trD(d).toLocaleDateString(undefined,o);
  if(!b||b===a)return f(a,{weekday:"short",day:"numeric",month:"short"});
  return f(a,{day:"numeric",month:"short"})+" – "+f(b,{day:"numeric",month:"short"})};   // e.g. "Dec 11 – Dec 12": clear in every language
const trTeacher=()=>AUTH.user&&AUTH.user.role==="teacher";
function trLoad(after){TR.state="loading";liveApi("/tournaments").then(j=>{TR.data=j;TR.state="ok"}).catch(e=>{TR.state="err";TR.msg=e.message}).finally(()=>{if(after)after()})}
async function trReload(){TR.data=await liveApi("/tournaments");TR.state="ok";render()}
// One change to the server, then reload the list. Shows the server's plain message if it says no.
async function trSend(body,msg){if(TR.busy)return null;TR.busy=true;
  try{const j=await liveApi("/tournaments",{method:"POST",body});await trReload();if(msg)toast(msg);return j}catch(e){toast(e.message);return null}finally{TR.busy=false}}
const trSoon=()=>((TR.data&&TR.data.mine)||[]).filter(t=>t.status==="going"&&trLeft(t.end)>=0).sort((a,b)=>a.start.localeCompare(b.start))[0];

// The little "next tournament" card on the parent's Progress screen
function trCard(){
  if(TR.state==="idle"){trLoad(()=>{if(route()==="progress")render()});return ""}
  if(TR.state!=="ok")return "";
  const t=trSoon();
  return `<a class="card trn-card" href="#tourney"><span class="eyebrow">Tournaments</span>
    <b>${t?esc(t.name):"Plan the next tournament"}</b>
    <span class="li-m">${t?`${trFmt(t.start,t.end)} · ${trWhen(Math.max(0,trLeft(t.start)))}`:"Pick from the Karnataka list"}</span></a>`}
// The same, as a tile on a child's Home screen (only when a tournament is planned)
function trTile(){if(!isStudent())return "";
  if(TR.state==="idle"){trLoad(()=>{if(route()==="home")render()});return ""}
  const t=TR.state==="ok"?trSoon():null;if(!t||trLeft(t.start)>45)return "";
  return `<a class="tile t-trn" href="#tourney"><span class="eyebrow">Tournament</span><b>${esc(t.name)}</b><span class="li-m">${trFmt(t.start,t.end)} · ${trWhen(Math.max(0,trLeft(t.start)))}</span></a>`}

const TR_TODO=[["entry","Entry fee paid"],["travel","Travel and stay sorted"],["kit","Clock, notation sheet and ID packed"]];
const TR_REM=[[7,"7 days before"],[1,"1 day before"],[0,"On the day"]];

function trEmailCard(d){
  if(!d.canEdit)return "";
  const h=`<article class="card stack"><h2 class="par-h">Email reminders</h2>`;
  if(!d.emailReady)return h+`<p class="li-m">Email reminders are not switched on yet. You will still see reminders here in the app.</p></article>`;
  if(d.email&&!TR.emailEdit)return h+`<p>Reminders go to <b>${esc(d.email)}</b></p><div class="row"><button class="btn ghost" data-tr="emailChg" type="button">Change</button><button class="btn ghost" data-tr="emailDel" type="button">Remove</button></div></article>`;
  return h+`<label class="fld"><span>Your email address</span><input id="trEmail" type="email" inputmode="email" autocomplete="email" autocapitalize="off" value="${esc(d.email||"")}"></label>
    <div class="row"><button class="btn" data-tr="emailSave" type="button">Save email</button>${TR.emailEdit?`<button class="btn ghost" data-tr="emailNo" type="button">Cancel</button>`:""}</div>
    <p class="li-m">Used only to remind you about tournaments you pick (7 days before, 1 day before and on the day, as you choose). It is never shown to anyone else.</p></article>`}

function trMineCard(t,edit){
  const left=trLeft(t.start),over=trLeft(t.end)<0,going=t.status==="going";
  const head=`<div class="trn-top"><div><h3 class="tile-h">${esc(t.name)}</h3><p class="li-m">${trFmt(t.start,t.end)}${t.place?" · "+esc(t.place):""}</p></div><span class="pill${over?"":" trn-when"}">${over?"Over":trWhen(left)}</span></div>`;
  const link=t.link?`<a class="link" href="${esc(t.link)}" target="_blank" rel="noopener">Brochure</a>`:"<span></span>";
  let body="";
  if(over){
    body=edit?`<label class="fld"><span>Result (for example 4/7)</span><input data-f="result" maxlength="40" value="${esc(t.result)}"></label>
      <label class="fld"><span>What did we learn?</span><textarea data-f="note" maxlength="300" rows="3">${esc(t.note)}</textarea></label>
      <div class="row"><button class="btn" data-tr="saveRes" data-id="${t.id}" type="button">Save</button></div>`
      :(t.result||t.note?`<p>${t.result?`<b>${esc(t.result)}</b> `:""}${esc(t.note)}</p>`:"");
  }else{
    body=(edit?`<div class="trn-tabs" role="group" aria-label="Are you going?"><button class="trn-tab" aria-pressed="${going}" data-tr="status" data-id="${t.id}" data-v="going" type="button">Going</button><button class="trn-tab" aria-pressed="${!going}" data-tr="status" data-id="${t.id}" data-v="maybe" type="button">Maybe</button></div>`
      :`<span class="pill ${going?"trn-go":""}">${going?"Going":"Maybe"}</span>`)
      +`<div class="trn-todo" role="group" aria-label="Checklist">${TR_TODO.map(([k,l])=>`<label><input type="checkbox" ${t.todo[k]?"checked":""} ${edit?`data-tr="todo" data-id="${t.id}" data-k="${k}"`:"disabled"}><span>${l}</span></label>`).join("")}</div>`
      +(edit&&going?`<div><p class="eyebrow">Remind me</p><div class="trn-rem">${TR_REM.map(([d,l])=>`<button class="trn-tab" aria-pressed="${t.rem.includes(d)}" data-tr="rem" data-id="${t.id}" data-d="${d}" type="button">${l}</button>`).join("")}</div></div>`:"");
  }
  const del=!edit?"":TR.askDel===t.id?`<div class="par-ask" role="alertdialog"><p><b>Remove this tournament?</b></p><div class="row"><button class="btn" data-tr="delYes" data-id="${t.id}" type="button">Yes, remove</button><button class="btn ghost" data-tr="delNo" type="button">Keep it</button></div></div>`
    :`<button class="link trn-del" data-tr="del" data-id="${t.id}" type="button">Remove</button>`;
  return `<article class="card stack trn-c${over?" past":""}">${head}${body}<div class="row" style="justify-content:space-between;align-items:center">${link}${del}</div></article>`}

function trEventCard(e,d){
  const on=(d.mine||[]).find(t=>t.ref===e.id);
  const act=!d.canEdit?"":on?`<span class="pill ${on.status==="going"?"trn-go":""}">On your plan: ${on.status==="going"?"Going":"Maybe"}</span>`
    :`<div class="row"><button class="btn" data-tr="pick" data-id="${e.id}" data-v="going" type="button">We're going</button><button class="btn ghost" data-tr="pick" data-id="${e.id}" data-v="maybe" type="button">Maybe</button></div>`;
  return `<article class="card stack trn-c"><div class="trn-top"><div><h3 class="tile-h">${esc(e.name)}</h3><p class="li-m">${trFmt(e.start,e.end)}${e.place?" · "+esc(e.place):""}</p></div><span class="pill">${trWhen(Math.max(0,trLeft(e.start)))}</span></div>
    ${act}${e.link?`<a class="link" href="${esc(e.link)}" target="_blank" rel="noopener">Brochure (AICF)</a>`:""}</article>`}

const trMonth=s=>trD(s).toLocaleDateString(undefined,{month:"long",year:"numeric"});
const trSource=d=>`<p class="li-m trn-src">${d.updated?`List updated ${esc(new Date(d.updated).toLocaleDateString(undefined,{day:"numeric",month:"short"}))} from the`:"The list fills in every morning from the"} <a href="https://aicf.in/all-events/" target="_blank" rel="noopener">All India Chess Federation (AICF) events page</a>. Dates and fees can change, so always check the brochure.</p>`;
function trAddForm(){return `<article class="card stack"><h2 class="par-h">Add my own tournament</h2>
  <label class="fld"><span>Name</span><input id="trName" maxlength="120"></label>
  <label class="fld"><span>Date</span><input id="trStart" type="date"></label>
  <label class="fld"><span>Last day (if more than one day)</span><input id="trEnd" type="date"></label>
  <label class="fld"><span>Place</span><input id="trPlace" maxlength="60"></label>
  <div class="row"><button class="btn" data-tr="addOwn" type="button">Add to my plan</button><button class="btn ghost" data-tr="addNo" type="button">Cancel</button></div></article>`}

function vTrFamily(d){
  const mine=d.mine||[],coming=mine.filter(t=>trLeft(t.end)>=0),past=mine.filter(t=>trLeft(t.end)<0).reverse();
  const soon=trSoon(),tabBtn=(k,l,n)=>`<button class="trn-tab" role="tab" aria-selected="${TR.tab===k}" aria-pressed="${TR.tab===k}" data-tr="tab" data-v="${k}" type="button">${l} (${n})</button>`;
  let main;
  if(TR.tab==="mine"){
    main=(coming.length?coming.map(t=>trMineCard(t,d.canEdit)).join(""):`<article class="card stack"><p class="li-m">${d.canEdit?"Nothing planned yet. Pick a tournament from the Karnataka list.":"No tournament planned yet. Your parent can add one."}</p>${d.canEdit?`<div class="row"><button class="btn" data-tr="tab" data-v="list" type="button">See the Karnataka list</button></div>`:""}</article>`)
      +(past.length?`<h2 class="trn-mo">Past tournaments</h2>${past.map(t=>trMineCard(t,d.canEdit)).join("")}`:"");
  }else{
    let last="";
    main=(d.events.length?d.events.map(e=>{const m=trMonth(e.start),h=m!==last?`<h2 class="trn-mo">${esc(m)}</h2>`:"";last=m;return h+trEventCard(e,d)}).join(""):`<article class="card stack"><p class="li-m">No tournaments on the list yet.</p></article>`)+trSource(d);
    if(d.canEdit)main+=TR.adding?trAddForm():`<div class="row"><button class="btn ghost" data-tr="addOpen" type="button">Add my own tournament</button></div>`;
  }
  return `<section class="stack view trn"><div><div class="eyebrow">Tournaments</div><h1>Plan the next one</h1>
    <p class="li-m">${soon?`${esc(soon.name)} ${trLeft(soon.start)<=0?"is on now":"is "+trWhen(trLeft(soon.start))}.`:"Karnataka tournaments, picked by you."}</p></div>
    ${trEmailCard(d)}
    <div class="trn-tabs" role="tablist">${tabBtn("mine","My plan",mine.length)}${tabBtn("list","Karnataka list",d.events.length)}</div>${main}</section>`}

function vTrTeacher(d){
  return `<section class="stack view trn"><div><div class="eyebrow">Tournaments</div><h1>Karnataka list</h1>
    <p class="li-m">Read from AICF every morning. Hide wrong ones, add missing ones. Parents choose from this list; their plans are private and not shown here.</p></div>
    ${d.err?`<article class="card stack"><p><b>The last update failed.</b></p><p class="li-m">${esc(d.err)} Parents still see the older list.</p></article>`:""}
    <div class="row"><button class="btn" data-tr="refresh" type="button">Refresh now</button><button class="btn ghost" data-tr="addOpen" type="button">Add an event</button></div>
    <p class="li-m">${d.updated?"Last updated "+esc(new Date(d.updated).toLocaleString(undefined,{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}))+".":"Not loaded yet."} ${d.emailReady?"Email reminders are on.":"Email reminders are off (RESEND_API_KEY is not set)."}</p>
    ${TR.adding?`<article class="card stack"><h2 class="par-h">Add an event</h2>
      <label class="fld"><span>Name</span><input id="trName" maxlength="120"></label><label class="fld"><span>Date</span><input id="trStart" type="date"></label>
      <label class="fld"><span>Last day (optional)</span><input id="trEnd" type="date"></label><label class="fld"><span>Place</span><input id="trPlace" maxlength="60"></label>
      <label class="fld"><span>Link to details (optional)</span><input id="trLink" type="url" inputmode="url"></label>
      <div class="row"><button class="btn" data-tr="addEvent" type="button">Add</button><button class="btn ghost" data-tr="addNo" type="button">Cancel</button></div></article>`:""}
    ${d.events.map(e=>`<article class="card stack trn-c${e.hidden?" past":""}"><div class="trn-top"><div><h3 class="tile-h">${esc(e.name)}</h3><p class="li-m">${trFmt(e.start,e.end)}${e.place?" · "+esc(e.place):""}${e.mine?" · added by you":""}</p></div>${e.hidden?`<span class="pill">Hidden</span>`:""}</div>
      <div class="row"><button class="btn ghost" data-tr="${e.hidden?"show":"hide"}" data-id="${e.id}" type="button">${e.hidden?"Show to parents":"Hide from parents"}</button>${e.mine?`<button class="btn ghost" data-tr="rmEvent" data-id="${e.id}" type="button">Delete</button>`:""}</div></article>`).join("")||`<article class="card"><p class="li-m">No events yet. Press Refresh now.</p></article>`}</section>`}

function vTourney(){
  if(TR.state==="idle")trLoad(()=>{if(route()==="tourney")render()});
  if(TR.state==="idle"||TR.state==="loading")return skel("cards");
  if(TR.state==="err")return `<section class="stack view"><div class="eyebrow">Tournaments</div><h1>Tournaments</h1><div class="card stack"><p class="li-m">${esc(TR.msg)}</p><button class="btn" id="trRetry" type="button">Try again</button></div></section>`;
  return trTeacher()?vTrTeacher(TR.data):vTrFamily(TR.data)}

function afterTourney(){
  const r=$("#trRetry");if(r)r.onclick=()=>{TR.state="idle";render()};
  const app=$("#app"),val=id=>{const e=$(id);return e?e.value.trim():""};
  app.onclick=async ev=>{const b=ev.target.closest("[data-tr]");if(!b)return;const a=b.dataset.tr,id=b.dataset.id,t=((TR.data&&TR.data.mine)||[]).find(x=>x.id===id);
    if(a==="tab"){TR.tab=b.dataset.v;TR.adding=false;render()}
    else if(a==="addOpen"){TR.adding=true;render();const n=$("#trName");if(n)n.focus()}
    else if(a==="addNo"){TR.adding=false;render()}
    else if(a==="pick"){await trSend({action:"add",eventId:id,status:b.dataset.v},b.dataset.v==="going"?"Added to your plan":"Saved as maybe")}
    else if(a==="addOwn"){if(!val("#trName")||!val("#trStart"))return toast("Please enter a name and a date.");
      if(await trSend({action:"add",name:val("#trName"),start:val("#trStart"),end:val("#trEnd")||val("#trStart"),place:val("#trPlace")},"Added to your plan")){TR.adding=false;TR.tab="mine";render()}}
    else if(a==="status")trSend({action:"update",id,status:b.dataset.v});
    else if(a==="todo"&&t)trSend({action:"update",id,todo:{...t.todo,[b.dataset.k]:!t.todo[b.dataset.k]}});
    else if(a==="rem"&&t){const d=+b.dataset.d,on=t.rem.includes(d);trSend({action:"update",id,rem:on?t.rem.filter(x=>x!==d):[...t.rem,d]})}
    else if(a==="saveRes"){const c=b.closest(".trn-c");trSend({action:"update",id,result:c.querySelector('[data-f="result"]').value,note:c.querySelector('[data-f="note"]').value},"Saved")}
    else if(a==="del"){TR.askDel=id;render()}
    else if(a==="delNo"){TR.askDel=null;render()}
    else if(a==="delYes"){TR.askDel=null;try{await liveApi("/tournaments?id="+encodeURIComponent(id),{method:"DELETE"});await trReload();toast("Removed")}catch(e){toast(e.message)}}
    else if(a==="emailChg"){TR.emailEdit=true;render()}
    else if(a==="emailNo"){TR.emailEdit=false;render()}
    else if(a==="emailSave"){if(await trSend({action:"email",email:val("#trEmail")},val("#trEmail")?"Email saved":"Email removed"))TR.emailEdit=false}
    else if(a==="emailDel"){if(await trSend({action:"email",email:""},"Email removed"))TR.emailEdit=false}
    // teacher
    else if(a==="refresh"){b.disabled=true;b.textContent="Reading AICF…";const j=await trSend({action:"refresh"});if(j)toast(j.ok?`Updated: ${j.count} Karnataka events`:j.error)}
    else if(a==="hide"||a==="show")trSend({action:"hide",id,hidden:a==="hide"});
    else if(a==="rmEvent")trSend({action:"removeEvent",id},"Deleted");
    else if(a==="addEvent"){if(!val("#trName")||!val("#trStart"))return toast("Please enter a name and a date.");
      if(await trSend({action:"addEvent",name:val("#trName"),start:val("#trStart"),end:val("#trEnd")||val("#trStart"),place:val("#trPlace"),link:val("#trLink")},"Event added")){TR.adding=false;render()}}}}

/* ---------- Teaching layer: "Why" after every puzzle (Phase 1) ----------
   The words live in /teach/themes.json (theme explanations, lesson cards, the Sathi Check questions), so they can be
   edited without touching code. The "why it works" note is built from the solution line itself with chess.js
   (key move, check, capture, mate, material won), so it only says things that are true for that position. */
let TCH=null,TCHP=null,TCHFAIL=false;
function tchLoad(){if(TCH)return Promise.resolve(TCH);
  if(!TCHP)TCHP=fetch("/teach/themes.json?v=1").then(r=>{if(!r.ok)throw new Error("load");return r.json()}).then(j=>(TCH=j)).catch(e=>{TCHP=null;TCHFAIL=true;throw e});
  return TCHP}
const tchTh=id=>TCH&&TCH.themes&&TCH.themes[id]||null;
// The puzzle's themes that we have words for, most specific first (mate patterns, then tactics, then general ideas)
const tchThemes=p=>themesOf(p).filter(tchTh).sort((a,b)=>tchTh(a).rank-tchTh(b).rank);
const T_VAL={p:1,n:3,b:3,r:5,q:9};
// Plays a solution line from a position where our side is to move and returns facts about it.
function tchLine(fen,moves){
  const g=new Chess(fen),side=g.turn(),bal=()=>{let n=0;g.board().forEach(r=>r.forEach(c=>{if(c&&c.type!=="k")n+=(c.color===side?1:-1)*T_VAL[c.type]}));return n};
  const b0=bal();let key=null;
  for(let i=0;i<moves.length;i++){const u=moves[i],m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});if(!m)return null;if(i===0)key=m}
  return {key,mate:g.in_checkmate(),gain:bal()-b0,ours:Math.ceil(moves.length/2)}}
function tchPuzzle(p){const g=new Chess(p[1]),mv=p[2].split(" ");
  if(!g.move({from:mv[0].slice(0,2),to:mv[0].slice(2,4),promotion:mv[0][4]||undefined}))return null;return tchLine(g.fen(),mv.slice(1))}
// Plain sentences about the key move and what the line wins
function tchKeySay(f){if(!f||!f.key)return "";const k=f.key;let s=`The key move is ${k.san}.`;
  if(k.captured)s+=` It takes a ${PIECE_N[k.captured]}.`;
  if(k.promotion)s+=` The pawn becomes a ${PIECE_N[k.promotion]}.`;
  if(/#/.test(k.san))s+=" It is checkmate!";else if(/\+/.test(k.san))s+=" It gives check.";
  return s}
function tchGainSay(f){if(!f)return "";
  if(f.mate)return f.ours>1?`The line ends in checkmate after ${f.ours} of your moves.`:"";
  if(f.gain>=1)return `By the end you are ${f.gain} point${f.gain>1?"s":""} ahead in material (pawn 1, knight or bishop 3, rook 5, queen 9).`;
  return ""}
// The card under the Next button once a puzzle is over (solved, or the solution was shown).
// LVS.checked (set by Sathi Check, Phase 4) makes it short: one or two sentences.
function whyHtml(p){
  if(!TCH&&!TCHFAIL)tchLoad().then(()=>{if(route()==="plevel"&&LVS&&LVS.state==="ok")render()}).catch(()=>{});
  const ids=tchThemes(p),main=ids[0]?tchTh(ids[0]):null,f=tchPuzzle(p),key=tchKeySay(f),gain=tchGainSay(f);
  if(!main&&!key)return "";
  const lid=ids.find(t=>tchTh(t).steps&&tchTh(t).ex),chips=ids.slice(1,3).map(t=>`<span class="pill">${esc(tchTh(t).name)}</span>`).join("");
  const body=LVS.checked
    ?`<p class="why-p">${esc(key)}${main?" "+esc(main.remember):""}</p>`
    :`${main?`<p class="why-p why-what">${esc(main.what)}</p>`:""}<p class="why-p">${esc([key,gain,main?main.why:""].filter(Boolean).join(" "))}</p>${main?`<p class="keypoint">${esc(main.remember)}</p>`:""}`;
  return `<section class="why" id="lvWhy" aria-label="Why it works"><div class="why-h"><span class="eyebrow">Why it works</span>${chips}</div>
    ${main?`<h3 class="why-t">${esc(main.name)}</h3>`:""}${body}
    <div class="why-b"><button class="btn" id="whyAgain" type="button">Try again</button>${lid?`<a class="btn ghost" href="#theme?t=${lid}">${lid===ids[0]?"See the lesson":"Lesson: "+esc(tchTh(lid).name)}</a>`:""}</div></section>`}
// Replaying a puzzle never pays XP again (it was already paid the first time).
function lvTryAgain(){const l=LVS.l,k=LVS.k;LVS.complete=null;lvOpen(l,k);LVS.replay=true;render()}

/* ---------- Sathi Check: think first (Phase 4) ----------
   Before a kid moves, the board waits while they answer 3 questions, one at a time (the words are in themes.json under "check"):
   checks, captures, threats. "Show me" colours the squares for that question (public/teach/check.js, chess.js only, no Stockfish).
   Finishing sets LVS.checked, so the "Why it works" card is the short one, and the attempt is saved with c = 1.
   It is OFF until the kid turns it on (S.sc = {on, used}), it only starts on the kid's first move, and Hint or Solution skips it.
   If themes.json does not load, there is simply no checklist and the puzzle works as before. "Show me" is not a hint: no rating cost. */
const scOn=()=>!!(S.sc&&S.sc.on);
const scItems=()=>((TCH&&TCH.check)||[]).filter(x=>["checks","captures","threats"].includes(x.id));
let SCP=null;
function scLogic(){if(window.SathiCheck)return Promise.resolve(window.SathiCheck);
  if(!SCP)SCP=new Promise((res,rej)=>{const s=document.createElement("script");s.src="/teach/check.js?v=1";s.onload=()=>res(window.SathiCheck);s.onerror=()=>{SCP=null;rej(new Error("load"))};document.head.appendChild(s)});return SCP}
// Can the checklist start now? Only on the kid's first move, with nothing played yet.
const scCan=tok=>LVS===tok&&LVS.state==="idle"&&LVS.ply===1&&!LVS.miss&&!LVS.checked&&!LVS.chk&&scOn()&&scItems().length>0;
function scStart(){const tok=LVS;if(!scOn())return;
  if(TCH){if(scCan(tok))LVS.chk={i:0,sq:null,say:""};return}
  if(TCHFAIL)return;
  tchLoad().then(()=>{if(scCan(tok)){LVS.chk={i:0,sq:null,say:""};render()}}).catch(()=>{})}
function scSet(on){S.sc=Object.assign(S.sc||{},{on:on?1:0,used:1,updated:Date.now()});delete S.sc.no;save()}
function scPanel(){const c=LVS.chk,its=scItems(),it=its[c.i];if(!it)return "";
  return `<div class="sc" id="scBox" role="group" aria-label="Think first">
    <div class="sc-top"><span class="eyebrow">Think first</span><span class="sc-dots" aria-label="Question ${c.i+1} of ${its.length}">${its.map((_,i)=>`<i class="${i<c.i?"done":i===c.i?"cur":""}"></i>`).join("")}</span></div>
    <p class="sc-q">${esc(it.q)}</p>
    <p class="sc-h li-m" aria-live="polite">${esc(c.say||it.hint)}</p>
    <div class="row sc-b"><button class="btn ghost" id="scShow" type="button">Show me</button><button class="btn" id="scNext" type="button">${c.i<its.length-1?"Next question":"Ready to move"}</button></div></div>`}
function scBind(){const c=LVS.chk,its=scItems(),it=c&&its[c.i];
  const sw=$("#scSw");if(sw)sw.onclick=()=>{const on=!scOn();scSet(on);
    if(!on)LVS.chk=null;else{const tok=LVS;if(scCan(tok)&&TCH)LVS.chk={i:0,sq:null,say:""}}
    toast(on?"Think first is on":"Think first is off");render()};
  if(!c||!it)return;
  $("#scShow").onclick=()=>{const tok=LVS,i=c.i;scLogic().then(L=>{if(LVS!==tok||!LVS.chk||LVS.chk.i!==i)return;const r=L.squares(Chess,LVS.g.fen(),it.id);LVS.chk.sq=r.squares;LVS.chk.say=r.say;render()}).catch(()=>toast("Could not load. Try again."))};
  $("#scNext").onclick=()=>{if(c.i<its.length-1){c.i++;c.sq=null;c.say="";render();return}
    LVS.chk=null;LVS.checked=true;S.sc=S.sc||{on:1,used:1};S.sc.n=(S.sc.n||0)+1;save();render()}}
// "Try the checklist" card on Home, shown once to students who have never chosen
function scTile(){if(!isStudent()||S.sc)return "";
  return `<article class="tile t-sc"><div class="tile-top"><span class="eyebrow">New</span></div><h3 class="tile-h">Think first</h3>
    <p class="li-m">Before each puzzle move, pause and ask 3 quick questions: checks, captures, threats. Good players do this every move.</p>
    <div class="row"><button class="btn" id="scOn" type="button">Turn on</button><button class="btn ghost" id="scNo" type="button">Not now</button></div></article>`}
function scTileBind(){const a=$("#scOn"),b=$("#scNo");
  if(a)a.onclick=()=>{scSet(true);toast("Think first is on. Try a puzzle!");render()};
  if(b)b.onclick=()=>{S.sc={on:0,no:1};save();render()}}

/* Lesson card page: #theme?t=<theme>. What it is, a real Lichess example the kid can watch, how to spot it, 3 steps. */
let THX=null;
const thId=()=>(location.hash.match(/[?&]t=([A-Za-z0-9]+)/)||[])[1]||"";
function thMissing(){return `<section class="stack view th"><a class="ds-back" id="thBack" href="#puzzles">← <span>Back</span></a><div class="card stack"><h2>Lesson not found</h2><p class="li-m">${TCHFAIL?"The lessons did not load. Check your connection and try again.":"We don't have a lesson card for this idea yet."}</p><a class="btn" href="#puzzles">Back to puzzles</a></div></section>`}
function vTheme(){
  if(!TCH){if(!TCHFAIL)tchLoad().then(()=>route()==="theme"&&render()).catch(()=>route()==="theme"&&render());return TCHFAIL?thMissing():skel("board")}
  const t=tchTh(thId());if(!t||!t.steps)return thMissing();
  return `<section class="stack view th" data-sec="puzzles"><a class="ds-back" id="thBack" href="#puzzles" aria-label="Back">← <span>Back</span></a>
    <div><span class="eyebrow">Lesson</span><h1>${esc(t.name)}</h1></div>
    <p class="th-lead">${esc(t.what)}</p>
    ${t.ex?`<div class="th-ex"><div class="board" id="thBoard" role="img" aria-label="Example position"></div><p class="th-cap" id="thCap" role="status"></p>
      <div class="row"><button class="btn" id="thShow" type="button">Show me</button><button class="btn ghost" id="thReset" type="button">Start again</button></div></div>`:""}
    <div class="stack" style="gap:6px"><h2 class="th-h">How to spot it</h2><p class="th-p">${esc(t.spot)}</p></div>
    <div class="stack" style="gap:6px"><h2 class="th-h">3 steps</h2><ol class="th-steps">${t.steps.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></div>
    <p class="keypoint">${esc(t.remember)}</p>
    <div class="row">${isStudent()&&drillCount(thId())>=5?`<a class="btn" href="#wdrill?t=${esc(thId())}">Practise 5 puzzles</a>`:`<a class="btn ghost" href="#puzzles">Practise with puzzles</a>`}</div></section>`}
function afterTheme(){
  const back=$("#thBack");if(back)back.onclick=e=>{if(history.length>1){e.preventDefault();history.back()}};
  const t=tchTh(thId());THX=null;if(!t||!t.ex)return;
  const ex=t.ex,el=$("#thBoard"),cap=$("#thCap"),f=tchLine(ex.fen,ex.moves),st=THX={g:new Chess(ex.fen),last:[],tok:{},done:false};
  const paint=anim=>drawBoard(el,st.g.fen(),{flip:ex.color==="b",anim,hi:st.last});
  const reset=()=>{st.tok={};st.g=new Chess(ex.fen);st.last=[];st.done=false;paint();cap.textContent=`${ex.color==="w"?"White":"Black"} to move. Can you see the idea? Press Show me.`;$("#thShow").disabled=false;$("#thShow").textContent="Show me"};
  const show=()=>{if(st.done)reset();const tok=st.tok={};$("#thShow").disabled=true;let i=0;
    const step=()=>{if(st.tok!==tok||THX!==st||route()!=="theme")return;
      if(i>=ex.moves.length){st.done=true;cap.textContent=[tchKeySay(f),tchGainSay(f)].filter(Boolean).join(" ");$("#thShow").disabled=false;$("#thShow").textContent="Watch again";return}
      const u=ex.moves[i++],m=st.g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});if(!m)return;
      moveSound(m,st.g);st.last=[m.from,m.to];paint([m.from,m.to]);setTimeout(step,900)};
    setTimeout(step,250)};
  $("#thShow").onclick=show;$("#thReset").onclick=reset;reset()}

/* After a wrong move the computer's reply is played on the board (the wrong move, then Stockfish's answer),
   so the child SEES what would happen. "Try again" puts the puzzle back; "Analysis board" opens the same moves to explore. */
function rfPlan(H,fen0,uci,a,alive){H.show=null;H.refute=null;if(!a||!a.reply)return;
  const c=new Chess(fen0),m1=c.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||undefined});if(!m1)return;
  const f1=c.fen(),m2=c.move(a.reply.san);if(!m2)return;
  H.refute={fen0,u1:m1.from+m1.to+(m1.promotion||""),san1:m1.san,u2:m2.from+m2.to+(m2.promotion||""),san2:m2.san,reply:a.reply};
  H.show={fen:f1,hi:[m1.from,m1.to],st:1};H.anim=[m1.from,m1.to];
  setTimeout(()=>{if(!alive()||!H.show)return;H.show={fen:c.fen(),hi:[m2.from,m2.to],st:2};H.anim=[m2.from,m2.to];moveSound(m2,c);render()},1000)}
function lvRefute(fen0,uci,a,tok){rfPlan(LVS,fen0,uci,a,()=>LVS===tok)}
function lvShowStat(H){H=H||LVS;const R=H.refute,sh=H.show;if(!R||!sh)return "";
  if(sh.st===1)return `<span>You played <b>${esc(R.san1)}</b>. Watch the computer…</span>`;
  const r=R.reply,extra=r.mate?" That is checkmate.":r.captures?` It takes your ${r.captures}.`:r.check?" That is check.":"";
  return `<div class="ra"><span>You played <b>${esc(R.san1)}</b>. The computer answers <b>${esc(R.san2)}</b>.${extra}</span><span class="ra-b"><button class="btn" id="lvRaBack" type="button">Try again</button><button class="btn ghost" id="lvRaAna" type="button">Analysis board</button></span></div>`}
function anaOpen(fen,m,c){const b=location.hash.slice(1)||"puzzles";
  location.hash="analysis?fen="+encodeURIComponent(fen)+(m.length?"&m="+m.join(","):"")+"&c="+(c||"w")+"&b="+encodeURIComponent(b)}
function lvOpenAnalysis(){const R=LVS.show&&LVS.refute;anaOpen(R?R.fen0:LVS.g.fen(),R?[R.u1,R.u2]:[],LVS.color)}
function pzOpenAnalysis(){const p=PUZZLES.find(x=>x.id===PZ.id),R=PZ.show&&PZ.refute;anaOpen(R?R.fen0:PZ.g.fen(),R?[R.u1,R.u2]:[],p.fen.split(" ")[1])}
function vPlevel(){
  if(!LVD)return skel("board");
  const D=route()==="wdrill"&&DRILL?DRILL:null;
  const st=lvState(),l=D?0:Math.max(1,Math.min(lvParam(),st.unlocked,LVD.length)),list=D?D.list:LVD[l-1];
  if(!LVS||LVS.l!==l){atRecord();if(D){LVS=null;lvOpen(0,0)}else{const part=lvPart(l),first=Math.max(0,part.findIndex(x=>!x));LVS=null;lvOpen(l,first)}}
  const p=list[LVS.k],s=LVS.state,col=LVS.color==="w"?"White":"Black";
  let stat="",scls="";
  if(LVS.dcomplete){stat=`<b>Practice done!</b> +${DRILL_BONUS} XP for finishing`;scls="ok"}
  else if(LVS.complete){stat=`<b>Level ${l} complete!</b> ${starsHtml(LVS.complete)}`;scls="ok"}
  else if(s==="ok"){const rd=LVS.rd,rt=rd!=null?` · Your rating ${prState().r} <span class="rd ${rd>=0?"up":"down"}">${rd>=0?"+":""}${rd}</span>`:"";stat=(LVS.res[LVS.k]==="ok"?(LVS.replay?"<b>Correct!</b>":"<b>Correct!</b> +5 XP"):"<b>Solved.</b> Next time, first try!")+rt;scls="ok"}
  else if(s==="no"){stat=LVS.show?lvShowStat():"Not quite. Try another move!";scls="no"}
  else if(s==="think")stat=LVS.checking?`<span class="spin sm" aria-hidden="true"></span> Checking your move…`:LVS.ply===0?"Watch your opponent's move…":`<span class="spin sm" aria-hidden="true"></span> Opponent is replying…`;
  else stat=LVS.ply<=1?`<i class="tm ${LVS.color}" aria-hidden="true"></i> ${col} to move`:"Good! Keep going.";
  const nextBtn=LVS.dcomplete?"Back to home":LVS.complete?(l<LVD.length?`Go to Level ${l+1} →`:"Back to puzzles"):LVS.k<list.length-1?"Next puzzle →":D?"Finish practice":"Finish level";
  const canNext=s==="ok"||LVS.complete||LVS.dcomplete;
  return `<section class="drill view" data-sec="puzzles">
  <div class="drill-board"><div class="board" id="lvBoard"></div>
    ${LVS.promo?`<div class="promo" role="group" aria-label="Choose a piece"><span class="li-m">Promote to:</span>${["q","r","b","n"].map(x=>`<button class="chip" data-promo="${x}" aria-label="${NAMES[x]}"><i class="pc inline ${LVS.color} pk-${x}" aria-hidden="true"></i> ${NAMES[x]}</button>`).join("")}</div>`:""}</div>
  <aside class="drill-side">
    <header class="ds-head"><a class="ds-back" href="${D?"#home":"#puzzles"}" aria-label="${D?"Back to home":"Back to puzzles"}">← <span>${D?"Home":"Puzzles"}</span></a><span class="pricon sm" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M10 3h4v3a2 2 0 1 0 4 0V3h3v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3V3h7z"/></svg></span>
      <div class="ds-ht"><span class="eyebrow">${D?"Practise this":"Puzzles"}</span><h1>${D?esc(tchTh(D.t)?tchTh(D.t).name:themeName(D.t)):"Level "+l}</h1></div>
      <button class="chip sc-sw${scOn()?" on":""}" id="scSw" type="button" aria-pressed="${scOn()}">Think first: ${scOn()?"On":"Off"}</button></header>
    <div class="lvdots" aria-label="Puzzles in this level">${list.map((_,i)=>`<span class="${LVS.res[i]||""}${i===LVS.k?" cur":""}" title="Puzzle ${i+1}">${LVS.res[i]==="ok"?"✓":LVS.res[i]==="retry"?"•":i+1}</span>`).join("")}</div>
    ${LVS.chk&&s==="idle"?scPanel():`<div class="ds-status ${scls}" role="status">${stat}</div>`}
    <div class="ds-tools lv-tools">
      <button class="tbtn" id="lvHint" ${s==="idle"||s==="no"?"":"disabled"}><svg viewBox="0 0 24 24"><path d="M9 21h6M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5v1h6v-1c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/></svg><span>Hint${LVS.hl?` ${Math.min(2,LVS.hl)}/2`:""}</span></button>
      <button class="tbtn" id="lvShow" ${s==="idle"||s==="no"?"":"disabled"}><svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><span>Solution</span></button>
      <button class="tbtn" id="lvRetry"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg><span>Retry</span></button>
      <button class="tbtn" id="lvAna" type="button"><svg viewBox="0 0 24 24"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg><span>Analyse</span></button>
    </div>
    <button class="btn big ds-next${canNext?" pulse":""}" id="lvNext" ${canNext?"":"disabled"}>${nextBtn}</button>
    ${s==="ok"?whyHtml(p):""}
    <div class="coach" id="lvCoach">${coachHtml()}</div>
  </aside></section>`;
}
function afterPlevel(){
  if(!LVD){lvLoad().then(()=>{if(route()==="plevel")render()}).catch(()=>{});return}
  const l=LVS.l,list=lvList(l),g=LVS.g,flip=LVS.color==="b";
  const live=(LVS.state==="idle"||LVS.state==="no")&&!LVS.promo&&!LVS.chk&&!LVS.show&&g.turn()===LVS.color;
  const dots=LVS.sel?g.moves({square:LVS.sel,verbose:true}).map(m=>m.to):[];const anim=LVS.anim;LVS.anim=null;
  drawBoard($("#lvBoard"),LVS.show?LVS.show.fen:g.fen(),{flip,anim,sel:LVS.sel,dots,bad:LVS.show?[]:LVS.bad,mark:LVS.chk&&LVS.chk.sq?LVS.chk.sq:null,hi:LVS.show?LVS.show.hi:LVS.chk||LVS.hint?[]:LVS.last,hint:LVS.hint&&!LVS.chk?(LVS.hintTo?[LVS.hint,LVS.hintTo]:[LVS.hint]):null,
    onSquare:live?sq=>{const pc=g.get(sq);
      if(pc&&pc.color===g.turn()){LVS.sel=LVS.sel===sq?null:sq;LVS.bad=[];if(LVS.state==="no")LVS.state="idle";return render()}
      if(!LVS.sel)return;ac();const cand=g.moves({square:LVS.sel,verbose:true}).filter(m=>m.to===sq);if(!cand.length){LVS.sel=null;return render()}
      if(cand.some(m=>m.promotion)){LVS.promo={from:LVS.sel,to:sq};LVS.sel=null;return render()}
      lvUser({from:LVS.sel,to:sq})}:null});
  function lvUser(m){const fenBefore=g.fen(),mv=g.move(m);LVS.sel=null;LVS.hint=null;LVS.hintTo=null;if(!mv)return render();
    const want=LVS.moves[LVS.ply],last=LVS.ply===LVS.moves.length-1;
    if(mv.from+mv.to+(mv.promotion&&want[4]?mv.promotion:"")===want||(mv.from+mv.to===want.slice(0,4)&&!want[4])||(last&&g.in_checkmate())){
      moveSound(mv,g);LVS.anim=[mv.from,mv.to];LVS.last=[mv.from,mv.to];LVS.bad=[];LVS.ply++;
      if(LVS.ply>=LVS.moves.length)return lvSolved();
      LVS.state="think";render();const tok=LVS;setTimeout(()=>{if(LVS!==tok)return;lvPlay(LVS.moves[LVS.ply]);LVS.ply++;LVS.state="idle";render()},500);return}
    // Not the stored move. A different move that STILL CLEARLY WINS is accepted too (Stockfish checks: at most 1 pawn worse than the best move, and a winning position after it).
    // The stored line no longer applies after a different move, so the puzzle counts as solved right there.
    const uci=mv.from+mv.to+(mv.promotion||""),tok=LVS;LVS.state="think";LVS.checking=1;render();
    const wrong=a=>{g.undo();LVS.checking=0;LVS.miss=true;LVS.wrongs=(LVS.wrongs||0)+1;LVS.state="no";LVS.bad=[mv.from,mv.to];LVS.last=[];sfx("wrong");lvRefute(fenBefore,uci,a,tok);render();const pz=list[LVS.k];if(["plevel","wdrill"].includes(route()))coachMistake(fenBefore,uci,{src:"pz",where:"puzzle",themes:themesOf(pz).map(themeName),hl:LVS.hl||0,record:!tok.replay,shouldRecord:()=>!tok.mkDone,onRecord:()=>{tok.mkDone=true}},a)};
    lvAnalyse(fenBefore,uci).then(a=>{if(LVS!==tok)return;
      if(a&&a.cpLoss<=100&&a.after>=300){LVS.checking=0;moveSound(mv,g);LVS.anim=[mv.from,mv.to];LVS.last=[mv.from,mv.to];LVS.bad=[];LVS.ply=LVS.moves.length;
        coachSay("That is not the move I had in mind, but it wins too. Well done!",false);return lvSolved()}
      wrong(a)}).catch(()=>{if(LVS===tok)wrong(null)})}
  document.querySelectorAll("[data-promo]").forEach(b=>b.onclick=()=>{const p=LVS.promo;LVS.promo=null;lvUser({...p,promotion:b.dataset.promo})});
  $("#lvHint").onclick=()=>{LVS.show=null;LVS.chk=null;LVS.miss=true;LVS.hinted=true;coachHint(list[LVS.k])};
  $("#lvShow").onclick=()=>{LVS.show=null;LVS.chk=null;LVS.miss=true;LVS.shown=true;LVS.state="think";render();const tok=LVS;
    const step=()=>{if(LVS!==tok)return;if(LVS.ply>=LVS.moves.length)return lvSolved();lvPlay(LVS.moves[LVS.ply]);LVS.ply++;render();setTimeout(step,700)};setTimeout(step,300)};
  $("#lvRetry").onclick=lvTryAgain;
  $("#lvAna").onclick=lvOpenAnalysis;
  const rb=$("#lvRaBack");if(rb)rb.onclick=()=>{LVS.show=null;render()};
  const ra=$("#lvRaAna");if(ra)ra.onclick=lvOpenAnalysis;
  const wa=$("#whyAgain");if(wa)wa.onclick=lvTryAgain;
  if(!TCH&&!TCHFAIL)tchLoad().catch(()=>{});
  coachBind();scBind();
  $("#lvNext").onclick=()=>{if(LVS.dcomplete){LVS=null;DRILL=null;location.hash="home";return}
    if(LVS.complete){LVS=null;if(l<LVD.length)location.hash="plevel?l="+(l+1);else location.hash="puzzles";return}
    if(LVS.k<list.length-1){lvOpen(l,LVS.k+1);render()}else{const miss=LVS.res.findIndex(x=>!x);if(miss>=0){lvOpen(l,miss);render()}}};
}

/* ---------- Puzzles ---------- */
let pzLevel="All", pzStart=null;
let PZ=null; // {id, g, ply, sel, state:'idle'|'ok'|'no'|'wait', bad, last, hint}
function pzLoad(id){const p=PUZZLES.find(x=>x.id===id)||PUZZLES[0];PZ={id:p.id,g:new Chess(p.fen),ply:0,sel:null,state:"idle",bad:[],last:[],hint:false}}
function vClassic(){
  if(pzStart){pzLoad(pzStart);pzStart=null}
  if(!PZ)pzLoad(PUZZLES.find(p=>!S.puzzles[p.id])?.id||PUZZLES[0].id);
  const p=PUZZLES.find(x=>x.id===PZ.id), turn=p.fen.split(" ")[1];
  const list=PUZZLES.filter(x=>pzLevel==="All"||x.level===pzLevel);
  const left=Math.ceil((p.line.length-PZ.ply)/2);
  let fb=`<div class="feedback">${p.line.length>1?`Checkmate in ${movesLeft(p)} moves. Find your first move. The computer plays the other side.`:"Tap a piece, then tap where it should go."}</div>`;
  if(PZ.state==="ok")fb=`<div class="feedback ok">Solved. +${p.pts} points</div>`;
  else if(PZ.state==="no")fb=`<div class="feedback no">${PZ.show?lvShowStat(PZ):"Not quite. Try another move!"}</div>`;
  else if(PZ.state==="wait")fb=`<div class="feedback">Good move! The computer is replying…</div>`;
  else if(PZ.ply>0)fb=`<div class="feedback ok">Correct! ${left>1?`Keep going: checkmate in ${left} more moves.`:"Now finish it: checkmate in 1 move."}</div>`;
  return `<section class="stack view"><div class="eyebrow">Puzzles · ${points()} XP</div><h1>Find the best move</h1>
    <div class="row chips">${["All",...LEVELS].map(l=>`<button class="chip ${pzLevel===l?"on":""}" data-lvl="${l}">${l}${l!=="All"?` <span class="mono">${PUZZLES.filter(x=>x.level===l&&S.puzzles[x.id]).length}/${PUZZLES.filter(x=>x.level===l).length}</span>`:""}</button>`).join("")}</div></section>
  <section class="pz view">
    <div><div class="board" id="pzBoard"></div></div>
    <div class="stack">
      <div class="row"><span class="pill level">${esc(label(p))}</span><span class="pill">${p.level}</span><span class="pill mono">+${p.pts} XP</span>${S.puzzles[p.id]?`<span class="pill done">Solved</span>`:""}</div>
      <h2>Puzzle ${PUZZLES.indexOf(p)+1} · ${esc(p.theme)}</h2>
      <span class="tomove"><i class="${turn}"></i>${turn==="w"?"White":"Black"} to move</span>
      ${fb}
      ${PZ.hint&&PZ.state!=="ok"?`<p class="keypoint">${esc(p.hint)}</p>`:""}
      <div class="row">
        <button class="btn ghost" id="hintBtn" ${PZ.hint||PZ.state==="ok"?"disabled":""}>Show hint</button>
        <button class="btn ghost" id="resetBtn">Reset</button>
        <button class="btn ghost" id="pzAna" type="button">Analyse</button>
        <button class="btn ghost" id="showBtn" ${PZ.state==="ok"?"disabled":""}>Show solution</button>
        <button class="btn" id="nextBtn">Next puzzle</button>
      </div>
      <div class="eyebrow" style="margin-top:12px">${pzLevel==="All"?"All":pzLevel} puzzles · ${list.length}</div>
      <div class="pzlist">${list.map(x=>`<button data-pz="${x.id}" class="${x.id===PZ.id?"cur ":""}${S.puzzles[x.id]?"solved":""}" aria-label="Puzzle ${PUZZLES.indexOf(x)+1}">${PUZZLES.indexOf(x)+1}</button>`).join("")}</div>
    </div>
  </section>`;
}
function afterClassic(){
  const p=PUZZLES.find(x=>x.id===PZ.id), g=PZ.g, flip=p.fen.split(" ")[1]==="b";
  const dots=PZ.sel?g.moves({square:PZ.sel,verbose:true}).map(m=>m.to):[];
  const live=PZ.state!=="ok"&&PZ.state!=="wait"&&!PZ.show;
  const anim=PZ.anim;PZ.anim=null;
  drawBoard($("#pzBoard"),PZ.show?PZ.show.fen:g.fen(),{flip,anim,sel:PZ.sel,dots,bad:PZ.show?[]:PZ.bad,hi:PZ.show?PZ.show.hi:PZ.last.length?PZ.last:(PZ.hint?[p.line[PZ.ply].slice(0,2)]:[]),
    onSquare:live?sq=>{
      const pc=g.get(sq);
      if(pc&&pc.color===g.turn()){PZ.sel=PZ.sel===sq?null:sq;PZ.bad=[];if(PZ.state==="no")PZ.state="idle";render();return}
      if(!PZ.sel)return;
      ac();const m=g.move({from:PZ.sel,to:sq,promotion:"q"});PZ.sel=null;
      if(!m){render();return}
      const want=p.line[PZ.ply], isLast=PZ.ply===p.line.length-1;
      const ok=(m.from+m.to)===want.slice(0,4)||(isLast&&p.mate&&g.in_checkmate());
      if(!ok){g.undo();sfx("wrong");PZ.state="no";PZ.bad=[m.from,m.to];PZ.last=[];PZ.show=null;PZ.refute=null;render();
        const tok=PZ,fb4=g.fen(),u=m.from+m.to+(m.promotion||"");
        lvAnalyse(fb4,u).then(a=>{if(PZ!==tok||PZ.state!=="no"||PZ.show)return;rfPlan(PZ,fb4,u,a,()=>PZ===tok);if(PZ.show)render()}).catch(()=>{});return}
      moveSound(m,g);PZ.anim=[m.from,m.to];
      PZ.bad=[];PZ.last=[m.from,m.to];PZ.ply++;
      if(PZ.ply>=p.line.length){PZ.state="ok";setTimeout(()=>sfx("solved"),SOLVED_DELAY);if(!S.puzzles[p.id]){S.puzzles[p.id]=true;save();award(p.pts)}render();return}
      PZ.state="wait";render();
      setTimeout(()=>{const r=p.line[PZ.ply];const rm=g.move({from:r.slice(0,2),to:r.slice(2,4),promotion:"q"});moveSound(rm,g);PZ.anim=rm?[rm.from,rm.to]:null;PZ.last=rm?[rm.from,rm.to]:[];PZ.ply++;PZ.state="idle";render()},650);
    }:null});
  $("#hintBtn").onclick=()=>{PZ.show=null;PZ.hint=true;render()};
  $("#pzAna").onclick=pzOpenAnalysis;
  if(PZ.show&&PZ.show.st===2){const f=document.querySelector(".feedback.no");if(f&&f.scrollIntoView)f.scrollIntoView({block:"nearest",behavior:"smooth"})}
  const rb=$("#lvRaBack");if(rb)rb.onclick=()=>{PZ.show=null;render()};
  const ra=$("#lvRaAna");if(ra)ra.onclick=pzOpenAnalysis;
  $("#resetBtn").onclick=()=>{pzLoad(p.id);render()};
  $("#showBtn").onclick=()=>{ac();pzLoad(p.id);const g2=PZ.g;let i=0;PZ.state="wait";render();
    const step=()=>{if(i>=p.line.length){PZ.state="idle";PZ.ply=0;PZ.g=new Chess(p.fen);PZ.last=[];toast("Your turn: now play it yourself");render();return}
      const u=p.line[i++];const m=g2.move({from:u.slice(0,2),to:u.slice(2,4),promotion:"q"});moveSound(m,g2);PZ.anim=m?[m.from,m.to]:null;PZ.last=m?[m.from,m.to]:[];render();setTimeout(step,900)};
    setTimeout(step,400)};
  $("#nextBtn").onclick=()=>{const list=PUZZLES.filter(x=>pzLevel==="All"||x.level===pzLevel);const i=list.findIndex(x=>x.id===p.id);pzLoad((list[(i+1)%list.length]||PUZZLES[0]).id);render()};
  document.querySelectorAll("[data-pz]").forEach(b=>b.onclick=()=>{pzLoad(b.dataset.pz);render()});
  document.querySelectorAll("[data-lvl]").forEach(b=>b.onclick=()=>{pzLevel=b.dataset.lvl;const list=PUZZLES.filter(x=>pzLevel==="All"||x.level===pzLevel);if(!list.some(x=>x.id===PZ.id))pzLoad((list.find(x=>!S.puzzles[x.id])||list[0]).id);render()});
}

/* ---------- Tests ----------
   Each test: 3 knowledge questions + 7 "find the best move" positions.
   Difficulty follows the puzzle level the student has reached (more puzzles solved → harder test). */
const TEST_N=10;
const testTotal=t=>t.total||12;
function testTier(){const L=lvState().unlocked;return L<=5?0:L<=20?1:L<=45?2:3}
function lvSolvedCount(){const st=lvState();return Object.values(st.done).reduce((n,d)=>n+(d.count||10),0)
  +Object.entries(st.part||{}).reduce((n,[l,r])=>n+(st.done[l]?0:(LVD?.[l-1]?lvPart(l):Object.values(r||{})).filter(x=>x==="ok"||x==="retry").length),0)}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function testPuzzleQ(p){const g=new Chess(p[1]),mv=p[2].split(" ");
  const op=g.move({from:mv[0].slice(0,2),to:mv[0].slice(2,4),promotion:mv[0][4]});if(!op)return null;
  const u=mv[1],legal=g.moves({verbose:true});
  const right=legal.find(m=>m.from===u.slice(0,2)&&m.to===u.slice(2,4)&&(!u[4]||m.promotion===u[4]));if(!right)return null;
  const mates=m=>{g.move(m.san);const x=g.in_checkmate();g.undo();return x};
  const others=legal.filter(m=>m.san!==right.san&&!mates(m));
  const forcing=shuffle(others.filter(m=>m.captured||m.san.includes("+"))),samePc=shuffle(others.filter(m=>m.piece===right.piece&&!forcing.includes(m)));
  const pick=[];for(const m of [...forcing,...samePc,...shuffle(others)])if(pick.length<3&&!pick.includes(m.san))pick.push(m.san);
  if(pick.length<3)return null;
  const o=shuffle([right.san,...pick]);
  return {kind:"pz",fen:g.fen(),last:[op.from,op.to],color:g.turn(),o,a:o.indexOf(right.san),rating:p[3]}}
function buildTest(){const tier=testTier(),L=lvState().unlocked,max=LVD.length;
  const kq=shuffle(QBANK[tier]).slice(0,3).map(q=>{const o=shuffle(q.o);return {kind:"q",q:q.q,o,a:o.indexOf(q.o[q.a])}});
  const start=Math.max(1,Math.min(L,max-6)),pq=[];
  for(let l=start;l<=max&&pq.length<TEST_N-3;l++){for(const p of shuffle(LVD[l-1])){const q=testPuzzleQ(p);if(q){pq.push(q);break}}}
  return {tier,level:L,qs:[...kq,...pq]}}
let TT=null,tq=0,tAns=[],tGood=[],tDone=false,tChecking=false,tMessage="";
function vTests(){
  if(!LVD)return skel("rows");
  if(!TT){TT=buildTest();tq=0;tAns=[];tGood=[];tDone=false;tChecking=false;tMessage=""}
  const Q=TT.qs,n=Q.length,tierName=TIERS[TT.tier];
  if(tDone){const sc=tGood.filter(Boolean).length;
    return `<section class="card stack view tcol" style="max-width:680px">
      <div class="eyebrow">${tierName} test · result</div><div class="tres">${ring(sc/n*100,84,8)}<div><div class="score">${sc}<small>/${n}</small></div><span class="li-m">correct answers</span></div></div>
      <p>${sc===n?"Perfect! Solve more puzzle levels to unlock a harder test.":sc>=7?"Great job! Look at the ones you missed below.":"Nice try! Solve a few more puzzle levels and you'll do even better next time."}</p>
      ${(TT.mk||[]).length?(()=>{const n0={};TT.mk.forEach(k=>n0[k]=(n0[k]||0)+1);const top=Object.entries(n0).sort((a,b)=>b[1]-a[1]);return `<div class="coach"><div class="coach-h"><span class="coach-av" aria-hidden="true">S</span><span class="eyebrow">Sathi noticed</span></div><p class="coach-m">${top.map(([k,c])=>`${esc(MK[k].n)}${c>1?` (${c}×)`:""}`).join(", ")}. ${esc(MK[top[0][0]].tip)}</p></div>`})():""}
      <div style="overflow-x:auto"><table><thead><tr><th>Question</th><th>Your answer</th></tr></thead><tbody>
      ${Q.map((q,i)=>`<tr><td>${q.kind==="pz"?`Best move · difficulty ${q.rating}${!tGood[i]?` <button class="btn ghost" data-test-review="${i}">Replay position</button>`:""}`:esc(q.q)}</td><td class="tans ${tGood[i]?"ok":"no"}">${ico(tGood[i]?"check":"cross")}${esc(q.o[tAns[i]])}${!tGood[i]?`<br><span class="li-m">Answer: ${esc(q.o[q.a])}</span>`:""}</td></tr>`).join("")}
      </tbody></table></div>
      <div class="row"><button class="btn" id="retry">New test</button><a class="btn ghost" href="#puzzles" style="text-decoration:none">Puzzles</a></div></section>`}
  const q=Q[tq],ans=tAns[tq];
  return `<section class="stack view tcol" style="max-width:640px"><div class="eyebrow">${tierName} test</div><h1>Question ${tq+1} of ${n}</h1>
    <div class="bar"><i style="width:${tq/n*100}%"></i></div></section>
  <section class="card q view tcol" style="max-width:640px">
    ${q.kind==="pz"?`<h2 style="font-family:var(--f-body);font-size:1.15rem">${q.color==="w"?"White":"Black"} to move. Find the best move.</h2><div class="board" id="tBoard" style="max-width:440px;margin:4px auto 8px"></div>`
      :`<h2 style="font-family:var(--f-body);font-size:1.15rem">${esc(q.q)}</h2>`}
    ${q.o.map((o,i)=>`<button class="opt ${ans!=null?(i===q.a||i===ans&&tGood[tq]?"right":i===ans?"wrong":""):""}" data-opt="${i}" ${ans!=null||tChecking?"disabled":""}><span class="opt-k">${String.fromCharCode(65+i)}</span>${esc(o)}</button>`).join("")}
    <p role="status">${tChecking?"Checking that move…":esc(tMessage)}</p>
    ${q.kind==="pz"?`<div class="coach" id="lvCoach">${coachHtml()}</div>`:""}
    <div class="row" style="justify-content:flex-end"><button class="btn" id="tnext" ${ans==null?"disabled":""}>${tq===n-1?"See result":"Next question"}</button></div>
  </section>`;
}
function afterTests(){
  if(!LVD){lvLoad().then(()=>{if(route()==="tests")render()}).catch(()=>{});return}
  if(tDone){
    $("#retry").onclick=()=>{TT=null;render();window.scrollTo(0,0)};
    document.querySelectorAll("[data-test-review]").forEach(b=>b.onclick=()=>{
      const q=TT.qs[+b.dataset.testReview],g=new Chess(q.fen),m=g.move(q.o[q.a]);
      anaOpen(q.fen,m?[m.from+m.to+(m.promotion||"")]:[],q.color);
    });return
  }
  const Q=TT.qs,q=Q[tq];
  if(q.kind==="pz")drawBoard($("#tBoard"),q.fen,{flip:q.color==="b",hi:q.last});
  document.querySelectorAll("[data-opt]").forEach(b=>b.onclick=async()=>{
    const answer=+b.dataset.opt,test=TT,index=tq;
    let correct=answer===q.a;
    tMessage="";
    if(!correct&&q.kind==="pz"){
      tChecking=true;render();
      try{
        const score=async san=>{
          const g=new Chess(q.fen);g.move(san);
          if(g.in_checkmate())return 100000;
          if(prEnd(g))return 0;
          const r=await sfAsk(g.fen(),{depth:15});
          return q.color==="w"?r.white:-r.white;
        };
        const expected=await score(q.o[q.a]),played=await score(q.o[answer]);
        correct=expected>=99000?played>=expected:played>=expected-35;
        if(correct)tMessage="That move works too.";
      }catch(e){
        if(TT===test&&tq===index){tChecking=false;tMessage="The engine couldn’t check that move. Try again.";if(route()==="tests")render()}
        return;
      }
    }
    if(TT!==test||tq!==index)return;
    tChecking=false;tAns[index]=answer;tGood[index]=correct;sfx(correct?"right":"wrong");if(route()==="tests")render();
    // Sathi explains a missed position at once (the right answer is already on screen, so the coach may use it)
    if(!correct&&q.kind==="pz"&&route()==="tests"){const m=new Chess(q.fen).move(q.o[answer]);
      if(m)coachMistake(q.fen,m.from+m.to+(m.promotion||""),{src:"ts",where:"test",winning:[q.o[q.a]],record:true,onRecord:mk=>{(test.mk=test.mk||[]).push(mk)}})}
  });
  coachBind();
  $("#tnext").onclick=()=>{tMessage="";if(tq<Q.length-1){tq++}else{tDone=true;const sc=tGood.filter(Boolean).length;S.tests.push({score:sc,total:Q.length,tier:TT.tier,level:TT.level,at:new Date().toISOString()});save();award(sc*5);if(sc>=7)celebrate(sc===Q.length?"star":"trophy",sc===Q.length?"Perfect score!":"Test passed!",`${sc} out of ${Q.length} correct`)}render();window.scrollTo(0,0)};
}

/* ---------- Progress ---------- */
function vLocked(){return `<section class="card stack view lockcard" style="max-width:560px;margin:40px auto;text-align:center;align-items:center">
  <div class="lock-i" aria-hidden="true">♞</div><h1>More fun is waiting for you!</h1>
  <p class="li-m">You're on a free demo, so you can join our live classes right now. When you become a Chess Sathi student, you'll also get over 1,000 puzzles, practice games and your own progress report.</p>
  <button class="btn" id="lkGo">Join a live class</button>
  <p class="li-m" style="font-size:.85rem">Want to join? Just ask your coach after class.</p></section>`}
function vProgressTeacher(){
  if(TPROG.state==="idle"){setTimeout(loadTeacherProgress,0);TPROG.state="loading"}
  const head=`<section class="stack view"><div class="eyebrow">Progress</div><div class="row" style="justify-content:space-between;align-items:end"><h1>Student progress</h1><div class="row"><a class="btn ghost" href="#tourney">Tournament list</a><button class="btn ghost" id="tpRefresh">Refresh</button></div></div></section>`;
  if(TPROG.state==="loading")return head+`<section class="stack view" role="status" aria-label="Loading">${[1,2,3,4].map(()=>`<div class="sk sk-row"></div>`).join("")}</section>`;
  if(TPROG.state==="err")return head+`<section class="card view"><p>${esc(TPROG.msg||"Could not load progress.")}</p></section>`;
  const all=TPROG.list,batches=[...new Map(all.map(u=>[u.batch,u.batchName||u.batch])).entries()];
  if(!all.length)return head+`<section class="card view"><p>No students yet. Add them on the Live tab.</p></section>`;
  const list=all.filter(u=>TPROG.batch==="all"||u.batch===TPROG.batch).sort((a,b)=>((b.summary||{}).xp||0)-((a.summary||{}).xp||0));
  const ago=d=>{if(!d)return "–";const t=dayKey(),y=new Date();y.setDate(y.getDate()-1);if(d===t)return "Today";if(d===dayKey(y))return "Yesterday";
    const n=Math.round((new Date(t)-new Date(d))/864e5);return n<30?n+" days ago":new Date(d).toLocaleDateString([], {day:"numeric",month:"short"})};
  const row=u=>{const m=u.summary,open=TPROG.open===u.username;
    if(!m)return `<tr><td><b>${esc(u.name)}</b><br><span class="li-m">${esc(u.batchName||"")}</span></td><td colspan="5" class="li-m">${u.seen?"Signed in, but no puzzles done yet":"Has not signed in yet"}</td><td>${u.seen?esc(seenText(u.seen)):"Never"}</td></tr>`;
    return `<tr class="tp-row${open?" open":""}" data-tp="${esc(u.username)}" tabindex="0" aria-expanded="${open}">
      <td><b>${esc(u.name)}</b><br><span class="li-m">${esc(u.batchName||"")}</span></td>
      <td class="num"><b>${m.puzzlesSolved}</b><br><span class="li-m">Level ${m.puzzleLevel}</span></td>
      <td class="num"><b>${m.puzzleRating||"–"}</b>${m.ratedPuzzles?`<br><span class="li-m">${m.ratedPuzzles} rated</span>`:""}</td>
      <td class="num">${m.practiceSolved}<span class="li-m">/${m.practiceTotal}</span></td>
      <td class="num">${m.bestTest!=null?`${m.bestTest}<span class="li-m">/10</span>`:"–"}${m.lastTest&&m.lastTest.tier?`<br><span class="li-m">${esc(m.lastTest.tier)}</span>`:""}</td>
      <td class="num">${m.xp}<br><span class="li-m">${esc(m.rank)}</span></td>
      <td>${u.seen?esc(seenText(u.seen)):ago(m.lastActive)}${m.streak?`<br><span class="li-m streak-s">${ico("flame")} ${m.streak} day${m.streak===1?"":"s"}</span>`:""}</td></tr>
      ${open?`<tr class="tp-more"><td colspan="7"><div class="tp-wrap"><div class="tp-grid">
        <div><span class="li-m">Puzzle levels finished</span><b>${m.levelsDone} of ${m.levelsTotal}</b></div>
        <div><span class="li-m">Stars</span><b>${m.stars} ★</b></div>
        <div><span class="li-m">Classic puzzles</span><b>${m.classicSolved}</b></div>
        <div><span class="li-m">Tests taken</span><b>${m.tests}</b></div>
        <div><span class="li-m">Last test</span><b>${m.lastTest?`${m.lastTest.score}/${m.lastTest.total}${m.lastTest.tier?" · "+esc(m.lastTest.tier):""}`:"–"}</b></div>
        <div><span class="li-m">Days active</span><b>${m.daysActive||0}</b></div>
        <div class="tp-wide"><span class="li-m">Level puzzles solved <b>${m.puzzlesSolved}</b> · first try <i class="tpd o"></i> with help <i class="tpd s"></i> not yet <i class="tpd"></i></span>${tpLevels(m)}</div>
        <div class="tp-wide"><span class="li-m">Chess basics</span>${tpBasics(m)}</div>
        <div class="tp-week"><span class="li-m">Activity, last 7 days</span><div>${(m.week||[]).map(x=>`<i title="${x} XP" style="height:${Math.max(3,Math.min(100,x/Math.max(30,...m.week)*100))}%"></i>`).join("")}</div></div>
      </div>${tpInsight(u)}</div></td></tr>`:""}`};
  return head+`<section class="view"><div class="chips tp-chips">${[["all","All batches"],...batches].map(([k,n])=>`<button class="chip${TPROG.batch===k?" on":""}" data-tpb="${esc(k)}">${esc(n)}</button>`).join("")}</div></section>
  <section class="card view" style="overflow-x:auto;padding:0"><table class="tp-table"><thead><tr><th>Student</th><th style="text-align:right">Puzzles</th><th style="text-align:right">Rating</th><th style="text-align:right">Practice</th><th style="text-align:right">Best test</th><th style="text-align:right">XP</th><th>Last opened</th></tr></thead>
  <tbody>${list.map(row).join("")}</tbody></table></section>
  <p class="li-m view" style="font-size:.85rem">Tap a student for more. Progress updates a few seconds after a student does something.</p>`;
}
// Level puzzles the student has solved: one chip per level, finished levels show stars, levels in progress show a dot per puzzle
function tpLevels(m){const a=m.lvs||[];
  if(!a.length)return `<p class="li-m">${m.puzzlesSolved?"The list appears after the student next opens the app.":"No level puzzles yet."}</p>`;
  return `<div class="tp-lvs">${a.map(([l,s])=>{const done=/^\d$/.test(s);
    return `<span class="tp-lv${done?" done":""}" title="Level ${l}${done?": finished, "+s+" star"+(s==="1"?"":"s"):": "+[...s].filter(c=>c==="o").length+" first try, "+[...s].filter(c=>c==="s").length+" with help, "+[...s].filter(c=>c==="-").length+" not yet"}"><b>L${l}</b> ${done?"★".repeat(+s):[...s].map(c=>`<i class="tpd ${c==="o"?"o":c==="s"?"s":""}"></i>`).join("")}</span>`}).join("")}</div>`}
function tpBasics(m){const b=m.bs;if(!b)return `<p class="li-m">Not started yet, or the student has not opened the app since this was added.</p>`;
  const stars=(b.pieces||[]).reduce((a,v)=>a+v,0);
  return `<div class="tp-grid"><div><span class="li-m">Piece lessons (stars)</span><b>${stars} of ${PB_P.length*3}</b></div><div><span class="li-m">Star levels</span><b>${b.lv} of ${PB_P.reduce((a,x)=>a+pbLvN(x.t)*3,0)} stars</b></div>
    <div><span class="li-m">Special rules</span><b>${b.rules} of ${PB_R.length}</b></div><div><span class="li-m">Special-move puzzles</span><b>${b.rpz} of ${PB_S.length}</b></div>
    <div><span class="li-m">Name that piece</span><b>${b.pname} ★</b></div><div><span class="li-m">Find it fast, best</span><b>${b.timed||"–"}</b></div></div>`}
// Insight box and missed-puzzle list inside a student's opened row
// "Today, 6:40 am", "Yesterday, 7:15 pm", "3 days ago", "12 Oct": when a student last opened the app
function seenText(ms){if(!ms)return "";const d=new Date(ms),t=dayKey(),y=new Date();y.setDate(y.getDate()-1);const k=dayKey(d),tm=d.toLocaleTimeString([], {hour:"numeric",minute:"2-digit"});
  if(k===t)return "Today, "+tm;if(k===dayKey(y))return "Yesterday, "+tm;const n=Math.round((new Date(t)-new Date(k))/864e5);return n<30?n+" days ago":d.toLocaleDateString([], {day:"numeric",month:"short"})}
function tpInsight(u){const s=u.summary.insight,ins=pmInsight(s),miss=(s&&s.misses||[]).slice().reverse();
  const pz=(l,k)=>LVD&&LVD[l-1]&&LVD[l-1][k];
  const mr=mkRows(u.summary.mk);
  return `<div class="tp-ins"><h3>${ico("target")} What ${esc(u.name.split(" ")[0])} needs to improve</h3>
    ${mr.length?`<p class="li-m"><b>Mistake types:</b> ${mr.map(([t,,n])=>`${esc(MK[t].n)} ${n}×`).join(" · ")}. ${esc(MK[mr[0][0]].tip)}</p>`:""}
    ${ins.ready?`<ul>${ins.lines.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:`<p class="li-m">Not enough puzzles yet. The insight appears after 5 puzzles (${ins.tries} so far). Only puzzles solved after this update are counted.</p>`}
    ${miss.length?`<h3>Puzzles they got wrong or needed help with <span class="li-m">latest ${miss.length}</span></h3>
    <ul class="tp-miss">${miss.map(([l,k,how,day],i)=>{const p=pz(l,k),open=TPROG.pz===u.username+"|"+i;return `<li><button class="tp-mb" data-tpz="${esc(u.username)}|${i}" aria-expanded="${open}">
        <b>Level ${l} · Puzzle ${k+1}</b><span class="li-m">${p?esc(p[4].split(" ").map(themeName).join(", ")):""}</span>
        <span class="pill ${how==="s"?"level":""}">${PM_HOW[how]||""}</span><span class="li-m">${day?esc(new Date(day+"T12:00").toLocaleDateString([], {day:"numeric",month:"short"})):""}</span></button>
        ${open&&p?`<div class="tp-pz"><div class="board" data-tpboard="${l}|${k}"></div><div class="stack" style="gap:6px"><span class="li-m">${p[1].split(" ")[1]==="w"?"Black":"White"} to move · difficulty ${p[3]}</span><b>Answer: ${esc(tpLine(p))}</b><a class="btn ghost sm" href="#plevel?l=${l}" style="text-decoration:none;align-self:flex-start">Open Level ${l}</a></div></div>`:""}</li>`}).join("")}</ul>`
    :ins.tries?`<p class="li-m">No wrong puzzles recorded.</p>`:""}</div>`}
// The puzzle's answer in normal chess notation, e.g. "1. Qxf7+ Kh8 2. Qf8#"
function tpLine(p){try{const g=new Chess(p[1]),mv=p[2].split(" ");g.move({from:mv[0].slice(0,2),to:mv[0].slice(2,4),promotion:mv[0][4]});const out=[];
  mv.slice(1).forEach((u,i)=>{const m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});if(m)out.push((i%2===0?(i/2+1)+". ":"")+m.san)});return out.join(" ")}catch(e){return ""}}
function afterProgressTeacher(){
  if(!LVD)lvLoad().then(()=>{if(route()==="progress")render()}).catch(()=>{});
  document.querySelectorAll("[data-tpz]").forEach(b=>b.onclick=e=>{e.stopPropagation();TPROG.pz=TPROG.pz===b.dataset.tpz?null:b.dataset.tpz;render()});
  document.querySelectorAll(".tp-more").forEach(x=>x.onclick=e=>e.stopPropagation());
  document.querySelectorAll("[data-tpboard]").forEach(el=>{const [l,k]=el.dataset.tpboard.split("|").map(Number),p=LVD[l-1][k];try{const g=new Chess(p[1]),u=p[2].split(" ")[0];g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});drawBoard(el,g.fen(),{flip:g.turn()==="b"})}catch(e){}});
  const r=$("#tpRefresh");if(r)r.onclick=()=>{TPROG.state="loading";render();loadTeacherProgress()};
  document.querySelectorAll("[data-tpb]").forEach(b=>b.onclick=()=>{TPROG.batch=b.dataset.tpb;render()});
  document.querySelectorAll("[data-tp]").forEach(tr=>{const go=()=>{TPROG.open=TPROG.open===tr.dataset.tp?null:tr.dataset.tp;render()};tr.onclick=go;tr.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go()}}});
}
function basicsCard(){const p=p0(),st=x=>basStars((x&&x.stars)||0),pc=p.pieces||{},rl=p.rules||{},rz=p.rpz||{};
  const row=(n,r)=>`<tr><td>${n}</td><td class="num">${r}</td></tr>`;
  return `<div class="card" style="overflow-x:auto"><h2 style="margin-bottom:8px">Chess basics</h2>
    <table><thead><tr><th>Lesson</th><th style="text-align:right">Stars</th></tr></thead><tbody>
    ${row("Learn the board",p.learn?"Done":"–")}${row("What is this square called?",st(p.name))}${row("Find the square",st(p.find))}${row("Find it fast",p.timed&&p.timed.best!=null?"Best "+p.timed.best:"–")}
    ${PB_P.map(x=>row(x.name,st(pc[x.t]))).join("")}
    ${row("Piece star levels",PB_P.reduce((a,x)=>a+(((pc[x.t]||{}).lv)||[]).reduce((u,v)=>u+(v||0),0),0)+" of "+PB_P.reduce((a,x)=>a+pbLvN(x.t)*3,0)+" stars")}${row("Special rules",PB_R.filter(r=>rl[r.k]).length+"/"+PB_R.length)}${row("Special-move puzzles",PB_S.filter(x=>rz[x.id]).length+"/"+PB_S.length)}${row("Name that piece",st(p.pname))}
    </tbody></table></div>`}
function vProgress(){
  if(AUTH.state==="in"&&AUTH.user&&AUTH.user.role==="teacher")return vProgressTeacher();
  if(isParent())return vProgressParent();
  const xp=totalXP(),rk=rankOf(xp),wk=week(),maxw=Math.max(DAILY_GOAL,...wk.map(w=>w.xp)),wsum=wk.reduce((a,w)=>a+w.xp,0);
  return `<section class="stack view"><div class="eyebrow">Progress</div><h1>Your report card</h1></section>
  ${(wt=>wt?`<section class="view weak-wrap">${wt}</section>`:"")(weakTile())}
  <section class="bento bento-p view">
    <article class="tile t-rankbig">
      <div class="ranks">${RANKS.map((r,i)=>`<div class="rk${i<rk.i?" past":i===rk.i?" now":""}" title="${r.n}: ${r.xp} XP"><span>${r.g}</span><small>${r.n}</small></div>`).join("")}</div>
      <div class="row" style="justify-content:space-between"><h2>${rk.cur.g} ${rk.cur.n}</h2><span class="mono li-m">${xp} XP</span></div>
      <div class="bar gold"><i style="width:${rk.pct}%"></i></div>
      <span class="li-m">${rk.nxt?`${rk.nxt.xp-xp} XP until ${rk.nxt.n}`:"You reached the top rank!"}</span>
    </article>
    <article class="tile">
      <div class="row" style="justify-content:space-between"><h3>This week</h3><span class="li-m mono">${wsum} XP · ${ico("flame")} ${streak()}</span></div>
      <div class="week big">${wk.map(w=>`<div class="wd${w.today?" today":""}${w.xp?" on":""}" title="${w.k}: ${w.xp} XP"><em class="mono">${w.xp||""}</em><i style="height:${Math.max(4,w.xp/maxw*100)}%"></i><span>${w.d}</span></div>`).join("")}</div>
    </article>
    <article class="tile t-stats">
            <div class="kpi"><b class="mono">${lvSolvedCount()}</b><span>Puzzles solved</span></div>
      <div class="kpi"><b class="mono">${prState().r}</b><span>Puzzle rating</span></div>
      <div class="kpi"><b class="mono">${prAll()}</b><span>Practice positions</span></div>
      <div class="kpi"><b class="mono">${bestTest()??"–"}${bestTest()!=null?`<small>/${TEST_N}</small>`:""}</b><span>Best test · ${S.tests.length} tr${S.tests.length===1?"y":"ies"}</span></div>
    </article>
  </section>
  <section class="grid g2 view">
    <div class="card" style="overflow-x:auto"><h2 style="margin-bottom:8px">Puzzle levels</h2>
      <table><thead><tr><th>Stage</th><th>Levels</th><th style="text-align:right">Finished</th></tr></thead><tbody>
      ${LV_STAGES.map(([n,a,b])=>{const d=Object.keys(lvState().done).filter(k=>+k>=a&&+k<=b).length;return `<tr><td>${n}</td><td class="li-m">${a}–${b}</td><td class="num">${d}/${b-a+1}</td></tr>`}).join("")}
      </tbody></table></div>
    ${basicsCard()}
    ${PR?`<div class="card" style="overflow-x:auto"><h2 style="margin-bottom:8px">Practice</h2>
      <table><thead><tr><th>Topic group</th><th style="text-align:right">Done</th></tr></thead><tbody>
      ${PR_SEC_ORDER.map(sid=>{const ts=PR.topics.filter(t=>t.section===sid);return `<tr><td>${esc(PR.sections[sid].title)}</td><td class="num">${ts.reduce((a,t)=>a+prDone(t),0)}/${ts.reduce((a,t)=>a+t.chapters.length,0)}</td></tr>`}).join("")}
      </tbody></table></div>`:""}
  </section>
  <section class="view">${mkCard(S.mk,"",true)}</section>
  ${S.tests.length?`<section class="card view" style="overflow-x:auto"><h2 style="margin-bottom:8px">Test history</h2><table><thead><tr><th>Date</th><th style="text-align:right">Score</th></tr></thead><tbody>
    ${S.tests.slice().reverse().map(t=>`<tr><td>${new Date(t.at).toLocaleString()}</td><td class="num">${t.score}/${testTotal(t)}${t.tier!=null?` · ${TIERS[t.tier]}`:""}</td></tr>`).join("")}</tbody></table></section>`:""}
  <section class="row view" style="justify-content:flex-end"><button class="btn ghost sm" id="resetAll">Reset all progress</button></section>`;
}
function afterProgress(){if(AUTH.state==="in"&&AUTH.user&&AUTH.user.role==="teacher")return afterProgressTeacher();if(isParent())return afterProgressParent();if(!PR)prLoad().then(()=>{if(route()==="progress")render()}).catch(()=>{});let armed=false;$("#resetAll").onclick=e=>{if(!armed){armed=true;e.target.textContent="Tap again to erase everything";return}
  S={puzzles:{},tests:[],days:{},practice:{},liveToken:S.liveToken,liveUser:S.liveUser,owner:S.owner};save();PZ=null;toast("Progress reset");render()}}

/* ---------- Sign-in and live classes (talk to the site's /api) ---------- */
let AUTH={state:S.liveToken?"check":"out",user:null,msg:""};
let LV={classes:null,users:null,accounts:null,recs:{},player:null,recReady:true,tab:"classes",batch:"",q:""};
function resetLive(){LV={classes:null,users:null,accounts:null,recs:{},player:null,recReady:true,tab:"classes",batch:"",q:""}}
/* Same GET asked again within a few seconds (several screens drawing at once): share one request. */
const LIVE_GETS=new Map();
function liveApi(path,opts={}){
  if(opts.method&&opts.method!=="GET"){LIVE_GETS.clear();return liveApi0(path,opts)}
  const k=path+"|"+S.liveToken,hit=LIVE_GETS.get(k);
  if(hit&&Date.now()-hit.at<4000)return hit.p;
  const p=liveApi0(path,opts);LIVE_GETS.set(k,{p,at:Date.now()});p.catch(()=>LIVE_GETS.delete(k));
  return p;
}
async function liveApi0(path,opts={}){
  let r;
  const token=S.liveToken,body=opts.body?JSON.stringify(opts.body):undefined;
  try{r=await fetch("/api"+path,{method:opts.method||"GET",headers:Object.assign({"Content-Type":"application/json"},token?{Authorization:"Bearer "+token}:{}),body,keepalive:!!opts.keepalive&&(!body||new TextEncoder().encode(body).length<60000)})}
  catch(e){throw Object.assign(new Error("offline"),{code:"offline"})}
  let j=null;try{j=await r.json()}catch(e){}
  if(!r.ok||!j){
    const err=Object.assign(new Error((j&&j.error)||"Something went wrong. Please try again."),{code:(j&&j.code)||(r.status===404?"offline":""),status:r.status});
    if(err.code==="signin"&&AUTH.state==="in"&&token===S.liveToken){S.liveToken="";S.liveUser=null;save();AUTH={state:"out",user:null,msg:err.message};resetLive();setTimeout(render,0)}
    throw err;
  }
  return j;
}
// "in 2 hours", "tomorrow", "in 3 days": how long until a class starts
const inText=iso=>{const m=Math.round((new Date(iso)-Date.now())/60000);if(m<=0)return "starting now";if(m<60)return `in ${m} min`;const h=Math.round(m/60);if(h<24)return `in ${h} hour${h===1?"":"s"}`;const d=Math.round(h/24);return d===1?"tomorrow":`in ${d} days`};
const whenText=iso=>new Date(iso).toLocaleString([], {weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"});
const durText=s=>s>=3600?`${Math.floor(s/3600)} hr ${Math.round(s%3600/60)} min`:`${Math.max(1,Math.round(s/60))} min`;
const ROLE_NAME={teacher:"Teacher",student:"Student",parent:"Parent",demo:"Demo login"};
const isDemo=()=>AUTH&&AUTH.state==="in"&&AUTH.user&&AUTH.user.role==="demo";

async function authCheck(){
  AUTH.state="check";render();
  if(!S.liveToken){AUTH={state:"out",user:null,msg:""};return render()}
  // Signed in before on this device: show the app straight away, then confirm with the server once.
  const token=S.liveToken,cached=S.liveUser&&S.liveUser.username?S.liveUser:null;
  if(cached){AUTH={state:"in",user:cached,msg:""};render()}
  try{const u=(await liveApi("/me")).user;if(token!==S.liveToken)return;const changed=!cached||JSON.stringify(u)!==JSON.stringify(cached);
    S.liveUser=u;save();AUTH={state:"in",user:u,msg:""};progPull();if(changed)render()}
  catch(e){
    if(token!==S.liveToken)return;
    if(e.code==="signin"||e.status===401){S.liveToken="";S.liveUser=null;save();AUTH={state:"out",user:null,msg:""};render()}
    else if(!cached){AUTH={state:"error",user:null,msg:e.code==="offline"?"We can't reach the Chess Sathi server right now. Check your internet and try again.":e.message};render()}
    // offline with a saved user: keep using the app; live classes will show their own message
  }
}
/* ---------- Progress sync (students) ----------
   Progress lives in this browser (S) and is copied to the server a few seconds after any change,
   so the teacher can see it and it follows the student to another phone or computer. */
const PROG_KEYS=["puzzles","tests","practice","days","lv","pr","pm","sc","p0","mk"];
let progT=null,progBusy=false,progRevision=null,progLoaded=false;
const isStudent=()=>AUTH&&AUTH.state==="in"&&AUTH.user&&AUTH.user.role==="student";
function progQueue(){if(!isStudent()||S.owner!==AUTH.user.username)return;clearTimeout(progT);progT=setTimeout(progPush,3000)}
function progState(){const o={};PROG_KEYS.forEach(k=>{if(S[k]!==undefined)o[k]=S[k]});return o}
// Compact list of level puzzles for the teacher: [level,"3"] = finished with 3 stars, [level,"oso--"] = in progress (o first try, s with help, - not yet)
function lvSummary(){const st=lvState(),o=[],top=Math.min(st.unlocked||1,LVD?LVD.length:115);
  for(let l=1;l<=top;l++){const d=st.done&&st.done[l],pt=st.part&&st.part[l];
    if(d)o.push([l,String(Math.max(1,d.stars||1))]);
    else if(pt){const cells=LVD?.[l-1]?lvPart(l):Array.isArray(pt)?pt:[];if(cells.some(Boolean))o.push([l,cells.map(x=>x==="ok"?"o":x?"s":"-").join("")])}}
  return o}
function basicsSummary(){const p=p0(),pc=p.pieces||{},st=x=>(x&&x.stars)||0;
  return {learn:p.learn?1:0,name:st(p.name),find:st(p.find),timed:(p.timed&&p.timed.best)||0,pieces:PB_P.map(x=>st(pc[x.t])),
    lv:PB_P.reduce((a,x)=>a+(((pc[x.t]||{}).lv)||[]).reduce((u,v)=>u+(v||0),0),0),rules:PB_R.filter(r=>(p.rules||{})[r.k]).length,rpz:PB_S.filter(x=>(p.rpz||{})[x.id]).length,pname:st(p.pname)}}
function progSummary(){const xp=totalXP(),st=lvState(),done=Object.values(st.done||{}),last=S.tests[S.tests.length-1];
  const days=Object.keys(S.days||{}).filter(k=>S.days[k]>0).sort();
  return {xp,rank:rankOf(xp).cur.n,streak:streak(),todayXP:todayXP(),week:week().map(w=>w.xp),
    puzzlesSolved:lvSolvedCount(),puzzleLevel:st.unlocked,levelsDone:done.length,levelsTotal:LVD?LVD.length:115,stars:done.reduce((a,d)=>a+(d.stars||0),0),
    classicSolved:Object.values(S.puzzles||{}).filter(Boolean).length,insight:pmSummary(),lvs:lvSummary(),bs:basicsSummary(),mk:S.mk||null,
    practiceSolved:Object.keys(S.practice||{}).length,practiceTotal:PR?PR.topics.reduce((a,t)=>a+t.chapters.length,0):382+BASICS_PRACTICE.chapters.length,
    tests:S.tests.length,bestTest:bestTest(),lastTest:last?{score:last.score,total:testTotal(last),tier:last.tier!=null?TIERS[last.tier]:"",at:last.at||""}:null,
    lastActive:days[days.length-1]||"",daysActive:days.length,puzzleRating:prState().r,ratedPuzzles:prState().n}}
async function progPush(){
  clearTimeout(progT);progT=null;
  if(!isStudent()||S.owner!==AUTH.user.username)return;
  if(progBusy){progT=setTimeout(progPush,1000);return}
  const token=S.liveToken;
  if(!progLoaded){await progPull();return}
  progBusy=true;
  try{
    const r=await liveApi("/progress",{method:"POST",keepalive:true,body:{state:progState(),summary:progSummary(),resetAck:S.resetAck||0,revision:progRevision}});
    if(token===S.liveToken)progRevision=r.revision;
  }catch(e){
    if(token!==S.liveToken)return;
    if(e.code==="reset"||e.code==="progress-conflict"){progLoaded=false;await progPull(true)}
    else if(e.code==="offline"||e.status>=500)progT=setTimeout(progPush,15000);
  }finally{progBusy=false}
}
// After a student signs in: bring in their saved progress. A different student's leftovers on this device are cleared first.
async function progPull(afterConflict=false){if(!isStudent())return;const me=AUTH.user.username,token=S.liveToken;
  progLoaded=false;
  if(S.owner!==me){
    if(S.owner){
      try{localStorage.setItem(KEY+".progress:"+S.owner,JSON.stringify({...progState(),atq:S.atq,dr:S.dr,resetAck:S.resetAck}))}catch(e){}
      PROG_KEYS.forEach(k=>delete S[k]);S.puzzles={};S.tests=[];S.practice={};S.atq=[];S.dr=null;S.resetAck=0;
      DRILL=null;LVS=null;AT=null;ATP=null;TT=null;PRS=null;BAS.tok++;BAS.mode="menu";basStop();resetDoctor();
    }
    try{
      const stored=localStorage.getItem(KEY+".progress:"+me);
      if(stored){Object.assign(S,JSON.parse(stored));localStorage.removeItem(KEY+".progress:"+me)}
    }catch(e){}
    S.owner=me;save();
  }
  let server=null,reset=0;try{const [j]=await Promise.all([liveApi("/progress"),lvLoad().catch(()=>null)]);server=j.progress;reset=j.reset||0}catch(e){if(token===S.liveToken)progT=setTimeout(progPush,15000);return}
  if(token!==S.liveToken||!isStudent())return;
  // A parent or the teacher erased this child's data: clear what is on this phone too (once), so it cannot come back
  if(reset>(S.resetAck||0)){PROG_KEYS.forEach(k=>delete S[k]);S.puzzles={};S.tests=[];S.practice={};S.atq=[];S.dr=null;DRILL=null;LVS=null;AT=null;ATP=null;resetDoctor();S.resetAck=reset;S.owner=me}
  const local=progState();
  progRevision=server?.revision??server?.at??null;progLoaded=true;
  const merged=mergeProgress(local,server?.state,LVD);
  Object.assign(S,merged);save();
  if(afterConflict&&JSON.stringify(merged)===JSON.stringify(server?.state)){clearTimeout(progT);progT=null}
  render()}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&progT)progPush()});
window.addEventListener("online",()=>{if(isStudent())progPush()});
// Teacher: everyone's progress for the Progress tab.
let TPROG={state:"idle",list:[],batch:"all",open:null};
async function loadTeacherProgress(){TPROG.state="loading";try{TPROG.list=(await liveApi("/progress")).students||[];TPROG.state="ok"}catch(e){TPROG.state="err";TPROG.msg=e.message}if(route()==="progress")render()}
function signOut(){if(progT&&progLoaded)progPush();clearTimeout(progT);progT=null;progLoaded=false;progRevision=null;TPROG={state:"idle",list:[],batch:"all",open:null};TR={state:"idle",data:null,msg:"",tab:"mine",adding:false,askDel:null,emailEdit:false,busy:false};PAR={state:"idle",data:null,msg:"",ask:false};AUTH={state:"out",user:null,msg:""};S.liveToken="";S.liveUser=null;resetDoctor();save();resetLive();location.hash="#home";render()}

function authView(){
  if(AUTH.state==="check")return `<section class="login"><div class="card login-card stack" style="text-align:center"><div class="spin" aria-hidden="true"></div><p class="li-m" role="status">Opening Chess Sathi…</p></div></section>`;
  if(AUTH.state==="error")return `<section class="login"><div class="card login-card stack"><h2>Can't open the app</h2><p class="li-m">${esc(AUTH.msg)}</p><button class="btn" id="lgRetry">Try again</button></div></section>`;
  return `<section class="login view">
    <div class="login-art" aria-hidden="true">
      <div class="login-glyph">♞</div>
      <h1>Learn chess the easy way.</h1>
      <ul><li>Puzzles from easy to hard</li><li>Openings explained move by move</li><li>Live classes with your teacher</li></ul>
    </div>
    <form class="card login-card stack" id="loginForm" novalidate>
      <svg width="40" height="40" viewBox="0 0 28 28" aria-hidden="true"><defs><linearGradient id="cs-g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E5525B"/><stop offset="1" stop-color="#B3202B"/></linearGradient></defs><rect width="28" height="28" rx="7" fill="url(#cs-g2)"/><g fill="#fff"><circle cx="14" cy="8.5" r="3.7"/><rect x="9.7" y="11.9" width="8.6" height="2.2" rx="1.1"/><path d="M11.4 13h5.2c.2 3.6 1.2 5.9 2.9 7.9h-11c1.7-2 2.7-4.3 2.9-7.9z"/><rect x="7" y="20.2" width="14" height="3" rx="1.5"/></g></svg>
      <div><h2>Sign in to Chess Sathi</h2></div>
      ${AUTH.msg?`<div class="feedback no" role="alert">${esc(AUTH.msg)}</div>`:""}
      <label class="fld"><span>Username</span><input id="lgUser" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" required></label>
      <label class="fld"><span>Password</span><span class="pwrow"><input id="lgPw" type="password" autocomplete="current-password" required><button type="button" class="pwtog" id="lgShow" aria-pressed="false">Show</button></span></label>
      <div class="feedback no" id="lgMsg" role="alert" hidden></div>
      <button class="btn" type="submit" id="lgGo">Sign in</button>
      <p class="li-m">Forgot your password? Ask your teacher.</p>
    </form></section>`;
}
function bindAuth(){
  const retry=$("#lgRetry");if(retry)retry.onclick=authCheck;
  const f=$("#loginForm");if(!f)return;
  const u=$("#lgUser");u.focus();
  $("#lgShow").onclick=e=>{const p=$("#lgPw"),show=p.type==="password";p.type=show?"text":"password";e.currentTarget.textContent=show?"Hide":"Show";e.currentTarget.setAttribute("aria-pressed",show)};
  f.onsubmit=async e=>{e.preventDefault();const m=$("#lgMsg"),b=$("#lgGo");m.hidden=true;
    if(!u.value.trim()||!$("#lgPw").value){m.textContent="Please enter your username and password.";m.hidden=false;return}
    b.disabled=true;b.textContent="Signing in…";
    try{const r=await liveApi("/login",{method:"POST",body:{username:u.value,password:$("#lgPw").value}});S.liveToken=r.token;S.liveUser=r.user;AUTH={state:"in",user:r.user,msg:""};save();progPull();resetLive();location.hash="#home";render()}
    catch(err){m.textContent=err.code==="offline"?"We can't reach the Chess Sathi server. Check your internet.":err.code==="setup"?"The website is not set up yet. Please tell your teacher.":err.message;m.hidden=false;b.disabled=false;b.textContent="Sign in"}};
}
function renderWho(){
  const w=$("#who");if(!w)return;const u=AUTH.state==="in"&&AUTH.user;
  if(!u){w.innerHTML="";return}
  w.innerHTML=`<button class="chipbtn" id="whoBtn" aria-haspopup="menu" aria-expanded="false"><span class="avatar" aria-hidden="true">${esc(u.name.trim()[0]||"?").toUpperCase()}</span><span class="whoname">${esc(u.name.split(" ")[0])}</span></button>
    <div class="menu" id="whoMenu" role="menu" hidden><div class="menu-h"><b>${esc(u.name)}</b><span class="li-m">${[ROLE_NAME[u.role]!==u.name?ROLE_NAME[u.role]:"",u.batchName?esc(u.batchName):"",u.username?"@"+esc(u.username):""].filter(Boolean).join(" · ")}</span></div>
    <div class="menu-theme" role="group" aria-label="Theme"><span class="li-m">Theme</span><div class="seg">${[["auto","Auto"],["light","Light"],["dark","Dark"]].map(([k,l])=>`<button type="button" data-theme-pick="${k}" aria-pressed="${themeGet()===k}">${l}</button>`).join("")}</div></div>
    ${u.role==="teacher"||u.role==="demo"?"":`<button role="menuitem" id="whoPw">Change password</button>`}<button role="menuitem" id="whoLic">Licences and source code</button><button role="menuitem" id="whoOut">Sign out</button></div>`;
  const btn=$("#whoBtn"),menu=$("#whoMenu");
  btn.onclick=e=>{e.stopPropagation();menu.hidden=!menu.hidden;btn.setAttribute("aria-expanded",!menu.hidden)};
  $("#whoOut").onclick=signOut;$("#whoLic").onclick=()=>window.open("/about/licenses.html","_blank","noopener");
  menu.onclick=e=>e.stopPropagation();
  menu.querySelectorAll("[data-theme-pick]").forEach(b=>b.onclick=()=>{themeSet(b.dataset.themePick);menu.querySelectorAll("[data-theme-pick]").forEach(x=>x.setAttribute("aria-pressed",x===b))});
  const pw=$("#whoPw");if(pw)pw.onclick=()=>{menu.hidden=true;openPwDialog()};
}
document.addEventListener("click",()=>{const m=$("#whoMenu");if(m&&!m.hidden){m.hidden=true;const b=$("#whoBtn");b&&b.setAttribute("aria-expanded","false")}});
/* Teacher: set a student's password to one you choose, or leave it empty to get a random one. */
function openResetDialog(username,root){
  const d=document.createElement("div");d.className="overlay";
  d.innerHTML=`<form class="card stack dialog" role="dialog" aria-modal="true" aria-label="New password"><h2>New password</h2>
    <p class="li-m">For <b>${esc(username)}</b>. Type the password you want (6 or more characters), or leave it empty and Chess Sathi will make one.</p>
    <label class="fld"><span>Password</span><input id="rsPw" type="text" autocomplete="off" minlength="6" maxlength="40" placeholder="Leave empty for a random one"></label>
    <p class="feedback no" id="rsMsg" role="alert" hidden></p>
    <div class="row"><button class="btn" type="submit">Save password</button><button class="btn ghost" type="button" id="rsCancel">Cancel</button></div></form>`;
  document.body.appendChild(d);$("#rsPw").focus();
  const close=()=>d.remove();$("#rsCancel").onclick=close;d.onclick=e=>{if(e.target===d)close()};d.onkeydown=e=>{if(e.key==="Escape")close()};
  d.querySelector("form").onsubmit=async e=>{e.preventDefault();const m=$("#rsMsg");m.hidden=true;
    try{LV.accounts=[await liveApi("/users",{method:"POST",body:{action:"reset",username,password:$("#rsPw").value}})];close();liveHome(root);window.scrollTo(0,0)}
    catch(err){m.textContent=err.message;m.hidden=false}};
}
function openPwDialog(){
  const d=document.createElement("div");d.className="overlay";
  d.innerHTML=`<form class="card stack dialog" role="dialog" aria-modal="true" aria-label="Change password"><h2>Change password</h2>
    <label class="fld"><span>Current password</span><input id="pwOld" type="password" autocomplete="current-password" required></label>
    <label class="fld"><span>New password (6 or more characters)</span><input id="pwNew" type="password" autocomplete="new-password" minlength="6" required></label>
    <p class="feedback no" id="pwMsg" role="alert" hidden></p>
    <div class="row"><button class="btn" type="submit">Save</button><button class="btn ghost" type="button" id="pwCancel">Cancel</button></div></form>`;
  document.body.appendChild(d);$("#pwOld").focus();
  const close=()=>d.remove();$("#pwCancel").onclick=close;d.onclick=e=>{if(e.target===d)close()};
  d.onkeydown=e=>{if(e.key==="Escape")close()};
  d.querySelector("form").onsubmit=async e=>{e.preventDefault();const m=$("#pwMsg");m.hidden=true;
    try{const result=await liveApi("/password",{method:"POST",body:{oldPassword:$("#pwOld").value,newPassword:$("#pwNew").value}});S.liveToken=result.token;save();close();toast("Password changed")}
    catch(err){m.textContent=err.message;m.hidden=false}};
}

/* ----- Live page ----- */
function vLive(){const u=AUTH.user;if(!u)return `<section class="stack view"><div class="eyebrow">Live classes</div><h1>Coming soon</h1><p class="li-m">Live classes and sign-in are not switched on yet. Puzzles, practice and the test all work.</p></section><div id="liveRoot"></div>`;return `<section class="stack view"><div class="eyebrow">Live classes</div><h1>${u.role==="teacher"?"Your classroom":u.role==="parent"?`${esc(u.name)}'s classes`:`Hi ${esc(u.name.split(" ")[0])}!`}</h1></section><div id="liveRoot" class="stack"><p class="li-m">Loading…</p></div>`}
/* When a Join button is on screen, fetch the classroom's code in the background so the class opens fast. */
function prefetchClass(){
  if(prefetchClass.done)return;prefetchClass.done=1;
  const go=()=>fetch("/class.html").then(r=>r.text()).then(t=>{(t.match(/\/assets\/[^"']+\.(?:js|css)/g)||[]).forEach(u=>{const l=document.createElement("link");l.rel="prefetch";l.href=u;document.head.appendChild(l)})}).catch(()=>{prefetchClass.done=0});
  if(window.requestIdleCallback)requestIdleCallback(go,{timeout:4000});else setTimeout(go,1500);
}
async function afterLive(){
  if(!AUTH.user)return;
  const root=$("#liveRoot"),teacher=AUTH.user.role==="teacher";
  try{
    // Both lists load at the same time.
    const [cr,ur]=await Promise.all([LV.classes?null:liveApi("/classes"),teacher&&!LV.users?liveApi("/users"):null]);
    if(cr){LV.classes=cr.classes;LV.recReady=cr.recordingReady}
    if(ur)LV.users=ur.users;
  }catch(e){if(e.code==="signin"||route()!=="live")return;return liveProblem(root,e)}
  if(route()!=="live"||!$("#liveRoot"))return;
  liveHome($("#liveRoot"));
}
function liveProblem(root,e){
  const msg=e.code==="offline"?"Live classes need the Chess Sathi server. Check your internet and try again.":e.code==="setup"?(AUTH.user.role==="teacher"?e.message+". See SETUP.md to finish the setup.":"Live classes are not switched on yet. Please ask your teacher."):e.message;
  root.innerHTML=`<div class="card stack"><h2>Live classes aren't available right now</h2><p class="li-m">${esc(msg)}</p><div class="row"><button class="btn ghost" id="lvRetry">Try again</button></div></div>`;
  $("#lvRetry").onclick=()=>{LV.classes=null;LV.users=null;render()};
}
const waText=a=>a.role==="parent"?`Chess Sathi parent login for ${a.name}\nWebsite: ${location.origin}\nUsername: ${a.username}\nPassword: ${a.password}\nSign in to see ${a.name.split(" ")[0]}'s progress, streak and what to practise. Only you and the teacher can see it.`:a.role==="demo"?`Join our free Chess Sathi demo class\nWebsite: ${location.origin}\nUsername: ${a.username}\nPassword: ${a.password}\nSign in, open Live, and press Join when the class is live.`:`Chess Sathi login\nWebsite: ${location.origin}\nUsername: ${a.username}\nPassword: ${a.password}`;
function classCard(c,u){
  const teacher=u.role==="teacher",parent=u.role==="parent";
  const state=c.live?`<span class="pill live">● Live now</span>`:c.ended?`<span class="pill">Finished</span>`:`<span class="pill level">Upcoming</span>`;
  if(!parent&&(c.live||!c.ended))prefetchClass();
  const join=parent||c.closed?"":(c.live||!c.ended||teacher)?`<a class="btn ${c.live||(teacher&&!c.ended)?"":"ghost"}" href="/class.html?c=${encodeURIComponent(c.id)}">${teacher?(c.live?"Rejoin class":c.ended?"Open classroom":"Start class"):(c.live?"Join now":"Enter classroom")}</a>`:"";
  const recs=LV.recs[c.id],attendance=LV.attendance?.[c.id];
  return `<div class="card stack classcard" data-class="${esc(c.id)}">
    <div class="row">${state}<span class="pill">${esc(c.batchName||c.batch)}</span><span class="pill mono">${c.durationMin} min</span>${c.series?`<span class="pill">Week ${c.series.position} of ${c.series.total}</span>`:""}${c.attended?`<span class="pill">Attended</span>`:""}</div>
    <h2>${esc(c.title)}</h2><p class="li-m">${esc(whenText(c.startsAt))}${c.live||c.ended?"":` · <b class="soon">${esc(inText(c.startsAt))}</b>`}</p>
    <div class="row">${join}${LV.recReady&&new Date(c.startsAt)<=Date.now()?`<button class="btn ghost" data-recs="${esc(c.id)}">${recs?"Refresh recordings":"Show recordings"}</button>`:""}${teacher?`${c.live||c.ended?`<button class="btn ghost" data-attendance="${esc(c.id)}">${attendance?"Refresh attendance":"Show attendance"}</button>`:""}${!c.ended?`<button class="btn ghost" data-invite="${esc(c.id)}">Copy trial invite</button>`:""}${!c.ended&&!c.live?`<button class="btn ghost" data-edit-class="${esc(c.id)}">Reschedule</button>`:""}<button class="btn ghost" data-del="${esc(c.id)}">Delete</button>`:""}</div>
    ${attendance?.error?`<p role="alert">${esc(attendance.error)}</p>`:attendance?.list?.length?`<ul class="stack" aria-label="Class attendance">${attendance.list.map(s=>`<li>${esc(s.name)} · ${s.attendedAt?"Attended":"No attendance recorded"}</li>`).join("")}</ul>`:attendance?`<p class="li-m">No students are in this batch.</p>`:""}
    ${recs?(recs.error?`<p class="feedback no">${esc(recs.error)}</p>`:recs.list.length?`<ul class="reclist">${recs.list.map(r=>`<li><button data-play="${esc(c.id)}|${esc(r.id)}">▶ Recording${recs.list.length>1?` part ${r.part}`:""} <span class="li-m">${durText(r.durationSec)}</span></button></li>`).join("")}</ul>`:`<p class="li-m">No recording yet. It appears a few minutes after the class ends.</p>`):""}
    ${LV.player&&LV.player.classId===c.id?`<video class="recvideo" controls autoplay playsinline src="${esc(LV.player.url)}"></video>`:""}
  </div>`;
}
function accountCard(a){return `<div class="acct"><div><b>${esc(a.name)}</b> <span class="pill">${ROLE_NAME[a.role]}</span></div>
  <div class="acct-cred"><span class="li-m">Username</span><code>${esc(a.username)}</code><span class="li-m">Password</span><code>${esc(a.password)}</code></div>
  ${a.role==="demo"?`<p class="li-m">Share this with trial students. It only opens live classes for “${esc(a.batch||"")}”; everything else is locked. Many people can use it at the same time.</p>`:""}
  <button class="btn ghost" type="button" data-copy="${esc(waText(a))}">Copy message for WhatsApp</button></div>`}
function liveHome(root){
  const u=AUTH.user,teacher=u.role==="teacher",cs=LV.classes||[],users=LV.users||[];
  const now=cs.filter(c=>c.live),next=cs.filter(c=>!c.live&&!c.ended).reverse(),past=cs.filter(c=>!c.live&&c.ended);
  const group=(t,list,empty)=>`<section class="stack"><h2>${t}</h2>${list.length?`<div class="grid g2">${list.map(c=>classCard(c,u)).join("")}</div>`:`<p class="li-m">${empty}</p>`}</section>`;
  const batches=[...new Set([...cs.map(c=>c.batchName||c.batch),...users.map(x=>x.batchName||x.batch)].filter(Boolean))];
  const lists=`${now.length?group("Live now",now,""):""}
  ${group("Upcoming classes",next,teacher?"No classes scheduled. Add one below.":"No upcoming classes yet. Your teacher will add them here.")}`;
  const pastG=group(teacher||!LV.recReady?"Past classes":"Past classes and recordings",past,teacher||!LV.recReady?"Finished classes will show up here.":"Finished classes and their recordings will show up here.");
  if(!teacher){
    root.innerHTML=`<div class="row" style="justify-content:space-between"><p class="li-m">${u.role==="parent"?`Parent view. You can see the schedule and watch recordings of ${esc(u.name)}'s classes.`:(u.role==="demo"?`Demo login. Join the class when it is live.`:`Your batch: <b>${esc(u.batchName||u.batch)}</b>. Press Join when your class is live.`)}</p>
      <button class="btn ghost sm" id="lvRefresh">Refresh</button></div>${lists}${pastG}`;
  }else{
    const tab=LV.tab,bf=LV.batch&&batches.includes(LV.batch)?LV.batch:"",shown=users.filter(x=>!bf||(x.batchName||x.batch)===bf);
    root.innerHTML=`
  <div class="adm-kpis">
    <div class="kpi"><b>${users.length}</b><span>Student${users.length===1?"":"s"}</span></div>
    <div class="kpi"><b>${batches.length}</b><span>Batch${batches.length===1?"":"es"}</span></div>
    <div class="kpi"><b>${next.length}</b><span>Upcoming class${next.length===1?"":"es"}</span></div>
    <div class="kpi${now.length?" hot":""}"><b>${now.length}</b><span>Live now</span></div>
  </div>
  <div class="row" style="justify-content:space-between">
    <div class="seg adm-tabs" role="tablist">${[["classes","Classes"],["students","Students"],["assignments","Assignments"],["share","Share & backup"]].map(([k,t])=>`<button role="tab" aria-selected="${tab===k}" data-tab="${k}">${t}</button>`).join("")}</div>
    <button class="btn ghost sm" id="lvRefresh">Refresh</button></div>
  <datalist id="lvBatches">${batches.map(b=>`<option value="${esc(b)}">`).join("")}</datalist>
  ${tab==="classes"?`${!LV.recReady?`<p class="li-m">Recording is off for now, so classes are not saved to watch later. Live classes work normally.</p>`:""}
  ${lists}
  <form class="card stack adm-form" id="lvNew"><h2>${LV.edit?"Reschedule class":"Schedule a class"}</h2>
    <div class="adm-fields"><label class="fld"><span>Class title</span><input id="lvTitle" placeholder="Knight forks practice" value="${esc(LV.edit?.title||"")}" required maxlength="80"></label>
    <label class="fld"><span>Batch</span><input id="lvBatch" placeholder="Beginners Saturday" value="${esc(LV.edit?.batchName||"")}" required maxlength="40" list="lvBatches"></label>
    <label class="fld"><span>Date and time</span><input id="lvAt" type="datetime-local" required></label>
    <label class="fld"><span>Minutes</span><input id="lvDur" type="number" min="15" max="240" value="${LV.edit?.durationMin||60}" required></label></div>
    ${!LV.edit?`<label class="fld"><span>Repeat</span><select id="lvRepeat"><option value="1">Once</option>${[2,3,4,6,8,10,12].map(n=>`<option value="${n}">Weekly for ${n} weeks</option>`).join("")}</select></label><p class="li-m">Repeats keep the same local start time. Each class can be rescheduled separately.</p>`:""}
    <div class="row"><button class="btn" type="submit">${LV.edit?"Save changes":"Add class"}</button>${LV.edit?`<button class="btn ghost" type="button" id="lvEditCancel">Cancel</button>`:""}<p class="li-m" id="lvNewMsg" role="status"></p></div></form>
  ${pastG}`
  :tab==="students"?`
  <form class="card stack adm-form" id="lvInv"><h2>Add a student</h2>
    <div class="adm-fields two"><label class="fld"><span>Student's name</span><input id="lvSName" required maxlength="40" placeholder="Aarav Sharma"></label>
    <label class="fld"><span>Batch</span><input id="lvSBatch" required maxlength="40" list="lvBatches" placeholder="Beginners Saturday"></label></div>
    <label class="fld"><span>Password (optional)</span><input id="lvSPw" type="text" minlength="6" maxlength="40" autocomplete="off" placeholder="Type one for the student, or leave empty to make one"></label>
    <div class="row"><button class="btn" type="submit">Create login</button><p class="li-m" id="lvInvMsg" role="status"></p></div>
    ${LV.accounts?`<div class="stack codes"><b>Save this now. The password is only shown once.</b>${LV.accounts.map(accountCard).join("")}</div>`:""}</form>
  <section class="card stack"><div class="row" style="justify-content:space-between;align-items:center"><h2>Students <span class="li-m">${shown.length}</span></h2>
      ${users.length>5?`<input class="adm-q" id="lvQ" type="search" placeholder="Search name" aria-label="Search students" value="${esc(LV.q)}">`:""}</div>
    ${batches.length>1?`<div class="row chips">${["",...batches].map(b=>`<button class="chip ${bf===b?"on":""}" data-batch="${esc(b)}">${b?esc(b):"All batches"}</button>`).join("")}</div>`:""}
    ${shown.length?`<ul class="adm-list">${shown.map(x=>`<li data-name="${esc(x.name.toLowerCase())}"><span class="adm-av" style="--hue:${[4,28,48,140,172,200,226,262,292,330][[...x.username].reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,0)%10]}">${esc((x.name.trim()[0]||"?").toUpperCase())}</span>
      <div class="adm-who"><b>${esc(x.name)}</b><span class="li-m">${esc(x.username)} · ${esc(x.batchName||x.batch)}${x.role==="parent"?` · Parent of ${esc(((users.find(u=>u.username===x.child)||{}).name)||x.child||"a student")}`:x.role!=="student"?` · ${ROLE_NAME[x.role]}`:""} · ${x.seen?"opened "+esc(seenText(x.seen).replace(/^[TY]/,c=>c.toLowerCase())):"never signed in"}</span></div>
      <div class="acts">${x.role==="student"?`<button class="btn ghost sm" data-parent="${esc(x.username)}">Add parent login</button>`:""}<button class="btn ghost sm" data-reset="${esc(x.username)}">New password</button><button class="btn ghost sm" data-rm="${esc(x.username)}">Remove</button></div></li>`).join("")}</ul>`
    :`<p class="li-m">${users.length?"No students in this batch.":"No students yet. Add the first one above."}</p>`}
    <p class="li-m">To see how each student is doing, open the <a class="link" href="#progress">Progress</a> tab.</p></section>`
  :tab==="assignments"?`
  <form class="card stack adm-form" id="lvAssign"><h2>Assign practice</h2>
    <label class="fld">Title <input name="title" required maxlength="80"></label>
    <label class="fld">Batch <input name="batch" required maxlength="40" list="lvBatches"></label>
    <label class="fld">Due date <input name="due" type="date" required></label>
    <label class="fld">Activity <select name="activity"><option value="basics:first-game">First full game</option><option value="basics:board">Learn the board</option><option value="basics:mate">Find checkmate</option><option value="level">Puzzle level</option><option value="test">Adaptive test</option><optgroup label="Practice positions" id="lvAssignTopics"></optgroup></select></label>
    <label class="fld" id="lvAssignLevel" hidden>Puzzle level <input name="level" type="number" value="1" min="1" max="115"></label>
    <button class="btn" type="submit">Assign to batch</button><p role="status" id="lvAssignMsg"></p>
  </form><div class="stack" id="assignmentList" aria-live="polite"></div>`
  :`
  <section class="card stack"><h2>Trial students</h2><p class="li-m">Use Copy trial invite on an upcoming class. The link is only for that class and expires automatically.</p></section>
  <section class="card stack"><h2>Backup</h2><p class="li-m">Saves a copy of all accounts, classes and student progress to this computer. Do this once a week.</p>
    <div class="row"><button class="btn ghost" type="button" id="lvBackup">Download backup</button></div></section>`}`;
  }
  $("#lvRefresh").onclick=()=>{LV.classes=null;LV.users=null;LV.accounts=null;render()};
  root.querySelectorAll("[data-copy]").forEach(b=>b.onclick=()=>{navigator.clipboard.writeText(b.dataset.copy).then(()=>toast("Copied")).catch(()=>toast("Press and hold to copy"))});
  if(teacher){
    root.querySelectorAll("[data-attendance]").forEach(b=>b.onclick=async()=>{
      const id=b.dataset.attendance,view=LV;b.disabled=true;b.textContent="Loading attendance…";
      try{(view.attendance||={})[id]={list:(await liveApi("/classes?attendance="+encodeURIComponent(id))).attendance}}
      catch(e){(view.attendance||={})[id]={error:e.message}}
      if(LV===view&&root.isConnected)liveHome(root);
    });
    root.querySelectorAll("[data-edit-class]").forEach(b=>b.onclick=()=>{
      LV.edit=cs.find(c=>c.id===b.dataset.editClass);
      liveHome(root);$("#lvTitle")?.focus();
    });
    if($("#lvEditCancel"))$("#lvEditCancel").onclick=()=>{LV.edit=null;liveHome(root)};
    const form=root.querySelector("#lvAssign");
    if(form){
      loadTeacherAssignments(root);
      prLoad().then(()=>{
        if(!form.isConnected)return;
        $("#lvAssignTopics").innerHTML=PR.topics.flatMap(t=>t.chapters.map((c,i)=>`<option value="${esc(t.id+"|"+prKey(t,i))}">${esc(t.title+" — "+c.name)}</option>`)).join("");
      }).catch(()=>{if(form.isConnected)$("#lvAssignMsg").textContent="Practice positions could not load. You can assign Basics or a puzzle level."});
      const activity=form.elements.activity,msg=$("#lvAssignMsg");
      activity.onchange=()=>{$("#lvAssignLevel").hidden=activity.value!=="level"};
      form.onsubmit=async e=>{
        e.preventDefault();const f=form.elements,[topic,target]=activity.value.split("|"),[kind,lesson]=topic.split(":"),submit=form.querySelector("button");
        submit.disabled=true;
        try{await liveApi("/assignments",{method:"POST",body:{title:f.title.value,batch:f.batch.value,due:f.due.value,kind:target?"practice":kind,topic,target:target||lesson,level:+f.level.value}});
          f.title.value="";msg.textContent="Assigned to batch.";loadTeacherAssignments(root)
        }catch(err){msg.textContent=err.message}finally{submit.disabled=false}
      };
    }
    root.querySelectorAll("[data-invite]").forEach(b=>b.onclick=async()=>{
      b.disabled=true;
      try{const {invite}=await liveApi("/classes",{method:"POST",body:{action:"invite",classId:b.dataset.invite}});
        const url=`${location.origin}/class.html?c=${encodeURIComponent(b.dataset.invite)}#invite=${encodeURIComponent(invite)}`;
        try{await navigator.clipboard.writeText(url);toast("Trial invite copied")}catch(e){window.prompt("Copy this trial invite",url)}
      }catch(e){toast(e.message)}finally{b.disabled=false}
    });
    root.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{LV.tab=b.dataset.tab;liveHome(root)});
    root.querySelectorAll("[data-batch]").forEach(b=>b.onclick=()=>{LV.batch=b.dataset.batch;liveHome(root)});
    const q=$("#lvQ"),filt=()=>{const v=(LV.q||"").toLowerCase().trim();root.querySelectorAll(".adm-list li").forEach(li=>li.hidden=!!v&&!li.dataset.name.includes(v))};
    if(q){q.oninput=()=>{LV.q=q.value;filt()};filt()}
    const at=$("#lvAt");if(at&&!at.value){const d=LV.edit?new Date(LV.edit.startsAt):new Date(Date.now()+3600000);if(!LV.edit)d.setMinutes(0,0,0);at.value=new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}
    if($("#lvNew"))$("#lvNew").onsubmit=async e=>{
      e.preventDefault();const m=$("#lvNewMsg"),submit=e.currentTarget.querySelector('[type="submit"]');m.textContent="Saving…";submit.disabled=true;
      try{
        const edit=LV.edit,start=new Date($("#lvAt").value),repeat=+($("#lvRepeat")?.value||1);
        const body={title:$("#lvTitle").value,batch:$("#lvBatch").value,startsAt:start.toISOString(),durationMin:+$("#lvDur").value};
        if(edit){body.action="edit";body.classId=edit.id}
        else if(repeat>1){
          body.schedule=Array.from({length:repeat},(_,i)=>{const time=new Date(start);time.setDate(start.getDate()+i*7);return time.toISOString()});
          const signature=JSON.stringify(body);
          if(LV.seriesRequest?.signature!==signature)LV.seriesRequest={signature,id:crypto.randomUUID()};
          body.requestId=LV.seriesRequest.id;
        }
        const result=await liveApi("/classes",{method:"POST",body});
        const classes=result.classes||[result.class],ids=new Set(classes.map(c=>c.id));
        LV.classes=[...classes.map(c=>({...c,live:false,ended:Date.now()>Date.parse(c.startsAt)+(c.durationMin+30)*60000})),
          ...(LV.classes||[]).filter(c=>!ids.has(c.id))].sort((a,b)=>Date.parse(b.startsAt)-Date.parse(a.startsAt));
        LV.edit=null;LV.seriesRequest=null;toast(edit?"Class rescheduled":classes.length>1?`${classes.length} classes scheduled`:"Class added");render();
      }catch(err){m.textContent=err.message}finally{submit.disabled=false}
    };
    if($("#lvInv"))$("#lvInv").onsubmit=async e=>{e.preventDefault();const m=$("#lvInvMsg");m.textContent="Creating…";
      try{LV.accounts=(await liveApi("/users",{method:"POST",body:{name:$("#lvSName").value,batch:$("#lvSBatch").value,password:$("#lvSPw").value,withParent:false}})).accounts;LV.users=[...(LV.users||[]),...LV.accounts.map(a=>({username:a.username,name:a.name,role:a.role,batch:(a.batch||"").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,""),batchName:a.batch}))];render()}catch(err){m.textContent=err.message}};
    if($("#lvBackup"))$("#lvBackup").onclick=async e=>{const b=e.currentTarget,t=b.textContent;b.disabled=true;b.textContent="Preparing…";
      try{const data=await liveApi("/backup"),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,1)],{type:"application/json"}));
        const a=document.createElement("a");a.href=url;a.download=`chess-sathi-backup-${dayKey()}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);toast("Backup saved to your Downloads")}
      catch(err){toast(err.message)}finally{b.disabled=false;b.textContent=t}};
    root.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{if(b.dataset.armed!=="1"){b.dataset.armed="1";b.textContent="Tap again to delete";return}
      try{await liveApi("/classes?id="+encodeURIComponent(b.dataset.del),{method:"DELETE"});LV.classes=(LV.classes||[]).filter(c=>c.id!==b.dataset.del);toast("Class deleted");render()}catch(err){toast(err.message)}});
    root.querySelectorAll("[data-parent]").forEach(b=>b.onclick=async()=>{b.disabled=true;b.textContent="Adding…";
      try{const a=(await liveApi("/users",{method:"POST",body:{action:"addParent",username:b.dataset.parent}})).accounts;LV.accounts=a;LV.users=[...(LV.users||[]),...a.map(x=>({username:x.username,name:x.name,role:x.role,child:x.child,batch:(x.batch||"").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,""),batchName:x.batch}))];liveHome(root);window.scrollTo(0,0)}catch(err){toast(err.message);b.disabled=false;b.textContent="Add parent login"}});
    root.querySelectorAll("[data-reset]").forEach(b=>b.onclick=()=>openResetDialog(b.dataset.reset,root))
    root.querySelectorAll("[data-rm]").forEach(b=>b.onclick=async()=>{if(b.dataset.armed!=="1"){b.dataset.armed="1";b.textContent="Tap again to remove";return}
      try{await liveApi("/users?username="+encodeURIComponent(b.dataset.rm),{method:"DELETE"});LV.users=(LV.users||[]).filter(u=>u.username!==b.dataset.rm);toast("Account removed");render()}catch(err){toast(err.message)}});
  }
  root.querySelectorAll("[data-recs]").forEach(b=>b.onclick=async()=>{const id=b.dataset.recs;b.textContent="Loading…";
    try{LV.recs[id]={list:(await liveApi("/recordings?classId="+encodeURIComponent(id))).recordings}}catch(err){LV.recs[id]={error:err.message,list:[]}}liveHome(root)});
  root.querySelectorAll("[data-play]").forEach(b=>b.onclick=()=>{const [cid,rid]=b.dataset.play.split("|");const r=(LV.recs[cid]&&LV.recs[cid].list||[]).find(x=>x.id===rid);if(r){LV.player={classId:cid,url:r.url};liveHome(root)}});
}

/* ---------- Router ---------- */
/* ---------- Openings (explained lines are our own; every named line from Lichess chess-openings, CC0) ---------- */
let OPG=null,OPA=null,OPN=null; // explained openings, all named lines, notes by move sequence
const opHq=k=>new URLSearchParams((location.hash.split("?")[1]||"")).get(k);
async function opLoad(all){
  if(!OPG){OPG=await loadCatalog("/openings/guide.json?v=3");
    OPN={};OPG.forEach(o=>o.lines.forEach(l=>l.moves.forEach((m,i)=>{const k=l.moves.slice(0,i+1).join(" ");if(!(k in OPN))OPN[k]=l.notes[i]})))}
  if(all&&!OPA)OPA=(await loadCatalog("/openings/all.json?v=1")).families;
}
const opSide=s=>s==="w"?"White":"Black";
const opMovesText=(ms,n)=>{const a=ms.slice(0,n||ms.length);return a.map((m,i)=>(i%2?"":((i/2+1)+". "))+m).join(" ")+(n&&ms.length>n?" …":"")};
const OP_PIECE={p:"pawn",n:"knight",b:"bishop",r:"rook",q:"queen",k:"king"};
/* A plain description of a move, used when there is no written note for it. */
function opSay(mv,ply){
  const who=mv.color==="w"?"White":"Black",pc=OP_PIECE[mv.piece];let t;
  if(mv.flags.includes("k"))t=`${who} castles on the king side. The king goes to safety and the rook joins the game.`;
  else if(mv.flags.includes("q"))t=`${who} castles on the queen side. The king steps aside and the rook comes to the centre.`;
  else if(mv.captured)t=`${who} takes the ${OP_PIECE[mv.captured]} on ${mv.to} with the ${pc}${mv.flags.includes("e")?" (en passant)":""}.`;
  else if(mv.piece==="p")t=`${who} pushes the ${mv.from[0]}-pawn to ${mv.to}${ply<6&&"de".includes(mv.from[0])?", taking space in the centre":""}.`;
  else{const home=(mv.color==="w"?"1":"8")===mv.from[1];t=`${who} ${home&&"nb".includes(mv.piece)?"develops":"moves"} the ${pc} to ${mv.to}.`}
  if(mv.promotion)t+=` The pawn becomes a ${OP_PIECE[mv.promotion]}.`;
  if(mv.san.includes("#"))t+=" Checkmate!";else if(mv.san.includes("+"))t+=" Check!";
  return t;
}
/* The line being shown: {title, sub, moves, notes, side, guide, family, lines, li} */
let OPL=null,OPI=0,OPT=0,OPFLIP=null,OPJUMP=null,OPRECALL=false;
function opBuild(moves,notes){
  const g=new Chess(),fens=[g.fen()],hi=[null],says=[];
  moves.forEach((m,i)=>{const mv=g.move(m);if(!mv)return;fens.push(g.fen());hi.push([mv.from,mv.to]);
    says.push((notes&&notes[i])||OPN[moves.slice(0,i+1).join(" ")]||opSay(mv,i))});
  return {fens,hi,says};
}
function vOpenings(){
  if(!OPG){opLoad().then(()=>route()==="openings"&&render()).catch(()=>{const a=$("#app");if(a&&route()==="openings")a.innerHTML=`<div class="card"><h2>Couldn't load the openings</h2><p class="li-m">Check your internet and try again.</p></div>`});return skel()}
  const card=o=>`<button class="op-card" data-op="${o.id}"><div class="board op-thumb" data-fen="${esc(opBuild(o.lines[0].moves.slice(0,Math.min(8,o.lines[0].moves.length)),o.lines[0].notes).fens.pop())}" data-flip="${o.side==="b"?1:""}" aria-hidden="true"></div>
    <span class="op-card-t"><b>${esc(o.name)}</b><span class="op-short">${esc(o.short||"")}</span><span class="row" style="gap:6px"><span class="pill level">${o.level}</span><span class="li-m">${o.lines.length} lines</span></span></span></button>`;
  return `<section class="stack view"><div class="eyebrow">Openings</div><h1>Learn the first moves</h1>
    <div class="keypoint op-what"><p><b>What is an opening?</b> It is the first 10 or so moves of a game. Each popular way to start has a name, like a recipe. You don't need to know them all: pick one for White and one for Black, and learn why each move is played.</p><p class="li-m" style="margin-top:6px">New to chess? Start with the traps, then the Italian Game as White, and the Caro-Kann or Scandinavian as Black.</p></div></section>
  <section class="stack view">
    <label class="op-search">${ico("search")}<input id="opQ" type="search" placeholder="Search a name or moves, like Najdorf or e4 c5" autocomplete="off" aria-label="Search openings"></label>
    <div id="opRes"></div>
  </section>
  <section class="stack view" id="opMain">
    <h2>Start here: easy openings and traps</h2><p class="li-m" style="margin-top:-6px">Quick checkmates every beginner should know, and how to stop them.</p><div class="op-grid">${OPG.filter(o=>o.group==="easy").map(card).join("")}</div>
    <h2 style="margin-top:12px">Playing White</h2><p class="li-m" style="margin-top:-6px">You move first. Pick one of these and use it every game.</p><div class="op-grid">${OPG.filter(o=>o.side==="w"&&!o.group).map(card).join("")}</div>
    <h2 style="margin-top:12px">Playing Black, when White starts 1.e4</h2><p class="li-m" style="margin-top:-6px">White moved the king's pawn two squares. Pick one of these answers.</p><div class="op-grid">${OPG.filter(o=>o.side==="b"&&!o.group&&o.lines[0].moves[0]==="e4").map(card).join("")}</div>
    <h2 style="margin-top:12px">Playing Black, when White starts 1.d4</h2><p class="li-m" style="margin-top:-6px">White moved the queen's pawn two squares. Pick one of these answers.</p><div class="op-grid">${OPG.filter(o=>o.side==="b"&&!o.group&&o.lines[0].moves[0]==="d4").map(card).join("")}</div>
    <h2 style="margin-top:12px">Every named opening</h2>
    <div id="opFams">${OPA?opFamList():`<button class="btn ghost" id="opAll">Show all 149 opening families</button>`}</div>
  </section>`;
}
const opFamList=()=>`<div class="op-fams">${OPA.map(f=>`<button class="op-fam" data-fam="${esc(f.name)}"><b>${esc(f.name)}</b><span class="li-m">${f.lines.length}</span></button>`).join("")}</div>`;
function opNorm(s){return s.toLowerCase().replace(/\d+\.(\.\.)?/g," ").replace(/[^a-z0-9#+=\-' ]/g," ").replace(/\s+/g," ").trim()}
function opSearch(q){
  const box=$("#opRes"),main=$("#opMain");if(!box)return;
  q=q.trim();if(!q){box.innerHTML="";main.hidden=false;return}
  if(!OPA){box.innerHTML=`<p class="li-m" role="status">Loading every opening…</p>`;opLoad(true).then(()=>opSearch($("#opQ")?$("#opQ").value:"")).catch(()=>box.innerHTML=`<p class="li-m">Couldn't load the list. Check your internet.</p>`);return}
  main.hidden=true;const nq=opNorm(q),words=nq.split(" "),out=[];
  for(const o of OPG)if(opNorm(o.name).includes(nq))out.push(`<button class="op-row" data-op="${o.id}"><b>${esc(o.name)}</b><span class="li-m">Explained, ${o.lines.length} lines</span></button>`);
  for(const f of OPA){f.lines.forEach((l,i)=>{if(out.length>=80)return;const name=opNorm(f.name+" "+l[1]),mv=opNorm(l[2]);
    if(words.every(w=>name.includes(w))||mv.startsWith(nq))out.push(`<button class="op-row" data-fam="${esc(f.name)}" data-i="${i}"><b>${esc(f.name)}${l[1]?": "+esc(l[1]):""}</b><span class="li-m mono">${l[0]}, ${esc(opMovesText(l[2].split(" "),8))}</span></button>`)})}
  box.innerHTML=out.length?`<p class="li-m">${out.length>=80?"First 80 matches":out.length+" match"+(out.length>1?"es":"")}</p><div class="op-list">${out.join("")}</div>`:`<p class="li-m">No opening matches “${esc(q)}”. Try a shorter word or the first moves, like e4 e5.</p>`;
  opBind(box);
}
function opBind(root){
  root.querySelectorAll("[data-op]").forEach(b=>b.onclick=()=>location.hash="opening?id="+b.dataset.op);
  root.querySelectorAll("[data-fam]").forEach(b=>b.onclick=()=>location.hash=(b.dataset.i!=null?"opening?f="+encodeURIComponent(b.dataset.fam)+"&i="+b.dataset.i:"ofam?f="+encodeURIComponent(b.dataset.fam)));
}
function afterOpenings(){
  if(!OPG)return;
  document.querySelectorAll(".op-thumb").forEach(el=>drawBoard(el,el.dataset.fen,{flip:!!el.dataset.flip}));
  opBind($("#opMain"));
  const q=$("#opQ");if(q){q.oninput=()=>opSearch(q.value)}
  const all=$("#opAll");if(all)all.onclick=()=>{all.textContent="Loading…";all.disabled=true;opLoad(true).then(()=>{$("#opFams").innerHTML=opFamList();opBind($("#opFams"))}).catch(()=>{all.textContent="Couldn't load. Try again";all.disabled=false})};
}
function vOfam(){
  const fname=opHq("f")||"";
  if(!OPA||!OPG){opLoad(true).then(()=>route()==="ofam"&&render()).catch(()=>{});return skel()}
  const f=OPA.find(x=>x.name===fname);if(!f)return `<section class="stack view"><button class="back" data-go="openings">← Openings</button><h1>Opening not found</h1></section>`;
  const g=OPG.find(o=>o.families.includes(f.name));
  return `<section class="stack view"><button class="back" data-go="openings">← Openings</button><div class="eyebrow">${f.lines.length} named lines</div><h1>${esc(f.name)}</h1>
    ${g?`<div class="keypoint"><p>${esc(g.about)}</p><button class="btn" data-op="${g.id}" style="margin-top:10px">Learn it move by move</button></div>`:""}
    <label class="op-search">${ico("search")}<input id="ofQ" type="search" placeholder="Filter by name or moves" autocomplete="off" aria-label="Filter lines"></label>
    <div class="op-list" id="ofList">${f.lines.map((l,i)=>`<button class="op-row" data-fam="${esc(f.name)}" data-i="${i}" data-k="${esc(opNorm(l[1]+" "+l[2]))}"><b>${l[1]?esc(l[1]):"Main position"}</b><span class="li-m mono">${l[0]}, ${esc(opMovesText(l[2].split(" "),10))}</span></button>`).join("")}</div></section>`;
}
function afterOfam(){
  const list=$("#ofList");if(!list)return;opBind(document.querySelector("#app"));
  const q=$("#ofQ");q.oninput=()=>{const n=opNorm(q.value);list.querySelectorAll(".op-row").forEach(r=>r.hidden=!!n&&!r.dataset.k.includes(n))};
}
function vOpening(){
  const id=opHq("id"),fam=opHq("f"),li=Math.max(0,Number(opHq("l"))|0),fi=Math.max(0,Number(opHq("i"))|0);
  if(!OPG||(!id&&!OPA)){opLoad(!id).then(()=>route()==="opening"&&render()).catch(()=>{});return skel("board")}
  let L;
  if(id){const o=OPG.find(x=>x.id===id)||OPG[0],l=o.lines[Math.min(li,o.lines.length-1)];
    L={title:o.name,sub:l.name,moves:l.moves,notes:l.notes,side:o.side,guide:o,li:Math.min(li,o.lines.length-1),level:o.level,from:l.from||0}}
  else{const f=OPA.find(x=>x.name===fam)||OPA[0],l=f.lines[Math.min(fi,f.lines.length-1)],g=OPG.find(o=>o.families.includes(f.name));
    const ms=l[2].split(" ");L={title:f.name,sub:l[1]||"Main position",moves:ms,notes:null,side:g?g.side:"w",guide:g,family:f.name,eco:l[0],famCount:f.lines.length,from:0}}
  if(OPI>L.moves.length||OPL?.key!==location.hash){OPI=OPJUMP||0;OPJUMP=null;OPFLIP=null;OPRECALL=opHq("recall")==="1"}
  OPL={...L,...opBuild(L.moves,L.notes),key:location.hash};
  const o=L.guide;
  return `<section class="stack view"><button class="back" data-go="${L.family?"ofam?f="+encodeURIComponent(L.family):"openings"}">← ${esc(L.family||"Openings")}</button>
    <div class="row">${L.level?`<span class="pill level">${L.level}</span>`:""}${o?`<span class="pill">${o.side==="w"?"For White":"For Black"}</span>`:""}${L.eco?`<span class="pill mono">${L.eco}</span>`:""}<span class="pill mono">${L.moves.length} moves</span></div>
    <h1>${esc(L.title)}</h1><p class="li-m" style="margin-top:-6px">${esc(L.sub)}</p>
      ${o&&o.short?`<div class="op-intro"><h2>What is the ${esc(o.name)}?</h2><p class="op-intro-s">${esc(o.short)}</p>
        <dl><dt>How it starts</dt><dd>${esc(o.starts)}</dd><dt>Who should play it</dt><dd>${esc(o.why)}</dd><dt>Why this name</dt><dd>${esc(o.named)}</dd></dl></div>`:""}
    </section>
  <section class="lesson view op-play">
    <div class="player">
      <div class="screen"><div class="board" id="opBoard"></div></div>
      <div class="subtitle" id="opSay" aria-live="polite"></div>
      <div class="controls">
        <span class="mono li-m" id="opPos"></span>
        <div class="row" style="gap:8px">
          <button class="ctl" id="opStart">${ico("restart")}<small>Start</small></button>
          <button class="ctl" id="opPrev">${ico("prev")}<small>Back</small></button>
          <button class="ctl big" id="opAuto">${ico("play")}<small>Play</small></button>
          <button class="ctl" id="opNext">${ico("next")}<small>Next</small></button>
        </div>
        <button class="ctl txt" id="opFlip" aria-label="Turn the board around">Flip</button>
      </div>
      <button class="btn ghost" id="opRecall" aria-pressed="${OPRECALL}">${OPRECALL?"Exit recall":"Practise recall"}</button>
      <form id="opGuess" class="row" ${OPRECALL?"":"hidden"}>
        <label class="fld">Next move in this line <input name="move" placeholder="e4 or Nf3" autocomplete="off"></label>
        <button class="btn" type="submit">Check</button><button class="btn ghost" id="opReveal" type="button">Reveal move</button>
        <span id="opFeedback" role="status"></span>
      </form>
    </div>
    <div class="stack">
      ${o&&L.guide&&(L.li!=null)?`<div class="keypoint"><div class="eyebrow">More about it</div><p style="margin-top:4px">${esc(o.about)}</p><ul class="op-ideas">${o.ideas.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="eyebrow" style="margin-top:4px">Lines in this opening</div>
      <div class="op-lines">${o.lines.map((l,i)=>`<button class="chip${i===L.li?" on":""}" data-line="${i}" aria-pressed="${i===L.li}">${esc(l.name)}</button>`).join("")}</div>
      <button class="link op-allfam" data-fam="${esc(o.families[0])}">See all ${esc(o.families[0])} lines</button>`
      :`<div class="keypoint"><p>${o?esc(o.about):`One of ${L.famCount} named lines in the ${esc(L.family)}. Moves with a written explanation come from our opening guide; the others are described plainly.`}</p>${o?`<button class="btn ghost" data-op="${o.id}" style="margin-top:10px">Learn the ${esc(o.name)} move by move</button>`:""}</div>`}
      <div class="eyebrow" id="opTxLabel" style="margin-top:4px">Moves, tap one to jump there</div>
      <ol class="transcript op-moves" id="opTx">${L.moves.map((m,i)=>`<li${L.from&&i===L.from?' class="op-branch"':""}><button data-ply="${i+1}"><b class="mono">${i%2?Math.floor(i/2)+1+"... ":Math.floor(i/2)+1+". "}${esc(m)}</b> ${esc(OPL.says[i])}</button></li>`).join("")}</ol>
    </div>
  </section>`;
}
function opStop(){clearInterval(OPT);OPT=0;const b=$("#opAuto");if(b)b.innerHTML=`${ico("play")}<small>Play</small>`}
function opShow(i){
  if(!OPL||!$("#opBoard"))return;OPI=Math.max(0,Math.min(i,OPL.moves.length));
  const flip=OPFLIP==null?OPL.side==="b":OPFLIP;
  drawBoard($("#opBoard"),OPL.fens[OPI],{flip,hi:OPL.hi[OPI]||[]});
  const n=OPI,ms=OPL.moves;
  $("#opSay").innerHTML=n?`<b class="mono">${n%2?Math.ceil(n/2)+". ":Math.ceil(n/2-.5)+"... "}${esc(ms[n-1])}</b> ${esc(OPL.says[n-1])}`:`Starting position. Press Next or Play to go through the ${ms.length} moves.`;
  $("#opPos").textContent=`Move ${n} of ${ms.length}`;
  document.querySelectorAll("#opTx li").forEach((li,k)=>{li.classList.toggle("on",k===n-1);if(k===n-1&&OPT)li.scrollIntoView({block:"nearest"})});
  $("#opPrev").disabled=n===0;$("#opNext").disabled=n===ms.length;
  const form=$("#opGuess");
  if(form){
    form.hidden=!OPRECALL||n===ms.length;
    $("#opTx").hidden=OPRECALL;$("#opTxLabel").hidden=OPRECALL;
    $("#opAuto").disabled=OPRECALL;$("#opNext").disabled=OPRECALL||n===ms.length;
    if(OPRECALL&&n===ms.length)$("#opSay").textContent="You reached the end of this opening line.";
  }
}
function opKey(e){if(route()!=="opening"||OPRECALL||e.target.closest("input,textarea"))return;if(e.key==="ArrowRight"){opStop();opShow(OPI+1)}else if(e.key==="ArrowLeft"){opStop();opShow(OPI-1)}}
document.addEventListener("keydown",opKey);
window.addEventListener("hashchange",()=>{if(route()!=="opening")opStop()});
function afterOpening(){
  if(!OPL||!$("#opBoard"))return;opStop();
  if(isStudent()){
    const link=location.hash.replace(/&recall=1\b/g,"");
    if(p0().lastOpening?.link!==link){p0().lastOpening={link,title:OPL.title,at:Date.now()};save()}
  }
  opShow(OPI);
  $("#opStart").onclick=()=>{opStop();opShow(0)};
  $("#opRecall").onclick=()=>{opStop();OPRECALL=!OPRECALL;if(OPRECALL&&OPI===OPL.moves.length)OPI=0;render();($("#opGuess")?.hidden?$("#opRecall"):$("#opGuess input"))?.focus()};
  const guess=$("#opGuess");
  guess.onsubmit=e=>{
    e.preventDefault();
    const g=new Chess(OPL.fens[OPI]),move=g.move(guess.elements.move.value.trim().replace(/^0-0(-0)?$/g, m=>m.replaceAll("0","O")),{sloppy:true});
    if(!move||move.san.replace(/[+#]$/,"")!==OPL.moves[OPI].replace(/[+#]$/,"")){$("#opFeedback").textContent="Try the move played in this line, or reveal it.";return}
    opShow(OPI+1);guess.reset();$("#opFeedback").textContent="Correct.";if(!guess.hidden)guess.elements.move.focus();
    else if(isStudent()){p0().openingReviewed=dayKey();save()}
  };
  $("#opReveal").onclick=()=>{opShow(OPI+1);guess.reset();$("#opFeedback").textContent=""};
  $("#opPrev").onclick=()=>{opStop();opShow(OPI-1)};
  $("#opNext").onclick=()=>{opStop();opShow(OPI+1)};
  $("#opFlip").onclick=()=>{OPFLIP=!(OPFLIP==null?OPL.side==="b":OPFLIP);opShow(OPI)};
  $("#opAuto").onclick=()=>{if(OPT){opStop();return}if(OPI>=OPL.moves.length)opShow(0);
    $("#opAuto").innerHTML=`${ico("pause")}<small>Pause</small>`;OPT=setInterval(()=>{if(OPI>=OPL.moves.length){opStop();return}opShow(OPI+1)},2600)};
  document.querySelectorAll("#opTx [data-ply]").forEach(b=>b.onclick=()=>{opStop();opShow(+b.dataset.ply)});
  // switching to a variation starts where it leaves the main line
  document.querySelectorAll("[data-line]").forEach(b=>b.onclick=()=>{OPJUMP=OPL.guide.lines[+b.dataset.line].from||0;location.hash="opening?id="+OPL.guide.id+"&l="+b.dataset.line});
  opBind(document.querySelector(".op-play"));
}
/* Phase 0, Part A: Beginner basics, square names. Everything here is our own; no engine.
   Saved in S.p0 = {learn:1, name:{pct,stars}, find:{pct,stars}, timed:{best}} and synced with progress (p0 in PROG_KEYS / STATE_KEYS).
   A lesson opens the next one at 80% or more. Quiz screens hide the coordinates so the answer is not on the board. */
const BF="abcdefgh";
const p0=()=>S.p0||(S.p0={});
function basNextStep(){
  const p=p0();
  if(!p.learn)return {title:"Learn the board",detail:"Tap squares to learn their names.",link:"#basics?step=board"};
  if(!p.find?.pct)return {title:"Find your way around",detail:"Try the square-name quiz.",link:"#basics?step=find"};
  const piece=PB_P.find(x=>!p.pieces?.[x.t]?.learn||!["m","c","s"].every(k=>p.pieces[x.t][k]>0));
  if(piece)return {title:"Learn the "+piece.name.toLowerCase(),detail:"Watch how it moves, then practise moving and capturing.",link:"#basics?step="+piece.t};
  if(!p.rpz?.m1)return {title:"Give checkmate",detail:"Find the move that leaves the king with no escape.",link:"#basics?step=mate"};
  if(!S.practice?.["BJy6fEDf/0"])return {title:"Practise finishing a game",detail:"Use your pieces together to give checkmate.",link:"#drill?t=BJy6fEDf"};
  return {title:"Play your first full game",detail:"Play White against the computer with hints whenever you need them.",link:"#drill?t=first-game"};
}
let BAS={mode:"menu",phase:"",flip:false,coords:true,q:[],i:0,ok:0,t:"",okSq:"",opts:[],pick:"",bad:"",lock:false,miss:false,left:30,score:0,timer:0,tok:0,fin:null};
const basRand=not=>{let s;do{s=BF[Math.random()*8|0]+(1+(Math.random()*8|0))}while(s===not);return s};
const basStarN=p=>p>=100?3:p>=90?2:p>=80?1:0;
const basStars=n=>`<span class="stars" aria-label="${n} of 3 stars">${[1,2,3].map(k=>`<i class="${k<=n?"on":""}">★</i>`).join("")}</span>`;
function basStop(){clearInterval(BAS.timer);BAS.timer=0}
function basOpts(t){const f=t[0],r=+t[1],set=new Set([t]);let x;
  do{x=1+(Math.random()*8|0)}while(x===r);set.add(f+x);
  do{x=BF[Math.random()*8|0]}while(x===f);set.add(x+r);
  while(set.size<4)set.add(basRand());
  return shuffle([...set])}
function basSet(i){BAS.i=i;BAS.t=BAS.q[i];BAS.opts=BAS.mode==="name"?basOpts(BAS.t):[];BAS.pick="";BAS.bad="";BAS.okSq="";BAS.lock=false;BAS.miss=false;BAS.flip=BAS.mode==="find"&&i>=5}  // name quiz: never flipped, letters and numbers shown. find quiz: last 5 from Black's side
function basGo(m){basStop();BAS.tok++;BAS.mode=m;BAS.fin=null;BAS.ok=0;BAS.phase="";BAS.t="";
  if(m==="name"||m==="find"){BAS.coords=true;const s=new Set();while(s.size<10)s.add(basRand());BAS.q=[...s];basSet(0)}
  else if(m==="learn"){BAS.coords=true;BAS.flip=false}
  else if(m==="timed"){BAS.coords=true;BAS.phase="ready";BAS.flip=false}
  render()}
function basLater(fn,ms){const k=BAS.tok;setTimeout(()=>{if(k===BAS.tok&&route()==="basics")fn()},ms)}
function basAdvance(){if(BAS.i<9){basSet(BAS.i+1);render()}else basFinish()}
function basFinish(){const pct=BAS.ok*10,p=p0(),old=p[BAS.mode]||{pct:0},first=old.pct<80&&pct>=80,stars=basStarN(pct);
  if(pct>=old.pct)p[BAS.mode]={pct,stars};save();
  BAS.fin={pct,stars,pass:pct>=80};
  if(first)celebrate("star","Lesson passed!",BAS.mode==="name"?"Next: Find the square":"Next: Find it fast");
  render()}
function basAnswer(v){if(BAS.lock)return;BAS.lock=true;BAS.pick=v;if(v===BAS.t)BAS.ok++;render();basLater(basAdvance,900)}
function basStart(){BAS.phase="play";BAS.left=30;BAS.score=0;BAS.t=basRand();render();
  BAS.timer=setInterval(()=>{BAS.left--;const e=$("#basLeft");if(e)e.textContent=BAS.left;if(BAS.left<=0)basTimedEnd()},1000)}
function basTimedEnd(){basStop();const p=p0(),old=(p.timed||{}).best||0,nb=BAS.score>old;
  if(nb){p.timed={best:BAS.score};save()}
  BAS.phase="end";BAS.fin={score:BAS.score,best:Math.max(old,BAS.score),nb};if(route()==="basics")render()}
function basTap(s,el){const m=BAS.mode;
  if(m==="learn"){BAS.t=s;render();return}
  if(m==="find"){if(BAS.lock)return;
    if(s===BAS.t){if(!BAS.miss)BAS.ok++;BAS.lock=true;BAS.okSq=s;BAS.bad="";render();basLater(basAdvance,450)}
    else{BAS.miss=true;BAS.bad=s;render()}
    return}
  if(m==="timed"&&BAS.phase==="play"){
    if(s===BAS.t){BAS.score++;BAS.t=basRand(BAS.t);$("#basScore").textContent=BAS.score;$("#basTarget").innerHTML=`Find <b>${BAS.t}</b>`}
    else{el.classList.add("bad");setTimeout(()=>el.classList.remove("bad"),300)}}}
function basBoard(o){let h="";
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const f=o.flip?7-c:c,rk=o.flip?r:7-r,s=BF[f]+(rk+1),cls=["sq"];
    if((f+rk)%2===0)cls.push("d");if(o.hi===s)cls.push("hi");if(o.ok===s)cls.push("ok");if(o.bad===s)cls.push("bad");
    h+=`<button class="${cls.join(" ")}" data-s="${s}" aria-label="${o.coords?s:"square"}">${o.coords&&r===7?`<span class="coord f">${BF[f]}</span>`:""}${o.coords&&c===0?`<span class="coord r">${rk+1}</span>`:""}</button>`}
  return `<div class="board live bas-board" id="basBoard">${h}</div>`}
const basBack=()=>`<button class="back" data-b="back">← Basics</button>`;
function basMenu(){const p=p0(),n=p.name||{},f=p.find||{},t=p.timed||{};
  const starter=BASICS_PRACTICE;
  const L=[
    ["learn","1","Learn the board","Files, ranks and square names",!!p.learn?`<span class="pill done">Done</span>`:"",true,!!p.learn],
    ["name","2","What is this square called?","Pick the right name. 10 questions.",basStars(n.stars||0),!!p.learn,n.pct>=80],
    ["find","3","Find the square","Tap the square you are asked for.",basStars(f.stars||0),n.pct>=80,f.pct>=80],
    ["timed","4","Find it fast","30 seconds. How many can you tap?",t.best?`<span class="pill">Best ${t.best}</span>`:"",f.pct>=80,!!t.best]];
  return `<section class="stack view bas"><div class="eyebrow">Phase 0 · Part A</div><h1>Square names</h1>
    <p class="li-m">Learn where every square is. About 3 to 5 minutes. Get 80% or more to earn stars.</p>
    <section class="card stack">
      <h2>Chess Basics puzzles</h2>
      <p class="li-m">Play ${BASICS_PRACTICE.chapters.length} positions from real games. Find checkmate, take loose pieces, and practise knight forks.</p>
      <div class="row"><a class="btn" href="#drill?t=${starter.id}&amp;from=basics">Play Basics puzzles</a><span class="li-m">${prDone(starter)} / ${starter.chapters.length} solved</span></div>
    </section>
    <div class="bas-list">${L.map(([k,num,t1,t2,right,open,done])=>`<button class="bas-item${done?" done":""}" data-b="mode" data-m="${k}">
      <span class="bas-n">${done?ico("check"):num}</span><span class="stack"><b>${t1}</b><span class="li-m">${t2}</span></span>${right}</button>`).join("")}</div>${pbMenu()}
  </section>`}
function basLearn(){return `<section class="stack view bas">${basBack()}<div class="eyebrow">Lesson 1</div><h1>Learn the board</h1>
  <div class="card bas-tip stack"><p><b>Columns</b> are called files: <b>a</b> to <b>h</b>. <b>Rows</b> are called ranks: <b>1</b> to <b>8</b>. A square's name is its file, then its rank, like <b>e4</b>.</p>
  <p><b>Remember:</b> light square on the right. The corner on your right, at your side of the board, is always a light square.</p></div>
  ${basBoard({flip:false,coords:true,hi:BAS.t})}
  <div class="ds-status" aria-live="polite">${BAS.t?`That square is <b>${BAS.t}</b>`:"Tap any square to see its name."}</div>
  <button class="btn big" data-b="got">I got it. Next!</button></section>`}
function basQuiz(){const name=BAS.mode==="name",i=BAS.i;
  const opts=name?`<div class="bas-opts">${BAS.opts.map(o=>`<button class="opt${BAS.lock?(o===BAS.t?" right":o===BAS.pick?" wrong":""):""}" data-b="opt" data-v="${o}" ${BAS.lock?"disabled":""}>${o}</button>`).join("")}</div>`:"";
  return `<section class="stack view bas">${basBack()}<div class="bas-bar"><span>${i+1} of 10</span><span></span></div>
    <div class="bar"><i style="width:${(i+1)*10}%"></i></div>
    ${name?`<h2 class="bas-target">What is this square called?</h2>`:`<h2 class="bas-target">Find <b>${BAS.t}</b></h2>${BAS.flip?`<p class="li-m" style="text-align:center">Now you are Black: the board is turned around.</p>`:""}`}
    ${basBoard({flip:BAS.flip,coords:name,hi:name?BAS.t:"",bad:BAS.bad,ok:BAS.lock&&!name?BAS.okSq:""})}${opts}</section>`}
function basResult(){const f=BAS.fin,nm=BAS.mode==="name";
  return `<section class="stack view bas">${basBack()}<div class="card bas-res"><div class="bas-big">${f.pct}%</div>${basStars(f.stars)}
    <h2>${f.pass?"Lesson passed!":"Almost there"}</h2>
    <p class="li-m">${f.pass?(nm?"Next up: Find the square.":"Next up: Find it fast."):"Get 80% or more to earn a star. Try again!"}</p>
    <div class="row" style="justify-content:center"><button class="btn ghost" data-b="again">Try again</button>${f.pass?`<button class="btn" data-b="next">Next lesson</button>`:""}</div></div></section>`}
function basTimed(){const best=(p0().timed||{}).best||0;
  if(BAS.phase==="play")return `<section class="stack view bas">${basBack()}<div class="bas-bar"><span>Time <b id="basLeft">${BAS.left}</b></span><span>Score <b id="basScore">${BAS.score}</b></span></div>
    <h2 class="bas-target" id="basTarget">Find <b>${BAS.t}</b></h2>${basBoard({flip:false,coords:false})}</section>`;
  if(BAS.phase==="end"){const f=BAS.fin;return `<section class="stack view bas">${basBack()}<div class="card bas-res"><div class="bas-big">${f.score}</div><h2>${f.score===1?"square":"squares"} in 30 seconds</h2>
    <p class="li-m">${f.nb?"New personal best!":`Your best is ${f.best}.`}</p><div class="row" style="justify-content:center"><button class="btn" data-b="again">Play again</button></div></div></section>`}
  return `<section class="stack view bas">${basBack()}<div class="eyebrow">Lesson 4</div><h1>Find it fast</h1>
    <p>You get 30 seconds. Tap as many squares as you can.</p>
    <div class="card stack"><span class="eyebrow">Your best</span><div class="bas-big">${best}</div></div>
    <button class="btn big" data-b="start">Start</button></section>`}
function vBasics(){const m=BAS.mode;
  if(m==="pb")return vPB();
  if(m==="learn")return basLearn();
  if(m==="name"||m==="find")return BAS.fin?basResult():basQuiz();
  if(m==="timed")return basTimed();
  return basMenu()}
function afterBasics(){
  const H={back:()=>{basStop();BAS.tok++;BAS.mode="menu";render()},mode:b=>basGo(b.dataset.m),coords:()=>{BAS.coords=!BAS.coords;render()},flip:()=>{BAS.flip=!BAS.flip;render()},
    got:()=>{p0().learn=1;save();toast("Great! The next lesson is open");BAS.mode="menu";render()},opt:b=>basAnswer(b.dataset.v),
    again:()=>basGo(BAS.mode),next:()=>basGo(BAS.mode==="name"?"find":"timed"),start:()=>basStart()};
  document.querySelectorAll("#app [data-b]").forEach(b=>{const h=H[b.dataset.b];if(h)b.onclick=()=>h(b)});
  const bd=$("#basBoard");if(bd)bd.querySelectorAll(".sq").forEach(q=>q.onclick=()=>basTap(q.dataset.s,q));afterPB()}
window.addEventListener("hashchange",()=>{if(route()!=="basics"){basStop();BAS.tok++;if(BAS.phase==="play"||BAS.fin||BAS.lock||BAS.mode==="pb"&&BP.lock&&!BP.fin)BAS.mode="menu"}});
/* Phase 0, Part B: The pieces. All content is ours; no engine. Saved inside S.p0 (no new sync key):
   S.p0.pieces[t]={learn:1,m,c,s (best % per game),pct (average),stars}, S.p0.rules[key]=1, S.p0.pname={pct,stars}.
   Part B opens when Part A lesson 3 (Find the square) is at 80% or more. Each piece opens when the one before is at 80%.
   Special rules and Name that piece open when the pawn lesson is at 80%. */
const PB_P=[
 {t:"k",name:"King",pts:"Priceless",mv:"One step in any direction.",rem:"Keep your king safe. If it is trapped, the game is over.",start:"d4"},
 {t:"q",name:"Queen",pts:9,mv:"Any distance in a straight line: sideways, up, down or diagonal.",rem:"The queen is the strongest piece. Do not lose her cheaply.",start:"d4"},
 {t:"r",name:"Rook",pts:5,mv:"Any distance, sideways, up or down. Like a plus sign.",rem:"A rook never moves diagonally.",start:"d4"},
 {t:"b",name:"Bishop",pts:3,mv:"Any distance, diagonally only.",rem:"A bishop stays on the same colour of square forever.",start:"d4"},
 {t:"n",name:"Knight",pts:3,mv:"An L shape: two squares one way, then one to the side. It jumps over pieces.",rem:"The knight is the only piece that can jump.",start:"d4"},
 {t:"p",name:"Pawn",pts:1,mv:"Forward one square. From its start square it may go two. It captures one step diagonally forward.",rem:"Pawns never go backward. Reach the far end and it becomes a new piece.",start:"e2"}];
const pbPD=k=>PB_P.find(x=>x.t===k);
const pbWorth=x=>x.pts==="Priceless"?"Priceless":x.pts+(x.pts===1?" point":" points");
const pbGet=k=>((p0().pieces||{})[k])||{};
const pbE=k=>{const p=p0();p.pieces=p.pieces||{};return p.pieces[k]||(p.pieces[k]={})};
const pbOpenB=()=>true;
const pbPieceOpen=i=>true;
const pbAfter=()=>true;
const PB_R=[
 {k:"castle",name:"Castling",rem:"No castling out of check, through check or into check.",f:[
  {b:{e1:"wK",h1:"wR"},t:"Castling moves two pieces in one turn: the king and a rook. Neither may have moved yet, and the squares between must be empty."},
  {b:{e1:"wK",h1:"wR"},dots:["g1"],tap:["g1"],t:"Tap g1. The king jumps two squares."},
  {b:{g1:"wK",f1:"wR"},hi:["f1","g1"],t:"The rook hops over to f1. That is castling!"}]},
 {k:"enpassant",name:"En passant",rem:"En passant only works on the very next move.",f:[
  {b:{e5:"wP",d7:"bP"},hi:["d7"],t:"Your pawn is on e5. Black's pawn is on d7 and it jumps two squares!"},
  {b:{e5:"wP",d5:"bP"},dots:["d6"],tap:["d6"],t:"It landed right next to you. Tap d6 to capture it, as if it had moved one step."},
  {b:{d6:"wP"},hi:["d6"],t:"Gone! You captured it en passant."}]},
 {k:"promotion",name:"Promotion",rem:"A pawn that reaches the far end must become a new piece.",f:[
  {b:{e7:"wP"},dots:["e8"],tap:["e8"],t:"Your pawn is one step from the end. Tap e8."},
  {b:{e8:"wP"},choose:1,t:"Your pawn made it! Pick a new piece."},
  {b:{},fx:(b,r)=>{b.e8="w"+r.toUpperCase()},hi:["e8"],t:r=>`Your pawn is now a ${NAMES[r]}. Most players pick the queen.`}]},
 {k:"check",name:"Check",rem:"When your king is in check, fix it right away.",f:[
  {b:{e8:"bK",e1:"wR"},bad:"e8",t:"The rook attacks the king. That is check!"},
  {b:{e8:"bK",e1:"wR"},dots:["d8","f8","d7","f7"],tap:["d8","f8","d7","f7"],t:"Get out of check! Tap a safe square for the king."},
  {b:{e1:"wR"},fx:(b,r)=>{b[r]="bK"},hi:[],t:"Safe! You can also block the check or capture the attacker."}]},
 {k:"checkmate",name:"Checkmate",rem:"Checkmate wins the game. It is the goal of chess.",f:[
  {b:{g8:"bK",f7:"bP",g7:"bP",h7:"bP",a1:"wR"},dots:["a8"],tap:["a8"],t:"Black's king hides behind its pawns. Tap a8 with the rook."},
  {b:{g8:"bK",f7:"bP",g7:"bP",h7:"bP",a8:"wR"},bad:"g8",t:"Checkmate! The king is attacked and can not escape. The game is over."}]},
 {k:"stalemate",name:"Stalemate",rem:"Stalemate is a draw, not a win. Be careful when you are winning!",f:[
  {b:{h8:"bK",f7:"wK",e6:"wQ"},dots:["g6"],tap:["g6"],t:"Black only has a king. Tap g6 with the queen."},
  {b:{h8:"bK",f7:"wK",g6:"wQ"},hi:["h8"],t:"Stalemate! Black is not in check but has no safe move. The game is a draw."}]}];
/* movement, written directly (no check rules): fine for lessons */
const PB_D={r:[[1,0],[-1,0],[0,1],[0,-1]],b:[[1,1],[1,-1],[-1,1],[-1,-1]]};PB_D.q=PB_D.r.concat(PB_D.b);PB_D.k=PB_D.q;
const PB_N=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
const pbSq=(f,r)=>f<0||f>7||r<0||r>7?"":BF[f]+(r+1);
const pbXY=s=>[BF.indexOf(s[0]),+s[1]-1];
function pbAtt(t,col,sq,B){const [f,r]=pbXY(sq),o=[];
  if(t==="p"){const d=col==="w"?1:-1;[-1,1].forEach(x=>{const s=pbSq(f+x,r+d);if(s)o.push(s)});return o}
  if(t==="n"||t==="k"){(t==="n"?PB_N:PB_D.k).forEach(([x,y])=>{const s=pbSq(f+x,r+y);if(s)o.push(s)});return o}
  PB_D[t].forEach(([x,y])=>{let a=f+x,b=r+y,s;while((s=pbSq(a,b))){o.push(s);if(B[s])break;a+=x;b+=y}});return o}
function pbMoves(t,col,sq,B){const mv=[],cp=[];
  if(t==="p"){const d=col==="w"?1:-1,[f,r]=pbXY(sq),a=pbSq(f,r+d);
    if(a&&!B[a]){mv.push(a);const b=pbSq(f,r+2*d);if(r===(col==="w"?1:6)&&b&&!B[b])mv.push(b)}
    pbAtt("p",col,sq,B).forEach(s=>{if(B[s]&&B[s][0]!==col)cp.push(s)});return {mv,cp}}
  pbAtt(t,col,sq,B).forEach(s=>{if(!B[s])mv.push(s);else if(B[s][0]!==col)cp.push(s)});return {mv,cp}}
function pbBFS(t,from){const d={[from]:0},q=[from];while(q.length){const s=q.shift();pbMoves(t,"w",s,{}).mv.forEach(x=>{if(d[x]===undefined){d[x]=d[s]+1;q.push(x)}})}return d}
const pbRI=n=>Math.random()*n|0;
const pbStart=(t,home)=>t==="p"?BF[pbRI(8)]+(home?2:2+pbRI(4)):BF[pbRI(8)]+(1+pbRI(8));
const pbEmpty=B=>{let s;do{s=BF[pbRI(8)]+(1+pbRI(8))}while(B[s]);return s};
let BP={gd:[],dz:[],hist:[],lv:null,li:0,ds:"",dw:[],bp:[],blk:[],anim:null,gone:null,pop:"",born:null,hint:false,chain:[],ci:0,cs:0,fadv:false,pi:0,sg:null,ss:"",spp:null,spDone:false,hintSq:[],v:"hub",k:"",g:"",r:0,n:5,ok:0,miss:false,B:{},sq:"",sel:false,tgt:"",good:"",caps:[],stars:[],par:0,moves:0,msg:"",bad:"",okSq:"",lock:false,fin:null,rule:"",fr:0,rp:"",q:[],i:0,st:"n",nok:true,opts:[],cor:"",pick:"",dm:[]};
/* Animations: o.anim=[[from,to],...] slides the piece that now stands on "to"; o.gone={sq:piece} fades a captured piece;
   o.born=[sq] pops in new pieces; o.pop=sq pops a collected star. They are only set for the render right after a move. */
function pbBoard(o){let h="";const B=o.B||{},dots=o.dots||[],caps=o.caps||[],stars=o.stars||[],hi=o.hi||[],born=o.born||[],gone=o.gone||{},mv={};
  (o.anim||[]).forEach(([f,t])=>{const [a,b]=pbXY(f),[c,d]=pbXY(t);mv[t]=[a-c,d-b]});
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){const rk=7-r,s=BF[c]+(rk+1),cls=["sq"],p=B[s];
    if((c+rk)%2===0)cls.push("d");if(hi.includes(s))cls.push("hi");if(o.ok===s)cls.push("ok");if(o.bad===s)cls.push("bad");if(o.sel===s)cls.push("sel");if(dots.includes(s))cls.push("dot");if(caps.includes(s))cls.push("capd");if(o.dz&&o.dz.includes(s))cls.push("dz");
    const pc=p?`<span class="pc ${p[0]} pk-${p[1].toLowerCase()}${mv[s]?" slide":born.includes(s)?" pin":""}"${mv[s]?` style="--dx:${mv[s][0]};--dy:${mv[s][1]}"`:""}></span>`:"",
      gh=gone[s]?`<span class="pc ${gone[s][0]} pk-${gone[s][1].toLowerCase()} ghost"></span>`:"",
      st=stars.includes(s)||o.pop===s?`<span class="pb-star${o.pop===s&&!stars.includes(s)?" pop":""}">★</span>`:"";
    h+=`<button class="${cls.join(" ")}" data-s="${s}" aria-label="${s}${p?(p[0]==="w"?" white ":" black ")+NAMES[p[1].toLowerCase()]:" empty"}${dots.includes(s)||caps.includes(s)?", legal move":""}${o.dz?.includes(s)?", guarded":""}${stars.includes(s)?", star":""}">${gh}${pc}${st}${o.coords&&r===7?`<span class="coord f">${BF[c]}</span>`:""}${o.coords&&c===0?`<span class="coord r">${rk+1}</span>`:""}</button>`}
  return `<div class="board live bas-board pb-board" id="pbBoard">${h}</div>`}
function pbFromFen(fen){const B={};fen.split(" ")[0].split("/").forEach((row,i)=>{let f=0;for(const ch of row){if(/\d/.test(ch))f+=+ch;else{B[BF[f]+(8-i)]=(ch===ch.toUpperCase()?"w":"b")+ch.toUpperCase();f++}}});return B}
/* what moved between two boards: slides for pieces that travelled (castling gives two), fades for pieces that vanished */
function pbDiff(o,n){const anim=[],gone={},used={};
  Object.keys(n).forEach(s=>{if(o[s]===n[s])return;
    let q=Object.keys(o).find(x=>!used[x]&&o[x]===n[s]&&n[x]!==o[x]);
    if(!q&&n[s][1]!=="P")q=Object.keys(o).find(x=>!used[x]&&o[x]===n[s][0]+"P"&&!n[x]);
    if(q){used[q]=1;anim.push([q,s]);if(o[s])gone[s]=o[s]}});
  Object.keys(o).forEach(x=>{if(!n[x]&&!used[x])gone[x]=o[x]});
  return {anim,gone}}
const pbAnimFrom=before=>{const d=pbDiff(before,BP.B);BP.anim=d.anim;BP.gone=d.gone};
function pbMenu(){const p=p0(),rl=p.rules||{},pn=p.pname||{},open=pbOpenB(),after=pbAfter(),rn=PB_R.filter(r=>rl[r.k]).length;
  const item=(attr,icon,t1,t2,right,ok)=>`<button class="bas-item" ${attr} ${ok?"":"disabled"}><span class="bas-n">${icon}</span><span class="stack"><b>${t1}</b><span class="li-m">${t2}</span></span>${right}</button>`;
  const L=PB_P.map((x,i)=>item(`data-p="piece" data-k="${x.t}"`,`<span class="pc w pk-${x.t}"></span>`,x.name,`Worth ${pbWorth(x)}`,basStars(pbGet(x.t).stars||0),pbPieceOpen(i))).join("");
  return `<div class="pb-grp"><div class="eyebrow">Phase 0 · Part B</div><h2>The pieces</h2>
    <p class="li-m">Learn how each piece moves. Get 80% or more to earn stars.</p>
    <div class="bas-list">${L}
    ${item(`data-p="rules"`,ico("bolt"),"Special rules","Castling, en passant, promotion, check, checkmate, stalemate",`<span class="pill${rn===6?" done":""}">${rn} of 6</span>`,after)}
    ${item(`data-p="pname"`,ico("target"),"Name that piece","Pick its name and what it is worth. 10 questions.",basStars(pn.stars||0),after)}</div></div>`}
function pbHub(){const x=pbPD(BP.k),e=pbGet(BP.k),lr=!!e.learn,n=x.name.toLowerCase(),L=e.lv||[],pct=e.pct||0;
  const G=[["learn","","How it moves",`Tap the ${n} and see where it can go.`],["game","m","Move it","Grab 3 stars in any order."],["game","c","Capture it","Take the one piece nobody guards."],["game","s","Collect the stars","Get every star in the fewest moves."]];
  const done=([p,g])=>p==="learn"?lr:(e[g]||0)>=80,ni=G.findIndex(it=>!done(it)),nd=G.filter(done).length;
  const lvNext=PB_LV[x.t].findIndex((_,i)=>(L[i]||0)<3);
  const cont=ni>=0?{attr:G[ni][0]==="learn"?`data-p="learn"`:`data-p="game" data-g="${G[ni][1]}"`,t:G[ni][2]}:lvNext>=0?{attr:`data-p="lvl" data-i="${lvNext}"`,t:`Star level ${lvNext+1}`}:{attr:`data-p="game" data-g="d"`,t:"The challenge"};
  const row=([p,g,t1,t2],i)=>{const ok=done([p,g]),cur=i===ni,sc=p==="learn"?"":`<span class="pbh-sc">${e[g]?e[g]+"%":""}${basStars(basStarN(e[g]||0))}</span>`;
    return `<button class="pbh-step${ok?" done":""}${cur?" cur":""}" ${p==="learn"?`data-p="learn"`:`data-p="game" data-g="${g}"`}><span class="pbh-node">${ok?ico("check"):i+1}</span><span class="stack"><b>${t1}</b><span class="li-m">${t2}</span></span>${cur?`<span class="pbh-go">${ok||e[g]?"Play again":"Start"} →</span>`:p==="learn"&&ok?`<span class="pill done">Done</span>`:sc}</button>`};
  const ds=e.d||0;
  return `<section class="stack view bas pbh"><button class="back" data-p="menu">← The pieces</button>
    <div class="pbh-hero card"><span class="pb-hero"><span class="pc w pk-${x.t}"></span></span>
      <div class="stack pbh-id"><span class="eyebrow">Learn the piece</span><h1>${x.name}</h1><div class="row pbh-meta"><span class="pill">Worth ${pbWorth(x)}</span>${basStars(e.stars||0)}</div></div>
      <div class="pbh-ring">${ring(pct,76,8)}<span><b>${pct}%</b><small>score</small></span></div>
      <button class="btn big pbh-cta" ${cont.attr}>${ni===0&&!lr?"Start":"Continue"}: ${cont.t} →</button></div>
    <div class="pbh-sec"><div class="pbh-h"><h2>Lessons</h2><span class="pill${nd===4?" done":""}">${nd} of 4 done</span></div>
      <p class="li-m">Get 80% or more on the 3 games to pass the ${n}.</p>
      <div class="pbh-path">${G.map(row).join("")}</div></div>
    <div class="pbh-sec"><div class="pbh-h"><h2>Star levels</h2><span class="li-m">Easy → hard</span></div>
      <div class="pbh-lvs" style="--n:${PB_LV[x.t].length};--m:${PB_LV[x.t].length%3?2:3}">${PB_LV[x.t].map((_,i)=>{const st=L[i]||0;return `<button class="pbh-lv${st===3?" full":""}${i===lvNext?" cur":""}" data-p="lvl" data-i="${i}" aria-label="Level ${i+1}, ${st} stars"><small>Level</small><b>${i+1}</b>${basStars(st)}<span class="pbh-diff">${"●".repeat(Math.min(3,1+Math.floor(i*3/PB_LV[x.t].length)))}</span></button>`}).join("")}</div></div>
    <button class="pbh-bonus" data-p="game" data-g="d"><span class="pbh-node">${ico("bolt")}</span><span class="stack"><span class="eyebrow">Bonus</span><b>Challenge: more pieces</b><span class="li-m">${x.t==="k"?"Capture 3 pawns in as few moves as you can.":"Use two "+n+"s to capture 3 pawns."}</span></span>${ds?`<span class="pbh-sc">${ds}%</span>`:`<span class="pbh-go">Try it →</span>`}</button>
  </section>`}
function pbDemo(){const x=pbPD(BP.k),T=x.t.toUpperCase();BP.B={[x.start]:"w"+T};if(x.t==="p")BP.B.d3="bP";BP.sq=x.start;BP.sel=false;BP.lt=x.t;BP.promo="";BP.msg=`Tap the ${x.name.toLowerCase()} to see where it can go.`}
function pbLearn(){const x=pbPD(BP.k),lt=BP.lt||x.t,m=BP.sel?pbMoves(lt,"w",BP.sq,BP.B):{mv:[],cp:[]};
  return `<section class="stack view bas"><button class="back" data-p="hub">← ${x.name}</button><div class="eyebrow">Lesson</div><h1>The ${x.name}</h1>
    <div class="card bas-tip pb-rows"><div class="pb-row"><span class="eyebrow">How it moves</span><p>${x.mv}</p></div>
    <div class="pb-row"><span class="eyebrow">Worth</span><span class="pb-worth">${pbWorth(x)}</span></div>
    <div class="pb-row"><span class="eyebrow">Remember</span><p>${x.rem}</p></div></div>
    <div class="ds-status pb-st${BP.promo?" pb-promo-st":""}" aria-live="polite">${BP.msg}</div>
    ${BP.promo?`<div class="promo pb-promo" role="group" aria-label="Choose a piece"><span class="li-m">Becomes a:</span>${["q","r","b","n"].map(p=>`<button class="chip" data-p="lpromo" data-v="${p}" aria-label="${NAMES[p]}"><i class="pc inline w pk-${p}" aria-hidden="true"></i> ${NAMES[p]}</button>`).join("")}</div>`:""}
    ${pbBoard({B:BP.B,sel:BP.sel?BP.sq:"",dots:m.mv,caps:m.cp,hi:BP.promo?[BP.promo]:[],coords:true,anim:BP.anim,gone:BP.gone,born:BP.born})}
    <div class="bas-chips"><button class="chip" data-p="learn">Start again</button></div>
    <button class="btn big" data-p="learned">I got it. Practice!</button></section>`}
/* games: 5 rounds (3 for the stars game). A round counts when it has no mistake. */
/* Each authored board lists the start and an example solution, followed by Black's pieces.
   For example, "pe4" places a black pawn on e4. The last two rounds require planning a three-capture route. */
const PB_CAPTURE = {
  k: [
    "d4 e4 f4 | pe4 pf4 ne5 pd6",
    "f3 f4 f5 | pf4 pf5 ne4 pd5",
    "d4 e4 f4 | pe4 pf4 ne5 pd6 pd3 rd1",
    "d4 e4 f4 g4 | pe4 pf4 pg4 pc4 pd3 rd1",
    "d4 e4 f4 g5 | pe4 pf4 rg5 pc4 pd3 rd1 pf3 bh5",
  ],
  q: [
    "d4 h4 h7 | ph4 ph7 pd2 rc2 pf6 pe7",
    "e5 a5 a2 | pa5 pa2 pe7 rf7 pc3 pd4 rd6",
    "d4 h4 h7 | ph4 ph7 pd2 rc2 pf6 pe7 ph2 rg2",
    "d4 d6 f6 f3 | pd6 pf6 pf3 pa4 pe5",
    "e4 b4 b7 e7 | pb4 pb7 pe7 pf3 pc6 pe6 pf7 rg7",
  ],
  r: [
    "d4 d6 f6 | pd6 pf6 pd2 rc2 pb6 ra6",
    "e5 e3 c3 | pe3 pc3 pe7 rf7 pg3 rh3",
    "d4 d6 f6 | pd6 pf6 pd2 rc2 pb6 ra6 nd8 rb8",
    "d4 d6 f6 f3 | pd6 pf6 pf3 pb4",
    "e3 b3 b6 f6 | pb3 pb6 pf6 pe5 nf7 pe2 pa3",
  ],
  b: [
    "d4 f6 h4 | pf6 ph4 pb2 rb1 nd8 rb8",
    "e5 c3 a5 | pc3 pa5 pg7 rg8 ne1 ng2",
    "d4 f6 h4 | pf6 ph4 pb2 rb1 nd8 rb8 ng7 rg8",
    "f3 d5 b3 a2 | pd5 pb3 pa2 pg4",
    "d4 f6 h4 g3 | pf6 ph4 pg3 pc5",
  ],
  n: [
    "d4 f5 h6 | pf5 ph6 pc2 pd3 pe7 re8",
    "e5 c4 a3 | pc4 pa3 pf7 pe8 pd2 rd1",
    "d4 f5 h6 | pf5 ph6 pc2 pd3 pe2 pe7 re8",
    "b3 d4 f5 h6 | pd4 pf5 ph6 nc1",
    "d4 f5 h6 f7 | pf5 ph6 pf7 pc2 pe7 nd5",
  ],
  p: [
    "d3 e4 f5 | pe4 rf5 pc4 pb5 nd5 rd7",
    "e3 d4 c5 | pd4 rc5 pf4 pg5 ne5 re7",
    "c3 d4 e5 | nd4 ne5 bb4 pa5 nc5 rc7",
    "d3 e4 f5 g6 | pe4 nf5 rg6 pc4 nd5 rd7",
    "e3 f4 g5 f6 | pf4 ng5 nf6 pd4 ne5 pd6 nh6 rh8",
  ],
};
const PB_VAL={p:1,n:3,b:3,r:5,q:9};
function pbCaptureBoard(t,round){
  const [route,pieces]=PB_CAPTURE[t][round].split(" | ");
  const [start,...solution]=route.split(" ");
  const board=Object.fromEntries(pieces.split(" ").map(([type,file,rank])=>[file+rank,"b"+type.toUpperCase()]));
  return {start,board:{...board,[start]:"w"+t.toUpperCase()},solution};
}
function pbCaptureChoices(t,board,from){
  const off={...board};delete off[from];
  const enemies=Object.keys(off).filter(g=>off[g][0]==="b");
  return Object.fromEntries(pbMoves(t,"w",from,board).cp.map(to=>[to,enemies.filter(g=>g!==to&&pbAtt(off[g][1].toLowerCase(),"b",g,off).includes(to))]));
}
function pbCaptureAfter(board,from,to){
  const next={...board,[to]:board[from]};delete next[from];
  return next;
}
function pbCanFinishCapture(t,board,from,left){
  return left===0||Object.entries(pbCaptureChoices(t,board,from)).some(([to,guards])=>
    !guards.length&&pbCanFinishCapture(t,pbCaptureAfter(board,from,to),to,left-1));
}
function pbCapStep(){
  BP.cg=pbCaptureChoices(BP.k,BP.B,BP.sq);
  BP.caps=Object.keys(BP.cg);
  BP.ghi=[];BP.sel=false;
}
function pbStarRound(t){
  for(let n=0;n<400;n++){
    const sq=pbStart(t,true),[f0,r0]=pbXY(sq);let st;
    if(t==="p"){const c=[];for(let k=+sq[1]+1;k<=7;k++)c.push(sq[0]+k);st=shuffle(c).slice(0,2)}
    else{const all=[];for(let f=0;f<8;f++)for(let r=0;r<8;r++){const s=pbSq(f,r);if(s!==sq&&(t!=="k"||Math.max(Math.abs(f-f0),Math.abs(r-r0))<=3))all.push(s)}st=shuffle(all).slice(0,3)}
    const D={};[sq,...st].forEach(s=>D[s]=pbBFS(t,s));
    const perm=a=>a.length<2?[a]:a.flatMap((x,i)=>perm(a.filter((_,j)=>j!==i)).map(p=>[x,...p]));
    let par=1e9;perm(st).forEach(o=>{let c=0,at=sq;for(const s of o){c+=D[at][s]===undefined?1e9:D[at][s];at=s}if(c<par)par=c});
    if(par<=6&&par>=st.length){BP.B={[sq]:"w"+t.toUpperCase()};BP.sq=sq;BP.stars=st;BP.par=par;BP.moves=0;return true}}
  return false}
/* Challenge: harder level with MORE than one piece. You get two of the piece (the king plays alone),
   you must capture all 3 black pawns. No white pawns are on the board. The solver below finds the best move count. */
function pbDSolve(t,wp,blk,bp,limit){const T="w"+t.toUpperCase(),key=(p,m)=>[...p].sort().join(".")+"|"+m,M0=(1<<bp.length)-1,seen=new Set([key(wp,M0)]);if(!M0)return 0;let q=[[wp,M0]],d=0;
  while(q.length&&d<limit){d++;const nq=[];
    for(const [P,m] of q)for(let i=0;i<P.length;i++){const B={};blk.forEach(x=>B[x]="wP");bp.forEach((x,j)=>{if(m>>j&1)B[x]="bP"});P.forEach(x=>{B[x]=T});
      const r=pbMoves(t,"w",P[i],B);
      for(const x of r.mv.concat(r.cp)){let m2=m;if(r.cp.includes(x))m2=m&~(1<<bp.indexOf(x));const P2=P.slice();P2[i]=x;if(!m2)return d;const k=key(P2,m2);if(!seen.has(k)){seen.add(k);nq.push([P2,m2])}}}
    q=nq}
  return -1}
function pbDoubleRound(t){const T="w"+t.toUpperCase(),nb=0;
  for(let n=0;n<80;n++){const B={},rs=(lo,hi)=>{let x;do{x=BF[pbRI(8)]+(lo+pbRI(hi-lo+1))}while(B[x]);return x};
    const wp=[],blk=[],bp=[];
    for(let i=0;i<(t==="k"?1:2);i++){const x=t==="p"?rs(2,5):rs(1,8);B[x]=T;wp.push(x)}
    for(let i=0;i<nb;i++){const x=rs(2,7);B[x]="wP";blk.push(x)}
    if(t==="p"){/* pawns only capture diagonally forward, so put the targets inside the area the pawns can reach */
      const cand=[];wp.forEach(w=>{const [f,r]=pbXY(w);for(let dr=1;dr<=4;dr++)for(let df=-dr;df<=dr;df++){const x=pbSq(f+df,r+dr);if(x&&+x[1]>=3&&+x[1]<=7&&!B[x]&&!cand.includes(x))cand.push(x)}});
      shuffle(cand).slice(0,3).forEach(x=>{B[x]="bP";bp.push(x)});if(bp.length<3)continue}
    else for(let i=0;i<3;i++){const x=rs(2,7);B[x]="bP";bp.push(x)}
    const par=pbDSolve(t,wp,blk,bp,7);
    if(par>=3&&par<=7){BP.B=B;BP.dw=wp;BP.blk=blk;BP.bp=bp;BP.par=par;BP.moves=0;BP.ds="";BP.dh=[];BP.dhint=[];BP.d0={B:{...B},dw:wp.slice(),bp:bp.slice()};return true}}
  return false}
function pbDHint(){const t=BP.k;let best=null;
  BP.dw.forEach((w,i)=>{const r=pbMoves(t,"w",w,BP.B);r.mv.concat(r.cp).forEach(x=>{const P=BP.dw.slice();P[i]=x;const bp=BP.bp.filter(y=>y!==x),d=pbDSolve(t,P,[],bp,7);if(d>=0&&(!best||d<best.d))best={d,m:[w,x]}})});
  return best?best.m:[]}
function pbDTap(s){const t=BP.k,T="w"+t.toUpperCase(),n=NAMES[t];
  if(BP.dw.includes(s)){BP.ds=BP.ds===s?"":s;BP.msg="";BP.bad="";render();return}
  if(!BP.ds)return;
  const r=pbMoves(t,"w",BP.ds,BP.B),cap=r.cp.includes(s);
  if(!r.mv.includes(s)&&!cap){BP.bad=s;BP.msg=BP.B[s]==="wP"&&BP.blk.includes(s)?"Your own pawn is in the way.":`The ${n} can not go there.`;sfx("wrong");render();return}
  BP.dh.push({B:{...BP.B},dw:BP.dw.slice(),bp:BP.bp.slice(),moves:BP.moves});BP.dhint=[];const before={...BP.B};delete BP.B[BP.ds];BP.B[s]=T;BP.dw=BP.dw.map(x=>x===BP.ds?s:x);if(cap)BP.bp=BP.bp.filter(x=>x!==s);
  BP.ds="";BP.bad="";BP.moves++;pbAnimFrom(before);sfx(cap?"capture":"move");
  if(!BP.bp.length){BP.lock=true;const dm=BP.moves-BP.par,good=dm<=1;if(good)BP.ok++;
    BP.msg=dm<=0?`Perfect! All pawns in ${BP.moves} moves!`:dm===1?`Good! ${BP.moves} moves. The best is ${BP.par}.`:`${BP.moves} moves. The best is ${BP.par}. Try to beat it next round!`;render();basLater(pbNext,good?900:1900);return}
  BP.msg="";render()}
function pbRound(){const t=BP.k,W="w"+t.toUpperCase();BP.sel=false;BP.miss=false;BP.hint=false;BP.bad="";BP.okSq="";BP.lock=false;BP.msg="";BP.caps=[];BP.stars=[];BP.good="";BP.tgt="";BP.anim=null;BP.gone=null;BP.pop="";BP.born=null;BP.ghi=[];
  BP.gd=[];BP.dz=[];BP.hintSq=[];
  if(BP.g==="m"){const R=pbMoveRound(t,BP.r);BP.sq=R.sq;BP.B={[R.sq]:W};R.gd.forEach(g=>BP.B[g.sq]="b"+g.t.toUpperCase());BP.gd=R.gd;BP.dz=pbDanger(R.gd);
    BP.chain=R.ch;BP.ci=0;BP.tgt="";BP.par=R.par;BP.moves=0}
  else if(BP.g==="d"){if(!pbDoubleRound(t))pbDoubleRound(t)}
  else if(BP.g==="c"){
    const {start,board,solution}=pbCaptureBoard(t,BP.r);
    BP.sq=start;BP.B=board;BP.cs=0;BP.captureTotal=solution.length;pbCapStep();
  }
  else pbStarRound(t);
  if(BP.g==="m"||BP.g==="s")BP.starStart={sq:BP.sq,board:{...BP.B},targets:[...(BP.g==="m"?BP.chain:BP.stars)]};
}
/* Move it, 5 rounds that ramp up:
   1-2: a trail of 3 then 4 stars, each one move from the last. 3: 3 scattered stars that need a detour.
   4: 4 stars and one black guard. 5: 5 stars and two guards. Guarded squares are off limits (the pawn only gets trails). */
function pbMoveRound(t,r){
  if(t==="k"&&r===0)return {sq:"c3",ch:["b4","c4","d3"],par:3,gd:[]};
  const trail=n=>{for(let a=0;a<200;a++){const sq=pbStart(t,t==="p"),ch=[];let cur=sq;
      for(let i=0;i<n;i++){const mv=pbMoves(t,"w",cur,{}).mv.filter(x=>x!==sq&&!ch.includes(x));if(!mv.length)break;cur=mv[pbRI(mv.length)];ch.push(cur)}
      if(ch.length===n||a>150)return {sq,ch,par:ch.length,gd:[]}}};
  if(t==="p")return trail([2,3,4,4,5][r]||3);
  if(r<2)return trail(r?4:3);
  const want=[0,0,3,4,5][r],ng=[0,0,0,1,2][r],extra=[0,0,1,1,2][r];
  for(let a=0;a<400;a++){const sq=pbStart(t),[f0,r0]=pbXY(sq),gd=[],used=new Set([sq]);
    for(let i=0;i<ng;i++){const g=pbEmpty(Object.fromEntries([...used].map(x=>[x,1]))),ty="nb"[pbRI(2)];gd.push({sq:g,t:ty});used.add(g)}
    const dz=new Set(pbDanger(gd));if(dz.has(sq))continue;
    const free=[];for(let f=0;f<8;f++)for(let k=0;k<8;k++){const x=pbSq(f,k);if(!used.has(x)&&!dz.has(x)&&(t!=="b"||(f+k)%2===(f0+r0)%2)&&(t!=="k"||Math.max(Math.abs(f-f0),Math.abs(k-r0))<=3))free.push(x)}
    const ch=shuffle(free).slice(0,want);if(ch.length<want)continue;
    const sol=pbLSolve(t,sq,[],ch.map(x=>({sq:x,cap:false})),want+5,gd);
    if(!sol||sol.par<want+extra||sol.par>want+4)continue;
    if(gd.length&&!sol.path.some(([,to])=>pbAtt(t,"w",to,{}).some(y=>dz.has(y))))continue;   /* the guard must actually be in the way */
    return {sq,ch,par:sol.par,gd}}
  return trail(3)}
function pbGameStart(g){BAS.tok++;BP.v="game";BP.g=g;BP.n=5;BP.r=0;BP.ok=0;BP.fin=null;pbRound();render()}
function pbNext(){if(BP.r<BP.n-1){BP.r++;pbRound();render()}else pbFinish()}
function pbFinish(){const pct=Math.round(BP.ok/BP.n*100),e=pbE(BP.k),old=e.pct||0,i=PB_P.findIndex(x=>x.t===BP.k);
  if(pct>(e[BP.g]||0))e[BP.g]=pct;
  e.pct=Math.round(((e.m||0)+(e.c||0)+(e.s||0))/3);e.stars=basStarN(e.pct);save();
  BP.fin={pct,stars:basStarN(pct),lesson:e.pct,pass:e.pct>=80,bonus:BP.g==="d"};
  if(old<80&&e.pct>=80)celebrate("star","Lesson passed!",PB_P[i+1]?"Next: "+PB_P[i+1].name:"Next: Special rules");
  render()}
function pbChallenge({index,total,title,goal,score,board,progress,stats,tip,status,hint,restart,undo=false}){
  const piece=pbPD(BP.k).name;
  return `<section class="view pb-challenge">
    <header class="pb-challenge-head">
      <button class="back" data-p="hub" aria-label="Back to the ${piece.toLowerCase()} lesson">Learn / Chess Basics / The ${piece}</button>
      <h1>Master the ${piece}</h1>
      <span class="pb-challenge-score">${score}</span>
      <div class="pb-challenge-steps" aria-hidden="true">${Array.from({length:total},(_,i)=>`<i${i<index?' class="done"':i===index?' class="current"':""}></i>`).join("")}</div>
    </header>
    <div class="pb-challenge-grid">
      <div class="pb-challenge-board">${board}</div>
      <aside class="pb-challenge-panel">
        <div><span class="pb-challenge-level">Level ${index+1} of ${total}</span><h2>${title}</h2><p class="li-m">${goal}</p></div>
        ${progress}
        <dl class="pb-challenge-stats">${stats.map(([name,value])=>`<div><dt>${name}</dt><dd>${value}</dd></div>`).join("")}</dl>
        <div class="pb-challenge-tip"><b>Coach’s tip</b><p>${tip}</p></div>
        <p class="pb-challenge-status" role="status">${esc(status)}</p>
        <div class="pb-challenge-actions">
          <button class="btn" data-p="${hint}" ${BP.lock?"disabled":""}>Show me a hint</button>
          <div class="pb-challenge-secondary">
            ${undo?`<button class="btn ghost" data-p="lvundo" ${BP.hist.length?"":"disabled"}>Undo</button>`:""}
            <button class="btn ghost" data-p="${restart}" ${BP.lock?"disabled":""}>Restart challenge</button>
          </div>
        </div>
      </aside>
    </div>
  </section>`;
}
function pbChallengeTargets(total,left){
  return `<div class="pb-challenge-targets"><span aria-hidden="true" class="pb-challenge-stars">${Array.from({length:total},(_,i)=>i<total-left?"✓":"★").join(" ")}</span><span aria-label="${total-left} of ${total} targets collected">${total-left} / ${total}</span></div>`;
}
function pbGame(){
  const x=pbPD(BP.k),n=x.name.toLowerCase(),g=BP.g,D=g==="d",ssq=D?BP.ds:(BP.sel?BP.sq:""),sel=!!ssq,m=ssq?pbMoves(BP.k,"w",ssq,BP.B):{mv:[],cp:[]};
  if(D)return `<section class="stack view bas"><button class="back" data-p="hub">← ${x.name}</button><div class="bas-bar"><span>${BP.r+1} of ${BP.n}</span><span>Moves ${BP.moves} · Best ${BP.par}</span></div>
    <div class="bar"><i style="width:${(BP.r+1)/BP.n*100}%"></i></div><h2 class="bas-target">${BP.k==="k"?"Capture all 3 pawns":`Capture all 3 pawns with your two ${n}s`}</h2>
    ${pbBoard({B:BP.B,sel:ssq,dots:m.mv,caps:m.cp,hi:BP.dhint||[],bad:BP.bad,coords:true,anim:BP.anim,gone:BP.gone})}
    <div class="ds-status pb-st" role="status">${BP.msg||(sel?"Tap a pawn to capture it, or a dot to move.":BP.k==="k"?"Tap your king to start.":`Tap one of your ${n}s. Use both to save moves.`)}</div>
    <div class="row" style="justify-content:center;flex-wrap:wrap"><button class="btn ghost" data-p="dundo" ${BP.dh&&BP.dh.length&&!BP.lock?"":"disabled"}>Undo</button><button class="btn ghost" data-p="dhint" ${BP.lock?"disabled":""}>Hint</button><button class="btn ghost" data-p="drestart" ${BP.lock?"disabled":""}>Restart</button></div></section>`;
  const capture=g==="c", stars=capture?[]:g==="m"?BP.chain:BP.stars;
  const cleared=Math.max(BP.ok,Math.round((pbGet(BP.k)[g]||0)*BP.n/100));
  const status=BP.msg||(capture?(sel?"Which piece can you take without being captured back?":`Tap your ${n}. ${BP.caps.length} black pieces are in reach.`):sel?"Tap where it goes.":`Tap your ${n} to start.`);
  return pbChallenge({
    index:BP.r,total:BP.n,title:capture?"Safe Captures":"Star Collector",
    goal:capture?`Find a route that captures ${BP.captureTotal} pieces without losing your ${n}. Only captures are allowed.`:`Collect all ${BP.starStart.targets.length} stars with your ${n} in ${BP.par} moves.`,
    score:capture?`${cleared} / ${BP.n} rounds cleared`:`★ ${cleared*3} / ${BP.n*3} stars`,
    board:pbBoard({B:BP.B,sel:ssq,dots:g==="s"?m.mv:g==="m"&&BP.hint?m.mv.filter(y=>!BP.dz.includes(y)):[],caps:capture?m.cp:[],
      hi:capture?BP.ghi:BP.hintSq,stars,dz:g==="m"?BP.dz:[],bad:BP.bad,ok:BP.okSq,coords:true,anim:BP.anim,gone:BP.gone,pop:BP.pop,born:BP.born}),
    progress:capture?"":pbChallengeTargets(BP.starStart.targets.length,stars.length),
    stats:capture?[["Capture",`${BP.cs+1} / ${BP.captureTotal}`],["Choices",BP.lock?"—":BP.caps.length]]:[["Your moves",BP.moves],["Best moves",BP.par]],
    tip:capture?(BP.captureTotal>2?"Some captures are safe now but leave no next target. Plan the whole route.":"Trace each defender’s line after your piece leaves its square."):BP.dz.length?`${x.mv} Stay off the red squares.`:x.mv,
    status,hint:"pbhint",restart:"pbrestart",
  });
}
function pbGameHint(){
  if(BP.g==="c"){
    const decoy=BP.caps.find(s=>BP.cg[s].length);
    BP.ghi=BP.cg[decoy]||[];
    if(BP.captureTotal>2){
      const left=BP.captureTotal-BP.cs-1;
      const next=BP.caps.find(s=>!BP.cg[s].length&&pbCanFinishCapture(BP.k,pbCaptureAfter(BP.B,BP.sq,s),s,left));
      BP.ghi=next?[next]:[];
      BP.msg=next?`Look at ${next}. What can your piece capture from there?`:"Check which captures keep the route open.";
    }else BP.msg=decoy?`The highlighted piece guards ${decoy}. Look for a capture with no defender.`:"Look for a capture with no defender.";
  }else{
    const targets=(BP.g==="m"?BP.chain:BP.stars).map(s=>({sq:s,cap:false}));
    const next=pbLSolve(BP.k,BP.sq,[],targets,24,BP.gd)?.path[0];
    BP.hintSq=next||[];BP.msg=next?`Try moving from ${next[0]} to ${next[1]}.`:"Restart the challenge to try another route.";
  }
  render();
}
function pbGameRestart(){
  BAS.tok++;
  if(BP.g==="c")pbRound();
  else{
    const {sq,board,targets}=BP.starStart;
    BP.sq=sq;BP.B={...board};
    if(BP.g==="m")BP.chain=[...targets];else BP.stars=[...targets];
    Object.assign(BP,{moves:0,sel:false,miss:false,lock:false,hint:false,msg:"",bad:"",okSq:"",hintSq:[],anim:null,gone:null,pop:""});
  }
  render();
}
function pbResult(){const f=BP.fin,x=pbPD(BP.k),nx=PB_P[PB_P.indexOf(x)+1];
  return `<section class="stack view bas"><button class="back" data-p="hub">← ${x.name}</button><div class="card bas-res"><div class="bas-big">${f.pct}%</div>${basStars(f.stars)}
    <h2>${f.pct>=80?"Great job!":"Almost there"}</h2>
    <p class="li-m">${f.bonus?(f.pct>=80?"Challenge complete! You used your pieces together.":"Try the challenge again to get 80%."):f.pass?`Lesson passed! ${nx?"Next up: the "+nx.name.toLowerCase()+".":"Next up: Special rules."}`:`Lesson score: ${f.lesson}%. Play all 3 games and get 80% to pass this piece.`}</p>
    <div class="row" style="justify-content:center"><button class="btn ghost" data-p="again">Try again</button><button class="btn" data-p="hub">Continue</button></div></div></section>`}
/* ---- Star levels (like Lichess "Grab all the stars!"): 5 fixed levels per piece, easy to hard. Collect every star in any order;
   passing over a star does not count, you must land on it. The pawn also captures black pawns. 3 stars = the best possible moves. ---- */
/* Star levels: fixed levels (like Lichess "Learn"), easy to hard. Level 1 shows the route. Best scores (par) come from the solver below.
   Later levels need detours (par is more than the number of stars). Levels 3-6 add black guards: their squares are off limits and
   they force a longer route (checked: the best route with guards is longer than without). Six levels for every piece. No white pawns as blockers. */
const PB_LV={
 k:[{start:"e7",blk:[],gd:[],tg:[{sq:"g5",cap:false},{sq:"f4",cap:false}],par:3},{start:"b1",blk:[],gd:[],tg:[{sq:"b5",cap:false},{sq:"c4",cap:false},{sq:"d1",cap:false}],par:6},{start:"b1",blk:[],gd:[{sq:"a1",t:"b"}],tg:[{sq:"f2",cap:false},{sq:"c1",cap:false},{sq:"a3",cap:false},{sq:"e1",cap:false}],par:8},{start:"f1",blk:[],gd:[{sq:"g4",t:"n"}],tg:[{sq:"c3",cap:false},{sq:"h5",cap:false},{sq:"f3",cap:false},{sq:"d3",cap:false},{sq:"d2",cap:false}],par:9},{start:"b5",blk:[],gd:[{sq:"h5",t:"n"},{sq:"b4",t:"n"}],tg:[{sq:"c4",cap:false},{sq:"b7",cap:false},{sq:"b3",cap:false},{sq:"e4",cap:false},{sq:"b2",cap:false}],par:10},{start:"h2",blk:[],gd:[{sq:"e1",t:"b"},{sq:"d4",t:"n"}],tg:[{sq:"f4",cap:false},{sq:"e4",cap:false},{sq:"d6",cap:false},{sq:"f1",cap:false},{sq:"g5",cap:false},{sq:"h6",cap:false}],par:12}],
 q:[{start:"c5",blk:[],gd:[],tg:[{sq:"b2",cap:false},{sq:"b4",cap:false}],par:2},{start:"e5",blk:[],gd:[],tg:[{sq:"d7",cap:false},{sq:"d2",cap:false},{sq:"a8",cap:false},{sq:"e2",cap:false}],par:5},{start:"d5",blk:[],gd:[{sq:"g6",t:"n"}],tg:[{sq:"g5",cap:false},{sq:"d3",cap:false},{sq:"g8",cap:false},{sq:"f3",cap:false}],par:6},{start:"a6",blk:[],gd:[{sq:"d4",t:"n"}],tg:[{sq:"e5",cap:false},{sq:"h8",cap:false},{sq:"b7",cap:false},{sq:"h5",cap:false},{sq:"a1",cap:false}],par:7},{start:"b8",blk:[],gd:[{sq:"f3",t:"r"},{sq:"h2",t:"n"}],tg:[{sq:"a8",cap:false},{sq:"e1",cap:false},{sq:"g2",cap:false},{sq:"d4",cap:false},{sq:"c7",cap:false},{sq:"d6",cap:false}],par:9},{start:"a3",blk:[],gd:[{sq:"h6",t:"r"},{sq:"d2",t:"n"}],tg:[{sq:"b2",cap:false},{sq:"e1",cap:false},{sq:"c5",cap:false},{sq:"g2",cap:false},{sq:"a5",cap:false},{sq:"d7",cap:false},{sq:"d5",cap:false}],par:10}],
 r:[{start:"c7",blk:[],gd:[],tg:[{sq:"a4",cap:false},{sq:"a1",cap:false}],par:3},{start:"h6",blk:[],gd:[],tg:[{sq:"h4",cap:false},{sq:"h1",cap:false},{sq:"c7",cap:false}],par:4},{start:"d6",blk:[],gd:[{sq:"e6",t:"b"}],tg:[{sq:"h6",cap:false},{sq:"e1",cap:false},{sq:"c3",cap:false},{sq:"a1",cap:false}],par:7},{start:"c5",blk:[],gd:[{sq:"h6",t:"n"}],tg:[{sq:"c8",cap:false},{sq:"h2",cap:false},{sq:"a2",cap:false},{sq:"g7",cap:false},{sq:"h7",cap:false}],par:7},{start:"h4",blk:[],gd:[{sq:"f2",t:"r"},{sq:"b4",t:"b"}],tg:[{sq:"e4",cap:false},{sq:"g4",cap:false},{sq:"g6",cap:false},{sq:"d7",cap:false},{sq:"b3",cap:false},{sq:"a4",cap:false}],par:9},{start:"c3",blk:[],gd:[{sq:"e7",t:"r"},{sq:"g3",t:"b"}],tg:[{sq:"f1",cap:false},{sq:"g4",cap:false},{sq:"g2",cap:false},{sq:"g8",cap:false},{sq:"a1",cap:false},{sq:"h5",cap:false},{sq:"c6",cap:false}],par:11}],
 b:[{start:"f1",blk:[],gd:[],tg:[{sq:"c6",cap:false},{sq:"g2",cap:false}],par:2},{start:"e2",blk:[],gd:[],tg:[{sq:"d3",cap:false},{sq:"a4",cap:false},{sq:"g4",cap:false}],par:5},{start:"d3",blk:[],gd:[{sq:"e6",t:"n"}],tg:[{sq:"f5",cap:false},{sq:"c4",cap:false},{sq:"g8",cap:false},{sq:"a4",cap:false}],par:7},{start:"c8",blk:[],gd:[{sq:"e1",t:"n"}],tg:[{sq:"h1",cap:false},{sq:"h7",cap:false},{sq:"e4",cap:false},{sq:"d7",cap:false},{sq:"d1",cap:false}],par:8},{start:"a2",blk:[],gd:[{sq:"g7",t:"r"},{sq:"h5",t:"n"}],tg:[{sq:"c2",cap:false},{sq:"b3",cap:false},{sq:"f5",cap:false},{sq:"a4",cap:false},{sq:"a6",cap:false},{sq:"a8",cap:false}],par:9},{start:"g1",blk:[],gd:[{sq:"e7",t:"r"},{sq:"a4",t:"b"}],tg:[{sq:"a3",cap:false},{sq:"d6",cap:false},{sq:"a5",cap:false},{sq:"g3",cap:false},{sq:"f8",cap:false},{sq:"b2",cap:false}],par:10}],
 n:[{start:"g6",blk:[],gd:[],tg:[{sq:"f5",cap:false},{sq:"g3",cap:false}],par:3},{start:"g5",blk:[],gd:[],tg:[{sq:"h6",cap:false},{sq:"d4",cap:false},{sq:"e6",cap:false}],par:4},{start:"g2",blk:[],gd:[{sq:"d4",t:"b"}],tg:[{sq:"h4",cap:false},{sq:"h7",cap:false},{sq:"g4",cap:false},{sq:"g5",cap:false}],par:8},{start:"a5",blk:[],gd:[{sq:"b7",t:"b"}],tg:[{sq:"a1",cap:false},{sq:"c2",cap:false},{sq:"g1",cap:false},{sq:"e1",cap:false}],par:8},{start:"g5",blk:[],gd:[{sq:"f1",t:"b"},{sq:"e5",t:"n"}],tg:[{sq:"h5",cap:false},{sq:"h6",cap:false},{sq:"g3",cap:false},{sq:"f8",cap:false},{sq:"h4",cap:false}],par:10},{start:"e7",blk:[],gd:[{sq:"b2",t:"b"},{sq:"b7",t:"b"}],tg:[{sq:"e6",cap:false},{sq:"g3",cap:false},{sq:"c2",cap:false},{sq:"c7",cap:false},{sq:"b6",cap:false},{sq:"d6",cap:false}],par:13}],
 p:[{start:"e2",blk:[],tg:[{sq:"e3",cap:false},{sq:"e4",cap:false}],par:2},{start:"f2",blk:[],tg:[{sq:"g3",cap:true},{sq:"g4",cap:false},{sq:"g5",cap:false}],par:3},{start:"e2",blk:[],tg:[{sq:"d3",cap:true},{sq:"d4",cap:false},{sq:"d5",cap:false},{sq:"d7",cap:false}],par:5},{start:"c2",blk:[],tg:[{sq:"b3",cap:true},{sq:"b4",cap:false},{sq:"c5",cap:true},{sq:"c7",cap:false}],par:5},{start:"c2",blk:[],tg:[{sq:"b3",cap:true},{sq:"a4",cap:true},{sq:"a5",cap:false},{sq:"a6",cap:false},{sq:"a7",cap:false}],par:5},{start:"c2",blk:[],tg:[{sq:"b3",cap:true},{sq:"c4",cap:true},{sq:"d5",cap:true},{sq:"d6",cap:false},{sq:"d7",cap:false}],par:5}]};
const pbLvN=k=>PB_LV[k].length;
/* Guards: black pieces that never move. Your piece may not step on a square they attack, and may not capture them. */
function pbDanger(gd,blk){const B={};(blk||[]).forEach(x=>B[x]="wP");(gd||[]).forEach(g=>B[g.sq]="b"+g.t.toUpperCase());const d=new Set();(gd||[]).forEach(g=>pbAtt(g.t,"b",g.sq,B).forEach(x=>d.add(x)));return [...d]}
const pbGName=(gd,s)=>{const g=(gd||[]).find(g=>pbAtt(g.t,"b",g.sq,Object.fromEntries(gd.map(x=>[x.sq,"b"+x.t.toUpperCase()]))).includes(s));return g?NAMES[g.t]:"piece"};
function pbLSolve(t,start,blk,tg,limit,gd){const T="w"+t.toUpperCase(),full=(1<<tg.length)-1,idx={},dz=new Set(pbDanger(gd,blk));tg.forEach((x,j)=>idx[x.sq]=j);
  const par=new Map([[start+"|"+full,null]]);let q=[[start,full]],d=0;
  while(q.length&&d<limit){d++;const nq=[];
    for(const [sq,m] of q){const B={};blk.forEach(x=>B[x]="wP");(gd||[]).forEach(g=>B[g.sq]="b"+g.t.toUpperCase());tg.forEach((x,j)=>{if(x.cap&&(m>>j&1))B[x.sq]="bP"});B[sq]=T;
      const r=pbMoves(t,"w",sq,B);
      for(const x of r.mv.filter(y=>!dz.has(y)).concat(r.cp.filter(y=>idx[y]!==undefined&&tg[idx[y]].cap))){const j=idx[x];let m2=m;if(j!==undefined&&(m>>j&1))m2=m&~(1<<j);const k=x+"|"+m2;if(par.has(k))continue;par.set(k,[sq+"|"+m,[sq,x]]);
        if(!m2){const path=[];let c=k;while(par.get(c)){const e=par.get(c);path.unshift(e[1]);c=e[0]}return {par:d,path}}nq.push([x,m2])}}
    q=nq}
  return null}
const pbLevel=(t,i)=>PB_LV[t][i];
/* level 1 shows the way: glow the next best move */
function pbLvGuide(){if(BP.li!==0||BP.lock)return;const L=BP.lv,tg=L.tg.filter(x=>BP.stars.includes(x.sq)||BP.caps.includes(x.sq)),r=pbLSolve(BP.k,BP.sq,L.blk,tg,16,L.gd);BP.hintSq=r?r.path[0]:[]}
function pbLvStart(i){BAS.tok++;const t=BP.k,L=pbLevel(t,i),T="w"+t.toUpperCase();
  BP.v="game";BP.g="l";BP.li=i;BP.fin=null;BP.lv=L;BP.B={[L.start]:T};L.blk.forEach(x=>BP.B[x]="wP");(L.gd||[]).forEach(g=>BP.B[g.sq]="b"+g.t.toUpperCase());L.tg.forEach(x=>{if(x.cap)BP.B[x.sq]="bP"});BP.gd=L.gd||[];BP.dz=pbDanger(BP.gd,L.blk);
  BP.sq=L.start;BP.stars=L.tg.filter(x=>!x.cap).map(x=>x.sq);BP.caps=L.tg.filter(x=>x.cap).map(x=>x.sq);BP.moves=0;BP.hist=[];BP.sel=false;BP.lock=false;BP.msg="";BP.bad="";BP.hintSq=[];BP.anim=null;BP.gone=null;BP.pop="";pbLvGuide();render()}
function pbLTap(s){const t=BP.k,T="w"+t.toUpperCase(),n=NAMES[t];if(BP.lock||BP.fin)return;
  if(s===BP.sq){BP.sel=!BP.sel;BP.hintSq=[];BP.msg="";BP.bad="";pbLvGuide();render();return}
  if(!BP.sel)return;
  const r=pbMoves(t,"w",BP.sq,BP.B),cap=r.cp.includes(s)&&BP.caps.includes(s);
  if(r.cp.includes(s)&&!cap){BP.bad=s;BP.msg=`Leave the black ${NAMES[BP.B[s][1].toLowerCase()]} alone. Just keep off the squares it guards.`;sfx("wrong");render();return}
  if(r.mv.includes(s)&&BP.dz.includes(s)){BP.bad=s;BP.msg=`The black ${pbGName(BP.gd,s)} guards ${s}. Your ${n} would be captured there!`;sfx("wrong");render();return}
  if(!r.mv.includes(s)&&!cap){BP.bad=s;BP.msg=BP.lv.blk.includes(s)?"Your own pawn is in the way.":`The ${n} can not go there.`;sfx("wrong");render();return}
  BP.hist.push({B:{...BP.B},sq:BP.sq,stars:BP.stars.slice(),caps:BP.caps.slice(),moves:BP.moves});
  const before={...BP.B};delete BP.B[BP.sq];BP.B[s]=T;BP.sq=s;BP.sel=false;BP.moves++;BP.bad="";BP.hintSq=[];BP.msg="";
  if(BP.stars.includes(s)){BP.stars=BP.stars.filter(x=>x!==s);BP.pop=s}
  if(cap)BP.caps=BP.caps.filter(x=>x!==s);
  pbAnimFrom(before);sfx(cap?"capture":"move");
  if(!BP.stars.length&&!BP.caps.length){
    const par=BP.lv.par,m=BP.moves,st=m<=par?3:m-par<=Math.max(1,Math.floor(par/8))?2:1,e=pbE(t);
    e.lv=e.lv||[];if(st>(e.lv[BP.li]||0))e.lv[BP.li]=st;
    BP.lock=true;BP.fin={lv:true,stars:st,moves:m,par};save();render();return}
  pbLvGuide();render()}
function pbLvView(){
  const x=pbPD(BP.k),n=x.name.toLowerCase(),m=BP.sel?pbMoves(BP.k,"w",BP.sq,BP.B):{mv:[],cp:[]},left=BP.stars.length+BP.caps.length;
  const total=pbLvN(BP.k),earned=(pbGet(BP.k).lv||[]).slice(0,total).reduce((sum,stars)=>sum+(stars||0),0);
  return pbChallenge({
    index:BP.li,total,title:"Star Collector",score:`★ ${earned} / ${total*3} stars`,
    goal:`Collect every star${BP.k==="p"&&BP.lv.tg.some(target=>target.cap)?" and capture the marked pawns":""} in ${BP.lv.par} moves.`,
    board:pbBoard({B:BP.B,sel:BP.sel?BP.sq:"",dots:m.mv.filter(y=>!BP.dz.includes(y)),caps:m.cp.filter(y=>BP.caps.includes(y)),hi:BP.hintSq,stars:BP.stars,bad:BP.bad,dz:BP.dz,coords:true,anim:BP.anim,gone:BP.gone,pop:BP.pop}),
    progress:pbChallengeTargets(BP.lv.tg.length,left),stats:[["Your moves",BP.moves],["Best moves",BP.lv.par]],
    tip:BP.dz.length?`${x.mv} Stay off the red squares.`:x.mv,
    status:BP.msg||(BP.sel?"Now tap where it goes.":BP.li===0&&BP.hintSq.length?"Follow the highlighted squares.":`Tap your ${n} to start.`),
    hint:"lvhint",restart:"lvrestart",undo:true,
  });
}
function pbLvResult(){const f=BP.fin,x=pbPD(BP.k),last=BP.li>=pbLvN(BP.k)-1;
  return `<section class="stack view bas"><button class="back" data-p="hub">← ${x.name}</button><div class="card bas-res"><div class="bas-big">${f.stars>=3?"Perfect!":"Level cleared!"}</div>${basStars(f.stars)}
    <p class="li-m">You used ${f.moves} move${f.moves===1?"":"s"}. The best is ${f.par}.${f.stars<3?" Try again to get 3 stars.":""}</p>
    <div class="row" style="justify-content:center;flex-wrap:wrap"><button class="btn ghost" data-p="again">Try again</button>${last?`<button class="btn" data-p="hub">Done</button>`:`<button class="btn" data-p="lvnext">Next level</button>`}</div></div></section>`}
const pbLvRow=k=>{const L=(pbGet(k).lv||[]);
  return `<div class="pb-lvs"><span class="eyebrow">Star levels · easy to hard</span><div class="pb-lvrow">${PB_LV[k].map((_,i)=>`<button class="pb-lv" data-p="lvl" data-i="${i}" aria-label="Level ${i+1}, ${L[i]||0} stars"><b>${i+1}</b>${basStars(L[i]||0)}</button>`).join("")}</div></div>`};
const pbSpl=k=>PB_S.filter(x=>x.rule===k);
function pbRules(){const p=p0(),rl=p.rules||{},rz=p.rpz||{};
  return `<section class="stack view bas"><button class="back" data-p="menu">← The pieces</button><div class="eyebrow">Phase 0 · Part B</div><h1>Special rules</h1>
    <p class="li-m">Learn each rule, then try the puzzles.</p><div class="bas-list">${PB_R.map((r,i)=>{const L=pbSpl(r.k),c=L.filter(x=>rz[x.id]).length;
      return `<button class="bas-item" data-p="rule" data-k="${r.k}"><span class="bas-n">${rl[r.k]?ico("check"):i+1}</span><span class="stack"><b>${r.name}</b><span class="li-m">Learn it</span></span>${rl[r.k]?`<span class="pill done">Done</span>`:""}</button>
      <button class="bas-item" data-p="rpz" data-k="${r.k}"><span class="bas-n">${ico("target")}</span><span class="stack"><b>${r.name} puzzles</b><span class="li-m">${L.length} puzzles</span></span><span class="pill${c===L.length?" done":""}">${c} of ${L.length}</span></button>`}).join("")}</div></section>`}
const pbFrameB=(R,i)=>{const f=R.f[i],b={...f.b};if(f.fx)f.fx(b,BP.rp);return b};
function pbRule(){const R=PB_R.find(r=>r.k===BP.rule),i=PB_R.indexOf(R),f=R.f[BP.fr],last=BP.fr===R.f.length-1,b=pbFrameB(R,BP.fr),tap=f.tap||[],d=BP.fadv&&BP.fr>0?pbDiff(pbFrameB(R,BP.fr-1),b):{anim:[],gone:{}};
  const txt=typeof f.t==="function"?f.t(BP.rp):f.t;
  return `<section class="stack view bas"><button class="back" data-p="rules">← Special rules</button><div class="eyebrow">Special rule ${i+1} of ${PB_R.length}</div><h1>${R.name}</h1>
    <div class="bas-bar"><span>Step ${BP.fr+1} of ${R.f.length}</span></div>
    <div class="ds-status pb-st" aria-live="polite">${txt}</div>
    ${f.choose?`<div class="bas-opts">${["q","r","b","n"].map(p=>`<button class="opt pb-pick" data-p="rpick" data-v="${p}" aria-label="${NAMES[p]}"><span class="pc w pk-${p}"></span></button>`).join("")}</div>`:""}
    ${pbBoard({B:b,dots:f.dots||[],hi:tap.length?tap:f.hi||[],bad:f.bad||"",coords:true,anim:d.anim,gone:d.gone})}
    ${!tap.length&&!f.choose&&!last?`<button class="btn big" data-p="rnext">Next</button>`:""}
    ${last?`<div class="card bas-tip"><p><b>Remember:</b> ${R.rem}</p></div><div class="row" style="justify-content:center;flex-wrap:wrap"><button class="btn ghost" data-p="rreplay">Watch again</button><button class="btn ghost" data-p="rpz" data-k="${R.k}">Try puzzles</button><button class="btn" data-p="rdone">Done</button></div>`:""}</section>`}
/* Special-move puzzles: 6 per rule, easy to hard. Real positions, real legal moves (chess.js). goal(move,gameAfter) says whether the move solves it.
   Every position was checked with an engine library (python-chess, Dec 2026): legal, and at least one move meets the goal. */
const PB_S=[
 {id:"c1",rule:"castle",fen:"4k3/8/8/8/8/8/PPPP1PPP/R3K2R w KQ - 0 1",task:"Castle on the kingside (the short side)",hint:"Move the king two squares toward the h-rook.",win:"Castled! The king is safe and the rook joins the game.",no:"That is not castling. Move the king two squares to the right.",goal:m=>m.flags.includes("k")},
 {id:"c2",rule:"castle",fen:"4k3/8/8/8/8/8/PPPP1PPP/R3K2R w KQ - 0 1",task:"Castle on the queenside (the long side)",hint:"Move the king two squares toward the a-rook.",win:"Long castle! King to c1, rook to d1.",no:"Not that one. The king goes two squares toward the a-rook.",goal:m=>m.flags.includes("q")},
 {id:"c3",rule:"castle",fen:"4k3/8/b7/8/8/8/8/R3K2R w KQ - 0 1",task:"Only one castle is allowed. Find it!",hint:"The bishop on a6 watches f1. The king can not pass through an attacked square.",win:"Right! No castling through an attacked square.",no:"Look again: which side is safe to castle?",goal:m=>m.flags.includes("q")},
 {id:"c4",rule:"castle",fen:"4k3/8/8/8/8/8/5n2/R3K2R w - - 0 1",task:"This king has already moved, so it can never castle. The knight attacks your rook. Capture it with the king!",hint:"Your king stands right next to the knight on f2.",win:"Good! Once the king moves, castling is gone for the whole game, but the king can still fight.",no:"Use the king to capture the knight.",goal:m=>m.piece==="k"&&m.captured==="n"},
 {id:"c5",rule:"castle",fen:"4r1k1/8/8/8/8/8/8/R3K2R w KQ - 0 1",task:"You are in check! Castling is not allowed. Step out of check with the king.",hint:"Castling never gets you out of check. Move the king to a safe square.",win:"Safe! You can not castle while in check.",no:"Move the king out of the rook's line.",goal:m=>m.piece==="k"},
 {id:"c6",rule:"castle",fen:"4k3/8/8/8/8/8/3n4/R3K2R w KQ - 0 1",task:"The knight attacks b1 and f1. Can you still castle? Find the move!",hint:"Only the king's path matters: e1, d1 and c1. The rook may pass over an attacked square.",win:"Yes! The rook may cross an attacked square. Only the king's path must be safe.",no:"Look at the king's path on each side.",goal:m=>m.flags.includes("q")},
 {id:"c7",rule:"castle",guard:true,fen:"4k3/8/8/8/8/7n/8/R3K2R w KQ - 0 1",task:"Beware the guard! A black knight is hiding. Castle on the safe side.",hint:"The knight on h3 guards g1, so the short castle would put your king in check.",win:"Right! You can never castle into check. The long side was safe.",no:"Look at the knight on h3. Which side is safe for the king?",goal:m=>m.flags.includes("q")},
 {id:"e1",rule:"enpassant",fen:"4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1",task:"Black's pawn just jumped d7 to d5. Capture it en passant!",hint:"Your pawn on e5 captures diagonally, onto d6.",win:"En passant! You took it as if it had moved one step.",no:"Move your pawn to d6 to capture en passant.",goal:m=>m.flags.includes("e")},
 {id:"e2",rule:"enpassant",fen:"4k3/8/8/pP6/8/8/8/4K3 w - a6 0 1",task:"Black's pawn just jumped a7 to a5. Capture it en passant!",hint:"Your pawn on b5 captures onto a6.",win:"En passant on the edge of the board!",no:"Move your pawn to a6 to capture en passant.",goal:m=>m.flags.includes("e")},
 {id:"e3",rule:"enpassant",fen:"4k3/8/8/2PpP3/8/8/8/4K3 w - d6 0 1",task:"Black's pawn just jumped to d5. Two of your pawns can take it en passant. Pick one!",hint:"Both pawns can land on d6.",win:"Either pawn works. En passant!",no:"Capture en passant: land on d6.",goal:m=>m.flags.includes("e")},
 {id:"e4",rule:"enpassant",fen:"4k3/8/5n2/3pP3/8/8/8/4K3 w - - 0 1",task:"Black's pawn reached d5 two moves ago, so en passant is gone. Find the best pawn capture!",hint:"En passant only works right away. Your pawn can still take the knight on f6.",win:"Right! Too late for en passant, but the knight was free.",no:"En passant is not allowed any more. Look for a normal capture.",goal:m=>m.captured==="n"},
 {id:"e5",rule:"enpassant",fen:"8/4k3/8/3pP3/8/8/8/4K3 w - d6 0 1",task:"Capture en passant and give check at the same time!",hint:"After capturing on d6, your pawn attacks e7.",win:"En passant with check!",no:"Capture en passant: land on d6.",goal:(m,c)=>m.flags.includes("e")&&c.in_check()},
 {id:"e6",rule:"enpassant",fen:"4k3/8/8/3pP3/4K3/8/8/8 w - d6 0 1",task:"Black's pawn jumped to d5 and gives check! Remove it with en passant.",hint:"The pawn on d5 attacks your king. Your e5 pawn can take it on d6.",win:"Check gone, pawn gone. En passant saves the day!",no:"Use en passant to capture the checking pawn.",goal:m=>m.flags.includes("e")},
 {id:"e7",rule:"enpassant",guard:true,fen:"4k3/8/5n2/K2pP2r/8/8/8/8 w - d6 0 1",task:"Beware the guard! En passant would take both pawns off the row and let the rook check your king. Find another capture.",hint:"The rook on h5 is waiting. Your e5 pawn can still take the knight on f6.",win:"Smart! En passant is not allowed if it leaves your king in check.",no:"Your king on a5 must stay safe from the rook. Take the knight instead.",goal:m=>m.captured==="n"},
 {id:"p1",rule:"promotion",fen:"4k3/P7/8/8/8/8/8/4K3 w - - 0 1",task:"Push your pawn to the end and promote it to a queen",hint:"Move the pawn to a8, then pick the queen.",win:"A brand new queen!",no:"Promote to a queen this time.",goal:m=>m.promotion==="q"},
 {id:"p2",rule:"promotion",fen:"6k1/P4ppp/8/8/8/8/8/4K3 w - - 0 1",task:"Promote and give checkmate in one move!",hint:"Black's king is stuck behind its pawns. A new piece on a8 attacks the whole back rank.",win:"Promotion with checkmate!",no:"That is not checkmate. Promote on a8 to a piece that attacks the back rank.",goal:(m,c)=>!!m.promotion&&c.in_checkmate()},
 {id:"p3",rule:"promotion",fen:"3r2k1/4P3/8/8/8/8/8/4K3 w - - 0 1",task:"Capture the rook and promote at the same time",hint:"Your pawn captures diagonally onto d8.",win:"Captured and promoted in one move!",no:"Capture the rook with the pawn.",goal:m=>!!m.captured&&!!m.promotion},
 {id:"p4",rule:"promotion",fen:"8/4P1k1/8/8/8/8/8/4K3 w - - 0 1",task:"Promote to a knight and give check",hint:"A knight on e8 attacks the king on g7.",win:"Knight promotion with check!",no:"Pick the piece that gives check.",goal:(m,c)=>m.promotion==="n"&&c.in_check()},
 {id:"p5",rule:"promotion",fen:"8/5P1k/5K2/8/8/8/8/8 w - - 0 1",task:"Promote, but do not stalemate! A new queen here is only a draw.",hint:"A queen on f8 would take every square from the king. A rook leaves it a move.",win:"Smart! A rook keeps the game going, and you will win.",no:"Careful: that piece leaves Black with no move, or can not win. Try a rook.",goal:m=>m.promotion==="r"},
 {id:"p6",rule:"promotion",fen:"7K/6P1/6pk/6pp/8/8/8/8 w - - 0 1",task:"Checkmate in one! Only one new piece can do it.",hint:"The king on h6 is boxed in by its own pawns. Which piece jumps to attack it from g8?",win:"A knight checkmate! Sometimes the queen is not the best choice.",no:"Not checkmate. Think about how a knight attacks.",goal:(m,c)=>m.promotion==="n"&&c.in_checkmate()},
 {id:"p7",rule:"promotion",guard:true,fen:"2r5/1P5k/8/8/5b2/8/8/4K3 w - - 0 1",task:"Beware the guard! The bishop on f4 watches b8. Promote where your new piece is safe.",hint:"A pawn can promote by capturing. Take the rook on c8!",win:"Great! You won the rook and your new piece is safe.",no:"A new piece on b8 gets captured by the bishop. Promote somewhere else.",goal:m=>!!m.promotion&&m.to==="c8"},
 {id:"k1",rule:"check",fen:"4k3/8/8/8/8/8/8/4K2r w - - 0 1",task:"Your king is in check! Move it to safety",hint:"Step to a square the rook does not attack.",win:"Safe! You moved out of check.",no:"Move the king.",goal:m=>m.piece==="k"},
 {id:"k2",rule:"check",fen:"4k3/8/8/8/8/8/3q4/4K3 w - - 0 1",task:"Check from the queen! Nobody guards her. Capture her with the king.",hint:"The queen is right next to your king.",win:"You took the queen. The king can capture too!",no:"Capture the queen with your king.",goal:m=>m.piece==="k"&&m.captured==="q"},
 {id:"k3",rule:"check",fen:"7k/8/8/8/8/8/1R6/K6r w - - 0 1",task:"Your king is in check! Block it with your rook",hint:"Put the rook between the black rook and your king.",win:"Blocked! The check is gone.",no:"Use your rook to block.",goal:m=>m.piece==="r"},
 {id:"k4",rule:"check",fen:"4k3/8/8/8/8/3n4/8/3RK3 w - - 0 1",task:"Your king is in check! Capture the attacker",hint:"Your rook can take the knight on d3.",win:"You took the piece that was giving check.",no:"Take the knight that gives check.",goal:m=>m.captured==="n"},
 {id:"k5",rule:"check",fen:"4k3/8/8/8/4N3/8/8/4K3 w - - 0 1",task:"Now you attack! Give check with the knight.",hint:"From d6 or f6 the knight attacks e8.",win:"Check! The black king must answer.",no:"That is not check. Find a knight jump that attacks the king.",goal:(m,c)=>m.piece==="n"&&c.in_check()},
 {id:"k6",rule:"check",fen:"4k3/8/8/8/4B3/8/8/K3R3 w - - 0 1",task:"Move the bishop to give check from the rook behind it!",hint:"The bishop blocks the rook. Move it off the e-file.",win:"Discovered check! The rook was waiting behind.",no:"Move the bishop so the rook gives check.",goal:(m,c)=>m.piece==="b"&&c.in_check()},
 {id:"k7",rule:"check",guard:true,fen:"7k/8/8/8/8/2n5/R3q3/4K3 w - - 0 1",task:"Beware the guard! The queen gives check, but the knight guards her. Who can take her?",hint:"Your king can not capture a guarded piece. Your rook on a2 can.",win:"Yes! The king may not take a guarded piece, but your rook can.",no:"The king can not take her: the knight on c3 guards e2. Use your rook.",goal:m=>m.piece==="r"&&m.captured==="q"},
 {id:"m1",rule:"checkmate",fen:"6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1",task:"Checkmate in one move!",hint:"The black king is trapped by its own pawns. Use the rook on the back rank.",win:"Back-rank checkmate!",no:"That is not checkmate. Look for a move that attacks the king with no escape.",goal:(m,c)=>c.in_checkmate()},
 {id:"m2",rule:"checkmate",fen:"4k3/8/4K3/8/8/8/8/7Q w - - 0 1",task:"Queen and king: checkmate on the edge!",hint:"Your king guards d7, e7 and f7. Put the queen on the back rank.",win:"Checkmate! King and queen work as a team.",no:"Not checkmate. Your king already guards the 7th rank.",goal:(m,c)=>c.in_checkmate()},
 {id:"m3",rule:"checkmate",fen:"5k2/R7/5K2/8/8/8/8/8 w - - 0 1",task:"Rook and king: checkmate in one!",hint:"Your king guards the squares in front of the black king. Slide the rook to the back rank.",win:"Checkmate with king and rook!",no:"Not checkmate. Find the rook move that traps the king.",goal:(m,c)=>c.in_checkmate()},
 {id:"m4",rule:"checkmate",fen:"6k1/1R6/8/8/8/8/8/R5K1 w - - 0 1",task:"Two rooks: checkmate in one!",hint:"One rook guards the 7th rank. The other one finishes on the 8th.",win:"The ladder mate! Two rooks are a great team.",no:"Not checkmate. Keep the rook on b7 and use the other one.",goal:(m,c)=>c.in_checkmate()},
 {id:"m5",rule:"checkmate",fen:"7k/8/5K2/8/8/8/8/6Q1 w - - 0 1",task:"Checkmate in one move! Watch out for stalemate.",hint:"Your king protects the square next to the black king.",win:"Checkmate with the queen, guarded by the king!",no:"Not checkmate. Try a queen move that your king protects.",goal:(m,c)=>c.in_checkmate()},
 {id:"m6",rule:"checkmate",fen:"6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1",task:"Checkmate with the knight!",hint:"The black king is surrounded by its own pieces. Which square can the knight check from?",win:"Smothered mate! The king was trapped by its own pieces.",no:"Not checkmate. The knight is the only piece that can do it.",goal:(m,c)=>c.in_checkmate()},
 {id:"m7",rule:"checkmate",guard:true,fen:"k7/7r/1K6/8/8/8/8/3Q4 w - - 0 1",task:"Beware the guard! Checkmate in one, but the rook on h7 guards the 7th row.",hint:"Queen on a7 or b7 gets taken by the rook. Check from the back row instead.",win:"Checkmate! The rook could not help.",no:"Not checkmate. Watch what the rook on h7 guards.",goal:(m,c)=>c.in_checkmate()},
 {id:"s1",rule:"stalemate",fen:"7k/5K2/4Q3/8/8/8/8/8 w - - 0 1",task:"Win the game! Find the checkmate (not a stalemate)",hint:"Check the king on the h-file. Leave it no squares.",win:"Checkmate, not stalemate. You win!",no:"That is not checkmate. Try again.",goal:(m,c)=>c.in_checkmate()},
 {id:"s2",rule:"stalemate",fen:"7k/8/6K1/8/8/8/8/5Q2 w - - 0 1",task:"Learn to spot it: make a stalemate on purpose!",hint:"The black king must have no safe move, but must not be in check.",win:"Stalemate! Black is not in check but can not move. It is a draw.",no:"That is not a stalemate.",goal:(m,c)=>c.in_stalemate()},
 {id:"s3",rule:"stalemate",fen:"8/8/8/8/8/1QK5/8/k7 w - - 0 1",task:"Checkmate in one. Careful: lots of queen moves here are stalemate!",hint:"The queen goes right next to the black king, guarded by your king.",win:"Checkmate! You dodged all the stalemate traps.",no:"Not that one. Find the check that leaves the king no square.",goal:(m,c)=>c.in_checkmate()},
 {id:"s4",rule:"stalemate",fen:"8/8/8/8/8/3R4/8/k1K5 w - - 0 1",task:"Rook and king: checkmate in one, not stalemate!",hint:"Your king guards b1 and b2. The rook must check along the a-file.",win:"Checkmate! The rook checks and the king guards the escape squares.",no:"Not checkmate. Give check on the a-file.",goal:(m,c)=>c.in_checkmate()},
 {id:"s5",rule:"stalemate",fen:"1k6/1P6/8/1K6/8/8/8/8 w - - 0 1",task:"Black wants to take your pawn. Protect it with your king, but do not stalemate!",hint:"Kb6 protects the pawn but leaves Black with no move. Go to a6 or c6.",win:"Pawn safe and Black can still move. You will win!",no:"Careful: that is stalemate, or your pawn can be taken.",goal:(m,c)=>m.piece==="k"&&!c.in_stalemate()&&["a6","c6"].includes(m.to)},
 {id:"s6",rule:"stalemate",fen:"8/8/8/5Q2/8/K7/8/k7 w - - 0 1",task:"Checkmate in one from far away. Most queen moves are stalemate!",hint:"Look at the first rank. Your king guards a2 and b2.",win:"Long-range checkmate!",no:"Not checkmate. Use the whole board.",goal:(m,c)=>c.in_checkmate()},
 {id:"s7",rule:"stalemate",guard:true,fen:"7k/5K1p/7P/8/8/1n6/8/R2Q4 w - - 0 1",task:"Beware the trap! The knight looks free, but taking it leaves Black with no moves. Find the checkmate.",hint:"After Qxb3 Black can not move: stalemate. Check on the back row instead.",win:"Checkmate! You did not fall for the free knight.",no:"Careful: that is stalemate or not checkmate. Use the back row.",goal:(m,c)=>c.in_checkmate()}];
function pbSpOpen(k){const rz=p0().rpz||{},L=pbSpl(k);BAS.mode="pb";BP.v="sp";BP.rule=k;BP.pi=Math.max(0,L.findIndex(x=>!rz[x.id]));pbSpLoad();render()}
function pbSpLoad(){const P=pbSpl(BP.rule)[BP.pi];BP.sg=new Chess(P.fen);BP.B=pbFromFen(BP.sg.fen());BP.ss="";BP.spp=null;BP.spDone=false;BP.lock=false;BP.hintSq=[];BP.msg="";BP.anim=null;BP.gone=null}
function pbSp(){const L=pbSpl(BP.rule),P=L[BP.pi],g=BP.sg,R=PB_R.find(r=>r.k===BP.rule),last=BP.pi===L.length-1;
  const ms=BP.ss?g.moves({square:BP.ss,verbose:true}):[],isCap=m=>m.flags.includes("c")||m.flags.includes("e")||!!m.captured;
  return `<section class="stack view bas"><button class="back" data-p="rules">← Special rules</button><div class="bas-bar"><span>${R.name} puzzle ${BP.pi+1} of ${L.length}</span><span>${P.guard?`<span class="pill pb-gpill">⚠ Guard round</span>`:""}</span></div>
    <div class="bar"><i style="width:${(BP.pi+(BP.spDone?1:0))/L.length*100}%"></i></div><h2 class="bas-target">${P.task}</h2>
    ${BP.spp?`<div class="promo" role="group" aria-label="Choose a piece"><span class="li-m">Promote to:</span>${["q","r","b","n"].map(x=>`<button class="chip" data-p="sppick" data-v="${x}" aria-label="${NAMES[x]}"><i class="pc inline w pk-${x}" aria-hidden="true"></i> ${NAMES[x]}</button>`).join("")}</div>`:""}
    ${pbBoard({B:BP.B,sel:BP.ss,dots:ms.filter(m=>!isCap(m)).map(m=>m.to),caps:ms.filter(isCap).map(m=>m.to),hi:BP.hintSq,coords:true,anim:BP.anim,gone:BP.gone})}
    <div class="ds-status pb-st" aria-live="polite">${BP.msg||"Tap a piece, then tap where it goes."}</div>
    <div class="row" style="justify-content:center"><button class="btn ghost" data-p="sphint" ${BP.spDone?"disabled":""}>Hint</button>${BP.spDone?`<button class="btn" data-p="spnext">${last?"Finish":"Next puzzle"}</button>`:""}</div></section>`}
function pbSpTap(s){const g=BP.sg;if(!g||BP.lock||BP.spDone||BP.spp)return;
  const pc=g.get(s);
  if(pc&&pc.color===g.turn()){BP.ss=BP.ss===s?"":s;BP.hintSq=[];render();return}
  if(!BP.ss)return;
  const cand=g.moves({square:BP.ss,verbose:true}).filter(m=>m.to===s);
  if(!cand.length){BP.ss="";render();return}
  if(cand.some(m=>m.promotion)){BP.spp={from:BP.ss,to:s};BP.ss="";render();return}
  pbSpMove({from:BP.ss,to:s})}
function pbSpMove(mv){const g=BP.sg,P=pbSpl(BP.rule)[BP.pi],b0=pbFromFen(g.fen()),m=g.move(mv);if(!m)return;
  BP.ss="";BP.spp=null;BP.hintSq=[];const b1=pbFromFen(g.fen()),d=pbDiff(b0,b1);BP.B=b1;BP.anim=d.anim;BP.gone=d.gone;moveSound(m,g);
  if(P.goal(m,g)){BP.spDone=true;const p=p0();p.rpz=p.rpz||{};p.rpz[P.id]=1;save();BP.msg="Yes! "+P.win;render();return}
  BP.lock=true;BP.msg=g.in_stalemate()?"Stalemate! That is only a draw. Find the win.":g.in_checkmate()?"That is checkmate, but this puzzle asks for something else.":P.no;render();
  basLater(()=>{g.undo();const b2=pbFromFen(g.fen()),d2=pbDiff(b1,b2);BP.B=b2;BP.anim=d2.anim;BP.gone=d2.gone;BP.lock=false;render()},1300)}
/* Name that piece: 10 pieces, each asks the name and then the worth. */
const PB_V=["1 point","3 points","5 points","9 points","Priceless"];
const pbVal=t=>{const x=pbPD(t);return x.pts==="Priceless"?"Priceless":x.pts+(x.pts===1?" point":" points")};
function pbNameSet(){const q=BP.q[BP.i],x=pbPD(q.t);BP.lock=false;BP.pick="";
  if(BP.st==="n"){BP.cor=x.name;BP.opts=shuffle([x.name,...shuffle(PB_P.filter(y=>y!==x).map(y=>y.name)).slice(0,3)])}
  else{BP.cor=pbVal(q.t);BP.opts=shuffle([BP.cor,...shuffle(PB_V.filter(v=>v!==BP.cor)).slice(0,3)])}}
function pbNameStart(){BAS.tok++;BP.v="name";BP.fin=null;BP.i=0;BP.ok=0;BP.st="n";BP.nok=true;
  BP.q=shuffle([..."kqrbnp",..."kqrbnp"]).slice(0,10).map(t=>({t,c:pbRI(2)?"w":"b"}));pbNameSet();render()}
function pbNameAnswer(v){if(BP.lock)return;BP.lock=true;BP.pick=v;if(v!==BP.cor)BP.nok=false;render();
  basLater(()=>{if(BP.st==="n"){BP.st="v";pbNameSet();render();return}
    if(BP.nok)BP.ok++;
    if(BP.i<9){BP.i++;BP.st="n";BP.nok=true;pbNameSet();render()}else pbNameFinish()},850)}
function pbNameFinish(){const pct=BP.ok*10,p=p0(),old=p.pname||{pct:0};
  if(pct>=old.pct)p.pname={pct,stars:basStarN(pct)};save();
  BP.fin={pct,stars:basStarN(pct),pass:pct>=80};
  if(old.pct<80&&pct>=80)celebrate("star","Great job!","You know every piece and its worth");render()}
function pbName(){const q=BP.q[BP.i],st=BP.st;
  return `<section class="stack view bas"><button class="back" data-p="menu">← The pieces</button><div class="bas-bar"><span>${BP.i+1} of 10</span><span>${st==="n"?"Name":"Worth"}</span></div>
    <div class="bar"><i style="width:${(BP.i+1)*10}%"></i></div><h2 class="bas-target">${st==="n"?"What is this piece?":"How much is it worth?"}</h2>
    <div class="pb-big"><span class="pc ${q.c} pk-${q.t}"></span></div>
    <div class="bas-opts">${BP.opts.map(o=>`<button class="opt${BP.lock?(o===BP.cor?" right":o===BP.pick?" wrong":""):""}" data-p="nopt" data-v="${esc(o)}" ${BP.lock?"disabled":""}>${esc(o)}</button>`).join("")}</div></section>`}
function pbNameResult(){const f=BP.fin;
  return `<section class="stack view bas"><button class="back" data-p="menu">← The pieces</button><div class="card bas-res"><div class="bas-big">${f.pct}%</div>${basStars(f.stars)}
    <h2>${f.pass?"Great job!":"Almost there"}</h2><p class="li-m">${f.pass?"You know all the pieces.":"Get 80% or more. Try again!"}</p>
    <div class="row" style="justify-content:center"><button class="btn ghost" data-p="pname">Try again</button><button class="btn" data-p="menu">Done</button></div></div></section>`}
function vPB(){const v=BP.v;
  if(v==="hub")return pbHub();if(v==="learn")return pbLearn();
  if(v==="game")return BP.g==="l"?(BP.fin?pbLvResult():pbLvView()):(BP.fin?pbResult():pbGame());
  if(v==="rules")return pbRules();if(v==="rule")return pbRule();if(v==="sp")return pbSp();
  if(v==="name")return BP.fin?pbNameResult():pbName();
  return pbHub()}
function pbTap(s){const t=BP.k,T=(t||"").toUpperCase(),v=BP.v;
  if(v==="sp")return pbSpTap(s);
  if(v==="rule"){const f=PB_R.find(r=>r.k===BP.rule).f[BP.fr];if(f.tap){if(f.tap.includes(s)){BP.rp=s;BP.fr++;BP.fadv=true;sfx("move");render()}else toast("Tap a glowing square")}return}
  if(v==="learn"){if(BP.promo){toast("Pick a piece first");return}const lt=BP.lt||t;
    if(s===BP.sq){const any=pbMoves(lt,"w",BP.sq,BP.B);if(!any.mv.length&&!any.cp.length){BP.msg="It has no moves here. Press Start again.";render();return}BP.sel=!BP.sel;BP.msg=BP.sel?"Tap a dot to move there.":"Tap it again to see more.";render();return}
    if(BP.sel){const m=pbMoves(lt,"w",BP.sq,BP.B);if(m.mv.includes(s)||m.cp.includes(s)){const before={...BP.B};sfx(m.cp.includes(s)?"capture":"move");delete BP.B[BP.sq];BP.B[s]="w"+lt.toUpperCase();BP.sq=s;BP.sel=false;pbAnimFrom(before);
      if(lt==="p"&&s[1]==="8"){BP.promo=s;BP.msg="It reached the last row! Pick what your pawn becomes."}else BP.msg="Nice! Tap it again.";render()}}return}
  if(v!=="game"||BP.fin||BP.lock)return;
  if(BP.g==="l")return pbLTap(s);
  if(BP.g==="d")return pbDTap(s);
  if(!BP.sel){if(s===BP.sq){BP.sel=true;render()}return}
  if(s===BP.sq){BP.sel=false;render();return}
  const n=NAMES[t],W="w"+T,before={...BP.B},go=()=>{delete BP.B[BP.sq];BP.B[s]=W;BP.sq=s;BP.sel=false;BP.hintSq=[];pbAnimFrom(before)};
  if(BP.g==="m"){/* all the stars are on the board; any legal move is allowed and landing on a star collects it, in any order */
    const mv=pbMoves(t,"w",BP.sq,BP.B).mv;
    if(mv.includes(s)&&BP.dz.includes(s)){BP.miss=true;BP.bad=s;sfx("wrong");BP.msg=`The black ${pbGName(BP.gd,s)} guards ${s}. Your ${n} would be captured there!`;render();return}
    if(BP.B[s]&&BP.B[s][0]==="b"){BP.miss=true;BP.bad=s;sfx("wrong");BP.msg="No capturing in this game. Just keep off the red squares.";render();return}
    if(!mv.includes(s)){BP.miss=true;BP.hint=true;BP.bad=s;sfx("wrong");BP.msg=`The ${n} can not go there. Follow the dots.`;render();return}
    go();sfx("move");BP.moves++;BP.hint=false;BP.bad="";const k=BP.chain.indexOf(s);if(k>=0){BP.chain.splice(k,1);BP.pop=s}
    if(!BP.chain.length){BP.lock=true;const dm=BP.moves-BP.par,good=dm<=(BP.r<2?0:1);if(good)BP.ok++;
      BP.msg=dm<=0?`Perfect! All stars in ${BP.moves} moves!`:dm===1?`Good! ${BP.moves} moves. The best is ${BP.par}.`:`${BP.moves} moves. The best is ${BP.par}. Try to beat it next round!`;render();basLater(pbNext,good?900:1900);return}
    BP.msg="";render();return}
  if(BP.g==="c"){
    if(BP.caps.includes(s)){
      if(!BP.cg[s].length){
        const left=BP.captureTotal-BP.cs-1;
        if(!pbCanFinishCapture(t,pbCaptureAfter(BP.B,BP.sq,s),s,left)){
          BP.miss=true;BP.bad=s;BP.ghi=[];sfx("wrong");
          BP.msg=`That capture is safe, but from ${s} you cannot finish in ${left} more capture${left===1?"":"s"}. Look for a route that keeps another target in reach.`;
          render();return;
        }
        const fin=()=>{if(!BP.miss)BP.ok++;pbNext()};go();sfx("capture");BP.lock=true;BP.bad="";BP.ghi=[];BP.caps=[];BP.okSq=s;const last=BP.cs===BP.captureTotal-1;
        BP.msg=last?(BP.miss?"Got it. Next time look for guards first.":"Yes! Nobody guarded it."):"Yes! Look for the next safe capture from your new square.";render();
        basLater(()=>{if(last)return fin();BP.cs++;BP.anim=null;BP.gone=null;BP.okSq="";pbCapStep();BP.lock=false;BP.msg="";render()},900);return}
      const g=(BP.cg[s]||[])[0],gn=g?NAMES[BP.B[g][1].toLowerCase()]:"",vn=NAMES[BP.B[s][1].toLowerCase()];
      BP.miss=true;BP.bad=s;BP.ghi=BP.cg[s]||[];sfx("wrong");
      BP.msg=t==="k"?`Not allowed! The ${gn} on ${g} guards that ${vn}. A king can never move into check.`:`Guarded! The ${gn} on ${g} would take your ${n} back.`+(PB_VAL[t]>(PB_VAL[BP.B[s][1].toLowerCase()]||0)?` You would lose ${PB_VAL[t]} points for ${PB_VAL[BP.B[s][1].toLowerCase()]}.`:"");
      render();return}
    BP.miss=true;sfx("wrong");BP.bad=s;BP.msg=BP.B[s]?`Your ${n} can not reach that piece. Look for the red rings.`:`Pick a black piece to capture. Red rings show which ones you can reach.`;render();return}
  const mv=pbMoves(t,"w",BP.sq,{}).mv;
  if(!mv.includes(s)){BP.msg=`The ${n} can not go there.`;render();return}
  BP.moves++;go();sfx("move");const k=BP.stars.indexOf(s);if(k>=0){BP.stars.splice(k,1);BP.pop=s}
  if(!BP.stars.length){BP.lock=true;const dm=BP.moves-BP.par,good=dm<=1;if(good)BP.ok++;BP.msg=dm<=0?`Perfect! All stars in ${BP.moves} moves!`:dm===1?`Good! ${BP.moves} moves. The best is ${BP.par}.`:`${BP.moves} moves. The best is ${BP.par}. Try to beat it next round!`;render();basLater(pbNext,good?900:1900);return}
  BP.msg="";render()}
function afterPB(){
  const H={menu:()=>{BAS.mode="menu";render()},piece:b=>{BAS.mode="pb";BP.v="hub";BP.k=b.dataset.k;render()},hub:()=>{BAS.tok++;BP.v="hub";render()},
    learn:()=>{BP.v="learn";pbDemo();render()},learned:()=>{pbE(BP.k).learn=1;save();BP.v="hub";render()},
    lpromo:b=>{const v=b.dataset.v,s=BP.promo;if(!s)return;BP.B[s]="w"+v.toUpperCase();BP.lt=v;BP.promo="";BP.born=[s];BP.anim=null;BP.gone=null;sfx("capture");BP.msg=`Promotion! Your pawn is now a ${NAMES[v]}. Tap it to see its new moves.`;render()},
    game:b=>pbGameStart(b.dataset.g),pbhint:pbGameHint,pbrestart:pbGameRestart,again:()=>BP.g==="l"?pbLvStart(BP.li):pbGameStart(BP.g),
    lvl:b=>pbLvStart(+b.dataset.i),lvnext:()=>pbLvStart(BP.li+1),lvrestart:()=>pbLvStart(BP.li),
    lvundo:()=>{const h=BP.hist.pop();if(h){const before={...BP.B};BP.B=h.B;BP.sq=h.sq;BP.stars=h.stars;BP.caps=h.caps;BP.moves=h.moves;BP.sel=false;BP.hintSq=[];BP.msg="";pbAnimFrom(before);pbLvGuide();render()}},
    dundo:()=>{const h=BP.dh.pop();if(h){const before={...BP.B};BP.B=h.B;BP.dw=h.dw;BP.bp=h.bp;BP.moves=h.moves;BP.ds="";BP.dhint=[];BP.msg="";BP.bad="";pbAnimFrom(before);render()}},
    dhint:()=>{BP.dhint=pbDHint();BP.ds="";BP.msg=BP.dhint.length?`Try this: move the ${NAMES[BP.k]} on ${BP.dhint[0]} to ${BP.dhint[1]}.`:"Press Restart.";render()},
    drestart:()=>{const d=BP.d0,before={...BP.B};BP.B={...d.B};BP.dw=d.dw.slice();BP.bp=d.bp.slice();BP.moves=0;BP.dh=[];BP.ds="";BP.dhint=[];BP.msg="";BP.bad="";pbAnimFrom(before);render()},
    lvhint:()=>{const L=BP.lv,tg=L.tg.filter(x=>BP.stars.includes(x.sq)||BP.caps.includes(x.sq)),r=pbLSolve(BP.k,BP.sq,L.blk,tg,24,L.gd);BP.hintSq=r?r.path[0]:[];BP.msg=r?"Try this move.":"Press Undo or Restart.";BP.sel=false;render()},
    rules:()=>{BAS.mode="pb";BP.v="rules";render()},rule:b=>{BAS.mode="pb";BP.v="rule";BP.rule=b.dataset.k;BP.fr=0;BP.rp="";BP.fadv=false;render()},
    rnext:()=>{BP.fr++;BP.fadv=true;render()},rreplay:()=>{BP.fr=0;BP.rp="";BP.fadv=false;render()},rpick:b=>{BP.rp=b.dataset.v;BP.fr++;BP.fadv=true;render()},
    rpz:b=>pbSpOpen(b.dataset.k||BP.rule),sppick:b=>pbSpMove({...BP.spp,promotion:b.dataset.v}),
    sphint:()=>{const g=BP.sg,P=pbSpl(BP.rule)[BP.pi],ok=g.moves({verbose:true}).filter(m=>{const c=new Chess(g.fen());c.move({from:m.from,to:m.to,promotion:m.promotion});return P.goal(m,c)});BP.hintSq=ok.length?[ok[0].from]:[];BP.msg=P.hint;render()},
    spnext:()=>{const L=pbSpl(BP.rule);if(BP.pi<L.length-1){BP.pi++;pbSpLoad();render()}else{BP.v="rules";toast("Puzzles done");render()}},
    rdone:()=>{const p=p0();p.rules=p.rules||{};p.rules[BP.rule]=1;save();BP.v="rules";render()},
    pname:()=>{BAS.mode="pb";pbNameStart()},nopt:b=>pbNameAnswer(b.dataset.v)};
  document.querySelectorAll("#app [data-p]").forEach(b=>{const h=H[b.dataset.p];if(h)b.onclick=()=>h(b)});
  const bd=$("#pbBoard");if(bd)bd.querySelectorAll(".sq").forEach(q=>q.onclick=()=>pbTap(q.dataset.s));
  BP.anim=null;BP.gone=null;BP.pop="";BP.born=null;BP.fadv=false}
/* ---------- Analysis board ----------
   Opened from a puzzle (#analysis?fen=...&m=e2e4,e7e5&c=w&b=plevel?l=3): the board is set to the puzzle position, with any moves already played.
   Move any piece for either side, undo, redo, flip, reset. "Ask the computer" runs the same in-browser Stockfish. */
let ANA=null;
function anaInit(){const q=new URLSearchParams(location.hash.split("?")[1]||""),key=location.hash;if(ANA&&ANA.key===key)return;
  let g=new Chess();const fen=q.get("fen");if(fen&&!g.load(fen))g=new Chess();
  const start=g.fen(),hist=[];(q.get("m")||"").split(",").filter(Boolean).forEach(u=>{const m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});if(m)hist.push(m)});
  const lm=hist[hist.length-1];
  ANA={key,start,g,redo:[],sel:null,promo:null,flip:q.get("c")==="b",back:q.get("b")||"puzzles",last:lm?[lm.from,lm.to]:[],ev:"",best:null,busy:0,seq:0}}
function anaStatus(){const g=ANA.g,side=g.turn()==="w"?"White":"Black";
  if(g.in_checkmate())return `<b>Checkmate.</b> ${side==="White"?"Black":"White"} wins.`;
  if(g.in_stalemate())return "<b>Stalemate.</b> It is a draw.";
  if(g.in_draw())return "<b>Draw.</b>";
  return `${side} to move${g.in_check()?" · <b>Check!</b>":""}`}
function anaMoves(){const h=ANA.g.history(),f=ANA.start.split(" ");let n=+f[5]||1,w=f[1]==="w",o="";
  h.forEach((san,i)=>{if(w)o+=n+". ";else if(i===0)o+=n+"… ";o+=san+" ";if(!w)n++;w=!w});return o.trim()||"No moves yet. Tap a piece, then a square."}
function anaSetLast(){const h=ANA.g.history({verbose:true}),m=h[h.length-1];ANA.last=m?[m.from,m.to]:[]}
function anaPlay(m){const mv=ANA.g.move(m);if(!mv)return false;ANA.redo=[];ANA.sel=null;ANA.last=[mv.from,mv.to];ANA.ev="";ANA.best=null;ANA.seq++;ANA.busy=0;moveSound(mv,ANA.g);return true}
async function anaAsk(){const R=ANA,tok=++R.seq,fen=R.g.fen();if(R.g.game_over())return;R.busy=1;R.ev="";R.best=null;render();
  try{const r=await sfAsk(fen,{depth:12});if(ANA!==R||R.seq!==tok)return;R.busy=0;
    const g=new Chess(fen),m=r.best&&r.best!=="(none)"?g.move({from:r.best.slice(0,2),to:r.best.slice(2,4),promotion:r.best[4]||undefined}):null;
    const sc=r.mate!=null?`Mate in ${Math.abs(r.mate)} for ${r.mate>0?"White":"Black"}`:`${r.white>=0?"+":""}${(r.white/100).toFixed(1)} for White`;
    R.ev=m?`The computer suggests <b>${esc(m.san)}</b> · ${sc}`:"The computer found no move.";R.best=m?[m.from,m.to]:null}
  catch(e){if(ANA===R&&R.seq===tok){R.busy=0;R.ev="The computer could not start. Please try again."}}
  if(ANA===R&&R.seq===tok&&route()==="analysis")render()}
function vAnalysis(){anaInit();const R=ANA,ic=d=>`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`,can=R.g.history().length>0;
  return `<section class="ana view"><div class="ana-board"><div class="board" id="anaBoard"></div>
    ${R.promo?`<div class="promo" role="group" aria-label="Choose a piece"><span class="li-m">Promote to:</span>${["q","r","b","n"].map(x=>`<button class="chip" data-apromo="${x}" aria-label="${NAMES[x]}"><i class="pc inline ${R.g.turn()} pk-${x}" aria-hidden="true"></i> ${NAMES[x]}</button>`).join("")}</div>`:""}</div>
    <aside class="ana-side"><header class="ds-head"><a class="ds-back" href="#${esc(R.back)}" aria-label="Back to the puzzle">← <span>Puzzle</span></a>
      <div class="ds-ht"><span class="eyebrow">Analysis board</span><h1>Try any move</h1></div></header>
      <div class="ds-status st1" role="status" aria-live="polite"><span>${anaStatus()}</span></div>
      <div class="ds-tools">
        <button class="tbtn" id="anaUndo" type="button" ${can?"":"disabled"}>${ic("M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11")}<span>Undo</span></button>
        <button class="tbtn" id="anaRedo" type="button" ${R.redo.length?"":"disabled"}>${ic("m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13")}<span>Redo</span></button>
        <button class="tbtn" id="anaFlip" type="button">${ic("M7 16V4M3 8l4-4 4 4M17 8v12M21 16l-4 4-4-4")}<span>Flip</span></button>
        <button class="tbtn" id="anaReset" type="button">${ic("M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5")}<span>Reset</span></button></div>
      <button class="btn big" id="anaAsk" type="button" ${R.busy||R.g.game_over()?"disabled":""}>${R.busy?"Thinking…":"Ask the computer"}</button>
      ${R.ev?`<div class="ds-status st2" role="status"><span>${R.ev}</span></div>`:""}
      <div class="card ana-moves"><span class="eyebrow">Moves</span><p>${esc(anaMoves())}</p></div>
      <button class="btn ghost" id="anaCopy" type="button">Copy position (FEN)</button></aside></section>`}
function afterAnalysis(){const R=ANA,g=R.g,live=!R.promo&&!g.game_over();
  drawBoard($("#anaBoard"),g.fen(),{flip:R.flip,sel:R.sel,dots:R.sel?g.moves({square:R.sel,verbose:true}).map(m=>m.to):[],hi:R.last,hint:R.best,
    onSquare:live?sq=>{const pc=g.get(sq);
      if(pc&&pc.color===g.turn()){R.sel=R.sel===sq?null:sq;return render()}
      if(!R.sel)return;ac();const cand=g.moves({square:R.sel,verbose:true}).filter(m=>m.to===sq);if(!cand.length){R.sel=null;return render()}
      if(cand.some(m=>m.promotion)){R.promo={from:R.sel,to:sq};R.sel=null;return render()}
      anaPlay({from:R.sel,to:sq});render()}:null});
  document.querySelectorAll("[data-apromo]").forEach(b=>b.onclick=()=>{const p=R.promo;R.promo=null;anaPlay({...p,promotion:b.dataset.apromo});render()});
  $("#anaUndo").onclick=()=>{const m=g.undo();if(m){R.redo.push(m);R.sel=null;R.ev="";R.best=null;R.seq++;R.busy=0;anaSetLast();render()}};
  $("#anaRedo").onclick=()=>{const m=R.redo.pop();if(m){g.move({from:m.from,to:m.to,promotion:m.promotion});R.sel=null;R.ev="";R.best=null;R.seq++;R.busy=0;anaSetLast();render()}};
  $("#anaFlip").onclick=()=>{R.flip=!R.flip;render()};
  $("#anaReset").onclick=()=>{R.g=new Chess(R.start);R.redo=[];R.sel=null;R.promo=null;R.last=[];R.ev="";R.best=null;R.seq++;R.busy=0;render()};
  $("#anaAsk").onclick=anaAsk;
  $("#anaCopy").onclick=()=>{const f=R.g.fen();(navigator.clipboard?navigator.clipboard.writeText(f):Promise.reject()).then(()=>toast("Position copied"),()=>toast(f))};
  /* left and right arrow keys step back and forward */
  if(window.__anaKey)document.removeEventListener("keydown",window.__anaKey);
  window.__anaKey=e=>{if(route()!=="analysis"||(e.target.closest&&e.target.closest("input,textarea")))return;
    if(e.key==="ArrowLeft"){const b=$("#anaUndo");if(b)b.click()}else if(e.key==="ArrowRight"){const b=$("#anaRedo");if(b)b.click()}};
  document.addEventListener("keydown",window.__anaKey)}
const VIEWS={analysis:[vAnalysis,afterAnalysis],basics:[vBasics,afterBasics],plevel:[vPlevel,afterPlevel],classic:[vClassic,afterClassic],practice:[vPractice,afterPractice],drill:[vDrill,afterDrill],live:[vLive,afterLive],home:[vHome,afterHome],puzzles:[vPuzzles,afterPuzzles],tests:[vTests,afterTests],progress:[vProgress,afterProgress],openings:[vOpenings,afterOpenings],opening:[vOpening,afterOpening],ofam:[vOfam,afterOfam],theme:[vTheme,afterTheme],wdrill:[vWdrill,afterPlevel],doctor:[vDoctor,afterDoctor],tourney:[vTourney,afterTourney],review:[vDailyReview,afterDailyReview]};
function route(){const h=(location.hash||"#home").slice(1).split("?")[0];return VIEWS[h]?h:"home"}
function render(){
  document.body.classList.toggle("gated",AUTH.state!=="in"&&AUTH.state!=="guest");renderWho();
  if(AUTH.state!=="in"&&AUTH.state!=="guest"){$("#app").innerHTML=authView();bindAuth();return}
  if(!HAS_CHESS){$("#app").innerHTML=`<div class="card"><h2>The chess engine didn't load</h2><p class="li-m" style="margin-top:8px">Check your connection and reload the page.</p></div>`;return}
  document.body.classList.toggle("demo",isDemo());document.body.classList.toggle("parentv",isParent());
  let r=route();
  if(isParent()&&r!=="live"&&r!=="progress"&&r!=="tourney"){location.replace("#progress");return}  // a parent sees only their child's progress and the class schedule
  if(r!=="plevel"&&r!=="wdrill")atRecord();                                      // leaving a puzzle after a wrong move counts as a failed attempt
  if(isDemo()&&r!=="live"){if(r==="home"){location.replace("#live");return}document.body.dataset.route=r;$("#app").innerHTML=vLocked();
    document.querySelectorAll("#tabs a").forEach(x=>x.removeAttribute("aria-current"));$("#lkGo").onclick=()=>location.hash="live";return}
  const active=document.activeElement;
  const previous=document.body.dataset.route===r&&active?.matches("button.sq[data-s]")?{board:active.parentElement.id,square:active.dataset.s}:null;
  document.body.dataset.route=r;
  if(r==="basics"&&basicsEntry!==location.hash){
    basicsEntry=location.hash;
    const step=opHq("step");
    if(!step){basGo("menu");return}
    if(step==="board"||step==="find"){basGo(step==="board"?"learn":"find");return}
    if(step==="mate"){pbSpOpen("checkmate");return}
    if(PB_P.some(piece=>piece.t===step)){BAS.mode="pb";BP.k=step;BP.v="hub"}
  }
  const catalog=({puzzles:["levels",lvLoad,()=>LVD],plevel:["levels",lvLoad,()=>LVD],wdrill:["levels",lvLoad,()=>LVD],review:["levels",lvLoad,()=>LVD],tests:["levels",lvLoad,()=>LVD],practice:["practice",prLoad,()=>PR],drill:["practice",prLoad,()=>PR],
    openings:["openings",()=>opLoad(false),()=>OPG],ofam:["openings",()=>opLoad(true),()=>OPG&&OPA],opening:["openings",()=>opLoad(!opHq("id")),()=>OPG&&(opHq("id")||OPA)]})[r];
  if(catalog&&!catalog[2]()){
    const [name,load]=catalog,root=$("#app");
    if(catalogError===name){
      root.innerHTML=`<section class="card stack" role="alert"><h2>Couldn’t load ${name==="levels"?"the puzzle catalog":name}</h2><button class="btn ghost" id="catalogRetry">Try again</button></section>`;
      $("#catalogRetry").onclick=()=>{catalogError=null;render()};
    }else{
      root.innerHTML=skel(r==="drill"||r==="plevel"||r==="wdrill"?"board":"rows");
      load().then(()=>{if(route()===r)render()},()=>{if(route()===r){catalogError=name;render()}});
    }
    return;
  }
  const [v,a]=VIEWS[r];$("#app").innerHTML=v();a&&a();boardKeyboard(previous);
  const tab=r==="review"?"home":r==="tourney"?(isStudent()?"home":"progress"):(r==="opening"||r==="ofam")?"openings":r==="drill"?(prBackToBasics(prTopic(PRS.tid))?"basics":"practice"):(r==="plevel"||r==="classic"||r==="theme"||r==="wdrill"||r==="doctor"||r==="analysis")?"puzzles":r;
  document.querySelectorAll("#tabs a").forEach(x=>{if(x.getAttribute("href")==="#"+tab)x.setAttribute("aria-current","page");else x.removeAttribute("aria-current")});
  $("#tabs a[href='#basics']").onclick=r==="basics"&&location.hash==="#basics"?e=>{e.preventDefault();basGo("menu");window.scrollTo(0,0)}:null;
  document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>location.hash=b.dataset.go);
}
let catalogError=null,basicsEntry=null;
const workerReady="serviceWorker" in navigator?navigator.serviceWorker.register("/sw.js").catch(()=>null):null;
window.addEventListener("hashchange",()=>{
  catalogError=null;
  const current=route();
  if(current!=="basics")basicsEntry=null;
  if((current==="basics"||current==="practice")&&PRS?.tid===BASICS_PRACTICE.id)PRS=null;
  render();window.scrollTo(0,0);
});
authCheck();
