/* Chess Sathi debugger.
   Every important step of the app writes one line to a timeline ("step worked"). When something throws, the error is
   saved with the steps that came just before it, so the report says: it worked up to here, and it broke here.
   - The timeline survives a reload or crash (kept in this browser), last 150 steps and 15 errors.
   - Open the panel: add ?debug to the address, press Alt+Shift+D, or run DBG.open() in the console.
   - A student's newest error is sent with their progress save, so the teacher sees it under that student in Progress.
   Nothing here ever throws: the debugger must not be the thing that breaks the app. */
(function(){
  const KEY="cs-debug",MAX=150,MAXERR=15,started=Date.now();
  let st={steps:[],errors:[],sent:0};
  try{const o=JSON.parse(localStorage.getItem(KEY)||"null");if(o&&Array.isArray(o.steps))st={steps:o.steps.slice(-MAX),errors:(o.errors||[]).slice(-MAXERR),sent:+o.sent||0}}catch(e){}
  let saveT=null;const save=()=>{if(saveT)return;saveT=setTimeout(()=>{saveT=null;try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}},300)};
  const short=v=>{try{if(v==null)return "";const s=typeof v==="string"?v:JSON.stringify(v);return s.length>160?s.slice(0,157)+"…":s}catch(e){return String(v)}};
  const route=()=>{try{return (location.hash||"#home").slice(1).split("?")[0]||"home"}catch(e){return ""}};
  function push(x){x.t=Date.now();x.r=route();const l=st.steps[st.steps.length-1];
    if(l&&l.a===x.a&&l.m===x.m&&l.k===x.k&&l.r===x.r&&x.t-l.t<3000){l.n=(l.n||1)+1;l.t=x.t;save();if(panel)draw();return}   // same step again: count it
    st.steps.push(x);if(st.steps.length>MAX)st.steps.splice(0,st.steps.length-MAX);save();if(panel)draw()}

  // dbg("area","what happened",data?) — a step that worked
  function dbg(area,msg,data){try{push({a:String(area),m:short(msg)+(data!==undefined?" "+short(data):""),k:"ok"})}catch(e){}}
  // dbgWarn — something odd that did not break anything (a failed save that will retry, a slow engine, ...)
  function dbgWarn(area,msg,data){try{push({a:String(area),m:short(msg)+(data!==undefined?" "+short(data):""),k:"warn"})}catch(e){}}
  // dbgFail — something broke. Saves the error, where it came from and the steps before it.
  function dbgFail(area,err,ctx){try{
    const msg=String(err&&err.message||err||"Unknown error"),stack=String(err&&err.stack||"").split("\n").slice(0,6).join("\n");
    const lastOk=[...st.steps].reverse().find(s=>s.k==="ok");
    const e={t:Date.now(),a:String(area),m:short(msg),stack,r:route(),ctx:short(ctx),okAt:lastOk?`${lastOk.a}: ${lastOk.m}`:"",
      before:st.steps.slice(-12).map(s=>`${s.k==="ok"?"✓":s.k==="warn"?"!":"✗"} ${s.a}: ${s.m}${s.n>1?" ×"+s.n:""}`)};
    const prev=st.errors[st.errors.length-1];
    if(prev&&prev.m===e.m&&prev.a===e.a&&e.t-prev.t<5000){prev.n=(prev.n||1)+1;prev.t=e.t}else st.errors.push(e);
    if(st.errors.length>MAXERR)st.errors.splice(0,st.errors.length-MAXERR);
    push({a:String(area),m:"BROKE: "+short(msg),k:"err"});
    try{console.error("[Chess Sathi debug]",area,"broke:",err,"\nLast step that worked →",e.okAt||"(none)")}catch(x){}
  }catch(x){}}
  // dbgTry("area",fn,fallback) — run fn; on error record it and return fallback instead of crashing the caller
  function dbgTry(area,fn,fallback){try{return fn()}catch(e){dbgFail(area,e);return fallback}}
  // Wrap a function so every call is timed and its failures are recorded (the error is still thrown, behaviour is unchanged)
  function dbgWrap(area,fn){return function(){try{const r=fn.apply(this,arguments);
    if(r&&typeof r.then==="function")return r.catch(e=>{dbgFail(area,e);throw e});return r}catch(e){dbgFail(area,e);throw e}}}

  // Anything nobody caught
  window.addEventListener("error",e=>{if(e.target&&e.target!==window&&(e.target.src||e.target.href)){dbgFail("load","Could not load "+(e.target.src||e.target.href));return}
    dbgFail("page",e.error||e.message,e.filename?`${String(e.filename).split("/").pop()}:${e.lineno}:${e.colno}`:"")},true);
  window.addEventListener("unhandledrejection",e=>dbgFail("promise",e.reason));
  // Every server call: method, path, status, time. Failed calls count as errors (offline, or Sathi busy/not set up, counts as a warning).
  if(window.fetch){const f0=window.fetch.bind(window);window.fetch=function(input,init){const url=String(input&&input.url||input),t0=performance.now(),
      method=(init&&init.method||input&&input.method||"GET").toUpperCase(),path=url.replace(location.origin,"").split("?")[0];
    const quiet=!/^\/api\//.test(path);   // only server API calls go in the timeline (not every image or sound)
    return f0(input,init).then(r=>{if(!quiet){const ms=Math.round(performance.now()-t0);
        if(r.ok)dbg("api",`${method} ${path} ${r.status} (${ms} ms)`);else if(r.status===401||r.status===409||(path==="/api/coach"&&(r.status===429||r.status===503)))dbgWarn("api",`${method} ${path} ${r.status} (${ms} ms)`);
        else dbgFail("api",`${method} ${path} answered ${r.status} after ${ms} ms`)}return r},
      e=>{if(!quiet){if(navigator.onLine===false)dbgWarn("api",`${method} ${path} offline`);else dbgFail("api",`${method} ${path} failed: ${e&&e.message||e}`)}throw e})}}
  window.addEventListener("hashchange",()=>dbg("nav","→ "+route()));
  window.addEventListener("online",()=>dbg("net","online"));window.addEventListener("offline",()=>dbgWarn("net","offline"));
  document.addEventListener("visibilitychange",()=>dbg("tab",document.visibilityState));

  function device(){try{const ua=navigator.userAgent,b=/Edg\//.test(ua)?"Edge":/OPR\//.test(ua)?"Opera":/Chrome\//.test(ua)?"Chrome":/Firefox\//.test(ua)?"Firefox":/Safari\//.test(ua)?"Safari":"Browser",
    v=(ua.match(/(?:Edg|OPR|Chrome|Firefox|Version)\/(\d+)/)||[])[1]||"",os=/Android/.test(ua)?"Android":/iPhone|iPad/.test(ua)?"iOS":/Windows/.test(ua)?"Windows":/Mac/.test(ua)?"Mac":/Linux/.test(ua)?"Linux":"";
    return `${b} ${v} · ${os} · ${innerWidth}×${innerHeight}`}catch(e){return ""}}
  const tm=t=>{const d=new Date(t);return d.toLocaleDateString([],{day:"numeric",month:"short"})+" "+d.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",second:"2-digit"})};
  // A short version for the teacher: newest error, the step that last worked, and what led up to it
  function brief(){const e=st.errors[st.errors.length-1];if(!e)return null;
    return {t:e.t,a:e.a,m:e.m,r:e.r,okAt:e.okAt,ctx:e.ctx,n:e.n||1,errors:st.errors.length,dev:device(),stack:e.stack.slice(0,600),before:e.before.slice(-10)}}
  // For the progress save: only when there is an error the server has not seen yet
  function unsent(){const e=st.errors[st.errors.length-1];return e&&e.t>st.sent?brief():null}
  function markSent(t){st.sent=Math.max(st.sent,t||Date.now());save()}
  function report(){const L=[`Chess Sathi debug report — ${tm(Date.now())}`,`Device: ${device()}`,`Page: ${route()} · open for ${Math.round((Date.now()-started)/1000)} s`,""];
    if(!st.errors.length)L.push("No errors recorded. Everything in the timeline worked.");
    st.errors.slice(-5).reverse().forEach((e,i)=>{L.push(`${i?"Earlier error":"NEWEST ERROR"} (${tm(e.t)}${e.n>1?`, ×${e.n}`:""}) on page "${e.r}"`,
      `  Worked up to: ${e.okAt||"(nothing yet)"}`,`  Broke at:     ${e.a}: ${e.m}${e.ctx?"  ["+e.ctx+"]":""}`);if(e.stack)L.push("  Code: "+e.stack.split("\n").slice(0,3).join(" | "));
      L.push("  Steps before it:",...e.before.map(s=>"    "+s),"")});
    L.push("Last 40 steps:",...st.steps.slice(-40).map(s=>`  ${new Date(s.t).toLocaleTimeString()} ${s.k==="ok"?"✓":s.k==="warn"?"!":"✗"} [${s.r}] ${s.a}: ${s.m}${s.n>1?" ×"+s.n:""}`));return L.join("\n")}

  // ---- Panel ----
  let panel=null;const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  function draw(){if(!panel)return;const e=st.errors[st.errors.length-1];
    panel.querySelector(".dbg-sum").innerHTML=e?`<b class="dbg-bad">Broke at</b> ${esc(e.a)}: ${esc(e.m)} <span>(${esc(tm(e.t))}${e.n>1?", ×"+e.n:""}, page ${esc(e.r)})</span><br><b class="dbg-good">Worked up to</b> ${esc(e.okAt||"(nothing yet)")}`
      :`<b class="dbg-good">No errors.</b> Every step below worked.`;
    panel.querySelector(".dbg-list").innerHTML=st.steps.slice(-80).reverse().map(s=>`<li class="dbg-${s.k}"><time>${new Date(s.t).toLocaleTimeString()}</time><i>${s.k==="ok"?"✓":s.k==="warn"?"!":"✗"}</i><b>${esc(s.a)}</b> ${esc(s.m)}${s.n>1?` <span class="dbg-n">×${s.n}</span>`:""}</li>`).join("")}
  function open(){if(panel){panel.hidden=false;draw();return}
    panel=document.createElement("aside");panel.className="dbg";panel.setAttribute("aria-label","Debugger");
    panel.innerHTML=`<header><b>Debugger</b><span>${esc(device())}</span><button type="button" data-d="copy">Copy report</button><button type="button" data-d="clear">Clear</button><button type="button" data-d="x" aria-label="Close">✕</button></header><p class="dbg-sum"></p><ol class="dbg-list"></ol>`;
    panel.onclick=e=>{const b=e.target.closest("[data-d]");if(!b)return;const d=b.dataset.d;
      if(d==="x")panel.hidden=true;else if(d==="clear"){st={steps:[],errors:[],sent:st.sent};save();draw()}
      else if(d==="copy"){const t=report();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{b.textContent="Copied";setTimeout(()=>b.textContent="Copy report",1500)},()=>{console.log(t);b.textContent="In console"})}};
    document.body.appendChild(panel);draw()}
  document.addEventListener("keydown",e=>{if(e.altKey&&e.shiftKey&&(e.key==="D"||e.key==="d"||e.code==="KeyD")){e.preventDefault();panel&&!panel.hidden?panel.hidden=true:open()}});
  if(/[?&]debug\b/.test(location.search)||/[?&]debug\b/.test(location.hash))document.addEventListener("DOMContentLoaded",open);

  dbg("app","page opened",device());
  window.DBG={open,report,brief,unsent,markSent,get errors(){return st.errors},get steps(){return st.steps}};
  window.dbg=dbg;window.dbgWarn=dbgWarn;window.dbgFail=dbgFail;window.dbgTry=dbgTry;window.dbgWrap=dbgWrap;
})();
