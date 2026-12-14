function mergeBasics(a,b){
  const best=(x,y,key)=>!x?y:!y?x:(x[key]||0)>=(y[key]||0)?x:y;
  const merged={...a,...b,learn:Math.max(a.learn||0,b.learn||0),rules:{...a.rules,...b.rules},rpz:{...a.rpz,...b.rpz},pieces:{}};
  merged.ln={};for(const src of [a.ln||{},b.ln||{}])for(const [id,stars] of Object.entries(src)){if(!Array.isArray(stars))continue;const m=merged.ln[id]||(merged.ln[id]=[]);stars.forEach((v,i)=>{if((v||0)>(m[i]||0))m[i]=v})}
  merged.firstGame=Math.max(a.firstGame||0,b.firstGame||0);
  merged.review={...a.review,...b.review};
  for(const [id,value] of Object.entries(a.review||{})){
    const other=merged.review[id];
    if((value?.at||value||"")>(other?.at||other||""))merged.review[id]=value;
  }
  merged.gameReview={...a.gameReview,...b.gameReview};
  for(const [id,date] of Object.entries(a.gameReview||{}))if(date>merged.gameReview[id])merged.gameReview[id]=date;
  merged.openingReviewed=(a.openingReviewed||"")>(b.openingReviewed||"")?a.openingReviewed:b.openingReviewed;
  merged.lastOpening=(a.lastOpening?.at||0)>(b.lastOpening?.at||0)?a.lastOpening:b.lastOpening;
  for(const key of ["name","find","pname","timed"]){const result=best(a[key],b[key],key==="timed"?"best":"pct");if(result)merged[key]=result}
  const left=a.pieces||{},right=b.pieces||{};
  for(const key of new Set([...Object.keys(left),...Object.keys(right)])){
    const x=left[key]||{},y=right[key]||{},piece={...x,...y};
    for(const field of ["learn","m","c","s","d"])piece[field]=Math.max(x[field]||0,y[field]||0);
    piece.lv=Array.from({length:Math.min(6,Math.max(x.lv?.length||0,y.lv?.length||0))},(_,i)=>Math.max(x.lv?.[i]||0,y.lv?.[i]||0));
    piece.pct=Math.round((piece.m+piece.c+piece.s)/3);
    piece.stars=piece.pct>=100?3:piece.pct>=90?2:piece.pct>=80?1:0;
    merged.pieces[key]=piece;
  }
  return merged;
}
function addMistakeCounts(target, source, group=Math.max){
  for(const [type,counts] of Object.entries(source||{})){
    if(!/^(hung|allowedMate|missedMate|missedCapture|lostMaterial|bigMistake)$/.test(type)||!Array.isArray(counts))continue;
    const values=target[type]||[0,0,0];
    target[type]=values.map((count,i)=>group(count,Math.max(0,Math.min(99999,Math.trunc(+counts[i]||0)))));
  }
  return target;
}
function mergeMistakes(a,b){
  const base={},devices={},recent=new Map();
  for(const snapshot of [a,b]){
    if(!snapshot)continue;
    addMistakeCounts(base,snapshot.base||(!snapshot.devices?snapshot.c:null));
    for(const [id,tallies] of Object.entries(snapshot.devices||{})){
      if(/^[0-9a-f-]{36}$/.test(id))addMistakeCounts(devices[id]||={},tallies);
    }
    for(const row of Array.isArray(snapshot.r)?snapshot.r:[]){
      if(!Array.isArray(row)||row.length<3)continue;
      const key=row[3]||row.slice(0,3).join("|");
      recent.set(key,row);
    }
  }
  const c=addMistakeCounts({},base);
  for(const counts of Object.values(devices))addMistakeCounts(c,counts,(x,y)=>x+y);
  const r=[...recent.values()].sort((x,y)=>String(x[2]).localeCompare(String(y[2]))||String(x[3]||"").localeCompare(String(y[3]||""))).slice(-30);
  return {base,devices,c,r};
}

// Daily 3 days, Rush scores and badges: keep everything either copy has (badges keep the earliest day).
function mergeEngage(a,b){
  const o={d3:{...a.d3,...b.d3},bdg:{...a.bdg,...b.bdg}};
  for(const [id,day] of Object.entries(a.bdg||{}))if(typeof day==="string"&&(!o.bdg[id]||day<o.bdg[id]))o.bdg[id]=day;
  const ra=a.rush||{},rb=b.rush||{},runs=new Map();
  for(const r of [...(ra.last||[]),...(rb.last||[])])if(Array.isArray(r))runs.set(r.join("|"),r);
  o.rush={best:Math.max(ra.best||0,rb.best||0),n:Math.max(ra.n||0,rb.n||0),last:[...runs.values()].sort((x,y)=>String(x[0]).localeCompare(String(y[0]))).slice(-10)};
  const pa=a.d3p,pb=b.d3p;o.d3p=(pa?.d||"")>=(pb?.d||"")?pa:pb;if(!o.d3p)delete o.d3p;
  if(a.bdgInit||b.bdgInit)o.bdgInit=1;
  return o;
}
// Combine two copies of progress without losing anything either has.
function mergeProgress(a,b,levels){a=a||{};b=b||{};const o={};
  ["puzzles","practice"].forEach(k=>{o[k]=Object.assign({},a[k]||{},b[k]||{})});
  const seen=new Set();o.tests=[...(a.tests||[]),...(b.tests||[])].filter(t=>{const id=(t.at||"")+"|"+t.score;if(seen.has(id))return false;seen.add(id);return true}).sort((x,y)=>String(x.at).localeCompare(String(y.at)));
  o.days={};[a.days||{},b.days||{}].forEach(d=>Object.entries(d).forEach(([k,v])=>{o.days[k]=Math.max(o.days[k]||0,v||0)}));
  const la=a.lv||{},lb=b.lv||{};o.lv={unlocked:Math.max(la.unlocked||1,lb.unlocked||1),done:{},part:{}};
  [la.done||{},lb.done||{}].forEach(d=>Object.entries(d).forEach(([k,v])=>{const old=o.lv.done[k];o.lv.done[k]={stars:Math.max(old?.stars||0,v.stars||0),count:Math.max(old?.count||0,v.count||0)}}));
  for(const parts of [la.part||{},lb.part||{}])for(const [level,results] of Object.entries(parts)){
    if(o.lv.done[level])continue;
    const merged=o.lv.part[level]||={};
    for(const [key,value] of Object.entries(results||{})){
      const id=/^\d+$/.test(key)?levels?.[level-1]?.[key]?.[0]||key:key;
      if(value&&(value==="ok"||!merged[id]))merged[id]=value;
    }
  }
  if(a.p0||b.p0)o.p0=mergeBasics(a.p0||{},b.p0||{});
  if(a.eg||b.eg)o.eg=mergeEngage(a.eg||{},b.eg||{});
  if(a.mk||b.mk)o.mk=mergeMistakes(a.mk,b.mk);
  if(a.sc||b.sc){const x=a.sc||{},y=b.sc||{},latest=(x.updated||0)>(y.updated||0)?x:b.sc||x;o.sc={...latest,n:Math.max(x.n||0,y.n||0)}}
  const pa=a.pr,pb=b.pr;
  if(pa||pb){
    const big=(pa&&pb)?((pa.n||0)>=(pb.n||0)?pa:pb):(pa||pb);
    const combined={...pa?.seen,...pb?.seen};
    o.pr={...big,seen:combined,n:Math.max(big.n||0,Object.keys(combined).length)};
  }
  if(a.pm||b.pm){
    const left=a.pm||{},right=b.pm||{},big=!Array.isArray(left.n)?right:!Array.isArray(right.n)?left:(left.n[0]||0)>=(right.n[0]||0)?left:right;   // never pick an empty side over one with counts
    const misses=new Map();
    for(const miss of [...(left.miss||[]),...(right.miss||[])])if(Array.isArray(miss))misses.set(miss.join("|"),miss);
    o.pm={...big,miss:[...misses.values()].sort((x,y)=>String(x[3]).localeCompare(String(y[3]))||x[0]-y[0]||x[1]-y[1]).slice(-40)};
  }
  return o}
