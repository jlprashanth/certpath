# Review log — CCAR-F Domain 3 (Claude Code Configuration & Workflows)

Written on 2026-12-12 (milestone M14) by the session that wrote the content.
This is the **author's** verification log, not an independent review: every
item is `reviewed: false` until an independent session or the owner's master
review checks it.

## Sources

| Short name | Page | Used for |
|---|---|---|
| Guide | Exam guide v1.1, §5 scenarios, §6 Domain 3 task statements 3.1–3.6, §8 exercise 2, §9 sample questions, appendix | Scope of every item. Downloaded from `officialGuideUrl` and read in full for this domain with `pdftotext -layout`. |
| Memory | [code.claude.com/docs/en/memory](https://code.claude.com/docs/en/memory) | CLAUDE.md locations (managed policy, `~/.claude/CLAUDE.md`, `./CLAUDE.md` or `./.claude/CLAUDE.md`, `./CLAUDE.local.md`); load order ("ordered from the highest directory down to your working directory"; "Within each directory, `CLAUDE.local.md` is appended after `CLAUDE.md`"); files are "concatenated into context rather than overriding each other"; subdirectory files load "once Claude reads, writes, or edits another file in that subdirectory"; `@path/to/import` (relative to the importing file, max four hops; imports "don't reduce its context cost"); `.claude/rules/` (rules without `paths` load at launch; `paths` is "the only field Claude Code reads from a rule"; glob table incl. `src/components/*.tsx` = "not in subfolders"); `/memory` "lists your CLAUDE.md, CLAUDE.local.md, and other memory file locations"; `/context all` lists loaded files under **Memory files**; "If two instructions contradict each other, Claude may pick one arbitrarily". |
| Skills | [code.claude.com/docs/en/skills](https://code.claude.com/docs/en/skills) | "Custom commands have been merged into skills"; `.claude/commands/` still works; skill locations; frontmatter reference (`name`, `description`, `argument-hint`, `allowed-tools`, `disallowed-tools`, `context`, `agent`, `disable-model-invocation` …); `context: fork` runs in a subagent that "doesn't see your conversation history", in the background by default (waits with `-p`); `allowed-tools` = "Tools Claude can temporarily use without asking permission"; name clashes ("personal over project"; "A skill and a file in `.claude/commands/` → The skill"); `$ARGUMENTS`. |
| Commands | [code.claude.com/docs/en/commands](https://code.claude.com/docs/en/commands) | `/memory`, `/context [all]`, `/plan [description]`, `/compact`. |
| CLI reference | [code.claude.com/docs/en/cli-reference](https://code.claude.com/docs/en/cli-reference) | `--print`, `-p`; `--output-format` (`text`, `json`, `stream-json`); `--json-schema` (print mode only); `--allowedTools`, `--allowed-tools` ("Tools that execute without prompting for permission"); `--max-turns` ("Limit the number of agentic turns (print mode only)"); `--permission-mode plan`. |
| Headless | [code.claude.com/docs/en/headless](https://code.claude.com/docs/en/headless) | `-p` runs non-interactively; with `--output-format json` + `--json-schema` the result is in `structured_output`; if a run ends without valid structured output the field is absent; `-p` runs deny calls that need approval unless allowed. |
| Permission modes | [code.claude.com/docs/en/permission-modes](https://code.claude.com/docs/en/permission-modes) | Plan mode: "research and propose changes before starting the work"; file-tool edits blocked until approval; enter with `Shift+Tab`, `/plan`, or `claude --permission-mode plan`; approval options incl. "No, keep planning". |
| Subagents | [code.claude.com/docs/en/sub-agents](https://code.claude.com/docs/en/sub-agents) | Built-in Explore: "excludes Edit, Write"; keeps exploration "out of your main conversation context"; Explore and Plan "start without your CLAUDE.md files". |
| Best practices | [code.claude.com/docs/en/best-practices](https://code.claude.com/docs/en/best-practices) | Interview pattern ("Interview me until you could write the spec, then write it to SPEC.md"); give Claude a check to run (tests); `/code-review` "reviews the diff in a fresh subagent that hasn't seen your conversation". |
| Interactive mode | [code.claude.com/docs/en/interactive-mode](https://code.claude.com/docs/en/interactive-mode) | `Ctrl+O` transcript viewer (used in the D1 Step 0 fix). |

Pages were fetched as Markdown (`<page>.md`) on 2026-12-12.

## Guide samples not reused

Sample Q4 (a team `/review` command in `.claude/commands/`), Q5 (plan mode for
a monolith-to-microservices restructure), Q6 (rules for test files spread
across the codebase) and Q10 (`-p` to stop a hanging CI job) are in this
domain. No item uses their situations or wording:

- Commands/skills items test CLAUDE.md-vs-skill placement, `context: fork` and
  `allowed-tools`, and personal variants, not where to save a team command.
- Plan-mode items use a one-function stack-trace fix, a legacy job scheduler
  with an exploding discovery phase, and a choice between two search designs.
- Path-rule items use GraphQL schema files, a CI context-cost problem and a
  glob that misses subfolders; lessons use Dockerfiles. No item uses test files
  for path rules.
- CI items use JSON-schema output for inline comments, duplicate comments on
  new commits, and same-session self-review. `-p` appears only as the given
  way to run, never as the fix for a hang.

## Items

### Skill 3A — CLAUDE.md hierarchy and path-specific rules (3.1, 3.3)

| Item | Covers | Scenario | Product statements and where they were checked |
|---|---|---|---|
| l-3A-01 | 3.1, 3.3 | — | Three levels as the guide names them; managed policy and `CLAUDE.local.md` added from Memory ("Choose where to put CLAUDE.md files"). Concatenation, load order, on-demand subfolder files, conflicts: Memory ("How CLAUDE.md files load", "Write effective instructions"). `/memory` vs `/context all`: Memory, Commands. `@path` relative to the importing file; imports don't save context: Memory ("Import additional files", "My CLAUDE.md is too large"). Rules without frontmatter load at launch; `paths:` YAML list: Memory ("Path-specific rules"). |
| q-3A-01 | 3.1 | 2 | User-level file "Only you (all projects)"; project file shared "via source control"; `CLAUDE.local.md` "add to `.gitignore`": Memory table. |
| q-3A-02 | 3.3 | 4 | "`paths` is the only field Claude Code reads from a rule; any other field is ignored without an error": Memory ("Rule frontmatter reference"). |
| q-3A-03 | 3.1 | 2 | Guide 3.1 skill (`/memory` to verify loaded files). Current behavior in the why: Memory ("View and edit with `/memory`", "Claude isn't following my CLAUDE.md"). |
| q-3A-04 | 3.3, 3.1 | 5 | Path-scoped rules load only on matching files; imports "don't reduce its context cost"; multi-step procedures belong in a skill: Memory ("When to add to CLAUDE.md"). `--max-turns` "(print mode only)": CLI reference. |
| q-3A-05 | 3.1 | 4 | Concatenation, launch vs on-demand loading, arbitrary choice on conflict: Memory. |
| q-3A-06 | 3.3 | 2 | Glob table (`src/components/*.tsx` → "not in subfolders"; `src/**/*`); rules load during the session on Read/Write/Edit: Memory ("Path-specific rules"). |
| m-3A-01 | 3.1, 3.3 | — | File layout follows the Memory page examples. A "Loaded" line appears for subfolder CLAUDE.md files: Memory ("Claude isn't following my CLAUDE.md"). Not run end to end in this session (no Claude Code login here). |

### Skill 3B — Commands, skills and CI (3.2, 3.6)

| Item | Covers | Scenario | Product statements and where they were checked |
|---|---|---|---|
| l-3B-01 | 3.2, 3.6 | — | `.claude/commands/` (project) vs `~/.claude/commands/` (personal): Guide 3.2; Skills ("Command files … the older format and still works"). Skill locations `.claude/skills/<name>/SKILL.md`, `~/.claude/skills/<name>/SKILL.md`: Skills table. `context: fork`, `allowed-tools`, `argument-hint` as the guide teaches them; current meanings in one paragraph: Skills ("Frontmatter reference", "Pre-approve tools for a skill", "Run skills in a subagent"). Commands merged into skills; skill wins a name clash: Skills note and "Resolve skills that share a name". `-p`/`--print`, `--output-format json`, `--json-schema` → `structured_output`, `--allowedTools`, `--max-turns`: CLI reference, Headless. Independent review instance: Guide 3.6; Best practices (`/code-review` in "a fresh subagent that hasn't seen your conversation"). Example 2's `$ARGUMENTS`: Skills ("Pass arguments to skills"). Example 3's schema is valid JSON (checked by the content check). |
| q-3B-01 | 3.2 | 2 | Guide 3.2 (skills on demand vs CLAUDE.md always loaded); Skills intro ("a skill's body loads only when it's used"); Memory ("If an entry is a multi-step procedure … move it to a skill"). |
| q-3B-02 | 3.6 | 5 | `--output-format json` + `--json-schema`, result in `structured_output`; `stream-json` is a stream of messages: Headless ("Get structured output", "Stream responses"). |
| q-3B-03 | 3.2 | 4 | Guide 3.2 (`context: fork` for verbose output; `allowed-tools` to restrict). The why of the `allowed-tools` option states the current behavior (pre-approval; `disallowed-tools` removes tools): Skills. Option e: `description` is what Claude reads to decide when to use the skill: Skills table. |
| q-3B-04 | 3.6 | 5 | Guide 3.6 (include prior findings; report only new or still-unaddressed issues). |
| q-3B-05 | 3.6 | 5 | Guide 3.6 (session context isolation; CLAUDE.md as CI context). `--max-turns`: CLI reference. |
| q-3B-06 | 3.2 | 2 | Guide 3.2 (personal variants under different names). Same-name clash: Skills ("Enterprise over personal, and personal over project"). |
| m-3B-01 | 3.2, 3.6 | — | SKILL.md keys and `$ARGUMENTS`: Skills. `argument-hint` "shown during autocomplete": Skills table. Forked skills run in the background in interactive sessions: Skills ("Run skills in a subagent"). `structured_output`, and its absence when a run ends without valid output: Headless. Schema checked as valid JSON. Not run end to end in this session (no Claude Code login here). |
