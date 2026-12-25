# CertPath

An unofficial, offline-capable study app for Claude certification exams.
Short lessons, scenario questions that explain **every** option, a review
list that brings mistakes back on later days, a progress report by domain,
hands-on missions to try in claude.ai, and a timed, exam-length **mock exam**
scored by domain like the real score report. Lessons and answer explanations
can also be read in Tenglish (romanized Telugu) or Tanglish (romanized Tamil)
where a translation exists; questions stay in English.

It's a Progressive Web App (PWA): open it in Safari on an iPhone, tap
**Share → Add to Home Screen**, and it runs full-screen and works offline.

- **CCAO-F** (Claude Certified Associate – Foundations): all six domains.
- **CCAR-F** (Claude Certified Architect – Foundations): all five domains.
- **Coming soon:** CCDV-F — added later as content files, no code changes.

> **Disclaimer.** CertPath is not affiliated with, endorsed by, or sponsored
> by Anthropic. It's an independent study aid. Lessons and questions are
> written in our own words and are practice items, not real exam questions.
> Always check the official exam guide for current exam details.

## How it's built

- Plain HTML, CSS and JavaScript ES modules. **No build step, no framework,
  no runtime dependencies.** Node is only used for dev scripts.
- Content is JSON in `content/` — see [docs/CONTENT-FORMAT.md](docs/CONTENT-FORMAT.md).
- Progress is stored in `localStorage` on the device (schema-versioned).
  No server, no login, no analytics.
- A hand-written service worker (`sw.js`) precaches the app and all content.

```
index.html              app shell
manifest.webmanifest    PWA manifest (relative start_url/scope)
sw.js                   service worker — APP_VERSION lives here
.nojekyll               tells GitHub Pages to serve files as-is
css/app.css             all styles (light + dark)
js/
  app.js                router, app chrome, startup
  data.js               loads and indexes course content
  translate.js          lesson languages: puts translations over the English
  learning.js           review schedule, stats, "what's next"
  mock.js               mock exam: weighted draw, scoring, clock
  store.js              localStorage, migrations, export/import
  sw-client.js          service worker registration + update banner
  i18n.js               t() helper
  strings/en.js         every UI string (add a language by copying this)
  dom.js                tiny DOM helpers (text nodes only)
  richtext.js           parser for paragraphs, `inline code` and fenced code blocks
  views/                one module per screen
content/
  courses.json          course list
  ccao-f/course.json    exam facts, domains, skills
  ccao-f/d1.json … d6   lessons, questions, missions per domain
  ccao-f/te/, ccao-f/ta/ Tenglish and Tanglish text for a domain file
  ccar-f/course.json    exam facts, scenarios, task statements, skills
  ccar-f/d1.json … d5   lessons, questions, missions per domain
icons/                  original app icons (regenerate: npm run icons)
scripts/
  check-content.mjs     content validator + coverage table
  content-rules.mjs     code-fence, scenario and task-statement rules
  answer-cues.mjs       answer-giveaway checks
  translation-rules.mjs translation checks
  stamp-translations.mjs marks which English text a translation was made from
  serve.mjs             local server that mimics GitHub Pages' /certpath/
  make-icons.mjs        renders icons/*.png from the SVG design
tests/
  learning.test.mjs     unit tests (review schedule, storage migration)
  answer-cues.test.mjs  unit tests for the answer-giveaway checks
  richtext.test.mjs     unit tests for the code/paragraph parser
  content-rules.test.mjs unit tests for fence, scenario and coverage rules
  translation.test.mjs  unit tests for lesson languages
  smoke.mjs             browser smoke test with iPhone emulation
docs/CONTENT-FORMAT.md  JSON format reference
docs/LANGUAGE-STYLE.md  how to write Tenglish and Tanglish
```

## Run locally

Any static server works, but the built-in one mimics GitHub Pages' sub-path,
which catches path bugs:

```sh
node scripts/serve.mjs          # → http://localhost:8080/certpath/
```

(or `python3 -m http.server` from the repo root, then open
`http://localhost:8000/`.)

The service worker caches aggressively. While developing, open the app with
`?nosw` (e.g. `http://localhost:8080/certpath/?nosw`) to remove the worker and
its caches, or use the browser's "Update on reload" devtools option.

## Add content

**A new domain file:** create `content/<course>/dN.json` (see the format
doc), add its name to `domainFiles` in `course.json`, run the check.

**A new course:** add a folder `content/<id>/` with `course.json` and
domain files, add an entry to `content/courses.json` with
`"status": "active"`, run the check. The app and the offline cache pick it up
automatically.

Then run the content check:

```sh
node scripts/check-content.mjs
```

It fails (exit code 1) with a clear message for invalid JSON, duplicate ids,
unknown skills, wrong number of correct options, a missing "why", a
"Select N" that disagrees with `selectCount`, or domain weights that don't
total 100 — and warns about skills without a lesson. It prints a coverage
table per skill.

## Tests

```sh
npm test                                # unit tests (node:test), no dependencies
npm install && npx playwright install webkit
node tests/smoke.mjs                    # opens the app, does the sample skill,
                                        # export/import, offline reload
```

The smoke test uses WebKit (closest to iPhone Safari) when installed and
falls back to Chromium with iPhone emulation. `BROWSER=chromium` forces
Chromium.

## Deploy (GitHub Pages)

1. Repo **Settings → Pages → Build and deployment**: Source = *Deploy from a
   branch*, Branch = `main`, folder = `/ (root)`.
2. Push to `main`. The site appears at `https://<user>.github.io/certpath/`.

Everything uses relative paths, so it works under any repo name.

### Release checklist

1. `node scripts/check-content.mjs` — must pass.
2. `npm test` (and `node tests/smoke.mjs` if you
   have Playwright).
3. **Bump `APP_VERSION` in `sw.js`** (e.g. `0.1.0` → `0.1.1`). This is what
   makes installed apps download the new version and show
   *"New version available — tap to update"*.
4. If you changed the progress format, bump `SCHEMA_VERSION` in
   `js/store.js` and add a migration.
5. Merge/push to `main`.

How updates reach people: the app checks for a new `sw.js` on launch and
whenever it returns to the foreground. Code only changes when `APP_VERSION`
changes (so every file comes from the same release). Content JSON is served
from the cache instantly and refreshed in the background, so content fixes
show up on the next visit even before a release.

## Privacy

No accounts, no tracking, no network calls except links you tap. Progress
stays on the device; Settings → Export makes a backup code or file.
