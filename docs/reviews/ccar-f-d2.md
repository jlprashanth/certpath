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
| Handle tool calls | [platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls) | `tool_result` field `is_error` ("Set to `true` if the tool failed or the call was invalid"); "Handling errors with is_error"; Claude may call the tool again, so limit retries. |
| MCP spec — Tools | `docs/specification/2025-11-25/server/tools.mdx` in the [modelcontextprotocol/modelcontextprotocol](https://github.com/modelcontextprotocol/modelcontextprotocol) repository (the source of modelcontextprotocol.io, which this session's network blocks; read through raw.githubusercontent.com) | Tools are "model-controlled"; "Error Handling": protocol errors (JSON-RPC) vs "Tool Execution Errors: Reported in tool results with `isError: true`" (API failures, input validation errors, business logic errors), which "contain actionable feedback that language models can use to self-correct and retry". No `errorCategory` or `isRetryable` field exists in the spec. |
| MCP spec — Resources | `docs/specification/2025-11-25/server/resources.mdx`, same repository | Resources "share data that provides context to language models, such as files, database schemas, or application-specific information"; "application-driven"; identified by URI. |
| Claude Code MCP | [code.claude.com/docs/en/mcp](https://code.claude.com/docs/en/mcp) | "MCP installation scopes": local (default, `~/.claude.json` under the project's path), project (`.mcp.json` at the project root, "Check `.mcp.json` into version control"), user (`~/.claude.json`, all projects); `claude mcp add … --scope project` / `--scope user`; `claude mcp list`, `claude mcp remove <name> --scope <scope>`; approval prompt for project servers; "Environment variable expansion in `.mcp.json`": `${VAR}` and `${VAR:-default}` in `command`, `args`, `env`, `url`, `headers`; unset variable → warning and unexpanded text; credential names such as `ANTHROPIC_API_KEY` read as empty in a remote server's `url` and `headers`. "Use MCP resources": `@server:protocol://resource/path` mentions; Claude Code provides tools to list and read resources. "Scale with MCP tool search": "Only tool names and server instructions load at session start". |
| SDK MCP | [code.claude.com/docs/en/agent-sdk/mcp](https://code.claude.com/docs/en/agent-sdk/mcp) | `.mcp.json` at the project root loads when the `project` setting source is on (the default); `"env": {"API_KEY": "${API_KEY}"}` in `.mcp.json`; tool names `mcp__<server>__<tool>`; tool search on by default. |
| SDK custom tools | [code.claude.com/docs/en/agent-sdk/custom-tools](https://code.claude.com/docs/en/agent-sdk/custom-tools) | Handler result `isError` (TypeScript) / `"is_error": True` (Python); "Return `isError: true` to compose the message instead of surfacing the raw exception"; `tools` (availability) vs `allowedTools` (permission). |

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

Lesson examples: QA `get_test_case` vs `get_test_run`; tool sets for a new
three-agent email-support pipeline, with a generic `http_get` narrowed to
`get_kb_article`; a release bot forced to call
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

### Skill 2B — MCP servers and structured errors (2.2, 2.4)

Lesson examples: QA `create_test_account` with a duplicate email (validation,
not retryable) and staging outages (transient); a community Jira server plus a
custom sign-off server in a committed `.mcp.json`; a database schema catalog
exposed as a resource (30 `describe_table` calls). Named in plainWords: an order-service timeout, a
malformed date, a final-sale item, `${GITHUB_TOKEN}`, Jira, a built-in tool
chosen over a better MCP tool, issue summaries / documentation trees / schemas.
Questions use a design-system server moved from `~/.claude.json`, an archive
search with no matches, ticket permissions and outages, a cross-repository
`find_references` tool, a choice of which report-library content to expose as
resources (no exploratory-call situation), and a review of five error designs
instead.

| Item | Covers | Scenario | Product statements and where they were checked |
|---|---|---|---|
| l-2B-01 | 2.2, 2.4 | — | `isError: true` for tool execution errors: MCP spec — Tools. `errorCategory`, `isRetryable`, human-readable description, the four error kinds, `retriable: false` with customer-friendly explanations, local recovery in subagents, empty results vs access failures: Guide 2.2 (the field names are the guide's convention for the error's content, not MCP spec fields; the lesson puts them in the error text). `is_error` spelling: Handle tool calls, SDK custom tools. Scopes, `--scope`, local as the default: Claude Code MCP. `${VAR}`, `${VAR:-default}`: Claude Code MCP. Discovery at connection time: Guide 2.4; tool search: Claude Code MCP. MCP tool descriptions vs Grep, community servers for standard integrations, resources for catalogs: Guide 2.4. Example 2's JSON is valid (content check); `<jira-mcp-package>` is a placeholder, not a package name. |
| q-2B-01 | 2.4 | 2 | Guide 2.4 (project `.mcp.json` for shared tooling, env var expansion for tokens). Project scope "Check `.mcp.json` into version control": Claude Code MCP. |
| q-2B-02 | 2.2 | 3 | Guide 2.2 (valid empty results vs access failures). Not sample Q8: nothing times out; the tool reports an error where it should report success. |
| q-2B-03 | 2.2 | 4 | Guide 2.2 (uniform errors block recovery; transient vs permission; retryable vs non-retryable metadata). |
| q-2B-04 | 2.4 | 4 | Guide 2.4 (enhance MCP tool descriptions so the agent doesn't prefer Grep over a more capable MCP tool). |
| q-2B-05 | 2.4 | 3 | Guide 2.4 and appendix ("resources for content catalogs, tools for actions"); MCP spec — Resources (resources share data such as files and schemas). Search, access requests and summaries are actions. |
| q-2B-06 | 2.2 | 1 | Guide 2.2 (errorCategory transient / permission, isRetryable, retriable: false with customer-friendly explanations for business rules, valid empty results, uniform errors). Refund window is made up. |
| m-2B-01 | 2.2, 2.4 | — | `tool_result` with `"is_error": true`: Handle tool calls. `.mcp.json` shape with `command`, `args`, `env`: SDK MCP, Claude Code MCP. `@modelcontextprotocol/server-filesystem` with an allowed directory: SDK MCP examples. Missing-variable warning in `claude mcp list`, approval of project servers, `/mcp`, `claude mcp add --scope user … -- <command>`, `claude mcp remove <name> --scope <scope>`: Claude Code MCP. Not run end to end in this session (no Claude Code login or API key here). |

### Skill 2C — Built-in tools (2.5)

Lesson examples: QA Grep for a button ID in test files (and why a Glob on
file names misses tests); an Edit that matches twice in `settings.yaml`
(`retries: 3` under two sections); Bash to check an installed version and run
tests. Named in plainWords: Grep for function names, error messages and
imports; `**/*.test.tsx`; Read + Write after a non-unique Edit;
incremental exploration from entry points; wrapper modules that re-export a
function under another name (stated as a principle, as the guide states it).
Questions use migration files, an expired-session message, identical fixture
records, a refund flow in a 2,000-file service, a deprecated function with two
aliases found by a CI job, and a review of five tool choices instead.

| Item | Covers | Scenario | Product statements and where they were checked |
|---|---|---|---|
| l-2C-01 | 2.5 | — | Tool roles: Guide 2.5 and [Tools reference](https://code.claude.com/docs/en/tools-reference) (table: Bash "Executes shell commands", Edit "Makes targeted edits", Glob "Finds files based on pattern matching", Grep "Searches for patterns in file contents", Read "Reads the contents of files", Write "Creates or overwrites files"). Grep output modes `files_with_matches` (default), `content`, `count`; `glob` and `type` filters: Tools reference, "Grep tool behavior". Glob patterns: Tools reference, "Glob patterns and results". Read returns line numbers and pages large files: "Read tool behavior". Edit `old_string` / `new_string`, "`old_string` must appear exactly once. When it appears more than once, Claude either supplies a longer string with enough surrounding context to pin down one occurrence, or sets `replace_all: true`": "Edit tool behavior". Read + Write fallback, incremental exploration, wrapper modules: Guide 2.5. Glob and Grep absent by default on macOS, Linux and WSL, restored by `--tools` / `--allowedTools` or SDK options: Tools reference, "Glob tool behavior"; [CLI reference](https://code.claude.com/docs/en/cli-reference) (`--tools`). Example 2's YAML and example 3's `pip show` are illustrative. |
| q-2C-01 | 2.5 | 4 | Guide 2.5 (Glob for naming patterns). "Read only reads files, not directories": Tools reference. |
| q-2C-02 | 2.5 | 2 | Guide 2.5 (Grep for locating error messages). |
| q-2C-03 | 2.5 | 4 | Guide 2.5 (Read + Write when Edit can't find unique anchor text). Uniqueness rule and `replace_all`: Tools reference. The stem makes the surrounding lines repeat too, so the docs' "longer `old_string`" option can't help and doesn't compete with the guide's answer; the right option's why names it. |
| q-2C-04 | 2.5 | 4 | Guide 2.5 (start with Grep for entry points, Read to follow imports, not all files up front). Large files are read in pages: Tools reference. |
| q-2C-05 | 2.5 | 5 | Guide 2.5 (trace usage across wrapper modules by listing exported names, then searching each). |
| q-2C-06 | 2.5 | 2 | Guide 2.5 (Read/Write for full files, Edit for targeted changes, Grep for content, Glob for paths). Write "creates a new file or overwrites an existing one": Tools reference. |
| m-2C-01 | 2.5 | — | `claude --tools "Read,Write,Edit,Bash,Grep,Glob"`: CLI reference. Default tool set without Glob/Grep on macOS and Linux: Tools reference. `Ctrl+O` transcript viewer: checked for m-1B-01. Edit uniqueness and `replace_all`: Tools reference. SDK `tools` option: SDK custom tools ("Configure allowed tools"). Not run end to end in this session (no Claude Code login or API key here). |

## Self-check against the lesson examples (M16)

After drafting, three questions were too close to an example in their own
skill, so the examples were replaced before commit:

- l-2A-01 example 2 was a 21-tool incident assistant split by role, like
  q-2A-05's 23-tool agent. It is now a three-agent email pipeline designed
  from scratch.
- l-2C-01 example 3 traced callers of `send_invoice` through a re-export, like
  q-2C-05. It is now a Bash example; wrapper modules stay as a principle in
  plainWords.
- q-2B-05 asked how to stop exploratory `search_library` calls, like l-2B-01's
  schema-catalog example. It now asks which content belongs in resources.

## Coverage

Task statement → questions: 2.1 → 4 (q-2A-01, 04, 05, 06) · 2.2 → 3 (q-2B-02,
03, 06) · 2.3 → 4 (q-2A-02, 03, 05, 06) · 2.4 → 3 (q-2B-01, 04, 05) · 2.5 → 6
(q-2C-01 to 06).

Scenario → questions: 1 Customer Support Resolution Agent × 2 · 2 Code
Generation with Claude Code × 3 · 3 Multi-Agent Research System × 3 · 4
Developer Productivity with Claude × 7 · 5 Claude Code for Continuous
Integration × 2 · 6 Structured Data Extraction × 1.

Per skill: 2 easy, 2 medium, 2 hard. "Select TWO" items with 5 options: 2A × 2,
2B × 4, 2C × 2; single-answer items have 4 options.

## Answer cues (from `node scripts/check-content.mjs`)

Correct answer is the longest option in 5 of 18 (28%). Odd one out 0 of 18.
Reason clause on 23% of right and 33% of wrong options (gap 10). Openers: "add"
0/7 right, "read" 2/7, "use" 1/6, "glob" 1/5, "grep" 1/5 against 33% overall
(all within 40 points).

## Where the guide and the current docs differ

| Topic | Guide | Current docs | How the items handle it |
|---|---|---|---|
| Forced tool use | `any` and `{"type": "tool", …}` guarantee a call (2.3). | The newest models (Fable 5.2, Mythos 5.2, Opus 5.5, Sonnet 5.5, Fable 5.1, Mythos 5.1) reject both with a 400 error; keep `auto` and say in the prompt when the tool applies, or use strict tools / structured outputs. | Same as l-4B-01: l-2A-01 teaches the guide's options plus one line on today's behavior; example 3's why and q-2A-03's right-option why say what to do on those models; q-2A-03's stem says the model supports forcing. |
| Splitting vs consolidating tools | Split generic tools into purpose-specific ones (2.1). | Also "Consolidate related operations into fewer tools" with an `action` parameter. | One line in l-2A-01; both remove look-alike tools. No question makes consolidation wrong. |
| MCP scopes | Project (`.mcp.json`) and user (`~/.claude.json`, personal/experimental). | Three scopes; local is the default for `claude mcp add` (also in `~/.claude.json`, one project only). | l-2B-01 teaches the two and adds local in one line; q-2B-01 starts from `~/.claude.json`, true for both local and user scope. |
| Tool discovery | All servers' tools discovered at connection and available at once (2.4). | Tool search (on by default) loads only names and server instructions at start. | One parenthetical line in l-2B-01; no question depends on it. |
| Error flag spelling and fields | `isError`; `errorCategory`, `isRetryable` / `retriable`. | MCP: `isError` only (plus content); API `tool_result` and the Python SDK: `is_error`. `errorCategory` and `isRetryable` are not spec fields. | l-2B-01 names both spellings and presents the guide's fields as what goes in the error's text. |
| Edit with non-unique text | Fall back to Read + Write. | Claude first supplies a longer `old_string` or sets `replace_all: true`; reads again before retrying. | l-2C-01 teaches the guide's fallback and names both lighter options; q-2C-03 is built so neither lighter option works. |
| Glob and Grep availability | Built-in tools (scenario 4 lists them). | On macOS, Linux and WSL, Claude Code's default tool set leaves them out and searches with `find` / `grep` through Bash; `--tools`, `--allowedTools` or SDK options restore them. | One paragraph in l-2C-01; m-2C-01 starts Claude Code with `--tools` and tells learners what they'll see without it. |

## Doubts for the reviewer

1. **q-2B-05 option c (search as a tool).** Firmly a tool by the guide
   ("tools for actions"), but MCP also has resource templates (URIs with
   parameters). No option is a by-ID read, which a template could serve.
2. **q-2B-01 and l-2B-01 example 2.** Both end with a committed `.mcp.json`
   and `${…}` tokens. The situations differ (moving a personal server to the
   team vs choosing community and custom servers), but the right moves overlap.
3. **q-2A-05 and l-2A-01 example 2.** Both split tools by role. The question
   fixes one overloaded agent and adds a description fix; the example designs a
   pipeline from scratch with a constrained tool.
4. **Error categories.** The guide's skill line lists `errorCategory` values
   transient / validation / permission, and its knowledge line names business
   errors as a fourth kind. No item writes `errorCategory: "business"`; the
   business-rule items use `isRetryable: false` plus a customer-friendly
   explanation and mention `retriable: false`.
5. **q-2C-05 vs plainWords.** plainWords states the wrapper-module rule as a
   principle (the guide's wording, paraphrased); q-2C-05 is the only worked
   case. Same handling as q-3C-01 in D3.
6. Missions m-2A-01, m-2B-01 and m-2C-01 were not run end to end here.

## M17 Step 0 — the retry flag's spelling and the master review (2026-12-12)

The owner's master review of Domain 2 is done.

| Item | Change | Why |
|---|---|---|
| l-2B-01, q-2B-06 (option b's why), m-2B-01 (step 7) | "(The guide also writes this as `retriable: false`.)" and the two similar notes now read: "(In one place the guide spells the flag `retriable`; it means the same as `isRetryable`.)" | The old wording could be read as "retriable" being a kind of error. Guide 2.2 uses `isRetryable` in its skill line and `retriable: false` once, in its knowledge line on business-rule errors; both name the same flag. |
| Every D2 lesson, question and mission | `reviewed: true`. | Master review done. |

Doubt 4 above still stands as a note: no item writes `errorCategory:
"business"`.
