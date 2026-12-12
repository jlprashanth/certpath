# Review log — CCAR-F Domain 1 (Agentic Architecture & Orchestration)

Written on 2026-12-12 (milestone M13) by the session that wrote the content.
This is the **author's** verification log, not an independent review: every
item is `reviewed: false` until an independent session or the owner's master
review checks it.

## Sources

| Short name | Page | Used for |
|---|---|---|
| Guide | Exam guide v1.1, §6 Domain 1, task statements 1.1–1.7; §9 sample questions | Scope of every item. Samples read for style only; no sample situation is reused (see below). |
| How tool use works | [platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works](https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works) | The loop: "while `stop_reason == "tool_use"`, run the tools and continue"; the loop exits on any other stop reason (`end_turn`, `max_tokens`, `stop_sequence`, `refusal`), which the application should handle; "if you're writing a regex to extract a decision from model output, that decision should have been a tool call". |
| Handle tool calls | [platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls) | `tool_result` has `tool_use_id`; results must immediately follow the `tool_use` message; in that user message `tool_result` blocks come first and any text after them; `is_error`. |
| Parallel tool use | [platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use) | "Wrong: a separate user message for each tool result. Correct: all tool results together in a single user message." |
| Stop reasons | [platform.claude.com/docs/en/build-with-claude/handling-stop-reasons](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons) | Values: `end_turn`, `max_tokens`, `stop_sequence`, `tool_use`, `pause_turn`, `refusal`, `model_context_window_exceeded`. |
| SDK agent loop | [code.claude.com/docs/en/agent-sdk/agent-loop](https://code.claude.com/docs/en/agent-sdk/agent-loop) | Turns end when Claude produces output with no tool calls; `max_turns` / `maxTurns` caps the loop and ends with `error_max_turns` (a safety limit; "resume with a higher limit"). |
| SDK subagents | [code.claude.com/docs/en/agent-sdk/subagents](https://code.claude.com/docs/en/agent-sdk/subagents) | `AgentDefinition` fields (`description` and `prompt` required; `tools` optional); `allowed_tools` includes the spawning tool; "The only content you pass from parent to subagent is the Agent tool's prompt string"; a non-fork subagent doesn't receive the parent's history, tool results or system prompt, but does get project CLAUDE.md; tool appears as `"Agent"` in `tool_use` blocks and `"Task"` in the init tools list; before v2.1.63 it was `"Task"`. |
| Claude Code subagents | [code.claude.com/docs/en/sub-agents](https://code.claude.com/docs/en/sub-agents) | "In version 2.1.63, the Task tool was renamed to Agent. Existing `Task(...)` references … still work as aliases"; `.claude/agents/*.md` frontmatter `name`, `description`, `tools`; automatic delegation by description. |
| SDK Python reference | [code.claude.com/docs/en/agent-sdk/python](https://code.claude.com/docs/en/agent-sdk/python) | "Tool name: `Agent`. The previous name `Task` is still accepted as an alias"; `fork_session`; `updatedToolOutput` in `PostToolUse` output. |
| SDK hooks | [code.claude.com/docs/en/agent-sdk/hooks](https://code.claude.com/docs/en/agent-sdk/hooks) | `PreToolUse` can return `permissionDecision: "deny"` with `permissionDecisionReason`; `PostToolUse` can set `updatedToolOutput` (built-in and MCP tools) or `additionalContext`; `HookMatcher(matcher=…, hooks=[…])`; callback signature `(input_data, tool_use_id, context)`; MCP tool names `mcp__<server>__<action>`. |
| Hooks reference | [code.claude.com/docs/en/hooks](https://code.claude.com/docs/en/hooks) | Settings JSON shape (`hooks` → event → `matcher` → `hooks: [{type: "command", command}]`); command hooks read JSON on stdin; deny output shape; `.claude/settings.json` is project scope. |
| SDK sessions | [code.claude.com/docs/en/agent-sdk/sessions](https://code.claude.com/docs/en/agent-sdk/sessions) | `resume=session_id`, `fork_session=True`; a fork gets its own ID and branches history, not the filesystem; passing results into a fresh session is "often more robust". |
| Claude Code sessions | [code.claude.com/docs/en/sessions](https://code.claude.com/docs/en/sessions) | `claude --resume <name>`; name with `claude -n` or `/rename`; `--fork-session` with `--resume`/`--continue`. |
| CLI reference | [code.claude.com/docs/en/cli-reference](https://code.claude.com/docs/en/cli-reference) | `--name`, `-n`; `--fork-session` ("When resuming, create a new session ID instead of reusing the original"); `-p`. |

Pages were fetched as Markdown (`<page>.md`) on 2026-12-12.

## Guide samples not reused

Sample Q1 (agent skips `get_customer` before `lookup_order`), Q7 (narrow
decomposition, creative industries), Q8 (search timeout propagation), Q9
(`verify_fact` tool) and Q12 (14-file pull request review) touch Domain 1
ideas. No item uses their situations: the prerequisite-gate question
(q-1C-03) is about confirming order ownership before `process_refund`; the
decomposition questions use a payroll test plan, a fixed CI review chain and
an export-failure investigation; error propagation is left to D5.

## Items

| Item | Covers | Scenario | Product statements and where they were checked |
|---|---|---|---|
| l-1A-01 | 1.1, 1.6 | — | `stop_reason` values and loop shape: How tool use works, Stop reasons. Text + `tool_use` in one reply: Handle tool calls examples. `max_turns` as a safety cap: SDK agent loop. Per-file + cross-file passes, adaptive plan for legacy tests: Guide 1.6. Python loop is a minimal sketch of the docs' loop (`MODEL`, `TOOLS`, `run_tool` are placeholders). |
| q-1A-01 | 1.1 | 1 | Run the tool, return `tool_result` matched by `tool_use_id`: Handle tool calls. |
| q-1A-02 | 1.6 | 4 | Guide 1.6 (map structure, high-impact areas, prioritized adaptive plan). |
| q-1A-03 | 1.1 | 3 | Guide 1.1 anti-patterns; SDK agent loop (`error_max_turns`). |
| q-1A-04 | 1.6 | 5 | Guide 1.6: prompt chaining for predictable multi-aspect reviews. |
| q-1A-05 | 1.1 | 1 | Parallel tool use (single user message), Handle tool calls (`tool_result` first, ids). |
| q-1A-06 | 1.6, 1.1 | 4 | Guide 1.1 (model-driven vs pre-configured sequences) and 1.6 (dynamic decomposition for open-ended investigation). |
| m-1A-01 | 1.1, 1.6 | — | Reply JSON follows the shapes on Handle tool calls; no-key path points at How tool use works and Handle tool calls. |
| l-1B-01 | 1.2, 1.3 | — | Hub and spoke, dynamic selection, partitioning, refinement loop: Guide 1.2. `AgentDefinition` fields, inheritance, parallel subagents: SDK subagents. Task → Agent rename and alias: Claude Code subagents, SDK Python reference. |
| q-1B-01 | 1.3 | 3 | SDK subagents, "What subagents inherit". |
| q-1B-02 | 1.3 | 4 | Guide 1.3 ("allowedTools must include "Task""); SDK subagents examples list the spawning tool in `allowed_tools`; automatic delegation by description (option c's why). |
| q-1B-03 | 1.2 | 3 | Guide 1.2 (dynamic selection; partition by subtopic or source type). |
| q-1B-04 | 1.2 | 3 | Guide 1.2 (iterative refinement loop). |
| q-1B-05 | 1.3 | 4 | Guide 1.3 (structured data separating content from metadata; complete findings in the prompt). |
| q-1B-06 | 1.3, 1.2 | 3 | Guide 1.3 (multiple Task calls in one response); SDK subagents ("multiple subagents can run concurrently"). |
| m-1B-01 | 1.2, 1.3 | — | `.claude/agents/` file format: Claude Code subagents (`name`, `description`, `tools` as a comma list). "Show me the exact prompt you gave the subagent" relies on Claude reporting its own tool call, not on a UI feature. |
| l-1C-01 | 1.4, 1.5, 1.7 | — | Hook fields: SDK hooks. `HookMatcher` and MCP tool name pattern: SDK hooks. `updatedToolOutput`: SDK hooks, Hooks reference. `-n`, `--resume <name>`, `--fork-session`: CLI reference, Claude Code sessions. Fork copies history, not files: SDK sessions. Fresh session with summary: Guide 1.7, SDK sessions ("often more robust"). |
| q-1C-01 | 1.5 | 1 | Guide 1.5 (interception hooks that block above a threshold and redirect to escalation). $150 is a made-up policy, not the guide's $500 example. |
| q-1C-02 | 1.4 | 1 | Guide 1.4 (structured handoff for humans without the transcript). |
| q-1C-03 | 1.4, 1.5 | 1 | Guide 1.4 (programmatic prerequisites) and 1.5 (interception hooks). |
| q-1C-04 | 1.7 | 4 | `claude --resume <name>`: Claude Code sessions; Guide 1.7 (tell a resumed session which files changed). |
| q-1C-05 | 1.7 | 2 | Guide 1.7 (fresh session with structured summary when tool results are stale); a fork copies history: SDK sessions. |
| q-1C-06 | 1.5 | 6 | Guide 1.5 (PostToolUse normalization of heterogeneous formats); `PreToolUse` can only rewrite inputs (`updatedInput`): SDK hooks. |
| m-1C-01 | 1.4, 1.5, 1.7 | — | Settings JSON, stdin input, deny output: Hooks reference. `claude -n`, `--resume`, `--fork-session`: CLI reference. Not run end to end in this session (no Claude Code login here); the hook script and settings follow the docs' example shape. |

## Coverage

Task statement → questions: 1.1 → 4 (q-1A-01, 03, 05, 06) · 1.2 → 3
(q-1B-03, 04, 06) · 1.3 → 4 (q-1B-01, 02, 05, 06) · 1.4 → 2 (q-1C-02, 03) ·
1.5 → 3 (q-1C-01, 03, 06) · 1.6 → 3 (q-1A-02, 04, 06) · 1.7 → 2 (q-1C-04, 05).

Per skill: 2 easy, 2 medium, 2 hard; 2 "Select TWO" items with 5 options;
single-answer items have 4 options. Scenarios used: 1 (×5), 2 (×1), 3 (×5),
4 (×5), 5 (×1), 6 (×1).

## Answer cues (from `node scripts/check-content.mjs`)

Correct answer is the longest option in 4 of 18 (22%). Odd one out 0 of 18.
Reason clause on 25% of right and 35% of wrong options (gap 10). Openers: "a"
5/9 right, "run" 3/6, "add" 0/5, "have" 3/5 against 31% overall (all within
40 points).

## Doubts for the reviewer

1. **Task vs Agent tool.** The guide (1.3, appendix) says the Task tool and
   `allowedTools` must include `"Task"`. Current docs say it was renamed Agent
   in Claude Code 2.1.63, with `"Task"` kept as an alias, and their examples
   list `"Agent"`. Items teach the guide's name and mention the rename
   (l-1B-01, q-1B-02 and its why, the lesson code comment). If the exam is
   updated to "Agent", q-1B-02 needs a new option text.
2. **Background subagents.** Current docs say subagents spawned by the main
   agent run in the background by default and report in a later turn. The
   guide's model (parallel Task calls in one response, then synthesis) still
   holds; q-1B-06 doesn't depend on foreground/background behavior, but the
   reviewer may want a note.
3. **q-1A-05 difficulty.** It tests exact API shape (one user message,
   `tool_result` first). Marked hard because both traps are common real
   mistakes; it could be medium.
4. **q-1C-05 option b** ("re-read the renamed modules … before relying on the
   summary") goes slightly beyond the guide's wording, combining 1.7's two
   skills (fresh start with summary; targeted re-analysis of changes).
5. **m-1B-01 / m-1C-01** were not run end to end here; their files follow the
   docs' formats exactly.

## M14 Step 0 — fixes after the master review (2026-12-12)

The owner's master review of Domain 1 is done. Changes:

| Item | Change | Why |
|---|---|---|
| q-1A-02 | New situation: explain how an order moves through a 10-year-old warehouse system, with no up-to-date diagrams. Same principle (dynamic decomposition for open-ended work on unknown code) and the same kind of answer (map first, prioritize, adapt the plan); same three distractor types (fixed alphabetical chain, one huge request, hard-coded tool sequence). `reviewed: false`. | The old stem ("add tests to a legacy payroll service") repeated the lesson's own example almost word for word. The new one avoids adding tests and the lesson's HTTP-library migration. |
| m-1B-01 step 3 | The learner no longer asks Claude to report the prompt it sent. They press `Ctrl+O` to open the transcript viewer, find the subagent's tool call (Agent, or Task in older versions) and read the prompt that was actually sent. First checklist line updated to match. | Claude's self-report of its own tool call can be wrong. `Ctrl+O` "Toggle transcript viewer … Shows detailed tool usage and execution": [Interactive mode](https://code.claude.com/docs/en/interactive-mode), checked 2026-12-12. |
| m-1C-01 step 2 | Added: on Windows the hook command may need `python` or `py` instead of `python3`. | `python3` isn't always on the PATH on Windows. |
| `css/app.css` | On screens under 700px, code in fenced blocks is `0.85em` of the block (13.6px, down from 14px; 85% of the 16px base size). Sideways scroll unchanged. | More of each line fits on a phone. |
| All other D1 lessons, questions and missions | `reviewed: true`. | Master review done. |

Doubts 1–5 above stay on the watch list; none needed a content change.

## M16 Step 0 — thinking blocks between tool calls (2026-12-12)

| Item | Change | Source |
|---|---|---|
| l-1A-01 | plainWords: after the text-block paragraph, added "On some newer models, such as Opus 5.5, those short notes between tool calls arrive as thinking blocks instead of text blocks. Pick blocks by their type, pass thinking blocks back unchanged, and let stop_reason decide what happens next." `reviewed: true` (owner's master review). | [What's new in Claude Opus 5.5](https://platform.claude.com/docs/en/models/opus-5-5/whats-new-opus-5-5), "Behavior differences": "Text between tool calls comes back in thinking blocks. The short notes the model writes between tool calls arrive as progress-update `thinking` blocks rather than `text` blocks." Same page, "Thinking blocks are tied to the model and the conversation": the API checks that nothing before a thinking block has changed; "Keep the conversation append-only". Fetched 2026-12-12. |

The added sentence doesn't change any question: no D1 question depends on
where the notes between tool calls arrive. Added to the watch list.
