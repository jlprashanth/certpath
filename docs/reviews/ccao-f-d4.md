# Authoring notes — CCAO-F Domain 4 (Workflow Design and Integration)

Written on 2026-12-12 (milestone M8). Every new item is `reviewed: false`
until an independent review session or the owner's master review checks it.

## Sources read

**Official exam guide v1.1, effective 2026-12-07** (`officialGuideUrl`), read
in full for Domain 4:

- **End-to-End Deliverable Workflows:** Claude across the lifecycle of a
  research, analysis or planning deliverable: requirements analysis, research
  with cited sources, data analysis through code execution, and synthesis
  into an actionable plan.
- **Delegation and Workflow Redesign:** judging an existing workflow by
  Delegation criteria (reversibility, stakes, need for human judgment or
  empathy, accountability), assigning each step as AI-executed,
  human-reviewed or human-retained, and recognizing over-delegation.
- **Repeatable Workflow Design:** a recurring task done by hand or with
  unstructured prompting, redesigned with Projects, Skills, connectors and
  code-executed steps, for consistency across runs and users, and handed off
  to a colleague who owns it afterward.
- **Capability Communication:** for stakeholders with little AI
  familiarity: what Claude can and can't reliably do for a proposed use case,
  the human oversight kept, and realistic outcomes, without overstating or
  understating.

Also read: Section 1 ("design and maintain repeatable Claude-supported
workflows for themselves and their teams"), Section 3 (candidates who support
adoption, "use-case identification, and process reimagination", and who
recognize "when human expertise, validation, or escalation is required"),
Section 5's rule that items don't need published figures, and Section 6
("deciding which steps of a workflow Claude may execute and which a person
must retain"). The three sample items are for Domains 2, 5 and 6; none of
their scenarios or wording was reused.

**Help Center (support.claude.com)**, read on 2026-12-12:

| Page | Used for |
|---|---|
| [What are projects?](https://support.claude.com/en/articles/9517075-what-are-projects) | Projects on all plans; knowledge and instructions; classic Projects can be shared on Team and Enterprise only, with "Can view" or "Can edit"; the new version of Projects (beta) can't be shared. |
| [How can I create and manage projects?](https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects) | Instructions apply to every chat in a Project; "Context is not shared across chats within a project unless the information is added into the project knowledge base"; sharing permissions; each Project's own memory. |
| [Manage project visibility and sharing](https://support.claude.com/en/articles/9519189-manage-project-visibility-and-sharing) | Sharing a Project shares its knowledge and instructions, but "your chats will remain private unless you choose to share them"; "Can edit" lets a member change instructions and knowledge; admins can turn sharing off. |
| [Share a chat with specific people](https://support.claude.com/en/articles/16762496-share-a-chat-with-specific-people) | A shared chat is a view-only snapshot; recipients generally can't continue it (some Team and Enterprise members may). Used to make "send them a link to your last chat" a weak handoff. |
| [What are skills?](https://support.claude.com/en/articles/12512176-what-are-skills) | Skills teach Claude to do a task "in a repeatable way"; they improve consistency; "Skills vs. projects"; organization-provisioned Skills give everyone the same procedure; Skills need code execution. |
| [Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude) | Custom Skills aren't visible to colleagues until shared; on Team and Enterprise a Skill can be shared (view-only for recipients, who get updates automatically) or published to the organization; test a Skill with a few different prompts. |
| [Provision and manage skills for your organization](https://support.claude.com/en/articles/13119606-provision-and-manage-skills-for-your-organization) | Owners provision Skills to everyone; published items stay in the library if the author leaves. Background only; no item depends on admin steps. |
| [Use connectors to extend Claude's capabilities](https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities) | Connectors read live data; "Claude inherits each person's permissions from the connected service"; on Team and Enterprise an owner enables a connector, but "each person still needs to authenticate individually". |
| [Claude Cowork and chat are one Claude](https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude) | In the new experience Claude can work through several steps from one request; a permission setting controls how often Claude checks with you; "for work with real consequences, like sending messages or changing important files, stay close and review what Claude does". |
| [Use research on Claude](https://support.claude.com/en/articles/11088861-use-research-on-claude) | Research is on paid plans; it searches the web and connected tools and uses more of the plan's usage. |
| [Create and edit files with Claude](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude) | Code execution on all plans; "perform advanced analyses on uploaded data"; the setting's names ("Create and edit files" / "Code execution and file creation"). |
| [Claude is providing incorrect or misleading responses](https://support.claude.com/en/articles/8525154-claude-is-providing-incorrect-or-misleading-responses-what-s-going-on) | Claude can be confidently wrong, may not have up-to-date information, and can produce authoritative-looking quotes that aren't grounded; don't treat it as a single source of truth; review cited sources. Main basis for 4.4. |

## Conflicts and hedges

- **No conflict found** between the guide and the Help Center on Domain 4.
- **One request or many steps.** The guide describes a deliverable as a
  lifecycle of steps with checks between them. The Help Center's new
  unified experience says you can hand Claude a whole task and it works
  through the steps on its own. These fit together: l-4.1-01 says newer
  versions of claude.ai can run several steps from one request, and that you
  can still ask Claude to stop after each step so you can check it.
- **Classic vs. new Projects.** Handoff items rely on sharing a Project,
  which only classic Projects on Team and Enterprise plans can do. Stems that
  share a Project say the team is on a Team plan, and the lesson says sharing
  is a Team and Enterprise feature that admins control.
- **Left out on purpose:** prices, usage limits, context sizes, model
  versions, the number of Projects on the free plan, scheduled tasks (new and
  changing), and admin-only settings such as connector action restrictions.

## Skill 4.1 — End-to-end deliverable workflows

Lesson l-4.1-01, questions q-4.1-01 to q-4.1-06 (2 easy, 2 medium, 2 hard;
2 Select TWO), mission m-4.1-01.

| Lifecycle step (guide) | Items |
|---|---|
| Requirements analysis | q-4.1-02; lesson QA example |
| Research with cited sources | q-4.1-01; lesson HR example |
| Data analysis through code | q-4.1-03, q-4.1-04; lesson operations example; mission step 2 |
| Synthesis into an actionable plan | q-4.1-06; mission step 3 |
| Errors that spread from an early step | q-4.1-04, q-4.1-05; lesson common trap; mission step 8 |

Overlap check against D1–D3: q-1.2-01 and q-1.2-05 are about splitting a
big job into stages; D4 items assume the stages exist and test what is
checked at each handoff and how a mistake travels. q-2.2-* verify claims in
one output; q-4.1-01 is about *when* to check (before the next step uses the
figures), with "check everything at the end" as the main wrong answer.

Choices worth a reviewer's look:

- q-4.1-04 c (tell Claude in the plan chat that the regions are the same and
  ask it to revise) is the close distractor. Claude might recalculate, but
  nothing guarantees it, and the manager would have no checked figures.
- q-4.1-05 c (ask the recommendations step to flag surprising figures) is
  wrong because that step only sees the on-time rates. A reviewer may feel
  it is partly helpful; the `why` says why it can't catch this error.
- l-4.1-01 hedges the new one-request experience (see "Conflicts and
  hedges").

## Skill 4.2 — Delegation and workflow redesign

Lesson l-4.2-01, questions q-4.2-01 to q-4.2-06 (2 easy, 2 medium, 2 hard;
2 Select TWO), mission m-4.2-01.

| Guide criterion or topic | Items |
|---|---|
| Reversibility | q-4.2-01 (payments), q-4.2-03 c (public replies) |
| Stakes | q-4.2-01, q-4.2-03 e, q-4.2-05 a |
| Human judgment or empathy | q-4.2-02, q-4.2-06; lesson HR example |
| Accountability | q-4.2-05 b, q-4.2-02 c; lesson QA example (release call) |
| Over-delegation | q-4.2-05 (the item asks for it directly), q-4.2-01 b and d, q-4.2-03 c, q-4.2-04 c |
| Handing over too little | q-4.2-01 c, q-4.2-03 d |
| Redesign vs. bolt-on | q-4.2-04; lesson project-management example; mission step 5 |

The three groups follow the guide's words: AI-executed, human-reviewed and
human-retained, written as "Claude does it", "Claude does it, then a person
checks" and "a person keeps it". The Help Center's line "for work with real
consequences, like sending messages or changing important files, stay close
and review what Claude does" supports the checked group.

Overlap check against D1–D3: D2 skill 2.3 asks how deeply to review one
output. D4 skill 4.2 asks who does each step of a process, so no item here
asks "how much review"; each asks for an assignment.

Choices worth a reviewer's look:

- q-4.2-05 asks which TWO proposals hand over *too much*, so the right
  options describe bad moves. The stem says so plainly. Options c to e are
  sound proposals, and their `why` says so.
- q-4.2-01 b (Claude approves payments under $1,000) is a common real-world
  rule. It is wrong here because the match behind the payment was never
  checked; a reviewer may want the stem to say there are no approval rules.
- The lesson's HR example (Claude summarizes applications, a panel decides)
  touches Domain 6 (use-case appropriateness and bias). It stays on who does
  each step and doesn't judge whether AI screening is allowed. The mission's
  redesign step asks what check to add if Claude sorts applications.

## Skill 4.3 — Repeatable workflow design

Lesson l-4.3-01, questions q-4.3-01 to q-4.3-06 (2 easy, 2 medium, 2 hard;
2 Select TWO), mission m-4.3-01.

As asked, the items test what makes a workflow repeatable, not which
capability to pick. Every right answer moves something out of one person's
prompt, head or chats into a shared, written setup, or tests it with
someone else.

| Topic | Items |
|---|---|
| Consistency across people | q-4.3-01, q-4.3-03, q-4.3-06; lesson QA example |
| Consistency across runs | q-4.3-04; lesson operations example |
| Written steps and definitions | q-4.3-03 b, q-4.3-04, q-4.3-06; mission steps 2 and 6 |
| Code-run steps for numbers | q-4.3-03 b, q-4.3-04, q-4.3-06; lesson QA and operations examples |
| Testing with someone else or known answers | q-4.3-06; lesson QA and operations examples; mission step 5 |
| Handoff to a new owner | q-4.3-02, q-4.3-05; lesson education example |

Help Center facts the handoff items rest on:

- Chats in a Project don't share context unless it's in the knowledge base,
  and chats in a shared Project stay private unless shared ("How can I create
  and manage projects?", "Manage project visibility and sharing"). Basis for
  q-4.3-02 a and c, and the lesson's handoff paragraph.
- "Can edit" lets a member change instructions and knowledge; "Can view"
  doesn't. Basis for q-4.3-05 a and c.
- Connectors use each person's own permissions, and each person
  authenticates individually ("Use connectors…"). Basis for q-4.3-05 b and d.
- A shared chat is a view-only snapshot ("Share a chat with specific
  people"). Basis for q-4.3-02 b.

Overlap check against D3: q-3.1-03 (weekly report: Project plus connector)
and q-3.1-06 (incident summaries: a Skill) ask which capability fits. Here
the capabilities are given or named only as "the shared setup", and the
question is how to make results the same for every person and every run.

Choices worth a reviewer's look:

- q-4.3-04 b (paste last month's report as a pattern) is a real, partly
  useful technique. It's wrong because it copies last month's choices and
  never defines the measures.
- q-4.3-06 and the lesson say memory "comes from each person's own chats".
  The Help Center says memory is built from your chats and each Project has
  its own memory; it doesn't say how memory works for several people in one
  shared Project, so no item depends on that.
- The lesson's QA example says the lead puts the format "into a Skill the
  team uses". Sharing Skills depends on the plan and an owner setting; the
  lesson's last paragraph says so.

## Skill 4.4 — Capability communication

Lesson l-4.4-01, questions q-4.4-01 to q-4.4-06 (2 easy, 2 medium, 2 hard;
2 Select TWO), mission m-4.4-01.

| Guide topic | Items |
|---|---|
| What Claude can and can't reliably do for a use case | q-4.4-01; lesson QA example |
| The human oversight kept | q-4.4-01 a, q-4.4-03 b, q-4.4-06 a and c |
| Realistic expected outcomes | q-4.4-02, q-4.4-03, q-4.4-06 b; lesson project-management example |
| Setting expectations before a rollout | q-4.4-02; lesson project-management example; mission |
| Answering someone who trusts Claude too much | q-4.4-04; lesson QA example; mission step 5 |
| Answering someone who dismisses it | q-4.4-05; lesson HR example; mission step 5 |
| No overstating (hype) | q-4.4-01 b and d, q-4.4-02 b, q-4.4-03 c and e, q-4.4-05 c, q-4.4-06 b |
| No understating | q-4.4-01 c, q-4.4-02 c, q-4.4-03 d, q-4.4-04 b, q-4.4-05 d, q-4.4-06 d |

The "where it's unreliable" list in the lesson paraphrases the Help Center
page on incorrect or misleading responses: confident errors, quotes that look
authoritative but aren't grounded, possibly out-of-date knowledge, and not
treating Claude as a single source of truth. "Lacks your organization's
context unless you give it" is the D1 point about context Claude doesn't have
by default.

Choices worth a reviewer's look:

- In every question the right answer is the balanced one, which tends to be
  the longest. Wrong options were lengthened so that the right answer is the
  longest option in only q-4.4-04 and q-4.4-06.
- q-4.4-06 b ("three times faster overall") is the close distractor: true
  for drafting only. q-4.4-06 d (hiding Claude's part) also touches Domain 6
  transparency; here it is wrong as understating.
- q-4.4-01 d and q-4.4-05 c are model-based overstatements ("the most
  capable model", "newer models no longer make things up"). They don't match
  the check's stock-trap patterns, but a reviewer may count them as traps.
- The lesson's HR example and q-4.4-05 both answer a skeptic. The scenarios
  differ (an HR manager on policy work; a principal after a bad experience),
  and the question asks for two moves, one of which (a small trial) the
  example only implies.

## M9 Step 0 — fixes after the master review (2026-12-12)

- **q-4.2-05.** The stem asked which TWO changes "hand over too much", so the
  right answers are the bad moves, which is easy to misread. The question now
  reads: "Which TWO suggestions should the team turn down because they hand
  over too much? (Select TWO.)" Options and answers are unchanged.
- **q-4.3-05.** Google Drive files can be added only to a *private* Project's
  knowledge; in a Project that isn't private the Drive option is dimmed
  ([Google Drive connector docs](https://claude.com/docs/connectors/google/drive),
  and "Use Google Workspace connectors": "This option will be disabled for
  shared projects"). This Project is about to be shared, so the stem now says
  the coordinator turns on the Google Drive connector in each chat to read the
  live enrollment sheet. Options a–c and e still fit unchanged. Option d's
  text still works as the distractor ("keep the coordinator's connection in
  the Project"); its `why` now says the connection belongs to the
  coordinator's account and is turned on chat by chat, not stored in the
  Project.
- **Reviewed.** The owner's master review of Domain 4 is done, so every D4
  lesson, question and mission is now `reviewed: true`.

## M10 Step 0 — lesson examples that gave questions away (2026-12-12)

Rule added to CLAUDE.md: a question must not reuse the situation of a lesson
example in the same skill (same principle, different role, task and details).
Each skill's example titles were listed next to its question stems, and every
question whose task, symptom and fix matched an example in its own skill was
rewritten to test transfer: same principle and same kind of right answer, in a
different role, task and details. Rewritten items are `reviewed: false` until
the next master review.

| Question | Lesson example it repeated | Old scenario → new scenario |
|---|---|---|
| q-4.1-01 | HR: a hybrid-work proposal built on research | research figures (rates, rents) checked before a code-run cost comparison → a draft customer survey checked before it goes out and feeds analysis |
| q-4.1-03 | Operations: a staffing plan for the holiday rush | a code-run attendance rate that looks too high → two files combined with code, checked for dropped or doubled students before analysis |
| q-4.3-02 | Education: handing over the term attendance report | handing an inventory forecast to a new owner → the handoff between two workflow steps (event brief to venue quote) |
| q-4.3-03 | QA: a weekly test summary anyone on the team can write | two coordinators' weekly portfolio summaries that differ → four agents' refund replies that differ in structure and eligibility answers |
| q-4.4-01 | QA: can we skip test design now? | director asks whether Claude can take over contract reviews → new HR assistant asks whether they can rely on Claude for benefits questions |
| q-4.4-05 | HR: a manager who thinks it's useless | principal says AI invents quotes → finance manager says fixing drafts takes as long as writing them |

Left as is, noted for the reviewer: q-4.3-05 (handing over an education term report) shares a setting with the education handover example, but tests a different fix (edit access and each person's own Drive connection), so it doesn't meet the bar. q-4.3-06 shares the "test with someone else" step with the QA example but its situation is know-how stuck in one person's prompt.
