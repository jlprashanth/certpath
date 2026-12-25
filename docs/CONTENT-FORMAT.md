# CertPath content format

All course content is JSON under `content/`. The app and the service worker
discover everything from `content/courses.json`, so **adding a course or a
domain file needs no code changes** — only JSON, then a version bump (see the
release checklist in `README.md`).

```
content/
  courses.json            ← list of courses
  ccao-f/
    course.json           ← exam facts, domains, skills, list of domain files
    d1.json … d6.json     ← lessons, questions and missions for one domain
    te/d1.json …          ← Tenglish text for that domain (optional)
    ta/d1.json …          ← Tanglish text for that domain (optional)
```

Run `node scripts/check-content.mjs` after every change. It fails on the
errors listed at the end of this page.

---

## `content/courses.json`

```json
{
  "schemaVersion": 1,
  "courses": [
    { "id": "ccao-f", "title": "…", "code": "CCAO-F", "status": "active", "path": "content/ccao-f/" }
  ]
}
```

| Field | Type | Notes |
|---|---|---|
| `id` | string | Unique. Used in URLs (`#/course/ccao-f`) and as the progress key. Never change it once people have progress. |
| `title` | string | Shown on the course card. |
| `code` | string | Short exam code, e.g. `CCAO-F`. |
| `status` | `"active"` \| `"coming-soon"` | Coming-soon courses show a disabled card and need no files yet. |
| `path` | string | Relative folder with a trailing `/`. No leading `/` (the site runs under `/<repo-name>/`). |

## `content/<course>/course.json`

```json
{
  "schemaVersion": 1,
  "id": "ccao-f",
  "title": "…",
  "code": "CCAO-F",
  "exam": {
    "items": { "total": 70, "scored": 60, "unscored": 10 },
    "itemsNote": "optional plain-English note",
    "scenariosPerExam": 4,
    "timeMinutes": 120,
    "format": "Scenario-based multiple choice…",
    "passMark": { "score": 720, "scaleMin": 100, "scaleMax": 1000 },
    "fee": { "amount": 99, "currency": "USD" },
    "delivery": "optional, e.g. Pearson VUE — online or test center",
    "validityMonths": 12,
    "scoreReport": "optional",
    "guideVersion": "1.1",
    "guideEffectiveDate": "2026-12-07",
    "officialGuideUrl": "https://…"
  },
  "framework": {
    "title": "The AI Fluency 4Ds",
    "summary": "optional",
    "items": [ { "name": "Delegation", "text": "…" } ]
  },
  "domains": [ { "id": "d1", "title": "…", "weight": 15 } ],
  "skills":  [ { "id": "1.1", "domainId": "d1", "title": "…", "summary": "…" } ],
  "domainFiles": ["d1.json", "d2.json"]
}
```

The **mock exam** reads `exam.items.total` (paper length), `exam.timeMinutes`
and the domain `weight`s. Optional `exam.scenariosPerExam` (CCAR-F: 4) makes
each mock draw that many random scenarios from `scenarios`, using only
questions tagged with them. If the bank can't fill a full paper, the mock is
shorter and its time is scaled to keep the same pace.

- `exam.items.scored + unscored` must equal `total` (when both are given).
- `guideEffectiveDate` is `YYYY-MM-DD`, or `YYYY-MM` when the guide names only
  a month ("Effective November 2026"); `officialGuideUrl` must be `https://`.
- Optional exam text fields, shown on the course page when present:
  `itemTypes` (e.g. `["multiple-choice", "multiple-response"]`),
  `prerequisites`, `intendedCandidate`.
- `framework` is optional; when present it is shown on the course page.

### Scenarios and task statements (optional)

Some exams (CCAR-F) frame questions in a fixed set of scenarios and list
numbered task statements. Both are optional.

```json
"scenarios": [
  { "id": 1, "title": "Customer Support Resolution Agent", "summary": "Our own words…", "primaryDomains": ["d1", "d2", "d5"] }
],
"taskStatements": [
  { "id": "1.1", "domainId": "d1", "title": "Agentic loops for autonomous tasks" }
],
"skills": [
  { "id": "1A", "domainId": "d1", "covers": ["1.1", "1.6"], "title": "…", "summary": "…" }
]
```

- Scenario `id`s are integers (1–6 for CCAR-F). Titles match the guide so
  learners recognize them; summaries are our own words.
- Task statement ids are the guide's numbers. A skill's `covers` lists the
  task statements it teaches; every task statement must be covered by a skill.
- When a course has task statements, skill ids shouldn't look like them
  (CCAR-F uses `1A`, `1B` …) so a skill isn't mistaken for a task statement.
- Domain `weight`s are percentages and **must total 100**.
- Skill order in `skills` is the study order ("Continue" follows it).
- Skill numbering is ours, not official. Summaries are our own plain words.
- `domainFiles` are relative to the course folder. A `.json` file in the
  folder that isn't listed triggers a warning (the app would never load it).

## Domain files (`d1.json` …)

```json
{
  "schemaVersion": 1,
  "domainId": "d1",
  "lessons":   [ … ],
  "questions": [ … ],
  "missions":  [ … ]
}
```

Every item's `skillId` must exist in `course.json` **and belong to this
file's `domainId`**. Ids must be unique across the whole course (lessons,
questions and missions together). Convention: `l-<skill>-NN`,
`q-<skill>-NN`, `m-<skill>-NN` (e.g. `q-2.3-04`). Never reuse or rename an id
that has shipped — progress is stored by id.

### Lesson

```json
{
  "id": "l-1.1-01",
  "skillId": "1.1",
  "title": "What goes into a good prompt",
  "estimatedMinutes": 3,
  "reviewed": false,
  "sections": {
    "inShort": "A prompt is like a note to a new coworker: the more they know, the better the work.",
    "plainWords": "…",
    "examples": [
      {
        "title": "HR: a welcome email",
        "body": "Before: Write a welcome email.\n\nAfter: Write a friendly welcome email for a new analyst starting Monday. Keep it under 120 words.",
        "why": "The second version tells Claude who it is for and how long it should be, so there is less to guess."
      },
      { "title": "…", "body": "…", "why": "…" },
      { "title": "…", "body": "…", "why": "…" }
    ],
    "ruleOfThumb": "…",
    "commonTrap": "…"
  }
}
```

Sections appear on screen in this order:

| Field | Shown as | Notes |
|---|---|---|
| `inShort` | **The big idea** — a highlighted card, first | 1–2 short sentences in very simple words, usually with an everyday comparison. Also shown as **Remember** on the skill summary, above the takeaways. |
| `plainWords` | In plain words | The explanation. |
| `examples` | **Examples** — collapsible items, the first open | An array of 2–3 items `{ title, body, why }`. `title` names the situation (e.g. "HR: a welcome email"). `body` is plain text, e.g. `"Before: …\n\nAfter: …"` or `"Situation: …\n\nGood move: …"`. `why` is 1–2 sentences, shown under a "Why it works" label. |
| `ruleOfThumb` | Rule of thumb | One line to remember. |
| `commonTrap` | Common trap | The mistake beginners make. |

- **Example roles.** New lessons have 3 examples: exactly one from QA /
  software testing (manual or automation, done in claude.ai, readable without
  coding knowledge — test cases, bug reports, test plans, test summaries),
  titled e.g. "QA: a bug report developers can act on", and two from business
  roles (HR, marketing, operations, education, communications, project
  management). Questions stay in business roles, like the exam.
- Required: `inShort`, `plainWords`, `examples` (2–3, each with `title`,
  `body` and `why`), `ruleOfThumb`, `commonTrap`. The check fails without them.
- **Old format.** The app still displays a lesson with a single `example`
  string and no `examples` (under "Example", after the rule of thumb), and it
  treats `inShort` as optional, but the content check no longer accepts that
  format. If a lesson has both, `examples` wins.
- Text is plain (no HTML). A blank line (`\n\n`) starts a new
  paragraph; a single `\n` is a line break. Code is the one exception — see
  [Code in text](#code-in-text).
- Aim for about 3 minutes with the examples closed. Over 4 minutes warns.
- The skill flow shows the first lesson for a skill.
- `reviewed` is optional for lessons; `false` shows a "draft" note.

### Question

```json
{
  "id": "q-1.1-02",
  "skillId": "1.1",
  "stem": "Scenario… Which TWO …? (Select TWO.)",
  "selectCount": 2,
  "options": [
    { "id": "a", "text": "…", "correct": true,  "why": "Correct. …" },
    { "id": "b", "text": "…", "correct": false, "why": "…" }
  ],
  "takeaway": "One sentence to remember.",
  "difficulty": 2,
  "source": "Prompt construction",
  "reviewed": false,
  "shuffleOptions": true
}
```

| Field | Notes |
|---|---|
| `stem` | A short scenario plus the question. If `selectCount` > 1 the stem **must** say "Select N" (word or digit, e.g. "(Select TWO.)"). If it mentions "Select N" at all, N must equal `selectCount`. |
| `selectCount` | 1 for single answer; 2 for "Select TWO", etc. Scoring is all-or-nothing. |
| `options` | At least `selectCount + 1`. Exactly `selectCount` have `correct: true`. **Every option needs a `why`** — shown after answering, for right and wrong options alike. |
| option text | Options are shuffled, so never write "A and B", "all of the above" or "none of the above" (the check rejects the last three). |
| `takeaway` | Shown after every answer and on the skill summary. |
| `difficulty` | 1 (recall/obvious), 2 (apply), 3 (judgment between close options). |
| `source` | The exam-guide skill name this item tests. |
| `reviewed` | `true` only after a human has checked accuracy and wording. `false` shows a "draft" note. |
| `shuffleOptions` | Optional, default `true`. |
| `scenario` | Optional. The exam scenario (1–6) the question is set in. The app shows its name above the stem. The stem should still name it. |
| `covers` | Optional. Task statement ids (e.g. `["1.4", "1.5"]`) the question tests. Must belong to the question's domain; should be in its skill's `covers`. |

### Code in text

Any text field of a lesson, question or mission (sections, example title, body
and why, stem, option text and why, takeaway, goal, steps, checklist, safety
note) can hold code:

- `` `inline code` `` — one pair of backticks, on one line.
- A fenced block: a line with three backticks and a language, the code, then a
  line with three backticks only. Languages we use: `json` (first choice),
  `python` (short), `yaml` and `markdown` (CLAUDE.md, rules files), `bash`
  (CLI commands). No TypeScript.

```text
"body": "The API replies:\n```json\n{\"stop_reason\": \"tool_use\"}\n```\nso the loop runs the tool."
```

Code is shown escaped (as text), in a monospace font, and long lines scroll
sideways on a phone. The check fails on a fence that never closes and on a
```` ```json ```` block that isn't valid JSON, so JSON examples must be
complete (use `"…"` inside a string, not `...` outside one).

A skill sitting shows `max(5, number of unseen questions in the skill)`
questions, at most 8: ones due for review first, then unseen ones, then the
rest. So a first sitting shows all of a skill's questions (up to 8), and later
sittings show at least 5, rotating through the skill's questions.

### Mission

```json
{
  "id": "m-1.1-01",
  "skillId": "1.1",
  "title": "Upgrade a one-line prompt",
  "goal": "…",
  "steps": ["Do this in claude.ai on your personal account…", "…"],
  "checklist": ["I did X", "I compared Y"],
  "safetyNote": "Use made-up sample data only…",
  "reviewed": false
}
```

Missions are hands-on tasks in claude.ai on a **personal** account. The
safety note is always shown; steps must only use non-sensitive sample data.

---

## What the check enforces

**Errors (fail):** invalid JSON · a code fence that never closes, or a
```` ```json ```` block that doesn't parse, in any text field · a question
`scenario` that isn't a whole number 1–6 (or isn't in the course's
`scenarios`) · `covers` naming an unknown task statement or one from another
domain · a task statement no skill covers · missing/wrong-type required fields ·
duplicate ids (courses, domains, skills, items, option ids) · unknown
`skillId` or `domainId` · item in the wrong domain file · number of correct
options ≠ `selectCount` · option without a `why` · stem's "Select N" ≠
`selectCount`, or missing when `selectCount` > 1 · fewer options than
`selectCount + 1` · "…of the above" options · domain weights ≠ 100 ·
`difficulty` outside 1–3 · a lesson with no `inShort`, with fewer than 2
or more than 3 `examples`, or with an example missing `title`, `body` or
`why` · a file in `js/`, `css/` or `icons/` that's missing
from the service worker's `SHELL` list (or a `SHELL` entry that doesn't exist).

**Warnings (pass):** a skill with no lesson · in a course with task
statements, a question with no `covers`, and a task statement in a domain that
has content but fewer than 2 questions covering it (the check prints a table)
· a domain with no skills · a
lesson over 4 minutes · a question with more than one stock-trap option (see
below) · a JSON file in a course folder not listed in `domainFiles` · a domain
where the correct answer is the longest option in more than 40% of questions ·
the three answer-cue warnings below.

**Stock traps.** These are wrong answers that exam-prep content reuses so
often that learners spot them without reading. A question should have at most
one option matching any of these (a stock trap can still be the *right*
answer when the official guide supports it). The check looks for:

- an expert / world-class / "world's best" / award-winning / veteran /
  experienced role ("Tell Claude it is the world's best copywriter", "write as
  a veteran principal", "a role, such as an experienced HR data analyst")
- switching to a more capable / advanced / different model
- telling Claude to be accurate / careful / thorough / creative / perfect
  ("be clear, accurate and professional", "as creative as it can", "as
  thorough and detailed as", "double-check … carefully", "think carefully")
- regenerating, or sending the same prompt again ("send the same request
  again", "run exactly the same … prompt", "ask again", "send the original
  prompt again")

A good wrong answer is a move a capable professional might really make, and
wrong for a specific reason the `why` explains. Write right and wrong options
the same way: about half of each carry a short reason. Nothing on the surface
(a reason clause, length, an opening word, a "then" two-step) may point to the
answer.

The patterns live in `STOCK_TRAPS` in `scripts/check-content.mjs`. They are
word matches, so a warning means "take a look", not "this is wrong".

It also prints, per domain, how often the correct answer is the longest
option (ties count). Learners notice when the right answer is usually the
longest — or never the longest — so aim for roughly a quarter.

**Answer cues.** Per domain, the check also looks for surface patterns that let
a learner pick the answer without reading it (`scripts/answer-cues.mjs`, tested
in `tests/answer-cues.test.mjs`). A "reason clause" is any match of
`/\b(so that|so |since|because|as it|as they|as the|to keep|to save|to avoid|to make)\b/i`
(it is a word match, so "so far" or "as it is" count too).

- **Odd one out:** in a question, the options with a reason clause are exactly
  the wrong ones, or exactly the right ones. Warns when a domain has more than
  max(2, 15% of its questions) such questions, and lists them.
- **Reason gap:** warns when the share of right options with a reason clause
  and the share of wrong options with one differ by more than 25 points.
- **Opener:** takes each option's first word (lowercased). Warns when a word
  starts 5 or more options in a domain and the share of right answers among
  them differs from the domain's overall share of right options by more than
  40 points (e.g. "Check…" options that are nearly always right).

It also prints a coverage table (lessons / questions / missions per skill).

---

## Translations: `content/<course>/<lang>/dN.json`

Lessons and answer explanations can also be shown in Tenglish (`te`, romanized
Telugu) or Tanglish (`ta`, romanized Tamil). How to write them is in
[LANGUAGE-STYLE.md](LANGUAGE-STYLE.md). List the files in `course.json`:

```json
"translations": { "te": ["d1.json"], "ta": ["d1.json"] }
```

A translation file has the same name as the English file and holds text only,
keyed by item id and option id:

```json
{
  "lang": "te",
  "domainId": "d1",
  "lessons": {
    "l-1.1-01": {
      "sourceHash": "…", "reviewed": false, "title": "…",
      "sections": { "inShort": "…", "plainWords": "…", "examples": [{ "title": "…", "body": "…", "why": "…" }], "ruleOfThumb": "…", "commonTrap": "…" }
    }
  },
  "questions": {
    "q-1.1-01": { "sourceHash": "…", "reviewed": false, "whys": { "a": "…", "b": "…" }, "takeaway": "…" }
  }
}
```

- Stems, options and right answers are never translated: the app always takes
  them from the English file. Missions are not translated yet.
- An item that is missing or incomplete is shown in English, with a short note.
- `reviewed: false` shows a "draft translation" note. Set it to `true` once a
  speaker has checked the item.
- `sourceHash` records which English text the translation was made from.
  `node scripts/stamp-translations.mjs` fills it in for new items. When the
  English changes, the check warns; update the translation, then re-stamp it
  with `node scripts/stamp-translations.mjs <id>`.

The check **fails** on unknown languages, files, items or options; missing
parts; Telugu or Tamil script; a different number of list items; and code that
differs from the English. It **warns** on items not translated yet, changed
English, and numbers that got lost.
