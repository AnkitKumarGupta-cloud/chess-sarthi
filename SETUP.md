# Chess Sathi website: setup

The website has puzzles, practice, openings and tests, a **sign-in with username and password**, and **live classes**
(video call, chat, screen share, raise hand, backgrounds, recording). Parents can watch recordings.

Everything runs on free plans to start. You need 4 small accounts' worth of settings. Never paste these keys into a chat or into GitHub.
Put them only in **Vercel → your project → Settings → Environment Variables**.

## 1. Teacher password and secret
Add two settings:
- `TEACHER_PASSWORD`: the password you will use to sign in. Your username is `teacher`.
- `SESSION_SECRET`: a long random text (30+ characters). Never share it.

## 2. Database (stores students, parents and classes) — free
In Vercel open **Storage → Create → Upstash (Redis)**, pick the free plan, and **connect it to this project**.
Vercel adds the settings by itself (`KV_REST_API_URL` and `KV_REST_API_TOKEN`). The site accepts those names.

## 3. LiveKit Cloud (the live video) — free 5,000 minutes a month
1. Make an account at cloud.livekit.io and create a project.
2. In the project open **Settings → Keys** and create a key.
3. Add three settings:
   - `LIVEKIT_URL`: the project address, like `wss://your-project.livekit.cloud`
   - `LIVEKIT_API_KEY`
   - `LIVEKIT_API_SECRET`

## 4. Recording storage (Cloudflare R2) — free 10 GB
1. At dash.cloudflare.com open **R2** and create a bucket, for example `chess-sathi-recordings`.
2. Keep bucket public access disabled, including any old `r2.dev` address or public custom domain.
3. In **R2 → Manage API tokens** create a token with **Object Read & Write** for that bucket. Copy the Access Key ID and the Secret.
4. Add these settings:
   - `RECORD_S3_ENDPOINT`: `https://<your-account-id>.r2.cloudflarestorage.com`
   - `RECORD_S3_BUCKET`: the bucket name
   - `RECORD_S3_ACCESS_KEY` and `RECORD_S3_SECRET`
   - `RECORD_S3_REGION` (optional): defaults to `auto` for R2.

The website issues a signed 15-minute playback link to the teacher, students in the batch and their parents. Refresh the recordings list if a link expires. Test playback in a staging class before enabling recordings in production.
**Note:** LiveKit's free plan includes only about 60 minutes of recording a month. After that, recording is a few
rupees per hour on LiveKit's paid plan. Live classes themselves stay within the 5,000 free minutes.

## 5. Sathi, the AI puzzle coach (optional) — free
Sathi explains a student's wrong move in plain English and answers questions on the level puzzles. It uses a free open model (Llama) hosted by a provider. Without a key the puzzles still work: Sathi just shows a short built-in message instead.
1. Make a free key at https://console.groq.com (the first choice). Optionally also make one at https://cloud.cerebras.ai as a backup.
2. In Vercel -> Settings -> Environment Variables add `GROQ_API_KEY` (and `CEREBRAS_API_KEY` if you made one). Redeploy.
3. Optional settings: `AI_PROVIDERS` (order to try, default `groq,cerebras,openrouter`), `GROQ_MODEL` / `CEREBRAS_MODEL` / `OPENROUTER_MODEL` (model names; free model lists change, so check the provider's list if Sathi stops answering), `AI_DAILY_LIMIT` (questions per student per day, default 40), `AI_GLOBAL_LIMIT` (whole app per day, default 900, to stay inside the free limits).
Only the position and moves are sent to the provider, never a student's name.

## 5b. Tournament reminders by email (optional) — free
The Tournaments screen works without this (parents still see reminders in the app). To also send **email** reminders:
1. Make a free account at https://resend.com and create an **API key**.
2. In Vercel -> Settings -> Environment Variables add:
   - `RESEND_API_KEY` - the key from Resend.
   - `CRON_SECRET` - any long random text you make up. Vercel sends it with the daily job; without it the job refuses to run, so nobody else can trigger emails.
   - `MAIL_FROM` - for example `Chess Sathi <reminders@yourdomain.com>`. Until you verify a domain in Resend (Resend -> Domains), it can only email **your own** address, so verify one before parents use it.
   - `APP_URL` (optional) - the site address, e.g. `https://your-site.vercel.app`, so the email can link back to the app.
3. Redeploy. The daily job runs at about 8 AM India time. It also refreshes the Karnataka tournament list from the AICF website.
Free plan limits: Resend sends up to 100 emails a day; Vercel Cron runs once a day (so a reminder arrives that morning, not at an exact hour).

## 6. Deploy
- Vercel project settings: Framework **Vite**, build command `vite build`, output `dist` (already in `vercel.json`).
- If your GitHub repo keeps the website on its own branch, set **Settings → Git → Production Branch** to that branch.
- After adding settings, click **Redeploy**.

## 7. First test
1. Open the website, sign in as `teacher` with your `TEACHER_PASSWORD`.
2. **Live** tab → **Add a student** → send the username and password to the family (there is a copy button for WhatsApp).
3. **Schedule a class** for that batch, press **Start class**, then join from a second phone as the student.
4. Leave the class, wait a few minutes, and open the recording from the parent login.

## The mobile app
Put the website address in the app's `src/config.js` (`SITE_URL`). Everyone signs in with the same username and password.

## Run the checks (developers)
`npm ci` requires Node.js 22.12 or newer. GitHub Actions runs the API, content, build, and Chromium browser checks.
`npm test` checks the whole API against a fake database and a fake LiveKit. `npm run build && node test/dev-server.mjs`
opens a demo at http://localhost:4173 (teacher password `demo-teacher`) that needs no accounts.

## Backups and restore

The teacher download includes accounts, class records, assignments, and student progress. Family tournament plans are included in the operator export, which requires database credentials. Recording media stays in the storage bucket.

With the database environment configured, run `node tools/backup.mjs export backup.json`. To validate against a separate empty database, run `node tools/backup.mjs restore backup.json` after switching the database environment. Run it with `--apply` only when ready to write to that isolated database. Test sign-in, progress and assignments on the restored copy before using it.

This release changes how sign-in sessions are verified. Existing users sign in again once. Use **Copy trial invite** on the relevant class instead of the retired shared demo login.

## Verify real services

Use a test batch and a linked parent account in staging. The automated checks use fake Redis, LiveKit and mail and synthetic score-sheet and board data.

1. Schedule a three-week series, reschedule one occurrence, and verify the other start times. Open the current room on two devices as teacher and student. Confirm attendance appears in the teacher’s class view and the linked parent’s weekly report. End the class and check that the student disconnects and an old invite can no longer enter.
2. With private recording storage configured, record and end a test call. Verify playback is available to the linked parent using a signed link. Verify the R2 bucket still has public access disabled.
3. Using staging email settings and test inboxes, send one due tournament reminder to two linked accounts. Verify a failed recipient can retry without resending the successful delivery.
4. On iOS Safari and Android Chrome, open a lesson, puzzle, analysis board and classroom. Verify touch play, promotion, orientation, camera and microphone controls. Turn on offline practice, reload with the network disabled, then reconnect and verify the progress sync.
5. Check the hosted reader with a synthetic sheet that contains no personal data, and confirm a test analysis can move from the reader to Game Doctor.
