# Authoring notes — CCAO-F Domain 3 (Capability, Model, and Context Selection)

Written on 2026-12-12 (milestone M7). Every new item is `reviewed: false`
until an independent review session or the owner's master review checks it.

## Sources read

**Official exam guide v1.1, effective 2026-12-07** (`officialGuideUrl`): the
Domain 3 section in full (Capability Selection; Model and Effort Selection;
Context and Memory Management), Section 3 (the intended candidate uses
"chat, Projects, Artifacts, and the model selector, together with research,
code-executed analysis, file and image uploads, pre-built and approved custom
Skills, connectors … and memory controls including incognito chats"), Section
6 (review Help Center guidance on Projects, Artifacts, Skills, research,
code-executed analysis, connectors, memory and incognito chats; choose among
Projects, Skills, research and code-executed analysis; review, edit and
delete memories), the "no published figures" rule in Section 5, and sample
item 2 for its point that a different model or effort level "affects
reasoning quality, not whether the Project is grounded in current, correctly
scoped knowledge". No scenario or wording from the guide was reused.

**Help Center (support.claude.com)**, read on 2026-12-12:

| Page | Used for |
|---|---|
| [Claude Cowork and chat are one Claude](https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude) | The new unified experience (Pro, Max, Ultra; Team and Enterprise where turned on): no web search toggle, Research from the "+" menu or `/deep-research`, files appear beside the conversation; incognito chats can't create files or run code there; branching isn't available. |
| [What are projects?](https://support.claude.com/en/articles/9517075-what-are-projects) | Projects on all plans; knowledge and instructions; classic Projects shared on Team and Enterprise only; a new version of Projects is in beta and works differently (one conversation, parallel threads, can't be shared). |
| [How can I create and manage projects?](https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects) | Instructions apply to all chats in a Project; "context is not shared across chats within a project unless the information is added into the project knowledge base"; each Project has its own memory; the "Use account memory" setting; memory off for one chat from the "+" menu. |
| [What are artifacts and how do I use them?](https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them) | An artifact opens beside the conversation and can be edited, revisited and shared; available on all plans. |
| [When should I use web search, extended thinking, and research?](https://support.claude.com/en/articles/11095361-when-should-i-use-web-search-extended-thinking-and-research) | Web search for quick facts; Research for many sources, compared and cited. |
| [Use research on Claude](https://support.claude.com/en/articles/11088861-use-research-on-claude) | Research is on paid plans only; it searches the web and connected tools; it uses more of the plan's usage. |
| [Enable and use web search](https://support.claude.com/en/articles/10684626-enable-and-use-web-search) | Web search in an ordinary chat. |
| [Create and edit files with Claude](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude) | Code execution and file creation on all plans; analysis of uploaded data, charts, Excel/Word/PowerPoint/PDF files; the setting is Settings → Capabilities → "Create and edit files" ("Code execution and file creation" in older layouts). |
| [What are skills?](https://support.claude.com/en/articles/12512176-what-are-skills) and [Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude) | Skills hold repeatable procedures, load when relevant and work across Claude; "Skills vs. projects" and "Skills vs. custom instructions"; all plans; need code execution; sharing Skills on Team/Enterprise depends on an owner setting. |
| [Use connectors to extend Claude's capabilities](https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities) and [Use Google Workspace connectors](https://support.claude.com/en/articles/10166901-use-google-workspace-connectors) | Connectors read live data from apps such as Google Drive, Gmail and Calendar, with the user's own permissions; available to all users. |
| [Use Claude's chat search and memory to build on previous context](https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context) | Memory on by default for Free, Pro, Max and Ultra; owners control it on Team and Enterprise; what memory holds; reviewing, editing and deleting entries in Settings ("Your Claude" → Manage, or "Memory" in older layouts); updating memory by telling Claude; pause vs. reset; project memory vs. account memory; deleting a chat doesn't delete memories made from it; searching past chats is paid-only. |
| [Use incognito chats](https://support.claude.com/en/articles/12260368-use-incognito-chats) | Incognito chats: all plans; not saved to history or memory; don't use memory; outside Projects only; the difference from a chat with memory turned off. |
| [Change the model, effort, and thinking settings](https://support.claude.com/en/articles/8664678-change-the-model-effort-and-thinking-settings) | The model menu next to the send button: model, effort, thinking; higher effort is more thorough but slower and uses more of the plan; low and medium for routine tasks; thinking always on for the newest models (lower the effort instead); settings can change mid-chat; admins may limit models. |
| [How do usage and length limits work?](https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work) and [Usage limit best practices](https://support.claude.com/en/articles/9797557-usage-limit-best-practices) | Usage depends on conversation length, model, effort and tools; long chats can be condensed automatically (with code execution on); start a new conversation when a long chat gets heavy. Used for ideas only; no figures copied. |

## Conflicts and hedges

- **No conflict found** between the guide and the Help Center on Domain 3.
  The guide's list of capabilities matches the Help Center's.
- **Classic vs. new claude.ai.** In the unified experience there is no web
  search toggle, Research comes from the "+" menu, and incognito chats can't
  run code or make files. The lessons don't name toggles; they say "an
  ordinary chat that searches the web" and "names and menus differ between
  versions of claude.ai".
- **Two versions of Projects.** The Help Center describes classic Projects
  and a new version in beta (one conversation, parallel threads, not
  shareable). Lessons and items describe classic behavior (knowledge,
  instructions, chats that don't see each other), which is what the guide
  describes.
- **Settings names.** Memory settings are under Settings → "Your Claude"
  (newer layout) or Settings → "Memory" (older). The mission gives both;
  questions say "the memory page in Settings".
- **Left out on purpose:** context-window sizes, usage limits, prices, the
  number of Projects on the free plan, how long incognito chats are kept, and
  which models each plan includes. Questions describe models by role ("the
  most capable model on the plan", "a faster, lighter model"). l-3.2-01 names
  Haiku, Sonnet and Opus once, marked "at the time of writing", without
  ranking them.
- **Plans.** Research and searching past chats need a paid plan; the other
  capabilities are on every plan, with admins in control at work. l-3.1-01
  says so. q-3.1-01 puts the Research user on a Team plan; m-3.1-01 doesn't
  use Research.

## Skill 3.1 — Capability selection

Lesson l-3.1-01, questions q-3.1-01 to q-3.1-06 (2 easy, 2 medium, 2 hard;
2 Select TWO), mission m-3.1-01.

Each capability in the skill summary is the right pick at least once, and
most are also a tempting wrong pick somewhere:

| Capability | Right pick | Tempting wrong pick |
|---|---|---|
| Plain chat | q-3.1-05 a; lesson example "HR: a one-off reply" | q-3.1-01 b (overview from what Claude already knows) |
| Project | q-3.1-03 a; lesson example "QA: a release test summary" | q-3.1-01 c, q-3.1-04 b, q-3.1-05 d, q-3.1-06 b |
| Artifact | q-3.1-05 b | — |
| Research | q-3.1-01 a; lesson example "Marketing: a quick fact or a real scan?" | q-3.1-02 b, q-3.1-03 e, q-3.1-05 c |
| Code-run analysis | q-3.1-02 a; QA example | — |
| Skill | q-3.1-06 a | q-3.1-04 c |
| Connector | q-3.1-03 b | — (q-3.1-03 c, uploading a weekly copy, is the tempting alternative) |
| Memory | q-3.1-04 a | q-3.1-03 d, q-3.1-05 e, q-3.1-06 c |

Choices worth a reviewer's look:

- q-3.1-03: downloading the log each Monday (c) works; it's wrong because the
  connector reads the current version without a manual step or stale copies.
  The stem says the manager works alone, because the Help Center says the
  Google Drive connector can't be added to a shared Project's files.
- q-3.1-04: memory is right because the context changes weekly. Personal
  instructions in Settings are deliberately not an option here.
- q-3.1-06: relies on "Skills vs. custom instructions" and "Skills vs.
  projects" in "What are skills?". The stem says the plan lets members share
  Skills, because sharing depends on an owner setting.

## Skill 3.2 — Model and effort selection

Lesson l-3.2-01, questions q-3.2-01 to q-3.2-06 (2 easy, 2 medium, 2 hard;
2 Select TWO), mission m-3.2-01.

Balance, as asked:

| Kind | Items |
|---|---|
| More capability or effort is right | q-3.2-02, q-3.2-06, q-3.2-04 b; QA example (the risk ranking) |
| The faster or cheaper choice is right | q-3.2-01, q-3.2-05, q-3.2-04 a; QA example (the titles); operations example |
| The model isn't the problem (missing context) | q-3.2-03; education example. Also q-3.3-05 e in skill 3.3. |

"Bigger model" is the right answer in q-3.2-02 and q-3.2-06, where the stem
says the prompt and sources are complete and the miss is in reasoning. The
check's stock-trap list only matches "more capable / different … model" and
"switch … model", so the right options say "the most capable model on the
plan" and "move to"; each question still has at most one stock-trap option.

Choices worth a reviewer's look:

- q-3.2-04 e and the lesson: "effort is about how thoroughly Claude works,
  not how long the answer is". The Help Center says effort controls how much
  thinking Claude applies and how thorough a response is; it doesn't promise
  a length, so the item tells learners to ask for a short format instead.
- q-3.2-05 d ("a colleague checks every result, so it no longer matters which
  model sorts") is the close distractor: review is a safety net, but the case
  for the lighter setting is the test evidence.
- m-3.2-01 keeps usage low: one short made-up task, run twice. Learners
  with only one model compare two effort levels.

## Skill 3.3 — Context and memory management

Lesson l-3.3-01, questions q-3.3-01 to q-3.3-06 (2 easy, 2 medium, 2 hard;
2 Select TWO), mission m-3.3-01.

| Guide topic | Items |
|---|---|
| Restart and summarize | q-3.3-01; lesson QA example; m-3.3-01 steps 4–6 |
| Persist to a Project | q-3.3-04, q-3.3-06; lesson QA and HR examples |
| Rely on memory (and its limits) | q-3.3-04 c, q-3.3-06 b; lesson common trap |
| Memory hygiene: review, edit, delete | q-3.3-03, q-3.3-05 a, q-3.3-06 a; lesson HR example; m-3.3-01 steps 1–2 |
| Project memory vs. account memory | q-3.3-05 |
| Incognito chats: when they fit, and their limits | q-3.3-02; lesson operations example; q-3.3-03 d, q-3.3-05 c as wrong picks; m-3.3-01 step 3 |

Choices worth a reviewer's look:

- q-3.3-05 rests on the Help Center's project-memory rules: in a Project,
  Claude uses that Project's memory plus account memory (from chats outside
  Projects), never another Project's memory, and a Project can be set not to
  use account memory. The stem says the Client B chats happened outside
  Projects so that account memory is the only possible source. Incognito
  isn't available inside Projects, which makes option c wrong.
- q-3.3-02 b's `why` relies on two Help Center points: memory is updated as
  you chat, and deleting a chat doesn't remove memories already made from it.
- The lesson says claude.ai "may condense older parts" of a long chat. The
  Help Center describes automatic context management when code execution is
  on; the lesson hedges it and gives no sizes.

## M8 Step 0 — fixes after the master review (2026-12-12)

- **q-3.1-05 b.** An artifact suits something one person keeps updating and
  shares; it isn't a sheet the whole team edits. The option now reads "An
  artifact for the volunteer schedule the coordinator keeps updating and
  shares with the team", and its `why` says the coordinator keeps it up to
  date for others to read. This makes b the longest option in the question;
  D3's longest-correct share goes from 22% to 28% (under the 40% warning).
- **l-3.3-01, third example.** The old "Communications: a chat nobody needs
  to keep" (a personal note on a personal account) repeated q-3.3-02, so the
  lesson gave that question away. It is now "Operations: rehearsing a
  difficult customer call": a support lead role-plays an angry customer with
  an invented name, order and complaint in an incognito chat, so the made-up
  details don't end up in memory as facts about real work. The Help Center
  basis is unchanged ([Use incognito chats](https://support.claude.com/en/articles/12260368-use-incognito-chats):
  not saved to history or memory).
- **Review flags.** The owner's master review is done, so every D3 lesson,
  question and mission is now `reviewed: true`, and so is q-2.2-07 in D2.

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
| q-3.1-01 | Marketing: a quick fact or a real scan? | marketing overview of five competitors' pricing → HR board paper on how other employers ran four-day-week trials |
| q-3.2-01 | Operations: quick shift reminders (named in the M10 brief) | 40 training reminders from bullet notes → 60 community event listings rewritten into one fixed three-line format |
| q-3.2-03 | Education: when the model wasn't the problem | generic hiking-boot descriptions on the most capable model → wrong health-plan deductibles after raising effort, with no plan documents attached |
| q-3.3-01 | QA: a triage chat that keeps reviving a fixed bug | two-week launch-planning chat that mixes up vendors and an old date → one chat used all week for unrelated HR tasks that leak into each other |
| q-3.3-03 | HR: memory that has gone out of date | memory still holding a product's old name after a rename → memory wrongly assuming the user runs a bakery after helping a friend |
