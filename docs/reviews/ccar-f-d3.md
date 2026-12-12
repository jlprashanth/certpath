# Review log — CCAR-F Domain 3 (Claude Code Configuration & Workflows)

Written on 2026-12-12 (milestone M14) by the session that wrote the content.
This is the **author's** verification log. The owner's master review of D3 is
done (see "M15 Step 0" at the end): all D3 items are `reviewed: true` except
the three questions rewritten in M15, which wait for the next review.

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
  with an exploding discovery phase, and a "small" field rename in unfamiliar
  code with hidden readers.
- Path-rule items use API specs that need two patterns, a CI context-cost
  problem and a glob that misses subfolders; lessons use Dockerfiles. No item
  uses test files for path rules.
- CI items use JSON-schema output for inline comments, duplicate comments on
  new commits, and same-session self-review. `-p` appears only as the given
  way to run, never as the fix for a hang.

## Items

### Skill 3A — CLAUDE.md hierarchy and path-specific rules (3.1, 3.3)

| Item | Covers | Scenario | Product statements and where they were checked |
|---|---|---|---|
| l-3A-01 | 3.1, 3.3 | — | Three levels as the guide names them; managed policy and `CLAUDE.local.md` added from Memory ("Choose where to put CLAUDE.md files"). Concatenation, load order, on-demand subfolder files, conflicts: Memory ("How CLAUDE.md files load", "Write effective instructions"). `/memory` vs `/context all`: Memory, Commands. `@path` relative to the importing file; imports don't save context: Memory ("Import additional files", "My CLAUDE.md is too large"). Rules without frontmatter load at launch; `paths:` YAML list: Memory ("Path-specific rules"). |
| q-3A-01 | 3.1 | 5 | (Rewritten in M15.) `CLAUDE.local.md`: "Personal project-specific preferences; add to `.gitignore`", "Only you (current project)"; user file "Only you (all projects)"; project file shared "via source control": Memory table. |
| q-3A-02 | 3.3 | 4 | (Rewritten in M15.) "You can specify multiple patterns" in `paths`; a rule applies when Claude works with files "matching the specified patterns"; imports load with the importing file: Memory ("Path-specific rules", "Import additional files"). |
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

### Skill 3C — Plan mode and iterative refinement (3.4, 3.5)

| Item | Covers | Scenario | Product statements and where they were checked |
|---|---|---|---|
| l-3C-01 | 3.4, 3.5 | — | When to plan vs execute directly, combining them, Explore for verbose discovery: Guide 3.4. Plan mode holds file-tool edits until approval; entered with `Shift+Tab`, `/plan`, `claude --permission-mode plan`: Permission modes, Commands. Explore is read-only ("excludes Edit, Write") and starts without CLAUDE.md: Subagents. Refinement techniques: Guide 3.5 ("2-3 concrete input/output examples" is the guide's range). Interview prompt in example 3 is modeled on Best practices ("Brainstorm with Claude first"). |
| q-3C-01 | 3.4 | 2 | Guide 3.4 (single-file fix with a clear stack trace → direct execution). |
| q-3C-02 | 3.5 | 4 | Guide 3.5 (interview pattern for unfamiliar domains); Best practices. |
| q-3C-03 | 3.4 | 4 | Guide 3.4 (plan mode for multi-file and unfamiliar work; Explore subagent to prevent context exhaustion); Subagents (Explore keeps results "out of your main conversation context"). |
| q-3C-04 | 3.5 | 6 | Guide 3.5 (input/output examples; specific test cases with example input and expected output for edge cases). |
| q-3C-05 | 3.5 | 2 | Guide 3.5 (one detailed message for interacting issues; sequential for independent ones). |
| q-3C-06 | 3.4 | 2 | (Rewritten in M15.) Guide 3.4 (plan mode for multi-file and architectural changes; "enables safe codebase exploration and design before committing to changes"; direct execution for simple, well-scoped changes). |
| m-3C-01 | 3.4, 3.5 | — | Plan-mode entry, the "No, keep planning" option and blocked edits: Permission modes ("Analyze before you edit with plan mode", "Review and approve a plan"). Interview prompt: Best practices. Not run end to end in this session (no Claude Code login here). |

## Coverage

Task statement → questions: 3.1 → 4 (q-3A-01, 03, 04, 05) · 3.2 → 3
(q-3B-01, 03, 06) · 3.3 → 3 (q-3A-02, 04, 06) · 3.4 → 3 (q-3C-01, 03, 06) ·
3.5 → 3 (q-3C-02, 04, 05) · 3.6 → 3 (q-3B-02, 04, 05).

Scenario → questions: 2 Code Generation with Claude Code × 7 · 4 Developer
Productivity with Claude × 5 · 5 Claude Code for Continuous Integration × 5 ·
6 Structured Data Extraction × 1. (Scenarios 1 and 3 are Agent SDK systems
without a Claude Code angle, so none are set there.)

Per skill: 2 easy, 2 medium, 2 hard; at least 2 "Select TWO" items with 5
options (3C has 3); single-answer items have 4 options.

## Doubts for the reviewer

1. **q-3B-03 option b (`allowed-tools`).** Correct by the guide, but current
   Claude Code treats `allowed-tools` as pre-approval, not a restriction. A
   learner who knows today's product may pick against it. The why explains
   both; if the exam changes, swap in `disallowed-tools`.
2. **q-3A-03 (`/memory`).** The guide says `/memory` verifies which files are
   loaded; today `/memory` lists locations (even missing files) and
   `/context all` shows what loaded. The why carries both.
3. **q-3A-05.** Relies on docs behavior (concatenation; subfolder files load on
   demand) that the guide states only as "directory-level" files. Marked hard.
4. **q-3B-06 option b.** Its why uses the docs' precedence (personal over
   project) to explain why a same-named personal copy is a bad idea; the guide
   only says "with different names to avoid affecting teammates".
5. **q-3C-04 option e.** The interview pattern is wrong here because the
   outputs are known; a reviewer may feel it is too close to a right answer.
6. Missions m-3A-01, m-3B-01 and m-3C-01 were not run end to end here; files
   and commands follow the docs exactly.

## M15 Step 0 — fixes after the master review (2026-12-12)

The owner's master review found three questions that repeated a lesson example
from their own skill with only the names changed. Each was rewritten in a new
situation that tests the same principle with the same kind of right answer,
and set back to `reviewed: false`:

| Item | Was | Now |
|---|---|---|
| q-3A-01 | A rule in `~/.claude/CLAUDE.md` that a new hire never gets: the same as l-3A-01's QA example (fixture rule a contractor never gets). | Scenario 5. A rule in a gitignored `CLAUDE.local.md` that the CI review job and two teammates never see. Right answer still "move it into the committed project CLAUDE.md". Source: Memory table and "Set up a project CLAUDE.md". |
| q-3A-02 | One `**/*.graphql` glob for files in a dozen packages: the same as l-3A-01's Dockerfile example. | A rule that needs two patterns (`api/specs/**/*.yaml` and `**/*.openapi.json`); right answer adds a second entry to `paths` rather than widening the glob, copying the rule or importing it in a subfolder. Source: Memory ("You can specify multiple patterns"). |
| q-3C-06 | Two search designs with different infrastructure: the same as l-3C-01's job-queue example. | A field rename the ticket calls "small" in code new to the engineer, with event consumers and names built from strings that a text search misses. Right answer: plan mode first, then execute. Not a monolith split (sample question 5). Source: Guide 3.4. |

CLAUDE.md now says: "Before writing a skill's questions, list its lesson
examples and the examples named in plainWords. No question may reuse their
situation, even with new names."

The master review is done, so every other D3 lesson, question and mission is
now `reviewed: true`, and so is q-1A-02 (D1).

Not changed, for the reviewer: q-3C-01 (a one-function fix with a stack trace)
matches a phrase in l-3C-01's plainWords ("a single-file fix with a clear stack
trace"). That phrase is the guide's own description of when to use direct
execution, not a worked situation, so the question was left as it is.

## M16 Step 0 — master review of the M15 rewrites (2026-12-12)

The owner's master review checked the three questions rewritten in M15 Step 0
(q-3A-01, q-3A-02, q-3C-06). No content change; all three are now
`reviewed: true`. Every D3 item is now reviewed.
