# Shailputri Enterprises Business Calendar

One calendar for all four businesses, with original branding:

| Calendar | Colour | Website |
| --- | --- | --- |
| Shailputri Tech (AI, websites, automation, client projects) | Blue | https://shailputritech.com/ |
| LegalEase Compliance (licences, approvals, inspections, deadlines, follow-ups) | Orange | https://legaleasecompliance.co.in/ |
| Shailputri Worldwide (e-commerce, herbal products, orders, marketing, inventory) | Green | https://shailputriworldwide.com/ |
| Personal / General | Purple | |

The home screen is **All businesses**: one combined calendar with per-calendar colours, visibility toggles, business / type / priority filters and a dashboard (today's agenda, upcoming events and deadlines, tasks, quick add, daily productivity per business).

## Features

- Day, week, 4-day, month, year and schedule views; today / previous / next / go to date; mini calendar.
- Events: create, edit, duplicate, delete; all-day and multi-day; description, location, category, business calendar, type, priority, colour, guests, private/busy, attachments, meeting links.
- Drag and drop to move events (also between days) and drag the bottom edge to resize; saved to the database with undo.
- Recurring events (daily, weekly, weekdays, monthly by date or weekday, yearly, or custom with interval / end date / count). Edit or delete **this event**, **this and following** or **all events**. DST-safe.
- Reminders: up to five per event or task, run by a background job queue on the server (not browser timers). Delivered in-app (live), as browser push notifications (even with the tab closed) and by email when SMTP is set up. Upcoming-event alerts, deadline reminders, task reminders, quiet hours, sound, test notification.
- Tasks: due date and time, priority, category, business, reminders, complete / reopen; Today, Upcoming, Overdue, Completed and All lists; tasks appear in the calendar.
- Search across all businesses (titles, descriptions, locations, tasks, business and calendar names) with filters for business, calendar, category, dates, type, priority, events/tasks and completed.
- Time zones: display zone (default Asia/Kolkata), secondary zone column, per-event zone.
- Google Calendar two-way sync and real Google Meet links (with your own Google OAuth app).
- Zoom meetings created on your own Zoom account (with your own Zoom OAuth app). No fake links: without keys the app says "Needs setup", and you can paste any meeting link.
- Sharing: see free/busy, see all details, or make changes; invite by email or link.
- .ics import and export per calendar.
- Accounts with Argon2id passwords, lockout, password reset, CSRF protection, rate limits, encrypted OAuth tokens.
- Light and dark themes, phone / tablet / desktop layouts, keyboard shortcuts (press `?`).

## Run it on Windows 10 (local mode)

You need **Node.js 24** (check with `node -v`). Nothing else: the app has a built-in database, and Google, Zoom and email are optional.

Ports used: **3020** (web app) and **3021** (API). Your other apps on 3000, 3004-3008, 3018, 4000, 8000 and 8008 are not touched. Do **not** stop your pm2 apps.

Open **PowerShell** and run:

```powershell
# 1. Pick a parent folder and make sure the project folder does not exist yet
cd C:\Projects
Test-Path .\shailputri-business-calendar      # must print False before you unzip

# 2. Unzip the project here (from the downloaded zip)
Expand-Archive .\shailputri-business-calendar.zip -DestinationPath .
cd .\shailputri-business-calendar

# 3. Check that 3020 and 3021 are free (no output means free)
Get-NetTCPConnection -LocalPort 3020,3021 -State Listen -ErrorAction SilentlyContinue

# 4. Settings file (all values optional for local use)
Copy-Item .env.example .env

# 5. Install and start
npm install
npm run dev
```

Open **http://localhost:3020** (use `localhost`, not `127.0.0.1`). Create your account: the first account becomes the administrator and gets the four business calendars automatically.

Optional demo data (stop `npm run dev` first with Ctrl+C, because the built-in database is used by one process at a time):

```powershell
npm run db:seed -- you@example.com
npm run dev
```

If a port is busy, change `WEB_PORT` / `API_PORT` in `.env` (and `WEB_ORIGIN` / `API_PUBLIC_URL` to match). The app never moves to another port by itself.

### Run the production build locally

```powershell
npm run build
npm start          # web app + API on http://localhost:3020, API also on 3021
```

To keep it running in the background with pm2 (adds a new pm2 app, leaves the others alone):

```powershell
npm run build
pm2 start .\apps\api\dist\server.js --name shailputri-calendar -- --production
pm2 save
```

### Data and backups

Everything lives in the `data` folder (database, uploaded attachments, generated encryption key). Back it up by stopping the app and copying the folder. Keep `data\secret.key` with the database: it decrypts saved Google/Zoom sign-ins.

## Notifications

- **In-app**: works out of the box (bell menu and pop-ups).
- **Browser push**: Settings → Notifications → *Turn on* (once per browser). Keys are generated on first start. Chrome and Edge show reminders even when the tab is closed, as long as the browser is running. Push works on `http://localhost`; on a server it needs HTTPS.
- **Email**: optional. Set these in `.env` and restart:

  ```
  SMTP_HOST=smtp.yourprovider.com
  SMTP_PORT=587
  SMTP_USER=...
  SMTP_PASS=...
  SMTP_FROM="Shailputri Calendar <calendar@yourdomain.com>"
  ```

  Until then, password-reset and invitation links are printed in the server console.

## Google Calendar sync and Google Meet (optional)

1. Go to https://console.cloud.google.com/ and create a project.
2. *APIs & Services → Library*: enable **Google Calendar API**.
3. *OAuth consent screen*: choose **External**, fill in the app name and your email, add the scopes `openid`, `email`, `profile` and `https://www.googleapis.com/auth/calendar`, and add yourself as a **test user**.
4. *Credentials → Create credentials → OAuth client ID → Web application*. Add this **Authorised redirect URI**:
   `http://localhost:3021/api/v1/integrations/google/callback`
5. Put the values in `.env`, then restart:
   ```
   GOOGLE_CLIENT_ID=...apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=...
   ```
6. In the app: Settings → Integrations → **Connect Google account**, then link each business calendar to one of your Google calendars. Sync runs every 5 minutes (`GOOGLE_SYNC_INTERVAL_MIN`) and on *Sync now*.
7. Google Meet: choose *Google Meet* in the event editor for an event in a linked calendar. The link is created by Google through the Calendar API.

While the consent screen is in *Testing* mode, Google expires the sign-in after 7 days; reconnect, or publish the app. "Sign in with Google" appears on the login page once the keys are set.

## Zoom meetings (optional)

1. Go to https://marketplace.zoom.us/ → *Develop → Build App* → **General App**, user-managed.
2. Redirect URL for OAuth and the allow list: `http://localhost:3021/api/v1/integrations/zoom/callback`
3. Scopes: create, update and delete meetings, and read your user profile (granular names such as `meeting:write:meeting`, `meeting:update:meeting`, `meeting:delete:meeting`, `user:read:user`; Zoom's labels may differ slightly).
4. Put the values in `.env`, then restart:
   ```
   ZOOM_CLIENT_ID=...
   ZOOM_CLIENT_SECRET=...
   ```
5. Settings → Integrations → **Connect Zoom account**. Choose *Zoom* in the event editor; moving or deleting the event updates or deletes the Zoom meeting. The host start link is stored encrypted and shown only to editors.

## Environment variables

See `.env.example`; every value has a comment. The values in it are placeholders and are treated as "not set".

| Variable | Default | Purpose |
| --- | --- | --- |
| `WEB_PORT`, `API_PORT` | 3020, 3021 | Ports |
| `WEB_ORIGIN`, `API_PUBLIC_URL` | http://localhost:3020 / :3021 | Public addresses (used for links and OAuth callbacks) |
| `DATABASE_URL` | empty | PostgreSQL connection; empty = built-in database in `data` |
| `TOKEN_ENCRYPTION_KEY` | generated | Encrypts OAuth tokens; set it explicitly in the cloud |
| `ALLOW_SIGNUP` | true | Set false after creating your team's accounts |
| `DEFAULT_TIMEZONE` | Asia/Kolkata | Time zone for new accounts |
| `GOOGLE_*`, `ZOOM_*` | empty | Integrations |
| `VAPID_*` | generated | Browser push keys |
| `SMTP_*` | empty | Email |
| `SCHEDULER_ENABLED`, `SCHEDULER_INTERVAL_MS` | true, 15000 | Reminder job runner |

## Tests

```powershell
npm test                      # unit + API tests (built-in database)
npm run typecheck
npx playwright install chromium   # once, downloads the test browser
npm run e2e                   # browser tests on ports 3030/3031 with a throw-away database
```

To run the API tests on a real PostgreSQL server, set `TEST_DATABASE_URL` to an admin connection (each test file gets a fresh database):

```powershell
$env:TEST_DATABASE_URL="postgres://postgres:PASSWORD@localhost:5432/postgres"; npm test
```

## Deploying to the cloud (later)

The app is ready for a server but is **not deployed**.

- **Docker Compose** (app + PostgreSQL): copy `.env.example` to `.env`, set `TOKEN_ENCRYPTION_KEY`, `POSTGRES_PASSWORD`, `WEB_ORIGIN` and `API_PUBLIC_URL` to your HTTPS domain, then `docker compose up -d --build`.
- **Any Node host** (VPS, Render, Railway, Fly.io): `npm ci && npm run build`, set `DATABASE_URL` to a managed PostgreSQL, `NODE_ENV=production`, `API_HOST=0.0.0.0`, then `npm start`.
- Put HTTPS in front (Caddy, Nginx or the host's proxy) and point your domain at port 3020. Port 3020 serves both the web app and the API, so you can set `API_PUBLIC_URL` to the same domain as `WEB_ORIGIN` and use `https://your-domain/api/v1/integrations/google/callback` (and `/zoom/callback`) as the OAuth redirect URIs.
- Run one app instance per database, or several: reminder jobs are claimed with row locks so they are never sent twice.

## Project layout

```
apps/api         Fastify API, background scheduler, Google/Zoom/email/push services, SQL migrations
apps/web         React app (Vite)
packages/shared  Validation schemas, recurrence engine, time helpers (used by both)
e2e              Playwright browser tests
docker           Dockerfile
docs             Research and plan
```

## Keyboard shortcuts

`D` day, `W` week, `X` 4 days, `M` month, `Y` year, `A` schedule, `T` today, `J`/`K` next/previous, `G` go to date, `C` new event, `Q` new task, `/` search, `S` settings, `?` help, `Esc` close. Turn them off in Settings → General.
