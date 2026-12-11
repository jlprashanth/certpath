# CertPath — notes for Claude sessions

Unofficial, offline PWA for studying Claude certification exams on an iPhone.
Users are beginners: plain English, short screens, fast.

## Stack rules (do not break)

- **No build step.** Plain HTML, CSS, JavaScript ES modules, JSON content,
  hand-written `sw.js` and `manifest.webmanifest`. No frameworks, no runtime
  npm dependencies. Node is only for dev scripts in `scripts/` and `tests/`.
- Hosted on GitHub Pages from `main` root under `/<repo-name>/`. **Relative
  paths everywhere** (no leading `/`). Routes are hash-based (`#/course/…`).
  Keep `.nojekyll`.
- No server, login, analytics or runtime network calls (only links the user taps).
- **No gamification for now — games are on hold.** No XP, streaks, badges,
  leaderboards or timers. Keep the learning logic in `js/learning.js` clean so
  it could be added later.
- Unofficial: never use Anthropic's logo or "Claude" as the app's brand. The
  About screen keeps the disclaimer and the official exam-guide link.
- All UI text goes in `js/strings/en.js` and is read with `t('key')`. Never
  hard-code UI strings in views.
- Render text with `h()` / text nodes from `js/dom.js` — never `innerHTML`
  with content.
- Accessible: semantic HTML, labels, visible focus, ≥44px tap targets, text
  (not only colour) for right/wrong, light + dark mode.

## File layout

- `index.html`, `css/app.css`, `manifest.webmanifest`, `sw.js`, `icons/`
- `js/app.js` router + chrome · `js/views/*.js` one module per screen
  (each returns `{ title, node, heading, back, focusMode }`)
- `js/data.js` content loading · `js/learning.js` review queue + stats ·
  `js/store.js` localStorage, `SCHEMA_VERSION`, migrations, export/import
- `content/courses.json`, `content/<course>/course.json`, `content/<course>/dN.json`
- `scripts/check-content.mjs`, `scripts/serve.mjs`, `scripts/make-icons.mjs`
- `tests/learning.test.mjs` (node:test), `tests/smoke.mjs` (Playwright)
- Full format reference: `docs/CONTENT-FORMAT.md`

**New JS/CSS/icon file?** Add it to `SHELL` in `sw.js` — the content check
fails otherwise. Content files are discovered automatically.

## Content format (summary)

- `courses.json`: `{ id, title, code, status: "active"|"coming-soon", path }`.
- `course.json`: `exam` facts (items, timeMinutes, format, passMark, fee,
  validityMonths, guideVersion, guideEffectiveDate, officialGuideUrl),
  optional `framework` (4Ds), `domains` `{id, title, weight}` (total 100),
  `skills` `{id, domainId, title, summary}`, `domainFiles`.
- Domain file: `{ domainId, lessons, questions, missions }`.
  - lesson: `id, skillId, title, estimatedMinutes (~2), sections {plainWords, ruleOfThumb, example, commonTrap}`
  - question: `id, skillId, stem, selectCount, options [{id, text, correct, why}], takeaway, difficulty 1–3, source, reviewed`
  - mission: `id, skillId, title, goal, steps[], checklist[], safetyNote`
- Ids are unique per course and permanent (progress is keyed by id).
  Convention `l-1.1-01`, `q-1.1-01`, `m-1.1-01`.

## Content-writing rules

- Plain English for beginners. Short sentences. One idea per screen.
- **Paraphrase** the official exam guide; never copy its wording or its
  sample questions.
- **Never** use real exam questions or anything remembered from a sat exam.
- Every item is tagged to exactly one skill (`skillId`) and lives in that
  skill's domain file.
- Every option has a `why` — for wrong options, say why it's tempting but wrong.
- "Select N" in the stem matches `selectCount`; multi-select stems always say it.
- No "all/none/both of the above" and no references to option letters (options are shuffled).
- Missions use claude.ai on a personal account with made-up, non-sensitive
  sample data; always include a `safetyNote`.
- New items start `"reviewed": false`; set `true` only after a human check.
- 3–5 questions per skill is the target (the skill flow shows up to 5).

## Release checklist

1. `node scripts/check-content.mjs` passes.
2. `node --test tests/learning.test.mjs` passes; run `node tests/smoke.mjs` if Playwright is available.
3. **Bump `APP_VERSION` in `sw.js`** — otherwise installed apps keep the old code.
4. Changed the stored progress shape? Bump `SCHEMA_VERSION` in `js/store.js`
   and add a migration (never edit old migrations).
5. Commit and push to `main` (GitHub Pages deploys from there).
