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
