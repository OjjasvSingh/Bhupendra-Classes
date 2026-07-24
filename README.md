# Bhupendra Classes — Website + Backend (multi-page)

A real Express-rendered website (not a single scrolling page) plus an API that
receives enrollment form submissions.

## What changed from the single-page version

- Each nav item is now a real URL, not a same-page anchor: `/`, `/about`, `/courses`,
  `/schedule`, `/testimonials`, `/contact`.
- Pages are server-rendered with **EJS templates** (`views/`), sharing one `head`,
  `nav`, and `footer` partial (`views/partials/`) — update the nav or footer once and
  every page picks it up.
- CSS lives in one static file (`public/css/style.css`) instead of being duplicated
  per page.
- Page-specific JS is split into small files: `public/js/main.js` (menu + footer year,
  loads on every page), `public/js/terminal.js` (home page only), `public/js/enroll.js`
  (contact page only).

## Setup

1. Install [Node.js](https://nodejs.org) (v18+).
2. Install dependencies:
   ```
   npm install
   ```
3. Copy the environment file and fill in real values:
   ```
   cp .env.example .env
   ```
   - `ADMIN_KEY` — any long random string, used to view submissions.
   - `SMTP_*` / `NOTIFY_TO` — optional email alerts. Leave blank to just save
     submissions to `data/enrollments.json`.
4. Start the server:
   ```
   npm start
   ```
5. Visit `http://localhost:3000` — every nav link now loads its own page/URL.

## Project structure

```
server.js                 — routes (pages + API), all in one file
views/
  partials/
    head.ejs               — <head>, title & meta description (per-page, via locals)
    nav.ejs                 — nav bar, highlights the active tab
    footer.ejs              — footer + loads public/js/main.js
  home.ejs, about.ejs, courses.ejs, schedule.ejs, testimonials.ejs, contact.ejs
public/
  css/style.css             — all styling, shared across pages
  js/main.js                — menu toggle + footer year (every page)
  js/terminal.js             — hero terminal animation (home page only)
  js/enroll.js                — enrollment form submit handler (contact page only)
data/enrollments.json       — where submissions are stored
```

## Adding a new page

1. Add a new `.ejs` file to `views/` (copy an existing one as a starting point).
2. Add an entry to the `pages` array at the top of `server.js` with its `path`,
   `view`, `active` key, `title`, and `description`.
3. Add a nav link in `views/partials/nav.ejs` pointing at the new path.

## Viewing submissions

```
curl -H "x-admin-key: YOUR_ADMIN_KEY" http://localhost:3000/api/enrollments
```

## Deploying

Standard Node/Express app — works on Render, Railway, a VPS, or any Node host.
Set the same environment variables on the host. If the API ever needs to live on a
different domain than the pages, update `API_BASE` in `public/js/enroll.js` and
restrict `cors()` in `server.js` to your real domain.
