# CCAR-F blind audit (M18)

Written on 2026-12-12. Audit of all 90 CCAR-F questions (18 per domain): a
solver answered every question without the key, then the answers were
compared with the key and every disagreement or doubt was classified.

## Method

1. The Domain 5 master review was recorded first (Step 0, see
   `ccar-f-d5.md`). The auditing session read `CLAUDE.md`,
   `docs/CONTENT-FORMAT.md` and the full CCAR-F guide (v1.1, Effective
   November 2026, from `officialGuideUrl`) before opening any CCAR-F content
   or review log.
2. `node scripts/export-blind.mjs` wrote every question to
   `/tmp/blind/questions.json` (outside the repository): id, domain, scenario
   name, stem, how many answers to select, and the option texts in a new
   seeded shuffle with new letters. Correct flags, whys, takeaways and
   lessons were left out. The letter map went to a separate folder
   (`/tmp/blind-key/`) that the solver was told not to open.
3. A separate subagent read **only** the guide text and the export, and
   answered all 90 questions with letter(s), a confidence (high / medium /
   low) and one sentence of reasoning. It reported reading nothing else.
4. The auditing session then mapped the letters back to option ids and
   compared them with the key (all-or-nothing, as the app scores).
5. Classes for every mismatch and every low-confidence match: **key wrong**
   (the blind answer is right), **ambiguous** (two options defensible as
   written), **giveaway** (stem or options point to the answer without the
   knowledge being tested), **solver error** (key right, item fair).

The letters below are the export's shuffled letters, not the app's option ids.

## Agreement

| Domain | Questions | Match | Agreement | High | Medium | Low |
|---|---|---|---|---|---|---|
| d1 Agentic Architecture & Orchestration | 18 | 18 | 100% | 18 | 0 | 0 |
| d2 Tool Design & MCP Integration | 18 | 18 | 100% | 17 | 1 | 0 |
| d3 Claude Code Configuration & Workflows | 18 | 18 | 100% | 17 | 1 | 0 |
| d4 Prompt Engineering & Structured Output | 18 | 18 | 100% | 17 | 1 | 0 |
| d5 Context Management & Reliability | 18 | 18 | 100% | 18 | 0 | 0 |
| **Overall** | **90** | **90** | **100%** | 87 | 3 | 0 |

## Classification

No question needed a class: there were **no mismatches** and **no
low-confidence matches**. So there are no "key wrong", "ambiguous",
"giveaway" or "solver error" items, and **no content was changed** by this
audit (no Step 3 fixes).

### Medium-confidence matches (checked, no change)

These matched the key but the solver hesitated. Each was read against the
item, its whys and the review logs.

| id | Why the solver hesitated | Verdict |
|---|---|---|
| q-2A-05 | The wrong option that removes the docs and database servers seemed partly defensible. | Fair. That option is a believable move, and its why gives the specific flaw (engineers still need those tools; scope them to a role instead). Working as a distractor should. |
| q-3A-05 | The answer rests on how Claude Code loads CLAUDE.md files (combined, not overridden; subfolder files load on demand), which the guide names only as "directory-level" files. | Fair, and sourced: the facts are logged from code.claude.com Memory in `ccar-f-d3.md` and listed in `ccar-f-watchlist.md`. A learner who knows only the guide may find it hard; the lesson `l-3A-01` teaches it. Keep on the watchlist. |
| q-4A-03 | The solver was less sure of the second answer (an example where the right output is null). | Fair. Guide 4.2 (few-shot for varied structures and null extraction) and 4.3 (nullable fields to prevent fabrication) support both answers; the stem names both symptoms (null when stated, invented when absent). |

### Extra check: could the answers be found from the wording alone?

A clean 100% with 87 high-confidence answers could mean the items are fair
and the solver knows the guide, or that the wording leads to the answer. The
solver itself remarked that most correct options follow the guide's own
task-statement wording. Two quick measures, run over all 90 questions:

- **Echo of the guide.** For each option, the share of its three-word
  sequences that also appear in the guide. The correct option(s) scored
  highest in 34 of 90 questions; picking at random would match about 17.
  But in only 7 questions do the correct options beat *every* wrong option
  on this measure, and by small margins (largest: q-5C-04, 0.21 against
  0.07; next q-3B-04, 0.12 against 0.00). Wrong options use the guide's
  vocabulary too, so no single item can be solved by matching phrases.
- **Echo of the stem.** The correct option(s) repeated the most stem words
  in 23 of 90 questions, against about 17 by chance: a small lean, not a
  pattern.

The content check's own cue measures (longest option, odd one out, reason
gap, openers) pass with no warnings.

Borderline item, left unchanged (it matched with high confidence, so it is
outside the classification rule, and it was just master-reviewed):

- **q-5C-04** — the stem says "The subagents' outputs don't include dates",
  which names the missing piece; with the year diagnosis already given, only
  two options mention dates. It still tests the guide's point (ask for the
  date as a structured field rather than let synthesis infer it), but it is
  easier than its difficulty 2 suggests. Possible fix if the master reviewer
  agrees: drop that sentence so the "work it out from the wording" option
  becomes a stronger distractor.

## What this does and does not show

- Every key agrees with an independent, guide-prepared solver. No key looks
  wrong and no item looked ambiguous to it.
- One solver is one reading. A model that knows Claude products well is a
  strong candidate, so 100% here does not mean a beginner will find the bank
  easy, or that the real exam will feel the same. The bank leans on guide
  wording somewhat more than chance, as the guide's own sample questions do.

## Answer sheet

### Domain 1 — Agentic Architecture & Orchestration

| id | scenario | blind | key | match | confidence | reasoning (blind solver) |
|---|---|---|---|---|---|---|
| q-1A-01 | Customer Support Resolution Agent | A | A | yes | high | stop_reason tool_use means execute the tool and return a tool_result keyed to the tool_use id so the loop continues (Task 1.1). |
| q-1A-02 | Developer Productivity with Claude | D | D | yes | high | Open-ended investigation of an undocumented legacy flow calls for adaptive decomposition: map structure first, then a prioritized plan that adapts as dependencies appear (1.6). |
| q-1A-03 | Multi-Agent Research System | B,D | B,D | yes | high | Loop control should key on stop_reason, with an iteration cap only as a safety net, not parsing text signals or caps as the primary stop (1.1 anti-patterns). |
| q-1A-04 | Claude Code for Continuous Integration | B | B | yes | high | Predictable, fixed multi-aspect reviews suit prompt chaining; dynamic decomposition is for open-ended investigation (1.6). |
| q-1A-05 | Customer Support Resolution Agent | B,C | B,C | yes | high | Parallel tool calls are answered by running all of them and returning each tool_result with its matching tool_use_id together in the next user message (sound API practice; guide 1.1 on returning results). |
| q-1A-06 | Developer Productivity with Claude | B | B | yes | high | Unknown root cause is an open-ended investigation, so model-driven next-step choice beats any pre-configured sequence (1.1, 1.6). |
| q-1B-01 | Multi-Agent Research System | D | D | yes | high | Subagents do not inherit context, so complete prior findings with sources must be written into the synthesis prompt (1.3). |
| q-1B-02 | Developer Productivity with Claude | C | C | yes | high | The coordinator's allowedTools must include Task to spawn subagents (1.3). |
| q-1B-03 | Multi-Agent Research System | A,E | A,E | yes | high | Coordinator should dynamically pick subagents by query complexity and partition scope across search agents to avoid duplication (1.2). |
| q-1B-04 | Multi-Agent Research System | A | A | yes | high | Iterative refinement: coordinator spots the gap, re-delegates targeted queries, and re-invokes synthesis (1.2). |
| q-1B-05 | Developer Productivity with Claude | A,E | A,E | yes | high | Structured findings separating content from metadata, passed in full in the next prompt, preserve attribution across the handoff (1.3). |
| q-1B-06 | Multi-Agent Research System | A | A | yes | high | Emit independent Task calls together in one response for parallelism, but synthesis depends on their output so it comes later (1.3). |
| q-1C-01 | Customer Support Resolution Agent | C | C | yes | high | Business rules needing guaranteed compliance belong in a tool-call interception hook that blocks and redirects to escalation (1.5). |
| q-1C-02 | Customer Support Resolution Agent | B | B | yes | high | Handoff to a human without the transcript needs a structured summary with ID, root cause, amount and recommended action (1.4). |
| q-1C-03 | Customer Support Resolution Agent | B,E | B,E | yes | high | Only programmatic enforcement (prerequisite gate, blocking hook) gives deterministic guarantees; prompt changes and self-reports stay probabilistic (1.4, 1.5). |
| q-1C-04 | Developer Productivity with Claude | B | B | yes | high | Context is mostly valid, so resume the named session and tell it which specific files changed for targeted re-analysis (1.7). |
| q-1C-05 | Code Generation with Claude Code | D,E | D,E | yes | high | With mostly stale tool results, start fresh with an injected structured summary and re-read the changed code (1.7). |
| q-1C-06 | Structured Data Extraction | C | C | yes | high | A PostToolUse hook normalizes heterogeneous formats deterministically before the model processes them (1.5). |

### Domain 2 — Tool Design & MCP Integration

| id | scenario | blind | key | match | confidence | reasoning (blind solver) |
|---|---|---|---|---|---|---|
| q-2A-01 | Multi-Agent Research System | C | C | yes | high | Tool descriptions are the primary selection mechanism, so differentiate them with sources, examples and when-to-use-the-other (2.1). |
| q-2A-02 | Developer Productivity with Claude | A | A | yes | high | Scope each agent's tools to its role so out-of-specialization tools can't be misused (2.3). |
| q-2A-03 | Structured Data Extraction | A | A | yes | high | Force the specific tool on the first turn to guarantee it runs first, then handle later steps in follow-up turns (2.3, 4.3). |
| q-2A-04 | Customer Support Resolution Agent | A,C | A,C | yes | high | Keyword-sensitive system prompt rules create unintended tool associations, and a minimal description needs boundaries (2.1). |
| q-2A-05 | Developer Productivity with Claude | C,D | C,D | yes | medium | Too many tools degrades selection, so scope by role, and differentiate the overlapping build tools' descriptions (2.1, 2.3); E is tempting but drops needed capability. |
| q-2A-06 | Claude Code for Continuous Integration | A | A | yes | high | Replace a generic tool with constrained purpose-specific tools; a read-only token would also block the needed comment posting (2.3). |
| q-2B-01 | Code Generation with Claude Code | B,C | B,C | yes | high | Shared servers go in project .mcp.json with ${VAR} expansion so no secret is committed (2.4). |
| q-2B-02 | Multi-Agent Research System | C | C | yes | high | A valid empty result is a success, not an access failure, and must be distinguishable from errors (2.2). |
| q-2B-03 | Developer Productivity with Claude | D,E | D,E | yes | high | Structured errorCategory plus isRetryable lets the agent retry transient errors and stop on permission errors (2.2). |
| q-2B-04 | Developer Productivity with Claude | B | B | yes | high | Enhance MCP tool descriptions so the agent stops preferring built-in Grep over the more capable tool (2.4). |
| q-2B-05 | Multi-Agent Research System | A,B | A,B | yes | high | Resources expose content catalogs and static reference data; actions like summarize, search and access requests are tools (2.4). |
| q-2B-06 | Customer Support Resolution Agent | C,D | C,D | yes | high | Transient error is retryable with description; business rule violation is non-retryable with a customer-friendly explanation (2.2); A wrongly marks permission retryable and B treats empty results as an error. |
| q-2C-01 | Developer Productivity with Claude | C | C | yes | high | Finding files by name pattern is a Glob job (2.5). |
| q-2C-02 | Code Generation with Claude Code | D | D | yes | high | Grep for a distinctive part of the error message to locate where it is raised (2.5). |
| q-2C-03 | Developer Productivity with Claude | C | C | yes | high | When Edit can't find unique anchor text, fall back to Read plus Write (2.5). |
| q-2C-04 | Developer Productivity with Claude | A,E | A,E | yes | high | Build understanding incrementally: Grep for entry points, then Read following imports, not reading everything upfront (2.5). |
| q-2C-05 | Claude Code for Continuous Integration | A | A | yes | high | Trace usage across wrapper modules by identifying all exported/imported names and searching each (2.5). |
| q-2C-06 | Code Generation with Claude Code | A,B | A,B | yes | high | Edit fits a unique one-line change and Write fits creating a new file; Grep vs Glob roles are swapped in C and D (2.5). |

### Domain 3 — Claude Code Configuration & Workflows

| id | scenario | blind | key | match | confidence | reasoning (blind solver) |
|---|---|---|---|---|---|---|
| q-3A-01 | Claude Code for Continuous Integration | D | D | yes | high | Team-wide conventions belong in the committed project CLAUDE.md, not personal or gitignored files (3.1). |
| q-3A-02 | Developer Productivity with Claude | D | D | yes | high | A path-scoped rule takes multiple glob patterns, so add the JSON pattern to the same rule rather than broadening to everything or duplicating (3.3). |
| q-3A-03 | Code Generation with Claude Code | B | B | yes | high | /memory shows which memory files are loaded, the right first diagnostic for inconsistent behavior (3.1). |
| q-3A-04 | Claude Code for Continuous Integration | C,E | C,E | yes | high | Path-scoped rules load only for matching files and a rarely used procedure fits an on-demand skill; @import still loads everything (3.2, 3.3). |
| q-3A-05 | Developer Productivity with Claude | C,D | C,D | yes | medium | From Claude Code behavior rather than the guide: ancestor CLAUDE.md files load and combine at launch, while subdirectory files load on demand when files there are read. |
| q-3A-06 | Code Generation with Claude Code | C | C | yes | high | Single * doesn't cross directories; ** is needed to match subfolders (3.3 glob patterns). |
| q-3B-01 | Code Generation with Claude Code | D | D | yes | high | Always-applicable standards go in CLAUDE.md, occasional task workflows go in on-demand skills (3.2). |
| q-3B-02 | Claude Code for Continuous Integration | A | A | yes | high | --output-format json with --json-schema produces machine-parseable findings for inline comments (3.6). |
| q-3B-03 | Developer Productivity with Claude | A,C | A,C | yes | high | context: fork isolates verbose output and allowed-tools restricts the skill to read-only tools (3.2). |
| q-3B-04 | Claude Code for Continuous Integration | D | D | yes | high | Include prior findings and ask for only new or still-unaddressed issues to avoid duplicate comments (3.6). |
| q-3B-05 | Claude Code for Continuous Integration | A,D | A,D | yes | high | An independent review instance beats self-review, and CLAUDE.md is how CI-invoked Claude Code gets review criteria (3.6, 4.6). |
| q-3B-06 | Code Generation with Claude Code | A | A | yes | high | Personal variants go in ~/.claude/skills/ under a different name so the team version still works (3.2). |
| q-3C-01 | Code Generation with Claude Code | A | A | yes | high | A single-function fix with a clear stack trace is a direct-execution task (3.4). |
| q-3C-02 | Developer Productivity with Claude | A | A | yes | high | The interview pattern surfaces failure modes before implementing in an unfamiliar domain (3.5). |
| q-3C-03 | Developer Productivity with Claude | B,C | B,C | yes | high | Plan mode for architectural change plus the Explore subagent to keep verbose discovery out of main context (3.4). |
| q-3C-04 | Structured Data Extraction | C,D | C,D | yes | high | Concrete input/output examples fix inconsistent interpretation and a specific failing test case fixes the edge case (3.5). |
| q-3C-05 | Code Generation with Claude Code | B,D | B,D | yes | high | Interacting issues go together in one detailed message, independent ones separately (3.5). |
| q-3C-06 | Code Generation with Claude Code | D | D | yes | high | Hidden readers (event consumers, string-built names) make this a multi-file change with unknown scope, so plan mode first (3.4). |

### Domain 4 — Prompt Engineering & Structured Output

| id | scenario | blind | key | match | confidence | reasoning (blind solver) |
|---|---|---|---|---|---|---|
| q-4A-01 | Claude Code for Continuous Integration | B | B | yes | high | Explicit categorical criteria beat confidence-based instructions for precision (4.1). |
| q-4A-02 | Developer Productivity with Claude | B | B | yes | high | Few-shot examples are the most effective way to get consistent format when prose instructions don't (4.2). |
| q-4A-03 | Structured Data Extraction | C,D | C,D | yes | medium | Few-shot examples across varied structures fix null extraction, and showing a true-absence case discourages fabricated values (4.2, 4.3); C is the less certain of the two. |
| q-4A-04 | Structured Data Extraction | C | C | yes | high | Temporarily disable the high-false-positive category to restore trust while fixing it, keeping the accurate one (4.1). |
| q-4A-05 | Claude Code for Continuous Integration | B,E | B,E | yes | high | An explicit criterion plus few-shot examples contrasting acceptable vs genuine patterns cut false positives while keeping real bugs (4.1, 4.2). |
| q-4A-06 | Multi-Agent Research System | D | D | yes | high | A few examples that explain reasoning on borderline cases help the model generalize to unlisted types (4.2). |
| q-4B-01 | Customer Support Resolution Agent | A | A | yes | high | Tool use with a JSON schema is the most reliable way to eliminate JSON syntax errors (4.3). |
| q-4B-02 | Structured Data Extraction | C,D | C,D | yes | high | Nullable fields prevent fabricated values and an 'unclear' enum value captures ambiguity (4.3). |
| q-4B-03 | Structured Data Extraction | D | D | yes | high | tool_choice any forces a tool call while letting the model pick which extraction schema fits the unknown document type (4.3). |
| q-4B-04 | Structured Data Extraction | D,E | D,E | yes | high | Retries fix format and structural errors but not absent, external or genuinely conflicting source information (4.4). |
| q-4B-05 | Structured Data Extraction | A,D | A,D | yes | high | Schemas don't catch semantic errors, so use a code check with retry-with-feedback and a conflict_detected flag for source inconsistencies (4.3, 4.4). |
| q-4B-06 | Claude Code for Continuous Integration | B | B | yes | high | A detected_pattern field enables systematic analysis of dismissal patterns (4.4). |
| q-4C-01 | Multi-Agent Research System | B | B | yes | high | Resubmit only failed custom_ids, chunking those that exceeded context; expired ones can go as-is (4.5). |
| q-4C-02 | Claude Code for Continuous Integration | B,C | B,C | yes | high | Batch API fits latency-tolerant non-blocking jobs without mid-request tool calling (4.5). |
| q-4C-03 | Structured Data Extraction | B | B | yes | high | Max wait 8h plus 24h processing is 32h, under 36h; 16h or daily schedules can exceed it (4.5). |
| q-4C-04 | Developer Productivity with Claude | A | A | yes | high | An independent instance without the generator's reasoning context catches more than self-review or extended thinking (4.6). |
| q-4C-05 | Structured Data Extraction | A,C | A,C | yes | high | Per-document passes avoid attention dilution and a separate cross-document integration pass catches mismatches (4.6). |
| q-4C-06 | Claude Code for Continuous Integration | D | D | yes | high | Per-finding confidence from a verification pass, calibrated against labeled findings, enables routing (4.6, 5.5). |

### Domain 5 — Context Management & Reliability

| id | scenario | blind | key | match | confidence | reasoning (blind solver) |
|---|---|---|---|---|---|---|
| q-5A-01 | Customer Support Resolution Agent | B | B | yes | high | Persist transactional facts in a case-facts block outside summarized history (5.1). |
| q-5A-02 | Developer Productivity with Claude | B | B | yes | high | Scratchpad files of key findings counter context degradation in long sessions (5.4). |
| q-5A-03 | Multi-Agent Research System | C,D | C,D | yes | high | Lead with a key-findings summary plus section headers for lost-in-the-middle, and have upstream agents return structured data instead of verbose reasoning (5.1). |
| q-5A-04 | Customer Support Resolution Agent | D | D | yes | high | Trim verbose tool outputs to relevant fields before they accumulate in context (5.1). |
| q-5A-05 | Code Generation with Claude Code | A,D | A,D | yes | high | /compact reduces verbose discovery context and subagents isolate narrow exploration while keeping the session (5.4). |
| q-5A-06 | Developer Productivity with Claude | D | D | yes | high | Summarize one phase's findings and inject them into the next phase's subagent prompts (5.4). |
| q-5B-01 | Customer Support Resolution Agent | C | C | yes | high | Honor an explicit request for a human immediately without investigating first (5.2). |
| q-5B-02 | Customer Support Resolution Agent | A | A | yes | high | Multiple matches require asking for additional identifiers, not heuristic selection (5.2). |
| q-5B-03 | Multi-Agent Research System | A,B | A,B | yes | high | Propagate structured info on what failed and why, and annotate coverage gaps in synthesis (5.3). |
| q-5B-04 | Customer Support Resolution Agent | C | C | yes | high | Escalate when policy is silent on the specific request (5.2). |
| q-5B-05 | Customer Support Resolution Agent | B,E | B,E | yes | high | Escalate when the customer reiterates a human request after an offer, or when the agent can't make progress; confidence and sentiment are poor proxies (5.2). |
| q-5B-06 | Multi-Agent Research System | D | D | yes | high | Distinguish valid empty results from access failures with structured error context (5.3). |
| q-5C-01 | Structured Data Extraction | A | A | yes | high | Aggregate accuracy can mask weak document types or fields, so segment before reducing review (5.5). |
| q-5C-02 | Multi-Agent Research System | B | B | yes | high | Annotate conflicting credible statistics with source attribution rather than picking one (5.6). |
| q-5C-03 | Structured Data Extraction | A,D | A,D | yes | high | Calibrate field thresholds on labeled data and route low-confidence or contradictory documents first (5.5). |
| q-5C-04 | Multi-Agent Research System | B | B | yes | high | Require publication/collection dates in structured output so temporal differences aren't read as contradictions (5.6). |
| q-5C-05 | Structured Data Extraction | A,C | A,C | yes | high | Stratified sampling of high-confidence output by type and field plus routing contradictory sources keep automation safe; E is simple not stratified (5.5). |
| q-5C-06 | Multi-Agent Research System | B | B | yes | high | Structured claim-source mappings that synthesis must preserve prevent attribution loss in summarization (5.6). |
