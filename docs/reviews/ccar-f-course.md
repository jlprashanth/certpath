# CCAR-F course setup — how each fact was checked

Written on 2026-12-12 (milestone M13) by the session that set up the course.

**Source:** *Claude Certified Architect – Foundations Exam Guide*, version 1.1,
"Effective November 2026", exam code CCAR-F. Downloaded from the
`officialGuideUrl` in `content/ccar-f/course.json` (8 pages, PDF) and read in
full: sections 1–18, including the 6 scenarios (section 5), all 30 task
statements (section 6), the 4 preparation exercises (section 8) and the 12
sample questions (section 9). Text was extracted with `pdftotext -layout`
and every fact below was read off that text.

## Exam facts (`exam` in course.json)

| Field | Value | Where in the guide | Note |
|---|---|---|---|
| `items.total` | 60 | §3 "Number of items: 60" | The guide gives no scored/unscored split, so `scored`/`unscored` are left out (the app then shows just "60"). |
| `itemTypes`, `format` | multiple choice and multiple response; each item says how many to select | §3 "Item format" | Confirms the known trap: not single-answer only. |
| `itemsNote` | 4 of 6 scenarios, picked at random | §3 "Exam structure: 4 scenarios drawn from a bank of 6"; §5 | |
| `timeMinutes` | 120 | §3 "Time limit" | |
| `passMark` | 720 on 100–1,000 | §3 "Passing score"; §10 | Scaled, criterion-referenced. |
| `fee` | 125 USD | §3 "Exam fee: $125 USD" | Confirms the known trap ($125, not $99). §11 notes the price "reflects any partner discount". |
| `delivery` | Pearson VUE, online proctored or test center | §3 "Delivery"; §11 | |
| `validityMonths` | 12 | §3; §15 | §15: on-time renewal is a free, non-proctored assessment. |
| `scoreReport` | pass/fail, scaled score, % correct per domain | §3 "Result reporting"; §10 | Domain percentages don't decide pass/fail. |
| `prerequisites` | none listed; about 6 months of hands-on experience expected | §2 "typically has 6+ months of practical experience" | The guide states no formal prerequisite; the 6 months is a description of the ideal candidate, so the text says "expects", not "requires". |
| `intendedCandidate` | solution architect building production apps with Claude | §2 | |
| `guideVersion` | 1.1 | cover; §18 | |
| `guideEffectiveDate` | `2026-11` | cover "Effective November 2026"; §18 "November 2026" | The guide names a month, not a day. We store `YYYY-MM` rather than invent a day; the check and the app now accept a month-only date. |

## Domains and weights

| Domain | Weight | Guide |
|---|---|---|
| d1 Agentic Architecture & Orchestration | 27% | §4 |
| d2 Tool Design & MCP Integration | 18% | §4 |
| d3 Claude Code Configuration & Workflows | 20% | §4 |
| d4 Prompt Engineering & Structured Output | 20% | §4 |
| d5 Context Management & Reliability | 15% | §4 |

Total 100%. Domain titles are copied exactly so learners can match them to
their score report.

## Scenarios

The six scenario **titles** are the guide's (§5) so a learner can recognize
them on exam day. The **summaries** are our own paraphrase. The named MCP tools
in scenario 1 (`get_customer`, `lookup_order`, `process_refund`,
`escalate_to_human`), the 80%+ first-contact goal, and the built-in tools in
scenario 4 (Read, Write, Bash, Grep, Glob) are copied as stable names.
`primaryDomains` lists each scenario's "Primary domains" line in the guide's
order.

## Task statements

All 30 (1.1–1.7, 2.1–2.5, 3.1–3.6, 4.1–4.6, 5.1–5.6) come from §6. Ids are the
guide's numbers. Titles are short paraphrases, not the guide's full wording.

## Skills (our grouping)

15 skills, 3 per domain, each covering 1–3 task statements. Skill ids use a
letter (`1A`, `1B`, `1C` …) instead of `1.1`, `1.2` …, because the guide's task
statements already use `1.1`–`5.6` and a skill numbered `1.3` that covers task
statements 1.4, 1.5 and 1.7 would mislead anyone cross-checking against the
guide. Item ids follow: `l-1A-01`, `q-1A-01`, `m-1A-01`.

| Skill | Covers | Why grouped |
|---|---|---|
| 1A Agentic loops and task decomposition | 1.1, 1.6 | Both are about how one agent's work is sequenced: model-driven loop vs fixed chain vs adaptive plan. |
| 1B Coordinator–subagent orchestration and context passing | 1.2, 1.3 | 1.3 is the mechanics (Task tool, AgentDefinition, prompts) of the pattern in 1.2. |
| 1C Enforcement, hooks, handoffs and session state | 1.4, 1.5, 1.7 | 1.4 and 1.5 are one idea (deterministic code over probabilistic prompts); 1.7 sits here as the third "control the run" topic. |
| 2A Tool interfaces, distribution and tool_choice | 2.1, 2.3 | |
| 2B MCP servers and structured errors | 2.2, 2.4 | |
| 2C Built-in tools | 2.5 | |
| 3A CLAUDE.md hierarchy and path-specific rules | 3.1, 3.3 | |
| 3B Commands, skills and CI | 3.2, 3.6 | |
| 3C Plan mode and iterative refinement | 3.4, 3.5 | |
| 4A Explicit criteria and few-shot examples | 4.1, 4.2 | |
| 4B Structured output and validation loops | 4.3, 4.4 | |
| 4C Batch processing and multi-pass review | 4.5, 4.6 | |
| 5A Conversation context and large codebases | 5.1, 5.4 | |
| 5B Escalation and error propagation | 5.2, 5.3 | |
| 5C Human review, confidence and provenance | 5.5, 5.6 | |

This is the grouping proposed for M13, unchanged: nothing in the guide's
wording fit better elsewhere. One overlap to know about: 1.6 and 4.6 both
describe per-file passes plus a cross-file integration pass. 1A teaches it as a
decomposition choice; 4C will teach it as review architecture.

## Known traps from earlier CCA-F material — checked against the guide

| Trap | Guide says | Result |
|---|---|---|
| Item types | "Multiple-choice and multiple-response items" (§3) | Confirmed; stored in `itemTypes` and `format`. |
| Fee | "$125 USD" (§3) | Confirmed. |
| `paths:` not `globs:` in `.claude/rules/` | "YAML frontmatter paths fields containing glob patterns", e.g. `paths: ["terraform/**/*"]` (§6, 3.3; §8 exercise 2) | Confirmed for D3; recheck against code.claude.com when D3 is built. |
| Structured MCP error fields | 2.2 names `isError`, `errorCategory` (transient / validation / permission), `isRetryable`, and `retriable: false` for business-rule violations; it lists four error kinds: transient, validation, business, permission | For D2: use only these names. Note the guide spells it both `isRetryable` and `retriable`. |
| Escalation | 5.2: explicit criteria; sentiment and self-reported confidence are "unreliable proxies" | Confirmed for D5. |
| Few-shot count | 4.2 says "2-4 targeted few-shot examples"; 3.5 says "2-3 concrete input/output examples" | The guide does state ranges, so D3/D4 may quote them, citing the task statement. |
| Batch figures | 4.5 and the appendix: "50% cost savings, up to 24-hour processing window, no guaranteed latency SLA" | Published figures: D4 must cite the Batch docs too and add them to the watch list. |
