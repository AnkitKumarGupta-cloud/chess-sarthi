import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  LiveKitRoom, RoomAudioRenderer, StartAudio, ConnectionStateToast, LayoutContextProvider,
  GridLayout, CarouselLayout, FocusLayout, FocusLayoutContainer, TrackToggle, MediaDeviceMenu, Chat,
  useTracks, useParticipants, useRoomContext, useLocalParticipant, useLocalParticipantPermissions,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { RoomEvent, Track } from "livekit-client";
import { usePuzzle, TeacherPuzzle, StudentPuzzle } from "./puzzle.jsx";
import { Tile } from "./tile.jsx";
import { usePip, PipWindow, P } from "./pip.jsx";
import { useAwaySnapshots } from "./screengrab.js";
import { api, classId, invite } from "./class-api.js";
import { I, Logo } from "./class-ui.jsx";

const canShareScreen = () => typeof navigator !== "undefined" && !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia)
  && !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

function useClock(on) {
  const [start] = useState(() => Date.now());
  const [, tick] = useState(0);
  useEffect(() => { if (!on) return; const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t); }, [on]);
  const s = Math.floor((Date.now() - start) / 1000);
  const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
  return (hh ? hh + ":" : "") + String(mm).padStart(hh ? 2 : 1, "0") + ":" + String(ss).padStart(2, "0");
}

// ---------- backgrounds ----------
const BACKGROUNDS = [
  { id: "none", label: "None" },
  { id: "blur", label: "Blur" },
  { id: "board", label: "Chessboard", img: "/backgrounds/board.jpg" },
  { id: "sunset", label: "Sunset", img: "/backgrounds/sunset.jpg" },
  { id: "study", label: "Calm", img: "/backgrounds/study.jpg" },
  { id: "library", label: "Library", img: "/backgrounds/library.jpg" },
  { id: "chalkboard", label: "Classroom", img: "/backgrounds/chalkboard.jpg" },
  { id: "room", label: "Cosy room", img: "/backgrounds/room.jpg" },
  { id: "sky", label: "Sky", img: "/backgrounds/sky.jpg" },
  { id: "forest", label: "Forest", img: "/backgrounds/forest.jpg" },
  { id: "night", label: "Night sky", img: "/backgrounds/night.jpg" },
];
// MediaPipe's engine is served from this website, so blockers or a slow CDN can't stop it.
// The background engine (and MediaPipe) is loaded only when needed, a few seconds after the class opens.
let bgMod = null;
const loadBg = () => (bgMod = bgMod || import("@livekit/track-processors"));
const makeProcessor = async (delegate) => (await loadBg()).BackgroundProcessor({
  mode: "disabled",
  assetPaths: { tasksVisionFileSet: location.origin + "/mediapipe" },
  segmenterOptions: { delegate },
});

function useBackground(notify) {
  const { cameraTrack } = useLocalParticipant();
  const proc = useRef(null);
  const [bg, setBg] = useState("none");
  const [busy, setBusy] = useState(false);
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => loadBg().then((m) => { try { setSupported(m.supportsBackgroundProcessors()); } catch {} }).catch(() => {}), 3000);
    return () => clearTimeout(t);
  }, []);

  const pick = async (b) => {
    const track = cameraTrack && cameraTrack.track;
    if (!track) { notify("Turn your camera on first, then pick a background.", true); return false; }
    setBusy(true);
    try {
      if (!proc.current) {
        try { const p = await makeProcessor("GPU"); await track.setProcessor(p); proc.current = p; }
        catch (gpuErr) {
          console.warn("Background on GPU failed, trying CPU", gpuErr);
          try { await track.stopProcessor(); } catch {}
          const p = await makeProcessor("CPU"); await track.setProcessor(p); proc.current = p;
        }
      }
      if (b.id === "none") await proc.current.switchTo({ mode: "disabled" });
      else if (b.id === "blur") await proc.current.switchTo({ mode: "background-blur", blurRadius: 14 });
      else await proc.current.switchTo({ mode: "virtual-background", imagePath: b.img });
      setBg(b.id);
      return true;
    } catch (e) {
      console.error("Background failed", e);
      proc.current = null;
      try { await track.stopProcessor(); } catch {}
      notify("Couldn't change the background on this device. Try Chrome on a computer.", true);
      return false;
    } finally { setBusy(false); }
  };
  // A new camera track (after switching camera) starts without the effect.
  useEffect(() => { proc.current = null; setBg("none"); }, [cameraTrack && cameraTrack.trackSid]);
  return { bg, pick, busy, supported };
}

// ---------- raise hand ----------
function useHands() {
  const room = useRoomContext();
  const [hands, setHands] = useState({});
  const [mine, setMine] = useState(false);
  useEffect(() => {
    const onData = (payload, participant, _k, topic) => {
      if (topic !== "hand" || !participant) return;
      let m = null; try { m = JSON.parse(new TextDecoder().decode(payload)); } catch {}
      if (!m) return;
      setHands((h) => { const n = { ...h }; if (m.on) n[participant.identity] = Date.now(); else delete n[participant.identity]; return n; });
      if (m.lowerFor === room.localParticipant.identity) setMine(false);
    };
    const onLeft = (p) => setHands((h) => { const n = { ...h }; delete n[p.identity]; return n; });
    room.on(RoomEvent.DataReceived, onData); room.on(RoomEvent.ParticipantDisconnected, onLeft);
    return () => { room.off(RoomEvent.DataReceived, onData); room.off(RoomEvent.ParticipantDisconnected, onLeft); };
  }, [room]);
  const send = (msg) => room.localParticipant.publishData(new TextEncoder().encode(JSON.stringify(msg)), { reliable: true, topic: "hand" });
  const toggle = useCallback(() => {
    const on = !mine; setMine(on); send({ on });
    setHands((h) => { const n = { ...h }; if (on) n[room.localParticipant.identity] = Date.now(); else delete n[room.localParticipant.identity]; return n; });
  }, [mine, room]);
  // The teacher can lower someone's hand after answering.
  const lower = (identity) => { send({ on: false, lowerFor: identity }); setHands((h) => { const n = { ...h }; delete n[identity]; return n; }); };
  useEffect(() => { if (!mine) setHands((h) => { const n = { ...h }; delete n[room.localParticipant.identity]; return n; }); }, [mine, room]);
  return { hands, mine, toggle, lower };
}

// ---------- stage ----------
function Stage({ hands }) {
  const tracks = useTracks(
    [{ source: Track.Source.Camera, withPlaceholder: true }, { source: Track.Source.ScreenShare, withPlaceholder: false }],
    { onlySubscribed: false },
  );
  const share = tracks.find((t) => t.source === Track.Source.ScreenShare && t.publication);
  const cams = tracks.filter((t) => t.source === Track.Source.Camera);
  if (share) {
    return (
      <div className="stage stage-share">
        <FocusLayoutContainer>
          <CarouselLayout tracks={cams}><Tile /></CarouselLayout>
          <FocusLayout trackRef={share} />
        </FocusLayoutContainer>
      </div>
    );
  }
  return (
    <div className="stage">
      <GridLayout tracks={cams}><Tile /></GridLayout>
    </div>
  );
}

// ---------- people panel ----------
function People({ hands, isTeacher, lower }) {
  const people = useParticipants();
  const sorted = [...people].sort((a, b) => (hands[b.identity] ? 1 : 0) - (hands[a.identity] ? 1 : 0) || (roleOf(b) === "teacher") - (roleOf(a) === "teacher") || (a.name || "").localeCompare(b.name || ""));
  return (
    <ul className="people">
      {sorted.map((p) => {
        const teacher = roleOf(p) === "teacher";
        const mic = p.isMicrophoneEnabled, cam = p.isCameraEnabled;
        return (
          <li key={p.identity} className={hands[p.identity] ? "up" : ""}>
            <span className="av" aria-hidden="true">{(p.name || "?").trim()[0]?.toUpperCase()}</span>
            <span className="pname">{p.name || p.identity}{p.isLocal ? " (you)" : ""}{teacher ? <em>Teacher</em> : null}</span>
            {hands[p.identity] ? (
              isTeacher && !p.isLocal
                ? <button className="chipbtn" onClick={() => lower(p.identity)} title="Lower this hand">✋ Lower</button>
                : <span className="handflag">✋</span>
            ) : null}
            <span className={"dot" + (mic ? " on" : "")} title={mic ? "Microphone on" : "Microphone off"}>{mic ? "mic" : "muted"}</span>
            <span className={"dot" + (cam ? " on" : "")} title={cam ? "Camera on" : "Camera off"}>{cam ? "cam" : "no cam"}</span>
          </li>
        );
      })}
    </ul>
  );
}
function roleOf(p) { try { return JSON.parse(p.metadata || "{}").role; } catch { return ""; } }

// ---------- the classroom ----------
function Classroom({ pass, notify, recording }) {
  const room = useRoomContext();
  const perms = useLocalParticipantPermissions();
  const people = useParticipants();
  const { hands, mine, toggle, lower } = useHands();
  const bgCtl = useBackground(notify);
  const [panel, setPanel] = useState(null); // "chat" | "people" | "puzzle" (teacher) | null
  const [bgOpen, setBgOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [ending, setEnding] = useState(false);
  const clock = useClock(true);
  const isTeacher = pass.isTeacher;
  const teacherPresent = people.some(p => roleOf(p) === "teacher");
  const attendanceRecorded = useRef(false);
  useEffect(() => {
    if (isTeacher || invite || !teacherPresent || attendanceRecorded.current) return;
    let timer, stopped = false, tries = 0;
    const mark = async () => {
      if (stopped) return;
      tries++;
      try {
        const result = await api("/classes", { classId, action: "attend" });
        if (result.attended) { attendanceRecorded.current = true; return; }
      } catch (e) {
        if (e.code === "attendance-window" || e.code === "signin") return;
      }
      if (!stopped && tries < 6) timer = setTimeout(mark, 8000);
    };
    mark();
    return () => { stopped = true; clearTimeout(timer); };
  }, [isTeacher, teacherPresent]);
  const endClass = async () => {
    if (!window.confirm("End this class for everyone?")) return;
    setEnding(true);
    try { await api("/classes", { action: "end", classId }); await room.disconnect(); }
    catch (e) { notify(e.message, true); setEnding(false); }
  };
  const canPub = (s) => perms && perms.canPublish && (!perms.canPublishSources.length || perms.canPublishSources.includes(s));
  const shareAllowed = isTeacher || canPub(3); // 3 = screen share in LiveKit's permission list (students may share too)
  const shareSupported = canShareScreen();
  const handsUp = Object.keys(hands).length;
  const pz = usePuzzle(isTeacher);
  useAwaySnapshots(room, isTeacher);
  const pip = usePip(notify);
  // Opens the rest of Chess Sathi in a new tab; the class keeps running here and follows along in the mini window.
  const openApp = async () => {
    if (pip.kind === "window") { if (!pip.on) pip.open().catch(() => {}); } // must be asked for before the new tab
    else if (pip.kind === "video" && !pip.on) await pip.open().catch(() => {});
    if (!window.open("/", "_blank")) notify("Your browser blocked the new tab. Open Chess Sathi in another tab yourself; the class stays on here.", true);
  };

  // Unread chat count while the chat panel is closed.
  useEffect(() => {
    const onChat = () => { if (panel !== "chat") setUnread((n) => n + 1); };
    room.on(RoomEvent.ChatMessage, onChat);
    return () => room.off(RoomEvent.ChatMessage, onChat);
  }, [room, panel]);
  useEffect(() => { if (panel === "chat") setUnread(0); }, [panel]);
  // Tell the teacher when a hand goes up.
  const prevHands = useRef({});
  useEffect(() => {
    if (isTeacher) for (const id of Object.keys(hands)) if (!prevHands.current[id] && id !== room.localParticipant.identity) {
      const p = people.find((x) => x.identity === id); notify("✋ " + ((p && p.name) || "A student") + " raised a hand");
    }
    prevHands.current = hands;
  }, [hands]);

  const togglePanel = (p) => setPanel((cur) => (cur === p ? null : p));

  return (
    <div className={"room" + (panel ? " with-panel" : "")}>
      <header className="rtop">
        <div className="rbrand"><Logo /><div><b>{pass.title || "Live class"}</b><span>Chess Sathi</span></div></div>
        <div className="rmeta">
          <span className="live"><i />LIVE <span className="mono">{clock}</span></span>
          {recording ? <span className="rec" title="This class is being recorded">● REC</span> : null}
          <button className="count appbtn" onClick={openApp} title="Use Chess Sathi in another tab without leaving the class">{P.app}<span>Open app</span></button>
          <button className="count" onClick={() => togglePanel("people")} aria-label={people.length + " people in class"}>{I.people}<span>{people.length}</span></button>
        </div>
      </header>

      <div className="rbody">
        <Stage hands={hands} />
        {panel ? (
          <aside className="side" aria-label={panel === "chat" ? "Chat" : panel === "puzzle" ? "Puzzle" : "People"}>
            <div className="sidehead">
              <div className="tabs2" role="tablist">
                <button role="tab" aria-selected={panel === "chat"} onClick={() => setPanel("chat")}>Chat</button>
                <button role="tab" aria-selected={panel === "people"} onClick={() => setPanel("people")}>People ({people.length})</button>
                {isTeacher ? <button role="tab" aria-selected={panel === "puzzle"} onClick={() => setPanel("puzzle")}>Puzzle</button> : null}
              </div>
              <button className="iconbtn" onClick={() => setPanel(null)} aria-label="Close panel">{I.close}</button>
            </div>
            <div className="sidebody">
              {panel === "chat" ? <Chat /> : panel === "puzzle" && isTeacher ? <TeacherPuzzle pz={pz} /> : <People hands={hands} isTeacher={isTeacher} lower={lower} />}
            </div>
          </aside>
        ) : null}
      </div>

      {handsUp && isTeacher && panel !== "people" ? (
        <button className="handsbar" onClick={() => setPanel("people")}>✋ {handsUp} {handsUp === 1 ? "hand" : "hands"} up</button>
      ) : null}

      <footer className="dock">
        <div className="group">
          <div className="combo">
            <TrackToggle source={Track.Source.Microphone} showIcon={false} className="dbtn"><span className="i-on">{I.mic}</span><span className="i-off">{I.micOff}</span><span className="lbl">Mic</span></TrackToggle>
            <MediaDeviceMenu kind="audioinput" className="dmenu" aria-label="Choose microphone" title="Choose microphone">{I.chev}</MediaDeviceMenu>
          </div>
          <div className="combo">
            <TrackToggle source={Track.Source.Camera} showIcon={false} className="dbtn"><span className="i-on">{I.cam}</span><span className="i-off">{I.camOff}</span><span className="lbl">Camera</span></TrackToggle>
            <MediaDeviceMenu kind="videoinput" className="dmenu" aria-label="Choose camera" title="Choose camera">{I.chev}</MediaDeviceMenu>
          </div>
          {shareAllowed ? (
            shareSupported
              ? <TrackToggle source={Track.Source.ScreenShare} captureOptions={{ audio: true, selfBrowserSurface: "include" }} showIcon={false} className="dbtn" onDeviceError={() => notify("Screen sharing was blocked or cancelled.", true)}>{I.screen}<span className="lbl">Share screen</span></TrackToggle>
              : <button className="dbtn" disabled title="Screen sharing works on a computer (Chrome, Edge or Safari)" onClick={() => {}}>{I.screen}<span className="lbl">Share screen</span></button>
          ) : null}
        </div>
        <div className="group">
          <button className={"dbtn" + (mine ? " on" : "")} aria-pressed={mine} onClick={toggle}>{I.hand}<span className="lbl">{mine ? "Lower hand" : "Raise hand"}</span></button>
          {bgCtl.supported ? (
            <div className="popwrap">
              <button className={"dbtn" + (bgOpen ? " on" : "")} aria-expanded={bgOpen} onClick={() => setBgOpen((o) => !o)}>{I.image}<span className="lbl">Background</span></button>
              {bgOpen ? (
                <div className="bgpanel" role="menu">
                  <div className="bghead">Background {bgCtl.busy ? <span className="spin sm" aria-label="Loading" /> : null}</div>
                  <div className="bggrid">
                    {BACKGROUNDS.map((b) => (
                      <button key={b.id} role="menuitemradio" aria-checked={bgCtl.bg === b.id} disabled={bgCtl.busy} className={"bgopt" + (bgCtl.bg === b.id ? " on" : "")} onClick={async () => { if (await bgCtl.pick(b)) setBgOpen(false); }}>
                        <span className={"bgthumb t-" + b.id} style={b.img ? { backgroundImage: `url(${b.img})` } : {}}>{b.id === "none" ? I.close : null}</span>
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
          {/* Chrome/Edge on a computer open the mini window by themselves on tab switch, so no button there. */}
          {pip.kind === "video" ? <button className={"dbtn" + (pip.on ? " on" : "")} aria-pressed={pip.on} onClick={pip.toggle} title="A small floating window with everyone in the class">{P.pip}<span className="lbl">Mini window</span></button> : null}
          {isTeacher ? <button className={"dbtn" + (panel === "puzzle" ? " on" : "")} aria-pressed={panel === "puzzle"} onClick={() => togglePanel("puzzle")}>{I.puzzle}<span className="lbl">Puzzle</span>{pz.active && !pz.active.ended ? <span className="badge">{Object.values(pz.results).filter((r) => r.status === "ok").length}</span> : null}</button> : null}
          <button className={"dbtn" + (panel === "chat" ? " on" : "")} aria-pressed={panel === "chat"} onClick={() => togglePanel("chat")}>{I.chat}<span className="lbl">Chat</span>{unread ? <span className="badge">{unread}</span> : null}</button>
          <button className={"dbtn hide-sm" + (panel === "people" ? " on" : "")} aria-pressed={panel === "people"} onClick={() => togglePanel("people")}>{I.people}<span className="lbl">People</span>{handsUp ? <span className="badge">{handsUp}</span> : null}</button>
        </div>
        <div className="group">
          {isTeacher ? <button className="dbtn leave" disabled={ending} onClick={endClass}>{I.leave}<span className="lbl">{ending ? "Ending…" : "End for everyone"}</span></button> : null}
          <button className="dbtn leave" onClick={() => room.disconnect()}>{I.leave}<span className="lbl">Leave</span></button>
        </div>
      </footer>
      {!isTeacher ? <StudentPuzzle pz={pz} /> : null}
      {pip.win ? <PipWindow win={pip.win} close={pip.close} hands={hands} mine={mine} toggleHand={toggle} isTeacher={isTeacher} /> : null}
      <RoomAudioRenderer />
      <StartAudio label="Tap to turn on sound" className="startaudio" />
      <ConnectionStateToast />
    </div>
  );
}

export default function Meeting({ pass, av, note, notify, onLeft, onConnectionFailure }) {
  const [recording, setRecording] = useState(false);
  const connected = useRef(false);
  return (
    <div style={{ height: "100%" }} data-lk-theme="default">
      {note ? <div className={"note" + (note.bad ? " bad" : "")} role="status">{note.text}</div> : null}
      <LiveKitRoom
        serverUrl={pass.serverUrl} token={pass.token} connect
        video={av.cam} audio={av.mic}
        onConnected={() => {
          connected.current = true;
          // Recording starts automatically when the teacher joins, if it is switched on.
          if (!pass.isTeacher) return;
          api("/record", { classId, action: "start" })
            .then(() => { setRecording(true); notify("● This class is being recorded"); })
            .catch((e) => { if (e.code !== "setup") notify("Recording didn't start: " + e.message, true); });
        }}
        onDisconnected={() => connected.current ? onLeft() : onConnectionFailure()}
        onError={(e) => connected.current ? notify(e.message || "Connection problem", true) : onConnectionFailure()}
        onMediaDeviceFailure={() => notify("We couldn't use your camera or microphone. Allow them in the browser's address bar.", true)}
        style={{ height: "100%" }}
      >
        <LayoutContextProvider>
          <Classroom pass={pass} notify={notify} recording={recording} />
        </LayoutContextProvider>
      </LiveKitRoom>
    </div>
  );
}
