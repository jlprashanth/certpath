# CCAR-F watch list — facts that could change

Started on 2026-12-12 (milestone M13, Domain 1). Every line is a fact about
the Claude API, Agent SDK, Claude Code or MCP that a CCAR-F item relies on,
with the items that depend on it. When a source page changes, check the
listed items and set any changed item back to `reviewed: false`. Add lines as
D2–D5 are built.

**High** = renamed recently, version-dependent, or the docs and the guide
differ; **Med** = an option, flag or field name that could change; **Low** =
stable API behavior.

## Exam guide — v1.1, "Effective November 2026"

- **Med.** 60 items; multiple choice and multiple response; 4 of 6 scenarios;
  120 minutes; 720 on 100–1,000; $125; 12 months; Pearson VUE. Recheck when a
  new guide version appears. — `content/ccar-f/course.json`,
  `docs/reviews/ccar-f-course.md`
- **Med.** The guide gives the effective date as a month only; stored as
  `2026-11`. — course.json

## Subagents — [SDK subagents](https://code.claude.com/docs/en/agent-sdk/subagents), [Claude Code subagents](https://code.claude.com/docs/en/sub-agents)

- **High — guide and docs differ.** The spawning tool is "Task" in the guide;
  the docs renamed it Agent in Claude Code 2.1.63, keep `"Task"` as an alias,
  and show `"Agent"` in `tool_use` blocks and `"Task"` in the init tools list.
  — l-1B-01, q-1B-02, q-1B-06, m-1B-01
- **High.** Subagents spawned by the main agent run in the background by
  default (`status: "async_launched"`), unless Claude waits or the definition
  sets `background`. — q-1B-06 (doesn't depend on it), l-1B-01
- **Med.** `AgentDefinition`: `description` and `prompt` required; `tools`
  optional (inherits all subagent tools if omitted). — l-1B-01, q-1B-02
- **Low.** A non-fork subagent gets its own system prompt, the prompt it was
  passed, project CLAUDE.md and tool definitions; not the parent's history,
  tool results or system prompt. — l-1B-01, q-1B-01, q-1B-05, m-1B-01
- **Med.** `.claude/agents/*.md` frontmatter: `name`, `description`, `tools`
  (comma list). — m-1B-01

## Hooks — [SDK hooks](https://code.claude.com/docs/en/agent-sdk/hooks), [Hooks reference](https://code.claude.com/docs/en/hooks)

- **High.** `PostToolUse` replaces output with `updatedToolOutput` (built-in
  and MCP tools); the older `updatedMCPToolOutput` is MCP-only. — l-1C-01,
  q-1C-06
- **Med.** `PreToolUse` output: `hookSpecificOutput.permissionDecision`
  (`allow`, `deny`, `ask`, `defer`) and `permissionDecisionReason`. — l-1C-01,
  q-1C-01, q-1C-03, m-1C-01
- **Med.** Python `HookMatcher(matcher=…, hooks=[…])`; callback
  `(input_data, tool_use_id, context)`. — l-1C-01
- **Med.** Settings shape for command hooks and JSON on stdin. — m-1C-01
- **Low.** MCP tool names follow `mcp__<server>__<tool>`. — l-1C-01

## Sessions — [Claude Code sessions](https://code.claude.com/docs/en/sessions), [CLI reference](https://code.claude.com/docs/en/cli-reference), [SDK sessions](https://code.claude.com/docs/en/agent-sdk/sessions)

- **Med.** `claude -n <name>` / `/rename`; `claude --resume <name>`;
  `--fork-session` with `--resume` or `--continue`. — l-1C-01, q-1C-04,
  m-1C-01
- **Med.** SDK options `resume=<session_id>` and `fork_session=True`. —
  l-1C-01
- **Low.** A fork branches conversation history, not files. — l-1C-01,
  q-1C-05

## Messages API tool use — [How tool use works](https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works), [Handle tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls), [Stop reasons](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons)

- **Med.** `stop_reason` values beyond `tool_use`/`end_turn` (the lesson names
  `max_tokens` and `refusal`; the docs also list `stop_sequence`,
  `pause_turn`, `model_context_window_exceeded`). — l-1A-01
- **Low.** Loop while `stop_reason` is `"tool_use"`; results go back as
  `tool_result` blocks with `tool_use_id`, all in one user message, before any
  text. — l-1A-01, q-1A-01, q-1A-03, q-1A-05, m-1A-01
- **Low.** Agent SDK `max_turns` ends a run with `error_max_turns`. —
  l-1A-01, q-1A-03
- **High — model-dependent.** On Claude Opus 5.5 the short notes between tool
  calls arrive as progress-update `thinking` blocks, not `text` blocks (empty
  `thinking` field at the default `display: "omitted"`); thinking blocks must
  be passed back unchanged (append-only conversation, prefix check). Source:
  [What's new in Claude Opus 5.5](https://platform.claude.com/docs/en/models/opus-5-5/whats-new-opus-5-5),
  "Behavior differences" and "Thinking blocks are tied to the model and the
  conversation". Added M16. — l-1A-01

## Published figures

None used in Domain 1. Domain 4 uses the batch figures below.

- **High.** Message Batches price: "All usage is charged at 50 percent of the
  standard API prices" ([Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing),
  "Pricing"; the guide also says 50%). — l-4C-01, q-4C-02, m-4C-01
- **High — wording differs.** Processing window: the guide says "up to
  24-hour processing window, no guaranteed latency SLA"; the docs say "most
  batches completing within 1 hour" and "Batches expire if processing does
  not complete within 24 hours" (Batch processing, "Batch limitations").
  Items use both. — l-4C-01, q-4C-02, q-4C-03, m-4C-01
- **Med.** Results are available for 29 days; a batch holds up to 100,000
  requests or 256 MB. Not used in items; listed so a change is noticed.

## CLAUDE.md and rules — [Memory](https://code.claude.com/docs/en/memory), [Commands](https://code.claude.com/docs/en/commands)

Added on 2026-12-12 (M14, Domain 3).

- **High — guide and docs differ.** `/memory`: the guide says it verifies
  which memory files are loaded. The docs say `/memory` lists memory file
  locations (including files that don't exist yet) and opens them; `/context
  all` lists the files actually loaded under **Memory files**, and subfolder
  files don't appear there until they load. Lesson teaches `/memory` for the
  exam plus one line on `/context all`. — l-3A-01, q-3A-03, m-3A-01
- **Med — docs add to the guide.** Levels: the guide names user, project
  (`.claude/CLAUDE.md` or root `CLAUDE.md`) and directory. The docs add a
  managed policy file and `CLAUDE.local.md` (personal, gitignored, appended
  after `CLAUDE.md` in the same folder). — l-3A-01, q-3A-01, m-3A-01
- **Med.** Load order: folders above the working folder load at launch,
  highest first, concatenated (no overriding); subfolder CLAUDE.md files load
  when Claude reads, writes or edits a file there. — l-3A-01, q-3A-05, m-3A-01
- **Med.** `@path` imports: relative to the importing file, up to four hops;
  they load with the importing file (no context saving); paths outside the
  working folder need a one-time approval. — l-3A-01, q-3A-04
- **Med — wording differs slightly.** Path-scoped rules: the guide says they
  load "when editing matching files"; the docs say when Claude uses Read,
  Write or Edit on a matching file (or a Bash read such as `cat`). Lesson says
  "works on". — l-3A-01, q-3A-06
- **Med.** `paths` is the only frontmatter field read from a rule; other keys
  are ignored silently, and bad YAML makes the rule load as if it had no
  `paths`. — l-3A-01 (no question depends on it since M15)
- **Med.** `paths` takes several patterns (a YAML list or a comma-separated
  string) and the rule loads when a file matches any of them. — q-3A-02
- **Low.** Glob semantics: `*` stays in one folder, `**` any depth; brace
  expansion allowed. — q-3A-06, l-3A-01

## Commands and skills — [Skills](https://code.claude.com/docs/en/skills)

- **High — guide and docs differ.** Commands vs skills: the guide treats
  `.claude/commands/` (project) and `~/.claude/commands/` (personal) as the
  home of custom slash commands, with skills as a separate feature. The docs
  say "Custom commands have been merged into skills": command files still
  work (same frontmatter except `name` and `paths`), skills are preferred for
  new work, and a skill wins a name clash with a command. Lesson teaches the
  guide's locations plus one line on the merge. — l-3B-01, q-3B-01, m-3B-01
- **High — guide and docs differ.** `allowed-tools`: the guide says it
  restricts a skill's tools ("limiting to file write operations to prevent
  destructive actions"). The docs say it lists "Tools Claude can temporarily
  use without asking permission" and that unlisted tools still work under
  normal permissions; `disallowed-tools` removes tools. Items teach the
  guide's meaning and say the current one in a why. If the exam is updated,
  q-3B-03 option b needs a new text (`disallowed-tools: Edit, Write`). —
  l-3B-01, q-3B-03, m-3B-01
- **Med — wording differs.** `argument-hint`: the guide says it prompts for
  required parameters when a skill is invoked without arguments; the docs
  describe a "Hint shown during autocomplete". Lesson says it "shows what to
  type after the name". — l-3B-01, m-3B-01
- **Med — docs add to the guide.** `context: fork`: runs in a subagent that
  doesn't see the conversation history; in interactive sessions it runs in the
  background by default (`background: false` waits); with `-p` or the SDK it
  waits; `agent` picks the subagent type (default `general-purpose`). —
  l-3B-01, q-3B-03, m-3B-01
- **Med.** Name clashes: enterprise over personal over project; a personal
  skill with the team skill's name shadows it for that user. — q-3B-06,
  l-3B-01

## Claude Code in CI — [CLI reference](https://code.claude.com/docs/en/cli-reference), [Headless](https://code.claude.com/docs/en/headless)

- **Med.** `-p` / `--print`; `--output-format` `text` | `json` |
  `stream-json`; `--json-schema` (print mode only) puts the checked result in
  `structured_output`, and the field is absent when the run ends without valid
  output. — l-3B-01, q-3B-02, m-3B-01
- **Med — docs add to the guide.** `--allowedTools` / `--allowed-tools`
  pre-approves tools; to restrict tools the docs point to `--tools`. Since
  v2.1.302, `-p` runs start in Manual mode and deny calls that need approval
  unless something allows them. — l-3B-01
- **Med.** `--max-turns`: "Limit the number of agentic turns (print mode
  only)". — l-3B-01, q-3A-04, q-3B-05

## Plan mode and Explore — [Permission modes](https://code.claude.com/docs/en/permission-modes), [Subagents](https://code.claude.com/docs/en/sub-agents), [Best practices](https://code.claude.com/docs/en/best-practices)

- **Med — docs add to the guide.** Plan mode is a permission mode: entered
  with `Shift+Tab`, a `/plan` prefix or `claude --permission-mode plan`;
  file-tool edits wait for approval, but in some setups a shell command run
  during planning can still change files. Approval options include "No, keep
  planning". — l-3C-01, m-3C-01
- **Med.** Built-in Explore subagent: read-only (no Edit or Write), keeps
  exploration out of the main context, starts without CLAUDE.md and git
  status. — l-3C-01, q-3C-03, q-3C-06
- **Low.** Interview pattern wording ("Interview me until you could write the
  spec, then write it to SPEC.md"). — l-3C-01, m-3C-01
- **Low.** `Ctrl+O` opens the transcript viewer with detailed tool use. —
  m-1B-01 (D1 Step 0 fix)

## Prompting — [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)

Added on 2026-12-12 (M15, Domain 4).

- **Med — guide and docs differ.** Number of few-shot examples: the guide
  (4.2) says "2-4 targeted few-shot examples" for ambiguous scenarios; the
  docs tip says "Include 3–5 examples for best results". The lesson gives both,
  each attributed; no question depends on a number. — l-4A-01
- **Low.** Wrap examples in `<example>` tags (several in `<examples>`). —
  m-4A-01

## Structured output and tool_choice — [Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools), [Strict tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use), [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)

- **High — guide and docs differ.** Forced tool use: the guide teaches
  `tool_choice` `{"type": "any"}` and `{"type": "tool", "name": …}` to
  guarantee a call. The docs say Claude Fable 5.2, Mythos 5.2, Opus 5.5,
  Sonnet 5.5, Fable 5.1 and Mythos 5.1 return a 400 error for both (and that
  manual extended thinking rejects them on any model); they suggest `auto` with
  `strict: true` tools, or structured outputs. Items teach the guide's options
  and give the current behavior in one line. — l-4B-01, q-4B-03, m-4B-01,
  l-2A-01, q-2A-03, m-2A-01 (2A adds the docs' advice for those models: keep
  `auto` and say in the prompt when the tool applies — What's new in Opus 5.5)
- **Med — docs add to the guide.** `tool_choice` has a fourth value,
  `{"type": "none"}`, which turns tools off; the guide names three. —
  l-4B-01, q-4B-03
- **High — guide and docs differ.** Structured output: the guide calls tool
  use with a JSON schema "the most reliable approach for guaranteed
  schema-compliant structured output". The docs now have JSON outputs
  (`output_config.format` with `type: "json_schema"`) for the reply itself,
  and `strict: true` for tool inputs; without strict mode, tool inputs can
  have wrong types or miss required fields. Items teach tool use for the exam
  and name both current features. — l-4B-01, q-4B-01, q-4B-05
- **Med.** Schema features under strict mode and JSON outputs: type arrays
  with `"null"` and string `format` values such as `date` are supported;
  `minimum`, `maximum`, `minLength` and similar constraints are not;
  `additionalProperties` must be `false`. — l-4B-01, q-4B-05
- **Low.** With `any` or a forced tool, the reply starts with the
  `tool_use` block, with no text before it. — m-4B-01

## Message Batches — [Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing), [Batch results](https://platform.claude.com/docs/en/api/messages/batches/results)

- **High — guide and docs differ.** Tools in batches: the guide says the batch
  API "does not support multi-turn tool calling within a single request". The
  docs list tool use and multi-turn conversations as batchable, and say server
  tools (web search, web fetch, code execution …) run a server-side loop
  inside a batch request. Items teach the guide's rule for your own (client)
  tools and note server tools in one line. — l-4C-01, q-4C-02
- **Med.** Request fields `custom_id` (1–64 characters, letters, digits,
  `-` and `_`) and `params`; batch fields `processing_status`
  (`in_progress`, `canceling`, `ended`) and `request_counts`; result types
  `succeeded`, `errored`, `canceled`, `expired`; results may come back in any
  order. — l-4C-01, q-4C-01, m-4C-01
- **Med.** An `errored` result with `invalid_request_error` must be fixed
  before it is sent again; other errors can be retried as they are. —
  q-4C-01, m-4C-01

## Independent review — [Best practices (Claude Code)](https://code.claude.com/docs/en/best-practices)

- **Med.** `/code-review` "reviews the diff in a fresh subagent that hasn't
  seen your conversation". — m-4C-01

## Tool definitions — [Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)

Added on 2026-12-12 (M16, Domain 2).

- **Med — docs add to the guide.** The guide (2.1) teaches splitting generic
  tools into purpose-specific ones; the docs' best practices also say
  "Consolidate related operations into fewer tools" (one tool with an `action`
  parameter instead of `create_pr`, `review_pr`, `merge_pr`). Not a conflict
  (both remove look-alike tools); l-2A-01 gives both in one line. No question
  makes consolidation the wrong answer. — l-2A-01
- **Med.** Descriptions: "by far the most important factor in tool
  performance"; "Aim for at least 3–4 sentences for each tool description". —
  l-2A-01, m-2A-01
- **Low.** `.claude/agents/*.md` `tools` field limits a subagent's tools. —
  m-2A-01 (see Subagents above)

## MCP servers and errors — [Claude Code MCP](https://code.claude.com/docs/en/mcp), [SDK MCP](https://code.claude.com/docs/en/agent-sdk/mcp), [Handle tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls), MCP spec 2025-11-25 (tools, resources)

- **High — guide and docs differ.** Scopes: the guide names two, project
  (`.mcp.json`, shared) and user (`~/.claude.json`, "personal/experimental").
  The docs have three: local (the default for `claude mcp add`, stored in
  `~/.claude.json` under the project's path, suggested for "personal
  development servers, experimental configurations"), project and user. Items
  teach the guide's two and give local in one line. — l-2B-01, q-2B-01,
  m-2B-01
- **High — guide and docs differ.** Discovery: the guide says tools from all
  servers are discovered at connection time and available at once. Claude
  Code's tool search (on by default) loads only tool names and server
  instructions at start and full definitions when needed. One line in the
  lesson; no question depends on it. — l-2B-01
- **Med.** `${VAR}` and `${VAR:-default}` expand in `command`, `args`, `env`,
  `url` and `headers`; an unset variable gives a warning and stays unexpanded;
  credential names such as `ANTHROPIC_API_KEY` read as empty in a remote
  server's `url` and `headers`. — l-2B-01, q-2B-01, m-2B-01
- **Med — spelling differs.** MCP results use `isError`; the Claude API's
  `tool_result` and the Python Agent SDK's tool handlers use `is_error`. —
  l-2B-01, m-2B-01
- **Med — guide convention, not spec.** `errorCategory`, `isRetryable` and
  `retriable` are the guide's fields for the error's content; the MCP spec
  defines only `isError` and a content array. The guide spells the retry flag
  both ways; items say "In one place the guide spells the flag `retriable`;
  it means the same as `isRetryable`" (M17). — l-2B-01, q-2B-03, q-2B-06, m-2B-01
- **Med.** Project servers from `.mcp.json` need approval in interactive
  sessions; `claude -p` and the Agent SDK load them without asking. `claude
  mcp add … --scope project|user`, `claude mcp list`, `claude mcp remove
  <name> --scope <scope>`. — m-2B-01
- **Low.** Resources are application-driven content (files, schemas); tools
  are model-controlled actions. Claude Code mentions resources as
  `@server:protocol://path`. — l-2B-01, q-2B-05

## Built-in tools — [Tools reference](https://code.claude.com/docs/en/tools-reference), [CLI reference](https://code.claude.com/docs/en/cli-reference)

- **High — guide and docs differ.** Edit with non-unique text: the guide's
  fallback is Read + Write. The docs say `old_string` "must appear exactly
  once" and that Claude then supplies a longer string with more context or
  sets `replace_all: true`. Items teach the guide's fallback and name both. —
  l-2C-01, q-2C-03, q-2C-06, m-2C-01
- **High — docs differ from the guide's scenario.** On macOS, Linux and WSL,
  Claude Code's default tool set leaves out Glob and Grep (Claude uses `find`
  and `grep` through Bash); naming them in `--tools` / `--allowedTools` or the
  SDK options restores them. — l-2C-01, m-2C-01
- **Med.** Grep output modes (`files_with_matches` default, `content`,
  `count`), `glob` / `type` filters, ripgrep syntax, skips gitignored files;
  Glob doesn't respect `.gitignore` by default. — l-2C-01
- **Med.** Read returns line numbers, reads long files in pages, doesn't read
  folders; Write creates or overwrites; read-before-write and read-before-edit
  depend on the model. — l-2C-01, q-2C-01, q-2C-06

## Context management — [CC context window](https://code.claude.com/docs/en/context-window), [CC commands](https://code.claude.com/docs/en/commands), [How Claude Code works](https://code.claude.com/docs/en/how-claude-code-works), [Using the Messages API](https://platform.claude.com/docs/en/build-with-claude/working-with-messages), [Message threads](https://platform.claude.com/docs/en/build-with-claude/message-threads), [API compaction](https://platform.claude.com/docs/en/build-with-claude/compaction), [Context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing)

Added on 2026-12-12 (M17, Domain 5).

- **High — guide and docs differ.** Compaction: the guide (5.4) teaches
  running `/compact` when verbose discovery output fills the context. The docs
  say Claude Code also compacts automatically near the auto-compact window
  (`/autocompact`, `autoCompactWindow`, `--autocompact`), and after an idle
  period on long sessions; `/compact [instructions]` takes a focus; a
  "Compact Instructions" section in CLAUDE.md steers the summary; the
  project-root CLAUDE.md and unscoped rules are reloaded from disk, while
  path-scoped rules and nested CLAUDE.md files reload on demand and
  instructions given only in the chat can be lost. Items teach `/compact` and
  add one line on today's behavior. — l-5A-01, q-5A-05, m-5A-01
- **Med — docs add to the guide.** "By default, the Messages API is
  stateless"; the beta message threads (`message-threads-2026-08-12`) store a
  conversation for a short time (deleted at most an hour after last use) so a
  request sends only new messages. The guide (5.1) says to pass the complete
  history. l-5A-01 says "By default"; threads are not in items.
- **Med — docs add to the guide.** The API has server-side compaction (beta,
  on demand with `compact-2026-09-04` or at a token threshold) and context
  editing (`clear_tool_uses_20250919`, beta `context-management-2025-06-27`)
  that clears old tool results. The guide teaches trimming tool results and a
  case-facts block yourself. Not in items; listed so a change is noticed.
- **Med — docs add to the guide.** Long inputs: the guide (5.1) puts a key
  findings summary first with section headers; the prompting docs put long
  documents at the top and the question at the end ("up to 30 percent"
  better) with `<document>` / `<source>` tags. Compatible; items use the
  guide's wording. — l-5A-01, q-5A-03
- **Low.** `/clear` starts an empty conversation; `/compact` continues the same
  one with a summary. — q-5A-05
- **Low.** SDK sessions: "Don't rely on session resume. Capture the results you
  need … as application state and pass them into a fresh session's prompt"
  — the same idea as the guide's manifest for crash recovery. — l-5A-01

## Provenance — [Citations](https://platform.claude.com/docs/en/build-with-claude/citations)

- **Med — docs add to the guide.** The guide (5.6) has subagents output
  claim-source mappings themselves. The API can also return citations for
  documents you send: `"citations": {"enabled": true}` on a `document` block,
  with `cited_text` and a location in each citation. — l-5C-01, m-5C-01
- **Med.** Citations can't be combined with structured outputs
  (`output_config.format`): the request returns a 400 error. The docs suggest
  one line per field and parsing in code. — l-5C-01
