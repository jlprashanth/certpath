# Review log — CCAR-F Domain 5 (Context Management & Reliability)

Written on 2026-12-12 (milestone M17) by the session that wrote the content.
This is the **author's** verification log, not an independent review: every
item is `reviewed: false` until an independent session or the owner's master
review checks it.

## Sources

| Short name | Page | Used for |
|---|---|---|
| Guide | Exam guide v1.1: §5 scenarios, §6 Domain 5 task statements 5.1–5.6, §7 "How to Prepare", §8 exercises 1, 3 and 4, §9 sample questions 3 and 8 | Scope of every item. Downloaded from `officialGuideUrl` and read with `pdftotext -layout`. |
| Messages API | [platform.claude.com/docs/en/build-with-claude/working-with-messages](https://platform.claude.com/docs/en/build-with-claude/working-with-messages) ("Using the Messages API") | "Multiple conversational turns": "By default, the Messages API is stateless, so you send the full conversation history with each request." |
| Message threads | [platform.claude.com/docs/en/build-with-claude/message-threads](https://platform.claude.com/docs/en/build-with-claude/message-threads) | Beta (`message-threads-2026-08-12`): "sending only the new messages on each request"; a thread is "best-effort and short-lived", deleted "no more than 1 hour after the thread's last use". |
| Context windows | [platform.claude.com/docs/en/build-with-claude/context-windows](https://platform.claude.com/docs/en/build-with-claude/context-windows) | "more context isn't automatically better. As token count grows, accuracy and recall degrade, a phenomenon known as *context rot*." |
| Prompting best practices | [platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) | "Long context prompting": "Put long-form data at the top", queries at the end "can improve response quality by up to 30 percent", wrap each document in `<document>` tags with `<source>` metadata, "Ground responses in quotes". |
| API compaction | [platform.claude.com/docs/en/build-with-claude/compaction](https://platform.claude.com/docs/en/build-with-claude/compaction) | Server-side compaction "replaces the older turns of a conversation with a summary that Claude writes on the server"; on demand (beta `compact-2026-09-04`) or at a token threshold. |
| Context editing | [platform.claude.com/docs/en/build-with-claude/context-editing](https://platform.claude.com/docs/en/build-with-claude/context-editing) | Beta `context-management-2025-06-27`; `clear_tool_uses_20250919` clears the oldest tool results past a threshold and leaves placeholder text. |
| CC commands | [code.claude.com/docs/en/commands](https://code.claude.com/docs/en/commands) | `/compact [instructions]` ("Free up context by summarizing the conversation so far. Optionally pass focus instructions"); `/clear` ("Start a new conversation with empty context … To free up context while continuing the same conversation, use `/compact` instead"); `/context`; `/autocompact` (v2.1.221+). |
| CC context window | [code.claude.com/docs/en/context-window](https://code.claude.com/docs/en/context-window) ("Explore the context window") | "What survives compaction" (project-root CLAUDE.md and unscoped rules reloaded from disk; path-scoped rules and nested CLAUDE.md reload on demand; up to five recently modified files come back); "When your context fills up" (automatic compaction near the auto-compact window, `/compact focus on …`, `/rewind` summarize, `/autocompact`, "Delegate large reads" to a subagent). |
| CC how it works | [code.claude.com/docs/en/how-claude-code-works](https://code.claude.com/docs/en/how-claude-code-works) | "When context fills up": "detailed instructions from early in the conversation may be lost"; a "Compact Instructions" section in CLAUDE.md or `/compact` with a focus controls what is kept. Subagents' tool calls "stay out of your context, and Claude gets back a summary". |
| CC memory | [code.claude.com/docs/en/memory](https://code.claude.com/docs/en/memory) | "Instructions seem lost after `/compact`": "Project-root CLAUDE.md survives compaction"; instructions given only in conversation don't. |
| CC best practices | [code.claude.com/docs/en/best-practices](https://code.claude.com/docs/en/best-practices) | "Know what subagents cost": broad codebase searches go to the built-in Explore agent; Claude's subagents "run in the background by default"; subagents pay off for "Keeping long output, like a full test run or a wide search, out of your main conversation". "Keep cost and context down": `/clear` between unrelated tasks; `/compact` with a focus, which is "itself a big request". |
| SDK sessions | [code.claude.com/docs/en/agent-sdk/sessions](https://code.claude.com/docs/en/agent-sdk/sessions) | "Resume across hosts": a session store or moving the `.jsonl` file, or "Don't rely on session resume. Capture the results you need … as application state and pass them into a fresh session's prompt." |
| Hooks guide | [code.claude.com/docs/en/hooks-guide](https://code.claude.com/docs/en/hooks-guide) | "Re-inject context after compaction": a `SessionStart` hook with the `compact` matcher. |

Pages were fetched as Markdown (`<page>.md`) on 2026-12-12. More sources are
added under each skill below.

## Guide samples not reused

Sample Q3 (first-contact resolution at 55%: the agent escalates standard damage
replacements with photo evidence and handles policy exceptions itself; fix with
explicit escalation criteria and few-shot examples) and Q8 (the web search
subagent times out; return structured error context with failure type,
attempted query, partial results and alternatives) are in this domain. See
skill 5B below for how its items stay clear of both.

## Items

### Skill 5A — Conversation context and large codebases (5.1, 5.4)

Lesson examples: QA triage table for 48 failing end-to-end tests (builds and
tickets lost after summarizing); a release agent's `get_deployment` result
trimmed from about 60 fields to 5 in the tool code; a crash-safe audit of 120
repositories for a logging-library upgrade, with per-repository state files and
a manifest. Named in plainWords: "a $1,240 credit on invoice 5512 by June 3"
becoming "the customer is owed a credit"; a tool returning dozens of fields
when a handful matter; "find all test files" and "trace what calls the refund
service" (the guide's kinds of subagent questions). Questions use a support
chat's shipping promise and agreed partial refund, a two-hour Q&A about a
legacy inventory system, a 12-document synthesis input, 45-field
`lookup_order` results in return conversations, a slow-API investigation in
Claude Code, and a two-phase monolith map with no phase summary. None reuses a
lesson situation; q-5A-06 is about passing a phase summary, not about crash
recovery.

| Item | Covers | Scenario | Product statements and where they were checked |
|---|---|---|---|
| l-5A-01 | 5.1, 5.4 | — | Stateless API, full history each request: Messages API. Progressive summarization, case-facts block outside summarized history, one entry per issue, trimming tool output, lost in the middle with key findings first and section headers, structured upstream output with metadata: Guide 5.1. Context degradation ("typical patterns"), subagents for specific questions, scratchpad files, phase summaries injected into the next phase, manifests for crash recovery, `/compact`: Guide 5.4. Automatic compaction, `/compact focus on …`, project-root CLAUDE.md reloaded, chat-only instructions can be lost: CC context window, CC how it works, CC memory. Example 1 and 3 JSON valid (content check); example 2 is plain Python. |
| q-5A-01 | 5.1 | 1 | Guide 5.1 (progressive summarization loses amounts and dates and "customer-stated expectations"; persistent "case facts" block outside summarized history). |
| q-5A-02 | 5.4 | 4 | Guide 5.4 (degradation: inconsistent answers, "typical patterns" instead of specific classes; scratchpad files referenced for later questions). |
| q-5A-03 | 5.1 | 3 | Guide 5.1 (lost in the middle; key findings summary first with explicit section headers; upstream agents return structured data instead of verbose content and reasoning chains when downstream budgets are limited). |
| q-5A-04 | 5.1 | 1 | Guide 5.1 (tool results consume tokens out of proportion to relevance, "40+ fields per order lookup when only 5 are relevant"; trim to return-relevant fields). The guide's own example, not a sample question. |
| q-5A-05 | 5.4 | 2 | Guide 5.4 (`/compact` when context fills with verbose discovery output; subagents isolate verbose exploration). `/clear` empties the conversation and `/compact` continues it: CC commands. Plan mode blocks edits, not reads: the permission-modes page already checked for l-3C-01. The why on option a adds focus instructions and automatic compaction: CC context window. |
| q-5A-06 | 5.4 | 4 | Guide 5.4 (summarize key findings from one exploration phase and inject them into the next phase's subagents). Subagents start fresh and don't message each other: checked for l-1B-01. |
| m-5A-01 | 5.1, 5.4 | — | Path B pages and section names: Messages API ("Multiple conversational turns"), CC context window ("What survives compaction"). `/context`, `/compact focus on …`: CC commands, CC context window. Not run end to end in this session (no API key or Claude Code login here). |

### Skill 5B — Escalation and error propagation (5.2, 5.3)

Lesson examples: QA regression run whose payments subagent reported "0
failures" while the test environment was down; a dental-clinic booking agent
whose `find_patient` picked the latest of two "Sam Ortiz" records; a pricing
subagent that retries brief catalog rate limits (429) itself and passes up only
refused keys or lasting limits. Named in plainWords: the guide's competitor
price-match example; a `permission_denied` query on `sales_2025` with US and
APAC totals kept. Questions use an explicit "real person" request about a late
package, three "Maria Lopez" accounts, 4 scanned reports out of 15, a store
credit transfer the policy doesn't mention, a day of mixed escalation
decisions, and a clinical-studies search that returned an empty success both
for no matches and for expired credentials. None reuses a lesson situation.

How the items stay clear of the samples: no item has escalation sent to
straightforward cases while policy exceptions are handled alone, none measures
first-contact resolution, and no option offers a classifier trained on past
tickets. Explicit criteria with examples are taught in plainWords (guide skill
line) but no question is "how do you calibrate escalation". No item has a
subagent time out: the 5.3 failures are unreadable scans, expired credentials,
a down test environment, a refused database permission and rate limits. No
option uses "search unavailable".

| Item | Covers | Scenario | Product statements and where they were checked |
|---|---|---|---|
| l-5B-01 | 5.2, 5.3 | — | Triggers (request for a person, policy exceptions or gaps, no meaningful progress), immediate hand-off without investigating, acknowledge frustration and offer resolution, escalate if the customer reiterates; competitor price match as a policy gap; sentiment and self-reported confidence as unreliable proxies; explicit criteria with few-shot examples; extra identifiers for multiple matches: Guide 5.2. Structured error context (failure type, attempted query, partial results, alternatives); access failures vs valid empty results; generic statuses; silent suppression and whole-workflow termination as anti-patterns; local recovery for transient failures; coverage annotations: Guide 5.3. HTTP 429 as a rate-limit status is standard HTTP; the example is made up. JSON blocks valid (content check). |
| q-5B-01 | 5.2 | 1 | Guide 5.2 (honor explicit requests for a human immediately, without first investigating; sentiment is an unreliable proxy). |
| q-5B-02 | 5.2 | 1 | Guide 5.2 (multiple customer matches need additional identifiers, not heuristic selection). |
| q-5B-03 | 5.3 | 3 | Guide 5.3 (partial results with what was attempted; don't terminate the workflow on one failure; generic statuses hide context; coverage annotations for gaps from unavailable sources). Retry fits transient failures only: Guide 2.2 / 5.3. |
| q-5B-04 | 5.2 | 1 | Guide 5.2 (escalate when policy is ambiguous or silent on the customer's specific request). Store-credit transfer is made up and is not the guide's price-match example. |
| q-5B-05 | 5.2 | 1 | Guide 5.2 (triggers; offer resolution to a frustrated customer and escalate if they still want a person; sentiment, self-reported confidence and complexity alone are not triggers; "policy exceptions/gaps (not just complex cases)"). |
| q-5B-06 | 5.3 | 3 | Guide 5.3 (distinguish access failures from valid empty results; generic statuses hide context). |
| m-5B-01 | 5.2, 5.3 | — | Path B: Guide 5.2–5.3; "Handling errors with is_error" in Handle tool calls (checked for D2). `.claude/agents/*.md` with `name`, `description`, `tools`: the format checked for m-1B-01. Not run end to end in this session. |

### Skill 5C — Human review, confidence and provenance (5.5, 5.6)

Extra sources for this skill: [Citations](https://platform.claude.com/docs/en/build-with-claude/citations)
(`"citations": {"enabled": true}` on a `document` block; responses carry
`cited_text` and a location; "Citations and structured outputs are
incompatible": a 400 error when combined with `output_config.format`) and
[Reduce hallucinations](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations)
("Verify with citations").

Lesson examples: QA failure classifier at 95% agreement overall but 71% on
Safari; purchase-order extraction with per-field confidence checked on 500
labeled orders; a battery-recycling research report restructured into "Well
established", "Contested" and "Gaps", with tables, prose and lists by content
type. Named in plainWords: a 97% overall figure (the guide's example), a 2019
and a 2025 figure. Questions use five kinds of insurance documents at 96%, a
31% vs 44% drone-use conflict from the same year, shipping manifests with 300
reviews a day for 2,000 arrivals, a 2015 census vs a 2024 population estimate,
ongoing checks after high-confidence auto-approval, and coordinator summaries
that drop claim-source mappings. None reuses a lesson situation (see doubt 3).

| Item | Covers | Scenario | Product statements and where they were checked |
|---|---|---|---|
| l-5C-01 | 5.5, 5.6 | — | Aggregate accuracy masking document types and fields, validation by segment before automating, field-level confidence calibrated on labeled validation sets, routing low-confidence and ambiguous or contradictory documents, stratified random sampling of high-confidence extractions: Guide 5.5. Claim-source mappings preserved through synthesis, conflicting statistics annotated with attribution, coordinator reconciles, publication or collection dates, well-established vs contested sections, rendering by content type: Guide 5.6. Citations on document blocks and the structured-outputs conflict: Citations. Example 2 JSON valid (content check). |
| q-5C-01 | 5.5 | 6 | Guide 5.5 (aggregate metrics such as 97% overall can mask poor performance on specific document types or fields; validate by segment before reducing review). |
| q-5C-02 | 5.6 | 3 | Guide 5.6 (annotate conflicting statistics from credible sources with attribution rather than selecting one). |
| q-5C-03 | 5.5 | 6 | Guide 5.5 (field-level confidence calibrated with labeled validation sets; route low confidence and ambiguous/contradictory sources; prioritize limited reviewer capacity). |
| q-5C-04 | 5.6 | 3 | Guide 5.6 (require publication/collection dates so temporal differences aren't read as contradictions). |
| q-5C-05 | 5.5 | 6 | Guide 5.5 (stratified random sampling of high-confidence extractions for ongoing error measurement and novel pattern detection; contradictory sources to human review). |
| q-5C-06 | 5.6 | 3 | Guide 5.6 (attribution lost when findings are compressed without claim-source mappings; subagents output mappings that synthesis must preserve and merge). |
| m-5C-01 | 5.5, 5.6 | — | Path B pages and sections: Citations ("Response structure"), Reduce hallucinations. Document-block request shape: Citations. Arithmetic in step 7 checked by hand (950/1,000; 588/600, 291/300, 71/100; 118/120, 51/60, 11/20). Not run end to end in this session. |

## Coverage

Task statement → questions: 5.1 → 3 (q-5A-01, 03, 04) · 5.2 → 4 (q-5B-01,
02, 04, 05) · 5.3 → 2 (q-5B-03, 06) · 5.4 → 3 (q-5A-02, 05, 06) · 5.5 → 3
(q-5C-01, 03, 05) · 5.6 → 3 (q-5C-02, 04, 06).

Scenario → questions: 1 Customer Support Resolution Agent × 6 · 2 Code
Generation with Claude Code × 1 · 3 Multi-Agent Research System × 6 · 4
Developer Productivity with Claude × 2 · 5 Claude Code for Continuous
Integration × 0 · 6 Structured Data Extraction × 3. (The guide lists Domain 5
as a primary domain of scenarios 1, 2, 3 and 6, not 4 or 5.)

Per skill: 2 easy, 2 medium, 2 hard. "Select TWO" items with 5 options: 2 per
skill; single-answer items have 4 options.

## Answer cues (from `node scripts/check-content.mjs`)

Correct answer is the longest option in 4 of 18 (22%). Odd one out 0 of 18.
Reason clause on 42% of right and 48% of wrong options (gap 6). Openers: only
"have" reaches 5 options (5 of 11 right, against 31% overall: within 40
points). No warnings.

## Where the guide and the current docs differ

| Topic | Guide | Current docs | How the items handle it |
|---|---|---|---|
| Compaction in Claude Code | Use `/compact` when verbose discovery output fills the context during long exploration (5.4). | Claude Code compacts automatically near the auto-compact window (`/autocompact`), and long idle sessions too; `/compact [instructions]` takes a focus; a "Compact Instructions" section in CLAUDE.md steers it; project-root CLAUDE.md is reloaded afterward, chat-only instructions can be lost (CC context window, CC how it works, CC memory). | l-5A-01 teaches `/compact` and adds one line on automatic compaction, focus and what is reloaded; q-5A-05's right-option why gives the focus form and automatic compaction; m-5A-01 runs `/compact focus on …`. |
| Conversation history in the API | Pass the complete conversation history in each request (5.1). | "By default, the Messages API is stateless"; the beta message threads store a conversation for up to an hour so you send only new messages. | l-5A-01 says "By default"; threads are not in items (logged in the watch list). |
| Trimming and clearing context in the API | Trim tool results yourself; keep a case-facts block (5.1). | Server-side compaction (beta) and context editing (`clear_tool_uses_20250919`) can summarize or clear old turns and tool results. | Not in items; the guide's approach still works and is what the exam tests. Logged in the watch list. |
| Long inputs | Key findings summary at the beginning, explicit section headers (5.1). | Put long documents at the top and the question at the end; wrap documents in `<document>` tags with `<source>`. | Compatible; items use the guide's wording (l-5A-01, q-5A-03). Logged. |
| Exploration subagents | Spawn subagents for specific questions while the main agent coordinates (5.4). | Claude Code sends broad searches to the built-in Explore agent on its own, and its subagents run in the background by default. | Already taught in l-3C-01 and l-1B-01; q-5A-05 option b ("ask Claude to hand narrow questions … to subagents") is right either way. No change. |
| Crash recovery | Each agent exports state to a known place; the coordinator loads a manifest on resume (5.4). | SDK sessions can be resumed by ID or through a session store, and the docs add: "Don't rely on session resume … pass them into a fresh session's prompt." | Agree in substance; items teach the guide's manifest (l-5A-01 example 3). |
| Provenance | Subagents output claim-source mappings that synthesis preserves (5.6). | The API can attach citations (`cited_text` and a location) to answers about documents you send; citations can't be combined with structured outputs. | One line in l-5C-01; m-5C-01 Path A uses citations. Logged. |

## Doubts for the reviewer

1. **q-5A-05.** Right by the guide (`/compact` plus subagents), but today's
   Claude Code compacts on its own and delegates broad searches to Explore
   without being asked. A learner who uses current Claude Code may hesitate.
   Option e (plan mode keeps tool output out of the context) is a
   misconception, not a documented behavior; check it reads as believable.
2. **q-5B-05.** Option b relies on "no meaningful progress": the agent can't
   find a second charge after checking everything it has. A reviewer may feel
   a billing dispute is within the agent's reach. Option a follows the guide's
   "acknowledge frustration … escalating only if the customer reiterates their
   preference"; the guide also says to honor an explicit request at once
   (q-5B-01). The two are reconciled by making option a's first message a
   frustrated one with no request.
3. **q-5C-03 and l-5C-01 example 2.** Both calibrate per-field confidence on
   documents with known answers. The question is about spending 300 reviews a
   day on shipping manifests (calibration is one of two right moves); the
   example sets thresholds for purchase orders. Same principle, different
   task, but the right option restates the example's move.
4. **q-5C-05.** Options a (stratified sample) and c (plain random 1%) differ
   only in stratification. The guide names stratified sampling explicitly, and
   c's why explains the rare-type gap, but it is the closest call in the
   domain. Option b overlaps q-5C-03's contradictory-source idea.
5. **q-5A-03.** Option a follows the guide (key findings first, section
   headers); the prompting docs put long documents first and the question
   last, which a reader of the docs could see as a different rule. Option d
   (read the input twice) may be too weak a distractor.
6. l-5A-01 is 484 words with the examples closed (the D4 batch lesson is the
   same length); if it reads long, the last paragraph of current-docs notes is
   the first thing to cut.
7. Missions m-5A-01, m-5B-01 and m-5C-01 were not run end to end here.

## M18 Step 0 — master review done (2026-12-12)

The owner's master review of Domain 5 is complete. Every Domain 5 item is
now `reviewed: true`: 3 lessons (`l-5A-01`, `l-5B-01`, `l-5C-01`),
18 questions (`q-5A-01` … `q-5C-06`) and 3 missions (`m-5A-01`, `m-5B-01`,
`m-5C-01`). Any item changed later by the M18 blind audit goes back to
`reviewed: false` and is logged below.
