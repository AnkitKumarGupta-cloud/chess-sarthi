# Chess Sathi: handover notes

Live site: **https://chess-sathi-live.vercel.app**
Code you deploy from: **https://github.com/AnkitKumarGupta-cloud/chess-sarthi** (branch `main`)
Backup copy: https://github.com/AnkitKumarGupta-cloud/chess (`main` = same code, `old-main` = the old Gupta Chess Academy site)

## How the pieces connect

```
GitHub AnkitKumarGupta-cloud/chess-sarthi  ──push to main──►  Vercel project "chess-sathi-live"  ──►  chess-sathi-live.vercel.app
                                                          │
                     ┌────────────────────────────────────┼────────────────────────────────┐
                     ▼                                    ▼                                ▼
          Upstash Redis (Vercel Storage)        LiveKit Cloud project "chess sathi"   (optional) Cloudflare R2
          "upstash-kv-crimson-garden"           live video, 5,000 free min/month      class recordings, NOT set up
          stores users, classes                 key: "Chess Sathi website (Vercel)"
```

Vercel environment variables (Settings → Environment Variables of `chess-sathi-live`):

| Variable | What it is | Status |
|---|---|---|
| `TEACHER_PASSWORD` | Teacher login password (username `teacher`) | set |
| `SESSION_SECRET` | Signs login sessions. Never share. | set |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` (+ `KV_URL`, `KV_REDIS_URL`, `KV_REST_API_READ_ONLY_TOKEN`) | Upstash database, added by Vercel when the store was connected | set |
| `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | LiveKit Cloud project | set |
| `RECORD_S3_ENDPOINT`, `RECORD_S3_BUCKET`, `RECORD_S3_ACCESS_KEY`, `RECORD_S3_SECRET` | Cloudflare R2 bucket for recordings | not set (recording is off) |

Accounts used: Vercel team "kishkishkish123-7008's projects", GitHub `AnkitKumarGupta-cloud` (repo chess-sarthi), LiveKit Cloud (account "krishna agarwal"), Upstash via Vercel.
Vercel Deployment Protection must stay **off** for `chess-sathi-live`, or students get a Vercel login wall.

## What the app has

- **Login first.** Teacher signs in as `teacher`. On the **Live** tab the teacher adds students (makes a username + password to send on WhatsApp), resets or deletes them. No sign-up, no parent logins.
- **Home:** dashboard (continue lesson, daily goal, puzzle of the day, rank, next live class, totals). XP, streak, ranks Pawn → King.
- **Lessons / Courses: removed (Nov 2026).** The 4 courses, 12 voiced video lessons, the recorded voiceover (`public/voice/`), the browser-voice fallback and the +20 XP per lesson are gone, to be rebuilt later. Old `#courses` and `#lesson` links open Home. Home's big tile now continues the puzzle map. Existing students' XP and rank may drop a little because lesson XP no longer counts.
- **Live:** teacher schedules classes per batch; students of that batch see Join. Classroom (LiveKit): video, mic/camera pickers, screen share (teacher and students, computers only), chat, people list, raise hand, backgrounds (blur / pictures), End/Leave. Recording starts automatically only when R2 is set up.
- **Practice:** 32 topics / 316 positions from Lichess practice, 5 sections. Play against Stockfish (runs in the browser) until the goal is reached. Hint, take back, restart, full screen, move list. 10 XP per position.
- **Puzzles:** 115 levels × 10 puzzles (rating ~500 → ~2800) from the Lichess puzzle database (CC0) on an illustrated map of 6 worlds (Meadow, Forest, Desert, Snow, Fire, Castle; artwork made with ChatGPT). Stars, unlocks, full screen. Old 39 classic puzzles still open from the home "Puzzle of the day" tile.
- **Tests:** a new 10-question test each time, matched to the student's puzzle level (the highest level unlocked): 3 knowledge questions from a 4-tier bank (Beginner ≤ level 5, Intermediate ≤ 20, Advanced ≤ 45, Expert above) + 7 "find the best move" positions from the levels at and just above theirs. Bank: `QBANK` (+ `QNEW`, appended so saved indexes stay valid) in `public/app/main.js`, about 34 questions per tier; `S.tseen[tier]` remembers which were shown so unseen questions come first.
- **Progress sync:** a student's progress (puzzles, tests, practice, daily XP, puzzle levels) is saved in the browser and copied to the server 3 s after any change (`/api/progress`; Redis `p:<user>` = full state, `ps:<user>` = summary). On sign-in it is merged with the server copy, so it follows the student to any device; a different student's leftovers on a shared device are cleared. Deleting a student deletes their progress.
- **Teacher's Progress tab** shows the Student progress table: puzzles solved and level, practice, lessons, best test, XP and rank, last active; filter by batch; tap a student for more. Students who haven't opened the app since this update show as "Not opened".
- No Sound/Voice buttons: move sounds and lesson voice are always on.
- **Puzzle in live class** (`src/puzzle.jsx`): the teacher opens **Puzzle** in the classroom, picks a puzzle from any of the 115 levels, or pastes a **PGN** (steps to any move; the game's next moves can fill in the answer) or a **FEN** (plays the answer), and sends it. Every student gets it on their own board; the teacher sees live who solved it, how fast and how many wrong tries. **Show answer to everyone** ends it. Students who join late get the current puzzle. Messages go over LiveKit's data channel (topic `puzzle`), nothing is stored. Test page: `npx vite` then open `/test/harness/puzzle.html` (not deployed).
- **Puzzle rating:** each puzzle-level puzzle counts once, Elo-style against the puzzle's own difficulty, starting at 600. Score: clean solve 1, used a hint 0.6, one wrong move 0.35, more wrong moves or "show solution" 0, so a hint costs only a few points. Shown as "Your rating" after each puzzle, on the map bar, on Progress and in the teacher's table; a puzzle's own number is shown as "difficulty". Stored in `S.pr`, synced with progress.
- **Trial students:** Copy trial invite on an upcoming class. The visitor opens the link and types a name. The invitation only opens that class and expires automatically.
- **Backups:** teacher's Live tab has **Download backup** (`/api/backup`: every account (passwords hashed), class and student progress as one JSON file). A Vercel Cron calls `/api/keepalive` daily (vercel.json) so the free Upstash database is never archived for inactivity. Also switch on Daily Backup in the Upstash dashboard.
- **Fast start:** the signed-in user is saved in the browser (`S.liveUser`), so a returning user sees the app at once; `/api/me` is checked once in the background (an expired login signs out). chess.js is served from `/vendor/` (cached for a year), and Google Fonts load without blocking the first paint.
- **Theme switch** in the profile menu (Auto / Light / Dark). Saved per device in `localStorage` key `cs-theme`; Auto follows the device setting. Applied by a tiny script in `<head>` so there is no flash.
- **Board pages** (practice, puzzle levels, classic puzzles) use a Lichess-style layout: on computers the board fills the screen height with a compact panel on its right (goal, status, Next, buttons, About, position list); on phones and narrow windows (under 900px) the panel moves below the board. No Full screen button any more.
- **Phones:** on practice and puzzle boards the board, status and Next button fit on one screen (checked at 360×640 up to 412×915). Students can "Add to Home screen" (`public/manifest.webmanifest`, icons in `public/icons/`) and it opens like an app, without the browser bar.
- **Puzzle levels save after every puzzle** (`S.lv.part`), so a reload mid-level keeps the solved puzzles and reopens at the first unsolved one.
- Pieces: "cburnett" set (Colin M.L. Burnett, GPLv2+). Board: our own brown colours. Move sounds: wooden knocks from Kenney "Impact Sounds" (CC0) in `public/sounds/` (move, capture, castle = two knocks); the small chimes for check/right/wrong/solved are generated in the browser.
- Credits are no longer shown in the app; they stay in code comments, in `public/stockfish/` (licence file) and here. Lichess puzzles and practice positions are CC0.

- **Chess basics:** replaced by the original course in `public/app/learn.js` (see "Basics course" at the end). Old notes kept for history:
- **Chess basics (Dec 2026 update, superseded):** 36 special-move puzzles (6 per rule, easy to hard), each checked with an engine library: legal position and at least one move meets the goal. Star levels are now fixed levels in `PB_LV` (king 4, other pieces 6), Lichess-style: level 1 glows the route, later levels need detours (no white blocker pawns); best score from `pbLSolve`; stars = 3 at par, 2 within max(1, par/8) extra moves, else 1. "Find the square" hides the coordinates and turns the board for the last 5 questions; "Find it fast" hides coordinates and has a back button. All lessons stay open (copy no longer promises unlocks).

## How to change things

1. Edit the learning app in `public/app/`, the classroom in `src/class.jsx` and `src/classroom.jsx`, or the server in `api/`.
2. `npm test` (checks the server API with fakes) and `npx vite build`.
3. Optional local demo: `npm run build && node test/dev-server.mjs` → http://localhost:4173 (teacher password `demo-teacher`).
4. Push to `main` of `AnkitKumarGupta-cloud/chess-sarthi` → Vercel deploys in ~1 minute.

## File map

| Path | What |
|---|---|
| `public/index.html`, `public/app/` | Learning app shell, styles, board controls, content loading, progress merges and daily review |
| `public/practice.json` | Practice topics and positions |
| `public/levels.json` | 115 puzzle levels |
| `public/worlds/w0..w5.webp` | Puzzle map artwork |
| `public/stockfish/` | Chess engine (GPLv3, licence included) |
| `public/mediapipe/` | Background-blur engine for the classroom |
| `class.html`, `src/class.jsx`, `src/classroom.jsx` | Classroom lobby and meeting. The LiveKit meeting code loads after joining |
| `api/_lib.js` | Login, database, LiveKit tokens, recording helpers |
| `api/login.js me.js password.js users.js classes.js join.js record.js recordings.js` | Server endpoints |
| `test/` | API tests, fakes, local demo server |
| `SETUP.md` | Step-by-step setup of every service |

## Not done yet / ideas

- Recording: needs a Cloudflare R2 bucket + the `RECORD_S3_*` settings. LiveKit free plan includes only ~60 recorded minutes a month.
- Mobile app (Expo, separate zip `chess-sathi.zip`): needs `SITE_URL` set in `src/config.js`; not tested on a phone; doesn't have Practice/Puzzle levels yet.
- Old Vercel projects `chess`, `chess_sathi`, `chess-sathi`, `chess--sathi-yyrr` are unused and can be deleted.

## Design rules (premium pass, Nov 2026)
- One font (Instrument Sans). No monospace or display font; use `font-variant-numeric:tabular-nums` for numbers.
- Three accent colours only: red = action/brand, gold = reward, green = correct. No decorative tints.
- Cards are flat (no border + shadow). Only the Home "Continue" card and hovered clickable cards lift.
- No emoji in the UI. Use `ico("flame"|"bolt"|"trophy"|"trend"|"target"|"star"|"medal")`. Chess piece glyphs are fine.
- Loading states use `skel("board"|"rows"|"cards")`, not "Loading…" text.
- Milestones call `celebrate(iconName,title,sub)`; keep it for real progress only.
- The last block in the `<style>` tag is the premium layer; put overrides there.
- Icons: menu tabs, practice topics (`practice.json` → `icons`) and classroom buttons all use Lucide (ISC licence) paths. Add new ones from lucide.dev so the set stays consistent. The logo pawn lives in `public/icons/icon.svg`; PNG sizes are rendered from it.

## Puzzle mistakes, teacher insight and "last opened" (Nov 2026)
- `S.pm` records each level puzzle once, on the first attempt: totals, per-theme counts and the latest 40 missed puzzles (`pmRecord` in `lvSolved`). It syncs with the rest of progress (`pm` in `PROG_KEYS` / `STATE_KEYS`).
- The summary sent to the server carries `insight` (`pmSummary()`); `api/progress.js` cleans it (`cleanInsight`).
- Teacher → Progress → tap a student: `tpInsight` shows plain-sentence insight (`pmInsight`) and the missed puzzles, each opening a board with the answer.
- Only level puzzles are counted (not tests, practice or the classic set), and only from this update onward.
- Redis `seen:<username>` = when a student last opened the app (set in `/api/me` and `/api/login` by `markSeen`). Shown as "Last opened" on Progress and in Live → Students.

## Score-sheet reader (`/reader/`, Nov 2026)
- Self-contained page in `public/reader/` (no build step): `logic.js` (pure rules, unit-tested), `api.js` (the three calls to the hosted model, photo checks, draft storage), `viewer.js` (pan/zoom photo), `app.js` (screen), `reader.css`, `pieces.css`.
- The model is a public Hugging Face Space (`BASE` in `api.js`), called from the user's device, never through our server: its free GPU quota is per IP address.
- Rules that must not change without asking the owner (they are listed at the top of `logic.js`): `written` is never modified; legality only flags; after the first unplayable move the rest is "unchecked"; everything from the model is untrusted text (the page only uses `textContent`, and has a strict CSP with no inline script or style).
- Draft: session JSON in localStorage `cs-reader.draft`, photos in IndexedDB `cs-reader`. Saved games: localStorage `cs-reader.games` (this device only).
- Access: signed-in students and coaches (reads `targetchess.v2` from localStorage); demo logins and signed-out visitors are turned away. This is a screen-level check only, since the model itself is public.
- Tests: `node test/reader.test.mjs` (part of `npm test`) and `python3 test/reader-e2e.py` (Playwright, reader calls mocked; needs the dev server running).
- `test/fixtures/reader-result.json` is a STAND-IN made to match the brief's numbers (60 moves, move 14 read as Qf4 instead of Rfd1). Replace it with the real read when available; the "26 of 60" and "33 of 60" expectations may need adjusting to the real file.
- Review line (changed 15 Nov 2026 with the owner's OK): a move joins the "left to check" queue below confidence 0.70 (`LOW_CONF`); from 0.70 to 0.90 (`NOTE_CONF`) it only gets a ! on its chip. Reason: on 5 hand-labelled test sheets, 0.90 flagged 74 of 601 moves and 46 of those were correct.
- `fixCase` also repairs capital-letter slips the model makes: F3 -> f3, KF4 -> Kf4, Exd5 -> exd5, X -> x. `written` still keeps the original text.

## Classroom mini window (picture-in-picture)

Code: `src/pip.jsx`, used from `src/class.jsx`; styles are the `.pip…` and `.pbtn` rules at the end of `class.html`.

- **Mini window** button in the dock (only on browsers that can't open it by themselves; hidden on Chrome/Edge computers since 15 Nov 2026, where it opens automatically on tab switch), and **Open app** in the class header (opens the website in a new tab and starts the mini window, so the class is never left).
- Chrome, Edge, Opera, Brave on a computer use Document Picture-in-Picture: a real floating window showing everyone (`PipWindow`, rendered with a React portal; the page's styles are copied into it). It can be moved, resized and closed. It also opens by itself when the user switches tabs (`mediaSession` action `enterpictureinpicture`; Chrome allows this while the camera or microphone is in use, and the user can switch it off in the site settings).
- Other browsers and phones get one picture-in-picture video with everyone drawn into it on a canvas (`useVideoPip`, `drawEveryone`). It has no buttons, and it has not been tried on a real iPhone, Android phone, Safari or Firefox.
- `window.open` must come **after** `requestWindow` in the same click (the other order is refused by Chrome).
- Test without a class: `test/harness/pip.jsx` (see the top of that file). Not tested in a real class with real cameras.

## Before joining a class (lobby, 15 Nov 2026)
- After the class opens, everyone sees "Ready to join?" with a camera preview and mic / camera buttons (like Google Meet), then **Join now**. `Lobby` in `src/class.jsx`, styles `.lobby…` in `class.html`.
- Starting choice: last time's choice on this device (localStorage `cs.av`), otherwise camera on, mic on for the teacher and off for students.
- If the browser blocks the camera or mic, that switch turns off and a note says to allow it in the address bar.
- Test: `node test/dev-server.mjs` then `python3 /home/claude/tools/lobby.py` (fake camera, desktop + phone sizes).

## Puzzle from the teacher's screen (Puzzle panel → "My screen", 15 Nov 2026)
- The teacher shows a puzzle on the shared screen and presses **Read the board**. One picture of the shared screen is read; the teacher checks the position (unsure squares have a gold ring; pick a piece, tap a square to fix), sets which side is at the bottom and who moves, presses **Use this position**, plays the answer as with a FEN, and sends.
- Not sharing? The browser asks for one window or tab, takes one picture and stops.
- Sharing the **whole screen**: while the teacher is on another tab, a picture is kept every 1.5 s (`useAwaySnapshots`); the newest one is read, because at the moment of the click the screen shows this class page.
- Code: `src/boardscan.js` (finds the board, cuts 64 squares, small neural network, chess-rule cleanup), `src/scanworker.js` (runs it off the main thread), `src/screengrab.js` (picture taking), `ScreenPosition` in `src/puzzle.jsx`. Model: `public/scan/pieces.bin` (360 KB, loaded only when used). All on the teacher's device; nothing is sent to a server.
- Accuracy on test screenshots: 36 of 36 boards found; 100% of squares on 24 flat boards, 99.9% on 12 wood/marble boards. Works best on flat 2D boards (Lichess, Chess.com, our app); 3D boards, photos and arrows drawn on the board will need fixing by hand. Not yet tried in a real class.
- Retrain: `tools/boardscan/` (`gen.py` makes squares from Lichess piece sets in a lila checkout, `train.py` trains and writes the .bin, `shots.py` + `run.mjs` test whole screenshots).
- Test: `npx vite --port 5179` then `python3 test/scan-e2e.py`.

## Speed (15 Nov 2026)
- One font file served from this site: `public/fonts/instrument-sans.woff2` (30 KB, weights 400–700, Latin; SIL OFL in `public/fonts/OFL.txt`), preloaded on every page. No Google Fonts connections any more. The classroom page dropped Unbounded and JetBrains Mono (design rule: one font).
- Cache headers in `vercel.json`: `/assets`, `/vendor`, `/fonts` 1 year (file names change when content changes); `/stockfish`, `/mediapipe`, `/scan` 30 days; icons, worlds, backgrounds, sounds 7 days. **When you replace a file in a 30-day/7-day folder, give it a new name or a new `?v=`** (the board-reader model is loaded as `pieces.bin?v=1`).
- Classroom: the background-blur engine (MediaPipe) loads 3 s after the class opens instead of with the page (class code 306 KB → 263 KB gzipped). When a Join / Start button is on screen (Home tile or Live tab), the classroom code is downloaded in the background (`prefetchClass` in `index.html`).
- Home "Live class" tile draws last time's list at once (localStorage `cs-classes:<username>`, up to 6 h old), then the fresh one. The same GET sent twice within 4 s shares one request (`liveApi`).
- Server functions already run in Mumbai (bom1).
- Puzzle map art (`public/worlds/w0..w5.webp`): re-saved at WebP quality 65 (1.5 MB → 1.06 MB, same 1024×1536 size). Each world first shows a tiny blurred preview built into the page (`WORLD_TINY`), then the full picture: the current world's at once, the others only when scrolled near (IntersectionObserver). Home fetches the current world's picture while idle. Pictures load as `?v=2`; bump it (and remake `WORLD_TINY`) if the art changes.

## Openings tab (15 Nov 2026)
- New tab **Openings** (`#openings`, after Lessons). 26 openings explained move by move in simple words: 5 easy traps shown first (Scholar's Mate, Fool's Mate, Légal's Mate, Blackburne Shilling, Englund trap, each with how to stop it), 9 for White, 12 defences for Black; 73 lines, 953 move notes, each with an "About" text and 3 key ideas. Plus every named line from the Lichess chess-openings list (CC0): 149 families, 3,865 lines, searchable by name or moves.
- Pages: `#openings` (cards + search + all families), `#ofam?f=<family>` (all lines of a family, filter box), `#opening?id=<id>&l=<line>` (explained line) and `#opening?f=<family>&i=<n>` (Lichess line). Player: Start/Back/Play/Next/Flip, tap any move, arrow keys. Switching to a variation jumps to the move where it leaves the main line.
- Lichess lines use our written note when the same move order appears in the guide; other moves get a plain description ("Black develops the knight to f6").
- Data: `public/openings/guide.json` (48 KB) and `all.json` (300 KB, 52 KB gzipped, loaded only when searching or listing families). Edit the text in `tools/openings/guide1-3.py`, then run `python3 tools/openings/build.py public/openings` (needs `pip install chess` and a clone of lichess-org/chess-openings in `co/` next to the script). Bump `?v=` in `opLoad` (guide.json is v=2) when the files change.
- Code: "Openings" block before `const VIEWS` in `public/index.html`.

## Repo moved (15 Nov 2026)
- Code now lives at **AnkitKumarGupta-cloud/chess-sarthi** (branch main), full history copied. Vercel project chess-sathi-live is connected to it; every push to main deploys.
- Why: the Vercel account's GitHub sign-in became AnkitKumarGupta-cloud, so the old repo (kishkishkish123-wq/chess-) showed "Project Link not found" and stopped deploying. The old repo still exists but is no longer used; don't push there.
- Plain intros (17 Nov 2026): every explained opening has `short`, `starts`, `why`, `named` (text in `tools/openings/intro.py`). Cards show the short line; the opening page starts with a "What is the …?" box. List is grouped: traps, Playing White, Black vs 1.e4, Black vs 1.d4, with a "What is an opening?" note at the top. guide.json is v=3.

## Sathi, the AI puzzle coach (Nov 2026)
- **Where:** level puzzles (`#plevel`). Code: "Sathi, the puzzle coach" block in `public/index.html`, and `api/coach.js`.
- **How it works:** when a student plays a wrong move, the browser's Stockfish checks it (`lvAnalyse`): what the opponent can answer and how many centipawns it lost. A plain template message shows at once. Then `/api/coach` turns the facts into 2-3 friendly sentences with a free open model (Groq -> Cerebras -> OpenRouter, first one that answers). If AI is off or fails, the template message stays.
- **The AI never calculates and never gets the winning move** until the student has opened the solution or solved the puzzle (`winning` is only sent then). Student names are never sent. Output is cleaned (no markup).
- **Hint ladder:** Hint 1 = a nudge for the puzzle's theme (`HINT1`), Hint 2 = highlights the piece, Hint 3 = names the piece and the idea. A 4th press points to Solution. Any hint still counts as "used a hint" for the rating.
- **Ask Sathi box:** the student can ask about the position. If the question names a legal move (like "what about Nf3?") that move is checked with Stockfish first and the facts go with the question.
- **Limits and cost:** `AI_DAILY_LIMIT` per student (teacher gets 5x), `AI_GLOBAL_LIMIT` for the whole app. Repeated mistakes on the same position are cached in Redis for 14 days and cost nothing. Settings are in SETUP.md.
- **Tests:** `test/coach.test.mjs` (fake providers). `node test/dev-ai.mjs` runs the site locally with a fake AI so you can try Sathi without a key.
- **Ideas next:** record mistake types (hung a piece, missed a threat, missed mate) in `S.pm` so the teacher's insight shows them; use Sathi on Practice and Tests; spaced-repetition review of failed puzzles.

## Weakness tracker, parent view (Phase 2, Nov 2026)
- Every puzzle attempt is saved in Redis `at:<student>` (capped at 1200): `[k, puzzleId, themes, ok, seconds, ts, day]`. A wrong first move = failed, even if the 2nd try works. Logic in `api/_weak.js`, API in `api/_attempts.js` (served as /api/attempts through progress.js + a vercel.json rewrite, because the free plan allows only 12 functions). A theme is weak with >= 4 tries and >= 40% failed.
- Home shows "Practise this" for the weakest theme: lesson card, then a 5-puzzle drill (route `#wdrill?t=<theme>`, a virtual "level 0" on the puzzle screen, +10 XP).
- Parent logins: teacher taps "Add parent login" on a student (max 2 per child) or ticks withParent at creation. A parent sees only that child on the Progress tab and can erase the child's data (`DELETE /api/attempts`; sets `reset:<child>` so stale phones can't bring data back).
- Nothing is public; no link to Young Achievers pages.
- **Migration (run once on the live DB, after deploy):** put KV_REST_API_URL and KV_REST_API_TOKEN in `.env.local`, then `node migrations/run.mjs --dry` and `node migrations/run.mjs`. It seeds `at:` from existing per-theme counts; safe to re-run.
- **Function limit:** Vercel's free plan allows 12 serverless functions and the app uses all 12. New endpoints must NOT be new files in `api/`. Put them in `api/_something.js`, add them to `SUB` in `api/progress.js` and add a rewrite in `vercel.json`.

## Game doctor (Phase 3, Nov 2026)
- Route `#doctor` (Home tile). Paste a PGN or a Lichess link (chess.com blocks other sites: the app tells the kid to paste the PGN). Stockfish runs in the existing Web Worker (`sfAsk`), depth 12, only the kid's moves, one position at a time, so puzzles and Sathi keep working. A slow phone gets a "quicker check" (depth 8); a stuck engine is restarted.
- Logic: `public/doctor/doctor.js` (loaded on first use, tested in `test/doctor.test.mjs`, which also runs the real engine in node). It keeps the top 3-5 drops, tags them (hangingPiece, fork, pin, skewer, mateIn1-3 missed or allowed) by comparing with the engine's best move, and the words always say "looks like". Untagged = "better move was X", no puzzle.
- Server: `api/_games.js` (served as `/api/games` via progress.js and a vercel.json rewrite). Redis `g:<student>` (newest 30). Same game id is saved once. Tagged mistakes are added to `at:` as missed attempts, so they feed the weakness tracker. Erase (parent), delete student and backup all include `g:`. Migration `002_games.mjs` only records the key.
- GPL: `/about/licenses.html` (linked from the account menu and the Game doctor page), `docs/GPL-NOTES.md` for the checklist, `public/stockfish/COPYING.txt` stays beside the engine. Action for the owner: keep your own copy of the Stockfish.js 18 source (see the notes).

## Sathi Check, think-first mode (Phase 4, Nov 2026)
- **What the kid sees:** in level puzzles and the weak-theme drill, after the opponent's setup move the board waits while a small "Think first" panel asks 3 questions one at a time (Checks, Captures, Threats; the words are `check` in `public/teach/themes.json`). "Show me" rings the squares for that question. "Ready to move" unlocks the board and sets `LVS.checked`, so the "Why it works" card is the short one. Hint or Solution skips the checklist. "Show me" is NOT a hint (no rating cost). The optional Blunder check in themes.json is not used yet.
- **Off by default.** `S.sc = { on, used, n, no }` is saved per kid and synced (`"sc"` is in `PROG_KEYS` in index.html AND `STATE_KEYS` in api/progress.js: keep them equal). Students see a one-time "Think first" card on Home, plus an On/Off chip in the puzzle header. If themes.json fails to load there is no checklist and puzzles work as before.
- **The squares** come from `public/teach/check.js` (chess.js only, no Stockfish, loaded on first "Show me"; tested in `test/check.test.mjs`). The words say "can" and "looks": it is a quick one-move look, not a calculation. Bugs worth knowing: a capture counts as "loose" if ANY way of taking is safe; "in danger" = their capture is unguarded OR wins more than the capturing piece is worth; en passant and castling are ignored.
- **Parent view:** attempts carry an optional 8th item `c` (1 = did the checklist, 0 = did not), sent only once the kid has tried Think first. `weakStats().thinkFirst` looks at the newest 30 attempts that have `c` and shows "Thinks first on X of the last Y puzzles. First-try rate: A% with it, B% without." (a side needs 3 attempts before its rate shows). Erasing a child's data already removes it.
- **Migration** `003_sathi_check.mjs` only records the schema version (both additions are optional, so old data needs no change).
- **Phone layout:** with the panel open on a phone, the (disabled) Next button hides and the board is a little smaller so Hint, Solution and Retry stay above the tab bar at 360x640.

## Tournament planner (Phase 5, Nov 2026)
- **What parents see (`#tourney`):** a Karnataka tournament list (from AICF) and "My plan". A parent taps "We're going" / "Maybe", ticks a checklist (entry fee, travel, kit), chooses reminders (7 days, 1 day, on the day), and after the event writes a result and a note. They can also add their own tournament. The child can look but not change. The parent's Progress screen and the child's Home show the next tournament (in-app reminders, worked out from today's date on the phone). Parents are allowed on `#progress`, `#live` and `#tourney` only.
- **The list is automatic:** `api/_aicf.js` reads https://aicf.in/all-events/ (no API exists, so it reads the HTML: a table layout first, then plain text) and keeps Karnataka events (place or name matches Bangalore/Bengaluru/Karnataka and ~40 Karnataka towns). Bad rows are skipped (impossible dates; an end before the start becomes a one-day event; placeholder links like `http://475826` are dropped). If fewer than 10 events can be read, the fetch counts as failed and the **last good list stays**; the teacher sees the reason. We keep only facts and link back to AICF's own brochure; the page shows "Source: AICF". **Not verified against the live page** (the build sandbox cannot reach aicf.in): the parser is tested on sample pages in `test/fixtures/`. After the first deploy the teacher should open `#tourney` > Refresh now and check the count. If it says "looks different", save the page's HTML and fix `_aicf.js` against it.
- **Teacher:** `#tourney` (button on the Student progress screen) shows the shared list only: hide wrong events, add missing ones, Refresh now. `tl:mod` holds those changes, so a refresh never undoes them. The teacher cannot see any family's plan.
- **Email:** `api/_reminders.js` runs daily (second cron in `vercel.json`, `/api/progress?x=reminders`, 02:30 UTC = 08:00 IST, needs `CRON_SECRET`). It refreshes the list, then emails the parents of each child whose tournament has a reminder due. `dueReminder()` in `api/_tourney.js` sends at most ONE email per tournament per day (if a day was missed, the nearest reminder goes and earlier ones count as sent), and records `sent:[days]` so a rerun sends nothing new. A failed send is not marked sent, so tomorrow retries. Only "going" tournaments get emails. The email names the tournament, date, place and link, never the child. `api/_mail.js` is the only file that knows Resend (needs `RESEND_API_KEY`, `MAIL_FROM`; see SETUP.md 5b).
- **Parent email:** stored as `email` on the parent's own `u:<name>` record, set by the parent on the Tournaments screen (`POST {action:"email"}`). The child never sees it. A parent with no address simply gets no emails (nothing is marked sent, so adding an address later still works).
- **Privacy:** `t:<student>` is private to the family (parent writes, child reads). Erase (`DELETE /api/attempts`) and deleting the account both remove it. The shared list is public data only; no child data is in it. Nothing links to Young Achievers.
- **Redis keys:** `tl:ka` (list from AICF), `tl:mod` (teacher's hide/extra), `t:<student>`. Migration `004_tournaments.mjs` only creates an empty `tl:ka`.
- **Also fixed:** `signOut()` now clears the cached parent and tournament screens, so the next person on a shared phone does not see them.
- **No new serverless functions:** `_tournaments.js` and `_reminders.js` are registered in `SUB` in `api/progress.js`. Only `/api/tournaments` needed a rewrite; the cron calls `/api/progress?x=reminders` directly.

## Phase 6: ChessMood puzzles (used with permission, no credit shown)
- Source: 9 ChessMood lesson PGN files. They are lessons, not puzzles, so `tools/moodimport/convert.mjs <folder>` keeps a position only when
  Stockfish (depth 12) says the lesson's move is the clear best move (150+ centipawns better than the 2nd best, and not a mate alternative),
  cuts the line to at most 3 kid moves, and invents the opponent's "last move" (the app starts every puzzle with the opponent's move, lessons start with the kid to move).
  1,565 positions in, 670 kept (the rest: no moves, or no single clear best move). Result: `tools/moodimport/puzzles.json`.
- `tools/moodimport/merge.mjs [--per-level 6]` puts them into `public/levels.json`, mixed into the closest-rated level, at the END of that level
  (so saved progress for existing puzzles is unchanged). 288 are in now, ids start with `cm`. Re-running is safe. The other ~380 are kept in puzzles.json for later.
- Levels with extras now have up to 16 puzzles; stars use the share of clean solves (90% / 70%) instead of 9 / 7 out of 10. `levels.json?v=2` busts the cache.
- Ratings are estimates (by number of moves and how clear the best move is). Themes come from the lesson headings; about a third have none.
- Test: `test/moodimport.test.mjs` (every ChessMood puzzle replays legally, ids unique, original ten puzzles untouched).

### Phase 6b: Practice theme topics rebuilt
- The user liked that ChessMood puzzles get harder step by step (Lichess ones do not). So the Practice theme topics
  (Pin, Skewer, Fork, Discovered Attacks, Double Check, X-Ray, Deflection, Attraction, Clearance) now hold 12 chapters each,
  taken from the vetted ChessMood-style puzzles and spread from easiest to hardest. Other Practice topics (mates, endgames, etc.) are unchanged.
- `node tools/moodimport/practice.mjs` builds them. Goal = mate in N, or "win about 60% of what the best line wins (min 150 cp) within N moves" (the app checks with Stockfish, so other good moves count too).
- Rebuilt topics have `v: 2`; `prKey` adds it, so old "done" ticks do not mark the new puzzles done. `practice.json?v=5`.
- Not done: Lichess-based Overloaded, Zwischenzug, Interference, etc. topics still use the old puzzles (too few ChessMood ones to fill them).

### Phase 6c: original generated puzzles (Desperado, Counter Check)
- `tools/moodimport/generate.mjs [minutes]` makes ORIGINAL puzzles with Stockfish: careless engine games, or random endings (`IDEAS=1`),
  keeps positions with one clearly winning move that wins 2+ points of material and that very shallow searches miss. Output `generated.jsonl` (469 puzzles, committed).
  Ideas are named by simple detectors (`detect()`): counter check, underpromotion, Greek gift, desperado (rough: a capture by a piece that is itself attacked), zwischenzug.
- Result of the run: desperado 91, counter check 7, underpromotion 2, Greek gift 0, zwischenzug 0. `practice.mjs` rebuilds a topic only with 5+ puzzles,
  so Desperado (12) and Counter Check (7) are new (v 2); Underpromotion, Greek Gift, Zwischenzug, Overloaded, Interference, Undermining, Zugzwang keep the Lichess puzzles.
- Positions from random endings look artificial (many pieces on odd squares). Good enough to practise the idea, not as pretty as real games.

### Phase 6d: longer lines (4 to 6 of the kid's moves)
- `convert.mjs` now keeps up to 6 kid moves in exact puzzles (was 3) and also writes `lessons.json`: the WHOLE lesson line as a goal-only puzzle for positions
  where several moves work (685 of them, incl. ones dropped before as "not a clear best move"). Goal-only = the app only checks the result with Stockfish.
- `practice.mjs` mixes exact puzzles, lessons and generated puzzles per topic (15 chapters, spread easy to hard, longest version of a position wins). Goals now go up to 6 moves.
- Levels: 344 exact ChessMood puzzles placed (was 288), ratings up to 1900, so the levels now get harder than before. Cache versions bumped (levels v3, practice v6).
- Honest limit: pools per theme are small, so most chapters are still 1 to 3 moves; the 4 to 6 move ones sit at the end of each topic.

### Phase 6e: two-step Hint in Practice
- Practice Hint is now two clicks: click 1 glows the piece to move ("Hint 1/2"), click 2 also shows the target square and the move name, e.g. "Best move: Qg3+" ("Hint 2/2").
  A third click does nothing. The hint resets after any move, Take back or Restart. Code: `hintShow`/`hintMore` in `afterDrill`, `PRS.hn`, `PRS.hintSan`.
- The Puzzles levels already have their own Hint (3 steps) and a Solution button; unchanged.

### Phase 6f: level puzzles accept another winning move; stronger hint glow
- Levels: a move that is not the stored one is checked with Stockfish (`lvAnalyse`): if it is at most 100 cp worse than the best move and the position after it is clearly winning (300+ cp), it is accepted and the puzzle counts as solved at once (the stored line no longer applies). Otherwise it is rejected as before (the analysis is reused by the coach). Status shows "Checking your move…".
- Hints (Practice and Levels): the hinted square now gets a red pulsing ring (`.sq.hint`) instead of the faint yellow, and Practice scrolls the board into view after a hint click.
- Level Hint is now two clicks too (was 3 text-first steps where step 1 highlighted nothing): click 1 glows the piece, click 2 glows both squares and names the move ("The move is Re8+"). `LVS.hintTo`.

### Phase 6g: Practice speed
- `practice.json` and `levels.json` use the normal browser cache (their `?v=` number changes with the content); `practice.json` is fetched in the background 2.5 s after the app opens;
  the 7 MB Stockfish engine starts (`sfWarm`) as soon as the Practice list or a drill opens, so the first computer reply and the Hint no longer wait for it.
- Hint fix (user report): the status box in a Practice drill is now always there (64 px, `.ds-status.prs`), so Hint / Next position do not jump when the hint text appears (a second tap used to land on "Next position"). Hint squares use soft gold (`--sq-hi`) instead of red. The auto-scroll after a hint was removed (it moved buttons under the finger).

### Phase 6h: guided mate lessons accept any good move
- User report: in "Two rook mate" a different, perfectly good rook move was refused (guided lines only accept THE line).
- `node tools/moodimport/guided.mjs` turns guided chapters where the kid moves first and gives the final mate into goal chapters ("Checkmate in N"): any move that still mates in time is accepted, the computer answers with Stockfish. 13 chapters changed. Long technique lessons (5+ moves) get 4 extra moves of slack (Two rook mate: 9 instead of 5); short mates stay exact.
- The other 31 guided lessons (openings and similar, no mate at the end) still use their fixed line.
- Stage 2 (`guided.mjs`): the endgame lessons (7th-rank rook pawn, rook endings...) also became goal chapters. The goal comes from what the lesson line reaches
  after at most 12 kid moves, judged by Stockfish: mate, "win about 60% of that advantage" or "hold the draw". 24 more chapters. Only 7 fixed lines remain
  (Knight & Bishop intros, "how not to" lessons, and chapters where the computer moves first, which goal chapters cannot start yet).

### Phase 6i: feedback after every move in Practice
- User report: with goal chapters accepting any move there was no way to know if a move was good. After each of your moves the status now says:
  "Good move!" (green), "Playable, but there was a stronger move: X." or "That gives up a lot. Stronger was X. You can press Take back and try again." (`prFeedback`).
- How: Stockfish scores the position before your move (depth 11, 0.4 s) and after it (the search the computer already does for its reply), from your side, capped at +-6 pawns
  (a move that keeps a clearly won position is "good"). Loss 40 cp or less = good, up to 120 = playable, more = gives up a lot. Costs about 0.4 s extra per move.
- Not shown on the last move of a chapter (it is judged by the goal) and not for fixed-line lessons (they already say "Not quite").

## Basics update (Dec 3 2026)
- Basics boards use a two-column layout on wide screens (board sized to window height). Pawn lesson has a promotion picker.
- Capture it: extra out-of-reach knight/bishop guards (1,1,2,2,3 by round).
- Guards mechanic (`pbDanger`, `gd` on levels): black pieces that never move; squares they attack are red and off limits; they can't be captured.
- Move it: rounds ramp from star trails (3, 4) to scattered stars needing detours, then 1 and 2 guards. Pawn keeps trails.
- Star levels: 6 per piece (king now 6). Levels 3-6 have guards that force a longer route; every par re-checked by `pbLSolve`.
- Special rules: 7th "Guard round" puzzle per rule (c7, e7, p7, k7, m7, s7), checked with python-chess and chess.js.

## Sathi everywhere + mistake types (Dec 2026)
- The Sathi coach card (`#lvCoach`) now works on Puzzles, Practice (`#drill`) and Tests. `coachHost()` picks the screen's state (LVS / PRS / TT); Tests get one chat per question and only after the answer is given.
- Every clear mistake gets a type from `mkType()` (hung, allowedMate, missedMate, missedCapture, lostMaterial, bigMistake), saved in `S.mk` (synced; `mk` in PROG_KEYS / STATE_KEYS; `cleanMk` in api/progress.js). Parent view shows "Why points are lost", students see "Your mistake patterns", teachers get a one-line summary in the insight box.
- `/api/coach` accepts `where`, `goal`, `mk`, `played.mateIn` and `played.best` (what the better move does, never its name) and trims answers to 3 sentences.
- Basics board screens: text column + board are one centred group (no dead gap); drill/analysis screens use the full width so the side panel never spills off-screen.

## Basics course (Dec 4 2026) — `public/app/learn.js`
- Original (not copied from Lichess Learn, which is AGPL) stage map: 6 piece stages, Capture, Check, Out of check, Mate in one, Mate in two, Castling, En passant, Promotion, Stalemate. 15 stages, 104 levels, 312 stars.
- Piece levels: levels 1–8 have one star per move on a shortest route, from one star to eight. One white piece collects stars; black pieces stand still. Landing on a square a black piece attacks loses the piece and restarts the level (the king just can't step there). Hint can reveal guarded squares on request. Best = shortest route (`lSolve`); 3 stars at best, 2 within a couple of extra moves, else 1.
- Position levels use chess.js. Goals are strings checked by `lnGoal` (mate, check, disc, escape, castle, ep, promo, stalemate-avoid, win piece, etc.). Mate in two plays Black's best defence. 3 stars first try, 2 after one miss/hint, else 1.
- Progress: `S.p0.ln[stageId] = [stars per level]`; merged per level by max in `mergeBasics`; teacher summary `bs.ln / bs.lnm / bs.lnd`.
- Legacy links `#basics?step=k|q|r|b|n|p|mate` open the matching stage. "Learn the board" + square drills unchanged.
- `node test/learn.test.mjs` (part of `npm test`) checks every level: legal, solvable, par matches, position levels have few correct answers.

## Content pass (Dec 2026)
- Levels 1–10: mates cut from 72% to 32%; each level now has ~5 "take the free piece" (`hangingPiece`) and 3–4 "save your piece" (`savePiece defensiveMove`, ids `sv-…`) puzzles from the Lichess CC0 database, engine-checked. A save puzzle also accepts any other move that keeps the evaluation (cpLoss ≤ 80). Lesson-card examples were never removed. `levels.json?v=4`.
- All 149 untagged puzzles now carry themes. New glossary entry `savePiece` in `teach/themes.json`.
- Practice: all 23 older topics checked with Stockfish + Lichess tablebase. 19 goal-less chapters got goals, two FENs had invalid castling rights, Dvoretsky/Overloaded #7/Practical Rook 4v3 goals fixed, Hochstrasser is now a guided line (engine can't force the old goal). Zugzwang, Zwischenzug, Undermining, Interference, Greek Gift and Counter Check grew to 10–12 positions (new ones carry `lichess` + `rating`). Queen-vs-pawn topic renamed "Queen vs 7th-Rank Pawn".
- `test/content.test.mjs` guards all of this.

## Engagement, class challenges and special-move puzzles (Dec 2026)
- `public/app/engage.js` (loaded before main.js): kinder streak (one missed day a week covered automatically by a freeze; `streak()` now calls `streakInfo()`), Daily 3 (`#wdrill?t=daily`, three unseen puzzles near the student's rating, +10 XP once a day), Puzzle Rush (`#rush`, 3 minutes, 3 lives, rising difficulty, up to 30 XP), 23 skill badges (earned once, never taken away; first check after the update records existing ones quietly), class challenge UI.
- State lives in `S.eg` (synced: `eg` in PROG_KEYS and api STATE_KEYS; merged by `mergeEngage` in progress-state.js). Summary gains `badges`, `rush`, `d3`.
- Class challenges: `api/_challenges.js` routed through `api/progress.js` (`/api/challenges` rewrite, no new Vercel function). Teacher: Live → Challenges tab (title, batch, metric puzzles/xp/daily, 1–14 days). Students and parents see their own batch only, first names only. Scores are computed from `p:<user>` and `at:<user>`; nothing extra is stored per student.
- Chess basics: Castling, En passant, Promotion and Stalemate now have 6 levels each (easy to hard, including yes/no rule quizzes `{q:1,...}` for "king already moved" and "en passant no longer available"), plus a new Queen mate stage (K+Q vs K). 16 stages, 115 levels. `test/learn.test.mjs` checks every FEN is legal.
