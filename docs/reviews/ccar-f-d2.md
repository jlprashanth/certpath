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

### Skill 2B — MCP servers and structured errors (2.2, 2.4)

Lesson examples: QA `create_test_account` with a duplicate email (validation,
not retryable) and staging outages (transient); a community Jira server plus a
custom sign-off server in a committed `.mcp.json`; a database schema catalog
exposed as a resource. Named in plainWords: an order-service timeout, a
malformed date, a final-sale item, `${GITHUB_TOKEN}`, Jira, a built-in tool
chosen over a better MCP tool, issue summaries / documentation trees / schemas.
Questions use a design-system server moved from `~/.claude.json`, an archive
search with no matches, ticket permissions and outages, a cross-repository
`find_references` tool, a report-library catalog, and a review of five error
designs instead.

| Item | Covers | Scenario | Product statements and where they were checked |
|---|---|---|---|
| l-2B-01 | 2.2, 2.4 | — | `isError: true` for tool execution errors: MCP spec — Tools. `errorCategory`, `isRetryable`, human-readable description, the four error kinds, `retriable: false` with customer-friendly explanations, local recovery in subagents, empty results vs access failures: Guide 2.2 (the field names are the guide's convention for the error's content, not MCP spec fields; the lesson puts them in the error text). `is_error` spelling: Handle tool calls, SDK custom tools. Scopes, `--scope`, local as the default: Claude Code MCP. `${VAR}`, `${VAR:-default}`: Claude Code MCP. Discovery at connection time: Guide 2.4; tool search: Claude Code MCP. MCP tool descriptions vs Grep, community servers for standard integrations, resources for catalogs: Guide 2.4. Example 2's JSON is valid (content check); `<jira-mcp-package>` is a placeholder, not a package name. |
| q-2B-01 | 2.4 | 2 | Guide 2.4 (project `.mcp.json` for shared tooling, env var expansion for tokens). Project scope "Check `.mcp.json` into version control": Claude Code MCP. |
| q-2B-02 | 2.2 | 3 | Guide 2.2 (valid empty results vs access failures). Not sample Q8: nothing times out; the tool reports an error where it should report success. |
| q-2B-03 | 2.2 | 4 | Guide 2.2 (uniform errors block recovery; transient vs permission; retryable vs non-retryable metadata). |
| q-2B-04 | 2.4 | 4 | Guide 2.4 (enhance MCP tool descriptions so the agent doesn't prefer Grep over a more capable MCP tool). |
| q-2B-05 | 2.4 | 3 | Guide 2.4 and appendix ("resources for content catalogs, tools for actions"). Option b (a catalog tool) is wrong by the guide's pattern; its why says so. |
| q-2B-06 | 2.2 | 1 | Guide 2.2 (errorCategory transient / permission, isRetryable, retriable: false with customer-friendly explanations for business rules, valid empty results, uniform errors). Refund window is made up. |
| m-2B-01 | 2.2, 2.4 | — | `tool_result` with `"is_error": true`: Handle tool calls. `.mcp.json` shape with `command`, `args`, `env`: SDK MCP, Claude Code MCP. `@modelcontextprotocol/server-filesystem` with an allowed directory: SDK MCP examples. Missing-variable warning in `claude mcp list`, approval of project servers, `/mcp`, `claude mcp add --scope user … -- <command>`, `claude mcp remove <name> --scope <scope>`: Claude Code MCP. Not run end to end in this session (no Claude Code login or API key here). |
