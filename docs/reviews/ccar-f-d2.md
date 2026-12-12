# Review log — CCAR-F Domain 2 (Tool Design & MCP Integration)

Written on 2026-12-12 (milestone M16) by the session that wrote the content.
This is the **author's** verification log, not an independent review: every
item is `reviewed: false` until an independent session or the owner's master
review checks it.

## Sources

| Short name | Page | Used for |
|---|---|---|
| Guide | Exam guide v1.1: §5 scenarios, §6 Domain 2 task statements 2.1–2.5, §7–8 preparation and exercises 1, 2 and 4, §9 sample questions 2 and 9, §17 appendix | Scope of every item. Downloaded from `officialGuideUrl` and read with `pdftotext -layout`. |
| Define tools | [platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools) | "Best practices for tool definitions": "Provide extremely detailed descriptions. This is by far the most important factor in tool performance"; what a description should say (what, when and when not, parameters, caveats); "Aim for at least 3–4 sentences"; "Consolidate related operations into fewer tools" with an `action` parameter; namespacing. "Forcing tool use": `auto`, `any`, `tool`, `none`; the table of models and settings that reject `any` and `tool` (Claude Fable 5.2, Mythos 5.2, Opus 5.5, Sonnet 5.5, Fable 5.1, Mythos 5.1: 400 error), with `auto` + strict tools or structured outputs instead; "Prompting still influences which tool `auto` picks". |
| What's new in Opus 5.5 | [platform.claude.com/docs/en/models/opus-5-5/whats-new-opus-5-5](https://platform.claude.com/docs/en/models/opus-5-5/whats-new-opus-5-5) | "Forced tool use returns an error"; "To make the model call a tool rather than reply in text, say in the prompt when the tool applies." |

Pages were fetched as Markdown (`<page>.md`) on 2026-12-12. More sources are
added under each skill below.

## Guide samples not reused

Sample Q2 (the agent calls `get_customer` for order questions; both tools have
minimal descriptions; fix the descriptions) and Q9 (the synthesis agent gets a
scoped `verify_fact` tool for simple fact checks) are in this domain. No item
uses their situations or wording:

- Description items use `search_news` / `search_journals` in the research
  system, a keyword rule that sends billing questions to `process_refund`, and
  `get_build` / `get_build_log`. No item has the agent confuse `get_customer`
  and `lookup_order`, and no option offers a routing classifier, a merged
  `lookup_entity` tool or 5–8 few-shot examples.
- Tool-distribution items use a boilerplate subagent holding ops tools, a
  23-tool developer agent and a CI job with a generic `github_api` tool. No
  item gives a synthesis agent a fact-checking tool or weighs a cross-role tool
  against round trips through the coordinator.

## Items

### Skill 2A — Tool interfaces, distribution and tool_choice (2.1, 2.3)

Lesson examples: QA `get_test_case` vs `get_test_run`; an incident assistant
with 21 tools split into investigator and writer roles, with `run_query`
narrowed to `get_error_counts`; a release bot forced to call
`add_to_changelog` or `skip_commit` with `any`. Named in plainWords: the
guide's `analyze_content` / `analyze_document`, `extract_web_results`, the
three-way split of `analyze_document`, a keyword rule for `generate_report`,
18 vs 4–5 tools, a synthesis agent running web searches, `fetch_url` →
`load_document`. No question reuses these situations.

| Item | Covers | Scenario | Product statements and where they were checked |
|---|---|---|---|
| l-2A-01 | 2.1, 2.3 | — | Descriptions as the main selection signal; input formats, example queries, edge cases, boundaries; `analyze_content` / `analyze_document`, renaming to `extract_web_results`, splitting into `extract_data_points`, `summarize_content`, `verify_claim_against_source`; keyword-sensitive system prompts: Guide 2.1. "At least 3–4 sentences" and "Consolidate related operations into fewer tools": Define tools. 18 vs 4–5 tools, out-of-role misuse, scoped and cross-role tools, `fetch_url` → `load_document`, forced first call then follow-up turns, `any`: Guide 2.3. `tool_choice` values, `none`, and the models that reject `any` and `tool`: Define tools. "Say in the prompt when the tool applies": What's new in Opus 5.5. Example 1's JSON is valid (content check). Example 3 uses the Python SDK call shape already used in l-4B-01. |
| q-2A-01 | 2.1 | 3 | Guide 2.1 (descriptions differentiate similar tools; keyword-sensitive instructions create unintended associations). |
| q-2A-02 | 2.3 | 4 | Guide 2.3 (agents with tools outside their specialization misuse them; restrict each subagent's tool set). |
| q-2A-03 | 2.3 | 6 | Guide 2.3 (forced selection makes a specific tool run first, subsequent steps in follow-up turns). `any` doesn't pick the tool: Define tools. The why's note on models that reject forcing matches l-4B-01. |
| q-2A-04 | 2.1 | 1 | Guide 2.1 (review system prompts for keyword-sensitive instructions that override tool descriptions; descriptions with boundaries). `process_refund` is a scenario 1 tool; the misrouting is to a non-refund billing question, not `get_customer` vs `lookup_order`. |
| q-2A-05 | 2.3, 2.1 | 4 | Guide 2.3 (too many tools degrade selection; scoped access by role); Guide 2.1 (differentiating near-identical tools). |
| q-2A-06 | 2.3, 2.1 | 5 | Guide 2.3 (replace generic tools with constrained alternatives); Guide 2.1 (purpose-specific tools with defined input/output contracts). Closing a pull request is a PATCH on the pull request in GitHub's REST API, which option b's why relies on. |
| m-2A-01 | 2.1, 2.3 | — | Description and `tool_choice` steps: Define tools. `.claude/agents/*.md` with `name`, `description`, `tools`: the format already checked for m-1B-01 (Claude Code subagents). `Ctrl+O` transcript viewer: checked for m-1B-01. Not run end to end in this session (no API key or Claude Code login here). |
