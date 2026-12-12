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
