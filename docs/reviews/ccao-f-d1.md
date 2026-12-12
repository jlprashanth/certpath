# Review log — CCAO-F Domain 1 (Task Definition and Prompting)

Independent review of `content/ccao-f/d1.json` (milestone M3), done on
2026-12-12 by a Claude session that did not write the content.

## Sources checked

| Source | Read? |
|---|---|
| Official exam guide v1.1, effective 2026-12-07 (`officialGuideUrl` in `course.json`) | Yes, in full. Domain 1 skill descriptions, sample-item style, "no published figures" rule. |
| AI Fluency: Framework and foundations (academy.claude.com): course overview, "A closer look at Delegation", "A closer look at Description", "Effective prompting techniques", "The Description-Discernment loop" | Yes |
| Prompting best practices (platform.claude.com): be clear and direct, add context, examples, give Claude a role, long context, chaining | Yes |
| Help Center: "What are projects?" (knowledge, instructions, sharing on Team/Enterprise only, free-plan limit) | Yes |
| Help Center: "Usage limit best practices" and "How do usage and length limits work?" (start a new conversation, use projects) | Yes |
| Help Center: an article on **editing a sent message / branching** | **Not found.** The Conversation management, Troubleshooting, Features and Get started collections have no such article, and Help Center search returned nothing. |

## Summary

24 items: **6 ok · 17 changed · 1 flagged**. 23 items are set to
`reviewed: true`; q-1.3-04 stays `reviewed: false`.

Answer-length bias, before → after: the correct answer was the longest
option in 4 of 18 questions. Mid-review edits briefly pushed this to 7 of 18,
then to 0 of 18, which is a tell in the other direction. The final count is
**4 of 18 (22%)**. The correct answer is the shortest option in 6 of 18
(33%), close to chance.

## Items

| Item | Result | What changed and why |
|---|---|---|
| l-1.1-01 | changed | "starts every chat knowing nothing" → "unless you tell it, it doesn't know…" (memory and Projects can carry context, so the old line was too absolute). The common trap no longer dismisses roles: the prompting docs say a role does focus tone and behavior, so the trap now says a role helps with tone but can't supply missing facts. US English: organization, new hires, HR advisor. |
| l-1.2-01 | changed | US English: "ask to see the working" → "ask Claude to show its work"; "away day" → "offsite". The content matches the guide's 1.2 description (stages, follow-ups, Project workflows, strategy by task type, checkpoints). |
| l-1.3-01 | changed | "Restart" now says to carry over what's worth keeping, which matches q-1.3-04. The four gaps and the iterate / restart / change-approach moves match the guide's 1.3 description. |
| q-1.1-01 | ok | One clear answer, sound distractors, difficulty fits. |
| q-1.1-02 | changed | Shortened distractors c and e and lengthened d so the two correct options are no longer the shortest. Option d's "why" now acknowledges that roles can shape tone. |
| q-1.1-03 | changed | US English: "job advert" → "job ad", "adviser" → "advisor". |
| q-1.1-04 | changed | US English: "fits first time" → "fits the first time", "afterwards" → "afterward". |
| q-1.1-05 | changed | **Author's doubt #4.** The role distractor is partly defensible, because the docs say a role helps with tone. Its "why" now says so openly and explains why the two correct answers still win: they supply what only the writer knows, the policy and the parents' reaction. The role is now a "veteran principal", and "head of year" became "middle school assistant principal" (US). Difficulty 3 kept. |
| q-1.1-06 | changed | Difficulty 3 → 2. The stem lists the missing facts, so the answer is an application, not a close judgment. |
| q-1.2-01 | changed | Small wording change to option a ("check each one") to balance lengths. |
| q-1.2-02 | changed | **Author's doubt #2.** The stem now settles the choice: the work runs over several weeks, uses five policy documents, and two colleagues draft parts in a shared work account. Pasting the files into each new chat (d) is now clearly weaker, and its "why" explains why. Option a says "shared Project". The Help Center confirms classic Projects can be shared on Team/Enterprise plans. "Agree an outline" → "Agree on an outline". Lengths balanced. |
| q-1.2-03 | ok | Clear early-checkpoint item. |
| q-1.2-04 | changed | US English: "programme" → "program". |
| q-1.2-05 | changed | US English: dropouts, anonymized, enrollment. Stem asks for the "most reliable, useful result", because option b is about prompt quality as well as reliability. Shortened b and c. Difficulty 3 → 2: the distractors are clearly wrong once the lesson's ideas are known. |
| q-1.2-06 | changed | **Author's doubt #6.** The guide limits decomposition to deliverables "too large or multifaceted for a single request", so a short task needs no stages. But a *weekly* update is recurring, and the guide's repeatable-workflow skill (4.3) supports a Project for recurring tasks, so the Project distractor was defensible. The task is now a **one-off** note about a supplier delay, and option b's "why" says Projects pay off for recurring or multi-session work. "summarise" → "summarize". Difficulty 3 kept. |
| q-1.3-01 | ok | Clear "regenerate doesn't fix the gap" item. |
| q-1.3-02 | changed | US English: anonymized, summarized, summarize. Shortened distractor e. |
| q-1.3-03 | ok | Clear missing-constraint item. |
| q-1.3-04 | **flagged** | **Author's doubt #3.** In claude.ai, editing the early message would drop the wrong figure. It would also branch the chat from that point and leave behind every later decision. The stem now says the planner has made many decisions they want to keep, and the weak "try harder to remember" distractor is replaced by "edit the early message" with that reasoning. Restarting with a prompt that carries the decisions is now the single best answer. Difficulty 2 → 3. Takeaway updated. **Left `reviewed: false`** because I could not find a Help Center article that confirms how editing and branching work today. |
| q-1.3-05 | changed | **Author's doubt #5.** Not really hard: every distractor is a trap the lesson names directly (self-check, better model, "be accurate"). Difficulty 3 → 2. Small length tweaks to d and e. |
| q-1.3-06 | changed | **Author's doubt #1.** The old stem said the feedback was the vague "more detail and more specific examples", so "iterate with specific feedback" was a fair answer. The stem now says both replies were specific (named sections and kinds of examples) and still failed. Option b becomes "iterate a third time with an even more detailed list", and its "why" explains that the size of the task is the problem, not the wording. Option a says "agree on" (US). |
| m-1.1-01 | ok | Doable on a personal account with made-up data; the checklist matches the steps. |
| m-1.2-01 | changed | US English: "neighbourhood" → "neighborhood". Projects are available on free accounts too (up to five), and the mission already has a fallback for anyone who can't find them. |
| m-1.3-01 | ok | Doable; the checklist matches the steps. |

## Also changed in this review

- UI strings (`js/strings/en.js`): "Practise early" → "Practice early",
  "Practising" → "Practicing". No other British spellings in the UI, content
  or `course.json`.
- `docs/CONTENT-FORMAT.md`: "judgement" → "judgment"; the new length-bias
  warning is documented.
- `scripts/check-content.mjs`: for each domain, reports how often the correct
  answer is the longest option (ties count), and warns above 40%. This is a
  warning only; it never fails the check.
- `sw.js`: `APP_VERSION` 0.2.0 → 0.2.1.

## Open items

1. **q-1.3-04**: a person should confirm in claude.ai, or in a current Help
   Center article, that editing an earlier message starts a new branch and
   leaves the later messages out of it. If so, set `reviewed: true`.
2. `CLAUDE.md` says `reviewed: true` needs a human check. In this review,
   Claude set the flags on the project owner's instruction, after checking
   each item against the guide. A quick human read of the changed stems is
   still worth doing.

## M5 rewrite

Rewrite of Domain 1 on 2026-12-12 (milestone M5): the new lesson format, and
believable wrong options. Every item below is set to `reviewed: false` until
it has been reviewed again. Unchanged items keep their flags.

Sources read: the official exam guide v1.1 (in full); Prompting best
practices and the Prompt engineering overview (platform.claude.com; docs.claude.com
redirects there); Help Center "What are projects?", "What are artifacts and
how do I use them?" and "Claude Cowork and chat are one Claude".

**Editing an earlier message.** The Help Center now says that in the merged
chat experience "branching a conversation from an earlier point isn't
available", and that editing an earlier message "can replace it and
everything after it". Older material describes switchable versions. So the
lesson, mission and q-1.3-04 say the later messages are no longer part of the
chat, and that, depending on the version of claude.ai, you may be able to
switch back to them or they may be gone.

| Item | What changed |
|---|---|
| l-1.1-01 | Added `inShort`. `example` replaced by 3 `examples`: HR welcome email (the old example, tidied), marketing launch post, operations procedure review with a role. `plainWords` now says why guesses come out generic and lists "role or perspective" with a reviewing-lens example. Common trap reworded. `estimatedMinutes` 2 → 3. |
| l-1.2-01 | Added `inShort` (cooking a dinner one dish at a time). 3 `examples` with stages and checkpoints: project management offsite (the old example), education unit, operations delivery analysis. Light edits to `plainWords`, rule of thumb and trap. `estimatedMinutes` 2 → 3. |
| l-1.3-01 | Added `inShort` (GPS and the typed address). 3 `examples` as Weak result / Gap / Fix: HR training reminder (the old example; iterate), marketing wrong product sheet (edit an earlier message), project management launch plan (restart). Added the fourth move, "Edit an earlier message", worded for both current behaviors (see above). Trap adds "correcting a chat again and again". `estimatedMinutes` 2 → 3. |
| q-1.1-01 | Option d ("be clear, accurate and professional") → add a glossary of technical terms. Option a reworded for length. Stock trap kept: c (bigger model). |
| q-1.1-02 | Option c ("as creative as it can") → paste in rival FAQ pages; e ("as thorough and detailed") → name the web team as the audience. Both reuse stem details. Stock trap kept: d (world's best copywriter). |
| q-1.1-03 | Option b → no sample receptionist ad to copy; d ("double-check carefully") → name the job site. Wrong options now reuse the stem. Option a reworded for length. Stock trap kept: c (expert recruiter). |
| q-1.1-04 | Stem echo: wrong options now reuse the layout details (b: read on phones; c: policy points in three bullets; d: ask for the headline and bullets in a follow-up). Option a shortened. |
| q-1.1-05 | Option d ("very important, must be perfect") → ask for three versions in different tones. Stock trap kept: c (veteran principal). |
| q-1.1-06 | Option c ("think carefully") → note the plan is for the eight-person team; d → exact headings for the team's tracker. Both reuse stem details. Takeaway updated. Stock trap kept: b (grander role). |
| q-1.1-07 | **New.** HR policy review where a reviewing role ("as the HR compliance lead would") is the right improvement. Single answer, 4 options, difficulty 3. |
| q-1.3-01 | Option b (keep regenerating) → ask Claude why it chose a formal style; c (same prompt in a new chat) → add a casual tone to Claude settings. Option a reworded for length. Stock trap kept: d (different model). |
| q-1.3-02 | Option c ("read every comment carefully") → ask for quotes from the comments. Stock trap kept: e (HR data analyst role). |
| q-1.3-04 | Option d's `why` now says the later decisions are no longer part of the chat and may be gone, instead of "starts a new branch". Was already `reviewed: false`. |
| q-1.3-05 | Option e ("be fully accurate") → posts in a table with the discount in its own column. Stock trap kept: d (more advanced model). |
| q-1.3-06 | Option c (send the original prompt again) → move the work into a Project. Stock trap kept: d (award-winning trainer). |
| m-1.3-01 | Added an Edit step (copy the last reply, edit the first message, see what happened to later messages, use the arrows if shown) and a checklist line. Goal, compare step and safety note updated. |

Correct answer is the longest option: 5 of 19 (26%), was 4 of 18.

Also in M5: `scripts/check-content.mjs` now fails on a lesson without
`inShort` or without 2–3 complete `examples`, and `STOCK_TRAPS` catches the
wording Domain 1 used (it flags all 9 rewritten questions in the old file
and none now). `docs/CONTENT-FORMAT.md` and the smoke test are updated.
`APP_VERSION` 0.3.0 → 0.3.1.

## M6 touch-ups

On 2026-12-12 (milestone M6), after the owner's master review of Domain 1
against the official guide and the Help Center:

- New rule (CLAUDE.md, `docs/CONTENT-FORMAT.md`): each lesson has exactly one
  QA / software-testing example and two business-role examples. Questions stay
  in business roles.
- l-1.1-01: "Marketing: a launch post" → "QA: a bug report developers can act
  on" (names the readers, sticks to the tester's steps and error, asks for the
  team's format).
- l-1.2-01: "Education: a new three-week unit" → "QA: a test plan for a new
  feature" (test areas → checkpoint → cases area by area → checkpoint →
  regression checklist from approved cases).
- l-1.3-01: "Marketing: the wrong product sheet" → "QA: test cases from last
  sprint's story" (still the edit-an-earlier-message move).
- q-1.1-07: takeaway now says to give the reviewer's role **and** what they
  check for; option a's `why` says the same.
- Flags: every Domain 1 question and mission `reviewed: true` (owner's master
  review). The three lessons are `reviewed: false` until the owner checks the
  new QA examples.

## M7 Step 0: answer giveaways

On 2026-12-12 (milestone M7). The master review found that some questions
could be answered by picking the option(s) without a reason clause ("so…",
"since…"). `scripts/check-content.mjs` now warns on three surface cues per
domain (see `docs/CONTENT-FORMAT.md`, "Answer cues"), and Domain 1 was
reworded until all three are silent. No option changed meaning, and no
option changed from right to wrong or back.

| Measure | Before | After |
|---|---|---|
| Odd one out (reasons on exactly the wrong, or exactly the right, options) | 5 of 19: q-1.1-02, q-1.2-05, q-1.3-01, q-1.3-03, q-1.3-04 | 0 of 19 |
| Right options with a reason clause | 20% | 48% |
| Wrong options with a reason clause | 49% | 44% |
| Correct answer is the longest option | 5 of 19 | 3 of 19 |
| Correct answer is the shortest option | 7 of 19 | 3 of 19 |
| "then" two-steps (right / wrong options) | 5 of 25 / 5 of 57 | 4 of 25 / 5 of 57 |
| Opener warnings | none | none |

| Item | What changed |
|---|---|
| q-1.1-01 | d: reason removed (glossary for board members to look up). |
| q-1.1-02 | b (right): reason added (so the web team can paste them in). d (stock trap): reason removed. |
| q-1.1-04 | c: reason removed. |
| q-1.1-05 | e: reason removed. |
| q-1.1-06 | a (right): shortened to "What they know: …". |
| q-1.1-07 | d: reason removed. |
| q-1.2-01 | a (right): "four stages so each gets proper attention". |
| q-1.2-02 | b (right): "so the parts fit together". d: slightly longer, same meaning. |
| q-1.2-03 | a (right): "so you can correct it". c: reason added (so the lead can choose). |
| q-1.2-04 | a (right): "so there's a real choice". d: reason added (so the team can judge it). |
| q-1.2-05 | e: reason removed. |
| q-1.2-06 | a (right): shortened. |
| q-1.3-01 | a (right): "so the tone should be warm and casual". d (stock trap): reason removed. |
| q-1.3-03 | d: reason added (a new chat "starts clean"). |
| q-1.3-04 | d: reason added (so the figure is gone). |
| q-1.3-05 | b (right): "since Claude can't guess them". |

Flags: all Domain 1 lessons, questions and missions are `reviewed: true`
(the owner's master review is done). That includes q-1.3-04: the Help
Center article "Claude Cowork and chat are one Claude" now lists "Branching a
conversation from an earlier point isn't available" under current
limitations, which fits the item's wording.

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
| q-1.1-07 | Operations: a second opinion on a procedure | HR manager's generic review of a remote-work policy draft → project manager preparing for the finance director's cost and risk questions on an extension request (role as point of view) |
| q-1.2-05 | Operations: why deliveries run late | education coordinator analyzing why dropouts rose, then a board report → communications manager pulling quotes from a panel transcript, then a press release and posts |
| q-1.3-01 | HR: a stiff training reminder | stiff team-lunch email, tone never given → action list from meeting notes that leaves out owners and dates the prompt never asked for |
| q-1.3-04 | Project management: a launch plan that slips back | staffing-plan chat that keeps returning to an early wrong budget → CEO speech chat that keeps slipping back to an early jokey tone |
