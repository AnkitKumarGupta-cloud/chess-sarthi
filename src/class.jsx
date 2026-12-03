import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { api, classId, invite, signIn } from "./class-api.js";
import { I, Logo, Wait } from "./class-ui.jsx";

// Trial visitors choose a display name before joining.
function NameForm({ onJoin }) {
  const [name, setName] = useState(() => { try { return sessionStorage.getItem("cs.name") || ""; } catch { return ""; } });
  const [busy, setBusy] = useState(false);
  return (
    <form className="wait" onSubmit={(e) => { e.preventDefault(); if (name.trim().length < 2) return; setBusy(true); try { sessionStorage.setItem("cs.name", name.trim()); } catch {} onJoin(name.trim()); }}>
      <Logo />
      <h1>What's your name?</h1>
      <p>Your teacher and classmates will see this name in the class.</p>
      <input className="nameinput" autoFocus value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder="Your name" aria-label="Your name" />
      <button className="btn" type="submit" disabled={busy || name.trim().length < 2}>{busy ? "Joining…" : "Join class"}</button>
    </form>
  );
}

// ---------- before joining: choose mic and camera (like Google Meet) ----------
const AV_KEY = "cs.av";
function savedAv(isTeacher) {
  try { const v = JSON.parse(localStorage.getItem(AV_KEY) || "null"); if (v && typeof v.mic === "boolean" && typeof v.cam === "boolean") return v; } catch {}
  return { mic: !!isTeacher, cam: true };
}
function Lobby({ pass, onJoin }) {
  const [av, setAv] = useState(() => savedAv(pass.isTeacher));
  const [err, setErr] = useState("");
  const [level, setLevel] = useState(0);
  const vid = useRef(null);
  const camStream = useRef(null);
  const micStream = useRef(null);
  const stop = (r) => { if (r.current) { r.current.getTracks().forEach((t) => t.stop()); r.current = null; } };

  // Camera preview
  useEffect(() => {
    if (!av.cam) { stop(camStream); return; }
    let dead = false;
    navigator.mediaDevices.getUserMedia({ video: true }).then((st) => {
      if (dead) { st.getTracks().forEach((t) => t.stop()); return; }
      camStream.current = st; if (vid.current) vid.current.srcObject = st; setErr("");
    }).catch(() => { if (!dead) { setAv((a) => ({ ...a, cam: false })); setErr("We couldn't use your camera. Allow it in the browser's address bar."); } });
    return () => { dead = true; stop(camStream); };
  }, [av.cam]);

  // Microphone level, so you can see it works
  useEffect(() => {
    if (!av.mic) { stop(micStream); setLevel(0); return; }
    let dead = false, ctx = null, raf = 0;
    navigator.mediaDevices.getUserMedia({ audio: true }).then((st) => {
      if (dead) { st.getTracks().forEach((t) => t.stop()); return; }
      micStream.current = st; setErr("");
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        const an = ctx.createAnalyser(); an.fftSize = 512;
        ctx.createMediaStreamSource(st).connect(an);
        const buf = new Uint8Array(an.fftSize);
        const tick = () => {
          an.getByteTimeDomainData(buf);
          let m = 0; for (const b of buf) m = Math.max(m, Math.abs(b - 128));
          setLevel(Math.min(1, m / 64)); raf = requestAnimationFrame(tick);
        };
        tick();
      } catch {}
    }).catch(() => { if (!dead) { setAv((a) => ({ ...a, mic: false })); setErr("We couldn't use your microphone. Allow it in the browser's address bar."); } });
    return () => { dead = true; cancelAnimationFrame(raf); if (ctx) ctx.close().catch(() => {}); stop(micStream); };
  }, [av.mic]);

  const flip = (k) => setAv((a) => ({ ...a, [k]: !a[k] }));
  const join = () => {
    stop(camStream); stop(micStream);
    try { localStorage.setItem(AV_KEY, JSON.stringify(av)); } catch {}
    onJoin(av);
  };
  return (
    <div className="lobby">
      <div className="lobby-prev">
        {av.cam ? <video ref={vid} autoPlay playsInline muted /> : <div className="lobby-off">{I.camOff}<span>Camera is off</span></div>}
        <div className="lobby-btns">
          <button type="button" className={"lobby-tg" + (av.mic ? "" : " off")} aria-pressed={av.mic} onClick={() => flip("mic")} title={av.mic ? "Turn off microphone" : "Turn on microphone"}>
            {av.mic ? I.mic : I.micOff}{av.mic ? <span className="lobby-lvl" style={{ transform: "scaleY(" + (0.15 + level * 0.85) + ")" }} /> : null}
          </button>
          <button type="button" className={"lobby-tg" + (av.cam ? "" : " off")} aria-pressed={av.cam} onClick={() => flip("cam")} title={av.cam ? "Turn off camera" : "Turn on camera"}>{av.cam ? I.cam : I.camOff}</button>
        </div>
      </div>
      <div className="lobby-side">
        <h1>Ready to join?</h1>
        <p>{pass.isTeacher ? "Your students will see and hear you as you choose here." : "Choose your microphone and camera. You can change them any time in the class."}</p>
        {err ? <p className="lobby-err" role="alert">{err}</p> : null}
        <button className="btn" type="button" onClick={join}>Join now</button>
        <a className="lobby-back" href="/#live">Back to classes</a>
      </div>
    </div>
  );
}

function App() {
  const [pass, setPass] = useState(null);
  const [needName, setNeedName] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState(null);
  const [left, setLeft] = useState(false);
  const [Meeting, setMeeting] = useState(null);
  const [joining, setJoining] = useState(false);
  const [av, setAv] = useState(null); // chosen in the lobby: { mic, cam }
  const guestName = useRef("");

  useEffect(() => {
    if (!signIn && !invite) { setError("Please sign in on the Chess Sathi website first."); return; }
    if (!classId) { setError("This class link is not complete."); return; }
    join();
  }, []);
  const join = (name) => {
    if (!name) { try { name = sessionStorage.getItem("cs.name") || ""; } catch {} }
    guestName.current = name;
    api("/join", { classId, name, invite, stage: "lobby" }).then((p) => { setNeedName(false); setPass(p); })
      .catch((e) => { if (e.code === "name") setNeedName(true); else setError(e.message); });
  };
  const enter = async (preferences) => {
    setJoining(true);
    try {
      const [{ default: Room }, latest] = await Promise.all([
        import("./classroom.jsx"), api("/join", { classId, name: guestName.current, invite }),
      ]);
      setMeeting(() => Room);
      setPass(latest);
      setAv(preferences);
    } catch (e) { setError(e.message); }
    finally { setJoining(false); }
  };

  const notify = useCallback((text, bad) => setNote({ text, bad, at: Date.now() }), []);
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 5000);
    return () => clearTimeout(t);
  }, [note]);

  if (error) return <Wait title="Can't open this class" text={error} back onRetry={pass ? () => {
    setAv(null); setMeeting(null); setError(""); setNote(null);
  } : undefined} />;
  if (left) return <Wait title="You left the class" text={pass && pass.isTeacher ? "If recording is switched on, the recording shows up on the Live page a few minutes after the class ends." : "See you next class! Recordings, when available, are on the Live page."} back />;
  if (needName) return <NameForm onJoin={join} />;
  if (!pass) return <Wait title="Opening your class…" spin />;
  if (joining) return <Wait title="Connecting to class…" spin />;
  if (!av || !Meeting) return <Lobby pass={pass} onJoin={enter} />;

  return <Meeting pass={pass} av={av} note={note} notify={notify} onLeft={() => setLeft(true)}
    onConnectionFailure={() => setError("The video connection did not start. Check your connection and try again.")} />;
}

createRoot(document.getElementById("root")).render(<App />);
