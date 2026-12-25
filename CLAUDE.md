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
  it could be added later. **One exception:** the mock exam's countdown
  (`js/mock.js`, `js/views/mock.js`) is exam simulation, not a game: it
  mirrors the real exam's time limit and never pauses.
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
- `js/richtext.js` parser for paragraphs, `inline code` and fenced code
  blocks (used by `js/dom.js` and the content check)
- `js/translate.js` lesson languages (pure) · `js/views/language.js` picker,
  saved choice and draft / not-translated notes
- `js/data.js` content loading · `js/learning.js` review queue + stats ·
  `js/mock.js` mock exam (weighted draw, scoring, clock; pure functions) ·
  `js/store.js` localStorage, `SCHEMA_VERSION`, migrations, export/import
- `content/courses.json`, `content/<course>/course.json`, `content/<course>/dN.json`,
  `content/<course>/<te|ta>/dN.json` (translations)
- `scripts/check-content.mjs`, `scripts/serve.mjs`, `scripts/make-icons.mjs`
- `scripts/answer-cues.mjs` (answer-giveaway checks used by the content check)
- `scripts/content-rules.mjs` (code fences, ```json parsing, scenario and
  task-statement coverage rules used by the content check)
- `scripts/translation-rules.mjs`, `scripts/stamp-translations.mjs` (translation
  checks and source fingerprints)
- `tests/translation.test.mjs`, `tests/learning.test.mjs`, `tests/mock.test.mjs`, `tests/answer-cues.test.mjs`,
  `tests/richtext.test.mjs`, `tests/content-rules.test.mjs` (node:test, all
  run by `npm test`), `tests/smoke.mjs` (Playwright)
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
  - lesson: `id, skillId, title, estimatedMinutes (~3), sections {inShort, plainWords, examples [{title, body, why}], ruleOfThumb, commonTrap}`
    (the old single `example` string still displays, but new lessons use `examples`)
  - question: `id, skillId, stem, selectCount, options [{id, text, correct, why}], takeaway, difficulty 1–3, source, reviewed`
  - mission: `id, skillId, title, goal, steps[], checklist[], safetyNote`
  - optional on questions: `scenario` (1–6, shown above the stem) and
    `covers` (task statement ids); optional in course.json: `scenarios`,
    `taskStatements`, skill `covers` (CCAR-F uses all of them)
- Any text field may hold `inline code` and fenced blocks (```json … ```);
  fences must close and ```json must parse (the check fails otherwise).
- Ids are unique per course and permanent (progress is keyed by id).
  Convention `l-1.1-01`, `q-1.1-01`, `m-1.1-01`.

## Content-writing rules

- **Teach, don't recite.** Explain why things work in plain, friendly words,
  like teaching a beginner, with everyday comparisons. Paraphrase the official
  guide; never copy its text or its sample questions; never use real exam
  questions or anything remembered from a sat exam.
- American English.
- Every item is tagged to exactly one skill (`skillId`) and lives in that
  skill's domain file.
- **Every lesson:** `inShort` (the big idea, 1–2 simple, memorable sentences),
  `plainWords`, 3 `examples` each with a "why it works", `ruleOfThumb`,
  `commonTrap`. About 3 minutes with the examples closed.
- **3 examples per lesson:** exactly one from QA / software testing (manual or
  automation, done in claude.ai, readable without coding knowledge — e.g. test
  cases, bug reports, test plans, test summaries) and two from business roles
  (HR, marketing, operations, education, communications, project management).
  Questions stay in business roles, like the exam.
- **Questions stay exam-style:** realistic work scenarios for non-technical
  professionals using claude.ai. Simplicity belongs in lessons, not in easier
  questions.
- **6 questions per skill:** 2 easy, 2 medium, 2 hard; at least 2 "Select TWO"
  with 5 options; single-answer items have 4 options. Every option has a
  `why`; the `takeaway` states the rule in one line. "Select N" in the stem
  matches `selectCount`. No "all/none/both of the above" and no references to
  option letters (options are shuffled).
- **Wrong options must be believable:** in every question, at least two wrong
  options are reasonable moves a capable professional might make, wrong for a
  specific reason the `why` explains. Write right and wrong options the same
  way: about half of each carry a short reason. Nothing on the surface (a
  reason clause, length, an opening word, a 'then' two-step) may point to the
  answer; the check script warns on these. At most one stock trap per question (expert role, bigger
  model, "be accurate/careful", regenerate). A stock trap can be the right
  answer when the guide supports it (e.g. choosing a model in Domain 3, or a
  role that sets a reviewing lens). Don't make the correct option the only one
  that repeats details from the stem.
- A question must not reuse the situation of a lesson example in the same
  skill: same principle, different role, task and details.
- Before writing a skill's questions, list its lesson examples and the
  examples named in plainWords. No question may reuse their situation, even
  with new names.
- Missions use claude.ai on a personal account with made-up, non-sensitive
  sample data; always include a `safetyNote`.
- `reviewed: true` once an independent review session, or the owner's master
  review, has checked the item against the official guide; leave doubtful
  items `false`. New items start `false`.

## Tenglish / Tanglish translations

Read `docs/LANGUAGE-STYLE.md` before writing any.

- Romanized Telugu (`te`) and Tamil (`ta`): casual, like friends talking.
- Translated: lessons, each option's `why`, takeaways. **Always English:**
  question stems, options, mock exam questions, sample prompts, exam terms, UI.
- Translations are text-only overlays; right answers live only in the English file.
- After writing new items run `node scripts/stamp-translations.mjs`. If you change
  a lesson or question in English, update both translations and re-stamp its id.
- New translations are `reviewed: false` until the owner has checked them.
- **Trial:** the language picker is only in Settings, because the app has live
  users. `PICKER_EVERYWHERE` in `js/translate.js` puts it on Home and lessons
  too; turn it on only when the owner says so.

## CCAR-F (Architect) differences

Same formats and quality rules as above, with these changes (M13):

- Skill ids are `1A`–`5C` (task statements keep the guide's `1.1`–`5.6`).
  Items: `l-1A-01`, `q-1A-01`, `m-1A-01`.
- Lesson examples: exactly 1 QA / test-automation example + 2
  developer/architect examples.
- Code: JSON first, then short Python; Markdown or YAML for CLAUDE.md and
  rules files; bash for CLI commands. No TypeScript.
- Every question is set in one of the guide's 6 scenarios, names it in the
  stem, and stores `scenario` and `covers`. Within a domain, every task
  statement is covered by at least 2 questions.
- Missions are API-optional: a Claude Code (Pro plan) or API path, a no-key
  path (read real request/response JSON in the docs and predict), and a paper
  version.
- Product facts are checked against code.claude.com, docs.claude.com and
  platform.claude.com and logged in `docs/reviews/ccar-f-d*.md`; anything that
  could change goes in `docs/reviews/ccar-f-watchlist.md`.

## Release checklist

1. `node scripts/check-content.mjs` passes.
2. `npm test` passes; run `node tests/smoke.mjs` if Playwright is available.
3. **Bump `APP_VERSION` in `sw.js`** — otherwise installed apps keep the old code.
4. Changed the stored progress shape? Bump `SCHEMA_VERSION` in `js/store.js`
   and add a migration (never edit old migrations).
5. Commit and push to `main` (GitHub Pages deploys from there).
