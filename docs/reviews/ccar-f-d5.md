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
| l-5A-01 | 5.1, 5.4 | — | Stateless API, full history each request: Messages API. Message threads (beta, short-lived): Message threads. Progressive summarization, case-facts block outside summarized history, one entry per issue, trimming tool output, lost in the middle with key findings first and section headers, structured upstream output with metadata: Guide 5.1. Context degradation ("typical patterns"), subagents for specific questions, scratchpad files, phase summaries injected into the next phase, manifests for crash recovery, `/compact`: Guide 5.4. Automatic compaction, `/compact focus on …`, project-root CLAUDE.md reloaded, chat-only instructions can be lost: CC context window, CC how it works, CC memory. Example 1 and 3 JSON valid (content check); example 2 is plain Python. |
| q-5A-01 | 5.1 | 1 | Guide 5.1 (progressive summarization loses amounts and dates and "customer-stated expectations"; persistent "case facts" block outside summarized history). |
| q-5A-02 | 5.4 | 4 | Guide 5.4 (degradation: inconsistent answers, "typical patterns" instead of specific classes; scratchpad files referenced for later questions). |
| q-5A-03 | 5.1 | 3 | Guide 5.1 (lost in the middle; key findings summary first with explicit section headers; upstream agents return structured data instead of verbose content and reasoning chains when downstream budgets are limited). |
| q-5A-04 | 5.1 | 1 | Guide 5.1 (tool results consume tokens out of proportion to relevance, "40+ fields per order lookup when only 5 are relevant"; trim to return-relevant fields). The guide's own example, not a sample question. |
| q-5A-05 | 5.4 | 2 | Guide 5.4 (`/compact` when context fills with verbose discovery output; subagents isolate verbose exploration). `/clear` empties the conversation and `/compact` continues it: CC commands. Plan mode blocks edits, not reads: the permission-modes page already checked for l-3C-01. The why on option a adds focus instructions and automatic compaction: CC context window. |
| q-5A-06 | 5.4 | 4 | Guide 5.4 (summarize key findings from one exploration phase and inject them into the next phase's subagents). Subagents start fresh and don't message each other: checked for l-1B-01. |
| m-5A-01 | 5.1, 5.4 | — | Path B pages and section names: Messages API ("Multiple conversational turns"), CC context window ("What survives compaction"). `/context`, `/compact focus on …`: CC commands, CC context window. Not run end to end in this session (no API key or Claude Code login here). |
