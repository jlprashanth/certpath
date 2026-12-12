# Authoring notes — CCAO-F Domain 2 (Output Evaluation and Quality Control)

Written on 2026-12-12 (milestone M6). Every item is `reviewed: false` until
an independent review session or the owner's master review checks it.

## Sources read

| Source | Used for |
|---|---|
| Official exam guide v1.1, effective 2026-12-07 (`officialGuideUrl`) | The four Domain 2 skill descriptions; the "no recall of published figures" rule; the sample items (style only — no scenario or wording reused). |
| Help Center: "Claude Cowork and chat are one Claude" | The unified experience: no web search toggle, Research via a menu or command, files appear beside the conversation. UI details are kept out of the content or marked "may differ". |
| Help Center: "What are artifacts and how do I use them?" | Artifacts open beside the chat and can be edited, revisited and shared; available on all plans. |
| Help Center: "Create and edit files with Claude" | Code execution and file creation (Word, Excel, PowerPoint, PDF; analysis of uploaded data) on all plans. |
| Help Center: "What are Skills?" and "Use skills in Claude" | Skills hold repeatable procedures (brand guidelines, company templates); built-in document skills; Skills need code execution. |
| Help Center: "Enable and use web search" | Web search responses include citations; the article itself advises cross-checking cited sources. Available on free accounts. |
| Help Center: "Use research on Claude" and "When should I use web search, extended thinking and research?" | Research is on paid plans only, so the 2.2 mission uses web search instead. |
| Help Center: "Custom visuals in chat and Cowork" | Inline visuals are temporary unless saved as an artifact (not used directly). |

## Choices worth a reviewer's look

- Lessons each have one QA example and two business-role examples; questions
  are business roles only.
- q-2.1-06: the second correct answer is "review the budget recommendation
  yourself" — the accountability call stays with the project manager.
- q-2.2-02: "ask Claude to quote the clause" is a deliberately close
  distractor; the answer is to read the clause in the contract.
- q-2.4-04: relies on the Help Center's description of artifacts (edit, come
  back to, share).
- q-2.4-06: relies on the Help Center's description of custom Skills for
  company templates.

## M7 Step 0: answer giveaways

On 2026-12-12 (milestone M7). The master review found that 15 of 24
questions could be answered by picking the option(s) with no reason clause:
wrong options had "since/so/because…" 69 of 72 times, right options 8 of 32,
and options starting "Check/Verify/Confirm/Find" were right 8 of 10 times.
`scripts/check-content.mjs` now warns on three surface cues per domain (see
`docs/CONTENT-FORMAT.md`, "Answer cues"), and Domain 2 was reworded until
all three are silent. No option changed meaning, and no option changed from
right to wrong or back.

| Measure | Before | After (25 questions, with q-2.2-07) |
|---|---|---|
| Odd one out | 15 of 24 | 0 of 25 |
| Right options with a reason clause | 25% | 55% |
| Wrong options with a reason clause | 96% | 65% |
| "Check…" options that are right | 6 of 8 | 1 of 6 |
| Options starting with a checking verb (check, verify, confirm, find, compare, open, read, reread, look) that are right | 9 of 12 | 9 of 18 |
| Correct answer is the longest option | 7 of 24 | 5 of 25 |
| Correct answer is the shortest option | 3 of 24 | 4 of 25 |
| "then" two-steps (right / wrong options) | 5 of 32 / 2 of 72 | 2 of 33 / 4 of 75 |

What was done, in short:

- About half the right options now carry a short, true reason (q-2.1-01 a,
  q-2.1-02 a, q-2.1-03 a, q-2.1-04 a, q-2.2-02 a, q-2.2-03 b, q-2.2-04 a,
  q-2.2-06 b, q-2.3-04 a, q-2.3-06 b, q-2.4-03 b, plus the ones that had one).
- Reasons came off wrong options that stay believable without one (for
  example "Split the hour evenly between the two outputs", "Ask Claude to add
  two more sources for each claim", "Send the draft to legal and the
  incident lead unchanged").
- Some wrong options now start with a checking verb and check the wrong
  thing: q-2.2-06 c "Check how many sources give March 1", q-2.2-06 d
  "Confirm the rule from the law firm's article", q-2.3-02 d "Check the
  spelling and grammar", q-2.3-04 c "Check the internal notes most closely",
  q-2.2-03 d "Open each link…", joining q-2.1-03 d, q-2.2-02 c, q-2.3-01 b
  and q-2.3-03 e. Some right options start differently: q-2.1-03 b "Make
  sure…", q-2.2-02 a "Look up…", q-2.2-04 a "Go back to…", q-2.3-06 a "Hold
  it until…".
- Two right options lost a "then" two-step (q-2.2-04 a, q-2.4-05 a) and a
  wrong one gained it (q-2.3-05 b).
- A few right options were shortened so the right answer is sometimes the
  shortest (q-2.1-05 a, q-2.2-05 a, q-2.2-06 a, q-2.4-02 a).

Other Step 0 changes:

- **q-2.2-07 (new, `reviewed: false`).** Bias: an exit-interview summary
  says people left "mainly over pay" and calls younger staff "less loyal".
  The answer checks the summary against the interview notes; the
  distractors ask Claude to judge its own balance, soften the wording, or add
  an AI disclaimer. The guide lists bias under hallucination detection and
  verification, and no Domain 2 question tested it before.
- **q-2.4-04 c `why`:** no longer says a spreadsheet can't be shared. It now
  says a pasted copy goes stale as soon as the schedule changes in the chat,
  leaving two versions to keep in sync.
- **m-2.4-01 step 7:** names the setting: Settings → Capabilities → "Create
  and edit files" ("Code execution and file creation" in older layouts), and
  says Skills need it too. Source: Help Center, "Create and edit files with
  Claude" and "Use skills in Claude".
- **Flags:** every Domain 2 lesson, question and mission is `reviewed: true`
  (owner's master review), except q-2.2-07.

## M10 Step 0 — lesson examples that gave questions away (2026-12-12)

Rule added to CLAUDE.md: a question must not reuse the situation of a lesson
example in the same skill (same principle, different role, task and details).
Each skill's example titles were listed next to its question stems, and every
question whose task, symptom and fix matched an example in its own skill was
rewritten to test transfer: same principle and same kind of right answer, in a
different role, task and details. Rewritten items are `reviewed: false` until
the next master review.

| Question | Lesson example it repeated | Old scenario → new scenario |
|---|---|---|
| q-2.1-02 | Operations: a canteen notice (named in the M10 brief) | staff note on parking from a facilities email → follow-up message listing agreed meeting actions from the coordinator's notes |
| q-2.3-01 | Marketing: workshop ideas and an ad claim | 15 team-building themes for a team vote → a private to-do list made from the coordinator's own call notes |
| q-2.4-02 | QA: exact pass rates for a test summary | average delivery time per region from 1,200 records → revenue per ticket type after discounts from 900 registrations |
| q-2.4-03 | Project management: one update, three destinations | survey analysis reshaped for a sales chat thread and a tracking spreadsheet → attendance analysis reshaped for a parent newsletter and spoken talking points |
| q-2.4-06 | Operations: a procedure in the company template | monthly newsletter as a Word file in the brand template → quarterly results deck as a PowerPoint file in the brand template |
