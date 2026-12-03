// ---------- sign-in and API ----------
// The sign-in comes from the website (saved in this browser) or from the mobile app (passed after # in the link).
function getSignIn() {
  const fromApp = new URLSearchParams(location.hash.slice(1)).get("k");
  if (fromApp) {
    try { sessionStorage.setItem("cs.k", fromApp); } catch {}
    history.replaceState(null, "", location.pathname + location.search);
    return fromApp;
  }
  try { const token = JSON.parse(localStorage.getItem("targetchess.v2") || "{}").liveToken; if (token) return token; } catch {}
  try { return sessionStorage.getItem("cs.k") || ""; } catch { return ""; }
}
export const classId = new URLSearchParams(location.search).get("c") || "";
export const invite = new URLSearchParams(location.hash.slice(1)).get("invite") || "";
if (invite) history.replaceState(null, "", location.pathname + location.search);
export const signIn = invite ? "" : getSignIn();

export async function api(path, body, opts = {}) {
  const r = await fetch("/api" + path, {
    method: "POST", keepalive: !!opts.keepalive,
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + signIn },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || "Something went wrong. Please try again."); e.code = j.code; throw e; }
  return j;
}
