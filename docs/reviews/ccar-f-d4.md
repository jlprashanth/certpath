# Review log — CCAR-F Domain 4 (Prompt Engineering & Structured Output)

Written on 2026-12-12 (milestone M15) by the session that wrote the content.
This is the **author's** verification log, not an independent review: every
item is `reviewed: false` until an independent session or the owner's master
review checks it.

## Sources

| Short name | Page | Used for |
|---|---|---|
| Guide | Exam guide v1.1: §5 scenarios, §6 Domain 4 task statements 4.1–4.6, §8 exercise 3, §9 sample questions 11 and 12, §17 appendix | Scope of every item. Downloaded from `officialGuideUrl` and read in full for this domain with `pdftotext -layout`. |
| Prompting | [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) | "Use examples effectively": examples are "one of the most reliable ways to steer Claude's output format, tone, and structure"; make them relevant, diverse and structured in `<example>` / `<examples>` tags; "Include 3–5 examples for best results". |
| Define tools | [Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools) | Tool definition fields `name`, `description`, `input_schema` (plus optional `input_examples`); "Forcing tool use"; the four `tool_choice` options `auto`, `any`, `tool`, `none`; with `any` or `tool` the response starts with a tool call and has no text before it; the table of models and settings that reject forced tool use. |
| How tool use works | [How tool use works](https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works) | Client tools need your loop (`stop_reason` `"tool_use"` → run → `tool_result`); server tools run a server-side loop. |
| Strict tool use | [Strict tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use) | `strict: true` "guarantees Claude's tool inputs match your JSON Schema"; "Without strict mode, Claude might return incompatible types (`\"2\"` instead of `2`) or omit required fields". |
| Structured outputs | [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs) | JSON outputs in `output_config.format` with `type: "json_schema"`; supported schema features (type arrays such as `["string", "null"]`, `enum`, `required`, `additionalProperties: false`); unsupported numeric and string constraints; "Invalid outputs": `refusal`, `max_tokens`, enum casing. |
| Batches | [Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing) | See skill 4C. |
| Stop reasons | [Stop reasons and fallback](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons) | `stop_reason` values used in examples. |
| Best practices (Claude Code) | [code.claude.com/docs/en/best-practices](https://code.claude.com/docs/en/best-practices) | See skill 4C. |

Pages were fetched as Markdown (`<page>.md`) on 2026-12-12.

## Guide samples not reused

Sample Q11 (real-time calls for a blocking pre-merge check, batch for an
overnight technical-debt report) and Q12 (a 14-file pull request split into
per-file and cross-file passes) are in this domain. No item uses their
situations or wording:

- Batch items use a failed overnight batch of research papers, a choice of
  workloads that names no pre-merge check, and a submission schedule for a
  36-hour deadline.
- Multi-pass items use a four-file field change (lesson) and a 90-page loan
  file (question). No item reviews a large pull request, and no option offers
  a bigger context window or a majority vote over repeated runs.

## Items

### Skill 4A — Explicit criteria and few-shot examples (4.1, 4.2)

Lesson examples: QA coverage gaps (untested branch vs log-only helper);
severity levels with a code example each; pausing a noisy performance
category. Named in plainWords: the guide's comment-accuracy criterion, report
and skip categories, output format, ambiguous cases, acceptable vs genuine
patterns, varied document layouts. No question reuses these situations.

| Item | Covers | Scenario | Product statements and where they were checked |
|---|---|---|---|
| l-4A-01 | 4.1, 4.2 | — | Explicit criteria vs "be conservative"/"high-confidence"; report/skip categories; false positives erode trust; pause a noisy category; severity with code examples: Guide 4.1. Few-shot for format, ambiguous cases with reasoning, acceptable vs genuine patterns, varied document structures, generalization: Guide 4.2. "2–4 targeted" is the guide's figure (4.2 skills); "3–5" is the Prompting page's tip; both are attributed. |
| q-4A-01 | 4.1 | 5 | Guide 4.1 (categorical criteria over confidence-based filtering). |
| q-4A-02 | 4.2 | 4 | Guide 4.2 (few-shot as the most effective technique when detailed instructions give inconsistent output); Prompting ("Diverse … so Claude doesn't pick up unintended patterns"). |
| q-4A-03 | 4.2 | 6 | Guide 4.2 (examples for varied formats address empty/null extraction of required fields; reduce hallucination in extraction). The null example: Guide 4.3 (nullable fields prevent fabrication). |
| q-4A-04 | 4.1 | 6 | Guide 4.1 (high false-positive categories undermine confidence in accurate ones; temporarily disable them while improving prompts). |
| q-4A-05 | 4.1, 4.2 | 5 | Guide 4.1 (explicit criteria); Guide 4.2 (examples distinguishing acceptable patterns from genuine issues, with reasoning). |
| q-4A-06 | 4.2 | 3 | Guide 4.2 (examples showing reasoning let the model generalize to novel patterns rather than match pre-specified cases). |
| m-4A-01 | 4.1, 4.2 | — | `<example>` / `<examples>` tags: Prompting. Request body uses `model`, `max_tokens`, `system`, `messages` (Messages API). Not run end to end in this session (no API key here). |

### Skill 4B — Structured output and validation loops (4.3, 4.4)

Lesson examples: QA test cases into automation steps (one retry that works,
one that can't); an invoice schema with nullable fields, "unclear"/"other",
two totals and `conflict_detected`; forcing `extract_metadata` before
enrichment. Named in plainWords: an `extract_invoice` reply, `any` for an
unknown document type, line items that don't add up, a value in the wrong
field, a figure in a file that wasn't sent, date and duration normalization,
`detected_pattern`. Questions use a CRM case summary, leases, insurance
uploads, purchase agreements, hotel contracts and review findings instead.

| Item | Covers | Scenario | Product statements and where they were checked |
|---|---|---|---|
| l-4B-01 | 4.3, 4.4 | — | Tool definition fields `name`, `description`, `input_schema`: Define tools. Reply shape (`stop_reason` `"tool_use"`, `tool_use` block with `id`, `name`, `input`): How tool use works, Define tools. `tool_choice` `auto` / `any` / `tool` / `none` and their meaning: Define tools ("there are four possible options"). The guide's uses of `any` and the forced `extract_metadata` call: Guide 4.3. Current rejection of `any` and `tool` by Fable 5.2, Mythos 5.2, Opus 5.5, Sonnet 5.5, Fable 5.1, Mythos 5.1, and the suggested replacements (`auto` with strict tools, or structured outputs): Define tools ("Forcing tool use" table). `strict: true` guarantees types and required fields: Strict tool use. `output_config.format`: Structured outputs. Nullable via a type array: Structured outputs ("Parameters with union types … `\"type\": [\"string\", \"null\"]`"). Semantic vs syntax errors, nullable fields, "unclear" and "other" + detail, normalization rules in the prompt, retry with document + failed extraction + error, limits of retry, `detected_pattern`, `calculated_total` / `stated_total`, `conflict_detected`: Guide 4.3, 4.4. Example 2's tool definition is valid JSON (checked by the content check). |
| q-4B-01 | 4.3 | 1 | Guide 4.3 (tool use with JSON schemas eliminates JSON syntax errors). Why of the right option names the current alternatives: Strict tool use, Structured outputs. |
| q-4B-02 | 4.3 | 6 | Guide 4.3 (nullable fields prevent fabrication; "unclear" for ambiguous cases). |
| q-4B-03 | 4.3 | 6 | Guide 4.3 (`any` when several extraction schemas exist and the type is unknown); Define tools (`auto` lets Claude answer without a tool; `none` prevents tool use). |
| q-4B-04 | 4.4 | 6 | Guide 4.4 (retries work for format mismatches and structural errors; fail when information is absent or only in a document not provided). Option e (a self-contradicting source): Guide 4.4 (`conflict_detected` for inconsistent source data). |
| q-4B-05 | 4.3, 4.4 | 6 | Guide 4.3 (schemas don't prevent semantic errors); Guide 4.4 (semantic validation, retry with specific errors, `conflict_detected`). Strict mode covers types and required fields only: Strict tool use. `format: "date"` is a supported string format: Structured outputs. |
| q-4B-06 | 4.4 | 5 | Guide 4.4 (`detected_pattern` to analyze dismissal patterns). |
| m-4B-01 | 4.3, 4.4 | — | With `any` or `tool`, no text before the `tool_use` block: Define tools. Models that reject forced tool use: Define tools. `--output-format json`, `--json-schema`, `structured_output`: Claude Code headless and CLI reference pages (see the D3 log). Not run end to end in this session (no API key or Claude Code login here). |

### Skill 4C — Batch processing and multi-pass review (4.5, 4.6)

Lesson examples: QA tests reviewed in a fresh session; nightly transcript
summaries with `custom_id` after a 50-item sample run; one new field reviewed
across four files. Named in plainWords: overnight reports, weekly audits,
nightly test generation, a merge-blocking check, the guide's 4-hour/30-hour
example. Questions use research papers, docstrings and a deprecated-API scan,
customs declarations (8 hours / 36 hours), generated data-access classes, a
loan file and CI finding routing instead.

| Item | Covers | Scenario | Product statements and where they were checked |
|---|---|---|---|
| l-4C-01 | 4.5, 4.6 | — | Request shape `custom_id` + `params`; `processing_status` `in_progress` → `ended`; results in any order, match by `custom_id`; result types `succeeded`, `errored`, `canceled`, `expired`: Batches ("Prepare and create your batch", "Tracking your batch", "Retrieving batch results", "Batch results might not match input order"). **Figures:** "All usage is charged at 50 percent of the standard API prices" (Batches, "Pricing"); "most batches completing within 1 hour … Batches expire if processing does not complete within 24 hours" (Batches, "Batch limitations"). The guide gives the same 50% and "up to 24-hour processing window, no guaranteed latency SLA" (4.5). Fit and misfit workloads, SLA arithmetic and the 4-hour/30-hour example, no multi-turn tool calling, resubmitting failures by `custom_id`, sample-set refinement: Guide 4.5. "Server tools … work in batch requests": Batches ("Server tools and the agentic loop"). That a client-tool call ends the request with `"tool_use"` follows from How tool use works (client tools need your loop); the Batches page doesn't state it in those words. Self-review limits, independent instances over self-review or extended thinking, per-file + integration passes, verification passes with per-finding confidence: Guide 4.6. Example 2's two JSON blocks are valid (content check). Example 1 matches Best practices (Claude Code): "A fresh reviewer does help, because it hasn't seen your reasoning". |
| q-4C-01 | 4.5 | 3 | Guide 4.5 (resubmit only failed documents by `custom_id`, chunking documents that exceeded context limits). `errored` / `expired` result types; "Request body must be fixed before re-sending" for `invalid_request_error`: Batches (results example). `max_tokens` limits output: Messages API. |
| q-4C-02 | 4.5 | 5 | Guide 4.5 (batch for non-blocking, latency-tolerant work; no multi-turn tool calling within a request). "most batches completing within 1 hour": Batches. Not the sample Q11 situation (no pre-merge check, no technical-debt report). |
| q-4C-03 | 4.5 | 6 | Guide 4.5 (submission frequency from SLA constraints with a 24-hour window). Numbers differ from the guide's 4 h / 30 h example. |
| q-4C-04 | 4.6 | 4 | Guide 4.6 (self-review retains reasoning context; independent instances beat self-review instructions and extended thinking). |
| q-4C-05 | 4.6 | 6 | Guide 4.6 (split large reviews into focused local passes plus integration passes, against attention dilution and contradictory findings), applied to a multi-document loan file rather than a pull request. |
| q-4C-06 | 4.6 | 5 | Guide 4.6 (verification passes with self-reported confidence per finding for calibrated routing; independent instances). Calibrating the threshold on findings people already judged: Guide 5.5 (calibration with labeled validation sets). |
| m-4C-01 | 4.5, 4.6 | — | Create body, batch object (`processing_status`, `request_counts` with `processing`, `succeeded`, `errored`, `canceled`, `expired`), `.jsonl` results and the `errored` shape (`error.error.type` `invalid_request_error`): Batches; [Retrieve batch results](https://platform.claude.com/docs/en/api/messages/batches/results). `/code-review` "reviews the diff in a fresh subagent that hasn't seen your conversation": Best practices (Claude Code). Not run end to end in this session (no API key or Claude Code login here). |

## Coverage

Task statement → questions: 4.1 → 3 (q-4A-01, 04, 05) · 4.2 → 4 (q-4A-02,
03, 05, 06) · 4.3 → 4 (q-4B-01, 02, 03, 05) · 4.4 → 3 (q-4B-04, 05, 06) ·
4.5 → 3 (q-4C-01, 02, 03) · 4.6 → 3 (q-4C-04, 05, 06).

Scenario → questions: 1 Customer Support Resolution Agent × 1 · 3 Multi-Agent
Research System × 2 · 4 Developer Productivity with Claude × 2 · 5 Claude Code
for Continuous Integration × 5 · 6 Structured Data Extraction × 8. (Scenario 2
has no Domain 4 angle the guide names, so none is set there.)

Per skill: 2 easy, 2 medium, 2 hard; 4A and 4C have 2 "Select TWO" items with
5 options, 4B has 3; single-answer items have 4 options.

## Where the guide and the current docs differ

| Topic | Guide | Current docs | How the items handle it |
|---|---|---|---|
| Forced tool use | `tool_choice` `"any"` and `{"type": "tool", "name": …}` guarantee a call (4.3). | The newest models (Fable 5.2, Mythos 5.2, Opus 5.5, Sonnet 5.5, Fable 5.1, Mythos 5.1) reject both with a 400 error; use `auto` with `strict: true` tools, or structured outputs. | l-4B-01 teaches the guide's options and adds one line on today's behavior; the architect example's why says how to keep the order on those models; q-4B-03's right-option why and m-4B-01 mention it. |
| `tool_choice` values | Three: auto, any, forced tool. | Four: adds `none`. | l-4B-01 names `none` in one line; q-4B-03 uses it as a wrong option. |
| Structured output | Tool use with a JSON schema is the most reliable way; strict mode removes syntax errors. | JSON outputs (`output_config.format`) for the reply, `strict: true` for tool inputs; without strict, tool inputs can have wrong types or miss required fields. | l-4B-01 says tool use removes syntax errors and `strict: true` also guarantees types and required fields; q-4B-01's why names both current features. |
| Batch and tools | No multi-turn tool calling within a single request. | Tool use and multi-turn conversations can be batched; server tools run a server-side loop inside a batch request. | l-4C-01 teaches the guide's rule for your own (client) tools and adds one line on server tools; q-4C-02 option d is a client-tool loop. |
| Batch timing | Up to 24 hours, no guaranteed latency SLA. | Most batches finish within an hour; requests not processed within 24 hours expire. | Both are in l-4C-01 with the docs cited; q-4C-02's why uses "most batches finish within an hour, but nothing guarantees it". |
| Few-shot count | "2-4 targeted few-shot examples" (4.2). | "Include 3–5 examples for best results". | l-4A-01 gives both, attributed; no question depends on a number. |

## Doubts for the reviewer

1. **q-4B-03 and the forced-tool items.** Right by the guide, but on the
   newest models `any` returns an error. A learner who builds with today's
   models may hesitate. The why says so.
2. **q-4C-06.** The guide's skill is a "verification pass where the model
   self-reports confidence"; it doesn't say the pass must run in a separate
   instance. The right option adds "in a fresh instance", and option d (same
   session) is wrong because of 4.6's self-review point. A reviewer may judge
   d too close.
3. **q-4C-05.** Applies the per-file plus integration pattern to a loan file's
   documents instead of code files, to stay clear of sample Q12. The guide
   states the pattern for code review.
4. **q-4B-04.** Its wrong options are failure cases rather than "moves"; they
   are still plausible picks, but the format differs from the other items.
5. **l-4C-01, batches and client tools.** The statement that a client-tool
   call ends a batch request with `"tool_use"` is an inference from how tool
   use works, not a sentence in the Batches page.

## M16 Step 0 — q-4C-06 and the master review (2026-12-12)

The owner's master review of Domain 4 is done.

| Item | Change | Why |
|---|---|---|
| q-4C-06 | Right option is now the guide's pattern: a verification pass that reports a confidence for each finding, the cutoff checked against findings people have already judged, low-confidence findings queued for a person. "In a fresh instance" is gone. Option d (the same session rates each of its own findings) is replaced by one overall confidence score for the whole run, which can't separate solid findings from doubtful ones. Takeaway rewritten to match. `reviewed: false`. | On the exam, "the model reports a confidence for each finding" may be the right answer (Guide 4.6: "verification passes where the model self-reports confidence alongside each finding to enable calibrated review routing"), so the item must not teach against a same-session confidence rating. Calibrating on findings people already judged: Guide 5.5 / appendix ("calibration with labeled validation sets"). Doubt 2 above is resolved by this change. |
| Every other D4 lesson, question and mission | `reviewed: true`. | Master review done. |

l-4C-01 already says "A verification pass can also report its confidence for
each finding, so doubtful ones go to a person", which matches the guide; no
change.

## M17 Step 0 — q-4C-06 reviewed (2026-12-12)

| Item | Change | Why |
|---|---|---|
| q-4C-06 | `reviewed: true`; no text change. | The owner's master review checked the M16 rewrite against Guide 4.6 and 5.5. Every D4 item is now reviewed. |
