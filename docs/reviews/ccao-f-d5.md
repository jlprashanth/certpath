# Authoring notes — CCAO-F Domain 5 (Configuration and Knowledge Management)

Written on 2026-12-12 (milestone M9). Every new item is `reviewed: false`
until an independent review session or the owner's master review checks it.

## Sources read

**Official exam guide v1.1, effective 2026-12-07** (`officialGuideUrl`), read
in full for Domain 5:

- **Project Configuration:** Project configuration for a defined recurring
  use case: instructions, knowledge sources, Skills and scoped memory;
  choosing among instruction, knowledge source and Skill for each
  requirement; keeping unrelated workstreams isolated.
- **Connector and Knowledge Management:** connecting sources such as Google
  Drive and Gmail; upload-versus-connector trade-offs; curating uploads;
  keeping connected knowledge current, relevant and free of noise.
- **Persistent-Instruction Design:** Project instructions and other
  persistent instructions; the division of labor between persistent
  instructions and per-request prompts; anticipating the use cases and
  constraints that keep outputs uniform.
- **Configuration Lifecycle and Degradation:** an established configuration
  whose output quality has shifted; instructions, knowledge freshness, Skill
  versions and accumulated memory; attributing the degradation to the
  responsible layer and restoring performance.

Also read: Section 1 and 2 ("configure Claude for repeatable use";
"designing, configuring, and maintaining repeatable … workflows"); Section 3
(the candidate "develop[s] Claude Projects", uses "connectors such as Google
Drive, Gmail, and calendar, and memory controls including incognito
chats"); Section 5's rule that items don't need published figures; and
Section 6 ("configure at least one Project with instructions, knowledge
sources, and a Skill for a recurring task; connect a workplace data source;
and review, edit, and delete memories").

**Sample item 2** (Domain 5) was read with its rationale. Its scenario (a
proposals Project citing a retired pricing schedule and another client's
terms, with instructions and Skill unchanged) and its wording were not
reused. Its rationale shapes skill 5.4: each symptom has a signature layer,
unchanged layers can't explain a change, and a different model or effort
level "affects reasoning quality, not whether the Project is grounded in
current, correctly scoped knowledge". No D5 item pairs a stale document with
another client's memory, which is the sample's pattern.

**Help Center (support.claude.com) and claude.com/docs**, read on
2026-12-12:

| Page | Used for |
|---|---|
| [What are projects?](https://support.claude.com/en/articles/9517075-what-are-projects) | Projects on all plans; knowledge and instructions; classic Projects can be shared on Team and Enterprise with "Can view" or "Can edit"; the new version of Projects (beta) works as one conversation and can't be shared. |
| [How can I create and manage projects?](https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects) | Instructions apply to all chats in a Project; knowledge is used across all its chats; context isn't shared across chats unless it's in knowledge; "Each project has its own memory"; "Use account memory"; memory off for one chat from the + menu, which in a Project "doesn't use or add to the project's memory". |
| [Manage project visibility and sharing](https://support.claude.com/en/articles/9519189-manage-project-visibility-and-sharing) | "Can view" members chat in the Project but can't edit it; sharing shares knowledge and instructions, not chats. |
| [Use Claude's chat search and memory…](https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context) | Project memory scope (a Project uses its own memory plus memory from chats outside Projects, not other Projects'); "When a conversation is deleted … memory entries generated from it aren't removed"; review and delete memory in Settings or by telling Claude; incognito only outside Projects. |
| [Understanding Claude's personalization features](https://support.claude.com/en/articles/10185728-understanding-claude-s-personalization-features) | Account-wide instructions in Settings ("Instructions", or "Instructions for Claude" in the older layout) "will be applied to all of your conversations"; Project instructions "only apply to chats within that project"; when to use each, and Skills. |
| [Retrieval augmented generation (RAG) for projects](https://support.claude.com/en/articles/11473015-retrieval-augmented-generation-rag-for-projects) | Large Project knowledge is searched rather than loaded whole; best practice "Use clear, descriptive filenames". Used for the curation advice; no capacity figures are given in the app. |
| [What are skills?](https://support.claude.com/en/articles/12512176-what-are-skills) | Skills are procedures that load when relevant and "work everywhere across Claude"; "Skills vs. projects" (Projects give "static background knowledge that's always loaded"); "Skills vs. custom instructions". |
| [Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude) | Shared Skills are view-only and "recipients automatically get the updated version at next use"; Skills published to an organization stay on the approved version until an update is approved. Basis for the "Skill version" layer in 5.4. |
| [Skills overview (docs)](https://claude.com/docs/skills/overview) | Claude sees each Skill's name and description and loads the one that fits; Skills need code execution. |
| [Create custom skills (docs)](https://claude.com/docs/skills/how-to) | When a Skill pays off (a task done repeatedly, the same way every time; a format, checklist or procedure); not for one-off tasks, live data (a connector) or "instructions for every conversation" (personal or Project instructions); "Test after each change". |
| [Google Drive connector (docs)](https://claude.com/docs/connectors/google/drive) | Each person signs in with their own Google account and Claude reaches only what that account can open; the connector is turned on per conversation; a Drive file picked into a chat is a copy made at that moment; Drive files can be added only to a private Project's knowledge, where content "refreshes from Drive periodically"; Reconnect when access is lost. |
| [Gmail connector (docs)](https://claude.com/docs/connectors/google/gmail) | Claude searches email "only when your request calls for it", from the connected account, within that account's permissions; on Team and Enterprise an Owner enables it first. |
| [Get started with connectors (docs)](https://claude.com/docs/connectors/getting-started) | Owners add connectors for an organization and each member connects their own account; "You choose in each conversation whether Claude can use it"; Reconnect. |
| [Use Google Workspace connectors](https://support.claude.com/en/articles/10166901-use-google-workspace-connectors) | Drive option "disabled for shared projects"; Claude mirrors the user's Google permissions. |

## Conflicts and hedges

- **Skills "attached to the Project".** Sample item 2 speaks of a Skill
  "attached to the Project". The Help Center and docs describe Skills as
  turned on per account (or provisioned or shared) and loaded when a request
  matches; they don't describe attaching a Skill to one Project. Items say
  "the team's Skill" or "a Skill the team uses", never "attached", and
  l-5.1-01 explains Skills as loading when a request matches.
- **Do Drive files in a Project stay current?** The Workspace article says
  Docs added to chats and projects "sync directly from Google Drive, so
  you're always working with the latest version". The newer Drive connector
  docs say a file picked into a chat is a copy made at that moment, and a
  file in a private Project's knowledge "refreshes from Drive periodically".
  The two Help Center sources differ, and the guide doesn't say. No item
  depends on how fast Drive files in a Project refresh: "connector" items
  have Claude read the source in the chat with the connector on, and
  "upload" items use an uploaded copy. l-5.2-01 says only that Drive files
  added to a private Project's knowledge refresh "from time to time".
- **Personal instructions inside Projects.** The personalization article
  says account instructions apply to "all of your conversations"; it
  doesn't say which wins when they clash with Project instructions. q-5.3-04
  relies only on both applying, not on an order of precedence.
- **Gmail labels.** The Gmail docs say Claude can search and label email;
  they don't show a label-only search. q-5.2-03 b ("ask Claude to use only
  that label") relies on ordinary Gmail search, which a reviewer may want to
  confirm.
- **Shared Project memory.** The Help Center says each Project has its own
  memory and that Claude also uses each person's memory from chats outside
  Projects. It doesn't say how a Project's memory works for several people
  in a shared Project. Items where only one person sees a stray detail
  (q-5.4-05) point to *that person's* memory, which the Help Center does
  support.
- **Classic vs. new Projects.** Everything here describes classic Projects.
  l-5.1-01 says the new version (beta) works differently and menus vary.
  Items that share a Project name a Team plan.
- **Left out on purpose:** knowledge capacity and RAG figures, file-size
  limits, prices, usage limits, model versions, styles (the Help Center
  article couldn't be loaded, so no item relies on it), scheduled tasks and
  admin-only settings.

## Skill 5.1 — Project configuration

Lesson l-5.1-01, questions q-5.1-01 to q-5.1-06 (2 easy, 2 medium, 2 hard;
2 Select TWO), mission m-5.1-01 (the "build a small Project and test an edge
case" mission).

| Guide topic | Items |
|---|---|
| Instructions | q-5.1-01, q-5.1-03 b, q-5.1-06 d; mission steps 2, 5–6 |
| Knowledge sources | q-5.1-03 a, q-5.1-06 c; lesson QA example; mission step 3 |
| Skills | q-5.1-03 c, q-5.1-06 a and b; lesson QA example; mission step 7 |
| Choosing among the three | q-5.1-01, q-5.1-03, q-5.1-06 |
| Scoped memory | q-5.1-04; lesson HR and operations examples |
| Keeping workstreams isolated | q-5.1-02, q-5.1-05; lesson HR example |

Overlap check against D1–D4:

- q-1.2-02 sets up a shared Project (policies as knowledge, tone as
  instructions) for one deliverable. q-5.1-03 and q-5.1-06 instead weigh
  five requirements, three of them wrong placements, including when a Skill
  beats instructions.
- q-3.1-06 picks a shared Skill for summaries written across many Projects.
  Here a Skill is one of three placements, and q-5.1-06 b adds a reason the
  D3 item doesn't: a Skill loads only when its task comes up.
- q-3.3-05 fixes a client mix-up by deleting memory entries and turning off
  account memory. q-5.1-04 is a different task (a what-if inside one
  Project) with a different fix (memory off for one chat), and it tests
  that incognito isn't available in Projects and that deleting a chat
  leaves its memory behind.
- No D1–D4 item splits workstreams by audience. q-5.1-05 tests the
  tempting "the sources overlap, so one Project" argument.

Choices worth a reviewer's look:

- q-5.1-01 c (a sample reply in knowledge) is partly useful. It's wrong as
  *the* home for a rule about tone and sign-off; the `why` says so.
- q-5.1-04 d ("Use account memory" off) rests on the Help Center's wording
  that this keeps the Project's memory separate from account memory. It
  doesn't stop the chat adding to the Project's own memory.
- q-5.1-06 b ("loads only when a scorecard is being made") rests on the
  docs' line that a Skill "loads only when a task matches" and that
  instructions for every conversation belong in instructions instead.

## Skill 5.2 — Connector and knowledge management

Lesson l-5.2-01, questions q-5.2-01 to q-5.2-06 (2 easy, 2 medium, 2 hard;
2 Select TWO), mission m-5.2-01.

| Guide topic | Items |
|---|---|
| Upload vs. connector: a fixed, approved copy | q-5.2-01, q-5.2-04, q-5.2-05 a and e; lesson QA example; mission steps 2–4 |
| Upload vs. connector: the live version | q-5.2-05 b; lesson operations example; mission step 4 |
| Live sources include drafts | q-5.2-01 b, q-5.2-04 b and c, q-5.2-06 c; lesson QA example; mission step 5 |
| Live sources depend on each person's access | lesson; mission (each person connects their own account). Tested as a drift cause in q-5.4-02 |
| Curating uploads (one version, clear names, nothing stale) | q-5.2-02, q-5.2-06 |
| Keeping connected sources relevant and free of noise | q-5.2-03, q-5.2-05 c and d, q-5.2-06 c |
| Gmail | q-5.2-03, q-5.2-05 d; lesson marketing example; mission step 6 |
| Google Drive | q-5.2-01, q-5.2-02 d, q-5.2-04, q-5.2-05, q-5.2-06 c; lesson QA and operations examples; mission |

Help Center facts the items rest on:

- A connector reads through each person's own account and permissions, is
  turned on per conversation, and Claude reaches only what that account can
  open (Drive and Gmail docs, "Get started with connectors").
- Drive files can be added only to a private Project's knowledge (Drive
  docs; Workspace article). q-5.2-04's Project is shared, so its right
  answer uploads a file instead of adding it from Drive.
- "Use clear, descriptive filenames" (RAG article). Basis for the naming
  advice in q-5.2-02, q-5.2-06 and the lesson.

Overlap check against D1–D4: q-3.1-03 chose a connector for a delivery log
updated daily, with "upload a new copy each Monday" as the wrong answer.
D5 doesn't repeat that choice on its own. q-5.2-05 b is the only item where
"connector for daily data" is right, and it's one half of a five-option
question whose point is telling the approved policy (upload) from the
tracker (connector). The other items test the opposite direction (the live
source holds unapproved edits) and curation, which D3 and D4 don't cover.

Choices worth a reviewer's look:

- q-5.2-04 d (keep the connector and add a second reviewer) is sound risk
  control, not a bad move. It's wrong as *the* change because it leaves the
  unannounced figures in the source; the `why` says so.
- q-5.2-03 b relies on Claude searching by Gmail label (see "Conflicts and
  hedges").
- q-5.2-02 b: some readers may think "always use the newest file" works.
  The `why` explains that the names don't show which is newest and the old
  files stay quotable.
- The mission needs a personal Google account. Its steps keep every request
  pointed at the practice doc, and the safety note says to approve only
  reads and disconnect afterward.

## Skill 5.3 — Persistent-instruction design

Lesson l-5.3-01, questions q-5.3-01 to q-5.3-06 (2 easy, 2 medium, 2 hard;
2 Select TWO), mission m-5.3-01.

| Guide topic | Items |
|---|---|
| What belongs in standing instructions: audience, format | q-5.3-03 a; lesson; mission step 4 |
| … definitions | q-5.3-03 b; lesson QA example; mission step 4 |
| … constraints | q-5.3-04 (the Project's style rules); lesson |
| … what to do when information is missing | q-5.3-02, q-5.3-05 b; lesson QA example; mission steps 4–6 |
| What belongs in each request (this time's data and ask) | q-5.3-01, q-5.3-03 c–e; mission step 4 |
| Anticipating edge cases so outputs stay uniform | q-5.3-05; lesson HR example; mission step 5 |
| Instructions that conflict or grow too long | q-5.3-06; lesson project-management example; mission steps 2–3 |
| Other persistent instructions and when each applies | q-5.3-04 (personal instructions in Settings); lesson's last paragraph; mission step 7 |

Help Center facts the items rest on:

- Project instructions "apply to all the chats within the project"
  ("How can I create and manage projects?"); "Can view" members chat in the
  Project but can't edit it ("Manage project visibility and sharing").
  Basis for q-5.3-01 b and q-5.3-04 b and d.
- Account instructions in Settings "will be applied to all of your
  conversations" ("Understanding Claude's personalization features"). The
  setting is "Instructions" under Settings > Your Claude, or "Instructions
  for Claude" in the older layout; earlier versions called it personal
  preferences, which is why the lesson and mission name both.
- A Skill isn't the place for "instructions for every conversation"
  ("Create custom skills"). Basis for q-5.3-06 d's `why` in part.

Overlap check against D1–D4: q-1.1-04 adds a layout to one month's prompt,
and q-4.3-01 moves a template into a Project so each request only gives the
event's details. D5 doesn't repeat "move the repeated prompt into the
instructions". Instead it tests the reverse mistake (a one-off in the
instructions, q-5.3-01), the missing-information rule, edge cases before
rollout, conflicting instructions, and personal instructions in a shared
Project, none of which D1–D4 cover.

Choices worth a reviewer's look:

- q-5.3-02 c (have staff check forms for blanks first) is good practice.
  It's wrong as the fix because blanks will still get through; the `why`
  says so.
- q-5.3-04 rests on personal instructions applying inside Projects, which
  the Help Center supports ("all of your conversations"), but it doesn't
  say how a clash is resolved. The question asks only for the likely cause.
- q-5.3-05 e is the one stock trap ("as thorough and careful as possible").
- q-5.3-06 b: Claude can't tell from the instructions when each line was
  added; this is reasoning, not a Help Center statement.

## Skill 5.4 — Configuration lifecycle and degradation

Lesson l-5.4-01, questions q-5.4-01 to q-5.4-06 (2 easy, 2 medium, 2 hard;
2 Select TWO), mission m-5.4-01 (the "outdated file in a practice Project"
mission).

The layer at fault varies across the items, as asked:

| Layer at fault | Items | Tempting wrong fix in the item |
|---|---|---|
| Skill version (a shared Skill updated by its owner) | q-5.4-01; q-5.4-05 a; lesson QA example | a more capable model (q-5.4-01 c) |
| Connector access (one person's connection or access) | q-5.4-02; lesson operations example | instructions or a renamed file |
| Instructions (an edit that changed results for everyone) | q-5.4-03 | a more capable model at higher effort (q-5.4-03 b) |
| Knowledge freshness (a stale file) | q-5.4-04; mission | higher effort (q-5.4-04 d); clearing memory |
| Accumulated memory (one person's stray detail) | q-5.4-05 b; lesson education example | stricter instructions |
| Connected knowledge with noise (a draft in the folder Claude reads) | q-5.4-06 | higher effort (q-5.4-06 b); an instruction patch |

Every item asks the learner to match a symptom to a layer using the
lesson's three questions (when did it start, what do the bad results have
in common, everyone or one person). q-5.4-05 has two symptoms and two
layers, like the guide's sample item 2, but the layers are a Skill update
and one person's memory, not a stale document and another client's
memory, and the scenario is unrelated.

Help Center facts the items rest on:

- Shared Skills: "If you update the skill later, recipients automatically
  get the updated version at next use"; published Skills stay on the
  approved version until an update is approved ("Use skills in Claude").
  Basis for q-5.4-01 and q-5.4-05 a.
- Connectors work through each person's own account; a lost connection
  shows Reconnect (Drive docs, "Get started with connectors"). Basis for
  q-5.4-02.
- Project memory and account memory scope ("How can I create and manage
  projects?", memory article). Basis for q-5.4-05 b.
- A different model or effort level "affects reasoning quality, not
  whether the Project is grounded in current, correctly scoped knowledge"
  (guide, sample 2 rationale). Basis for every model and effort `why`.

Overlap check against D1–D4 and the sample: q-3.3-06 fixes outdated
headcount in memory with a fact sheet in knowledge; q-3.3-03 edits memory
after a product rename. D5 doesn't repeat either: q-5.4-04's stale fact is
in the knowledge (the memory option is the wrong one), and the memory case
in q-5.4-05 is one writer's, found by elimination. q-1.3-04 restarts a long
chat that keeps an old figure; no D5 item is about a single chat.

Choices worth a reviewer's look:

- q-5.4-02 a joins two causes ("needs reconnecting, or their account lost
  access"). Both are the connector-access layer, and the fix starts the
  same way, so the option names the layer rather than one cause.
- q-5.4-03 a assumes the team can find out what the edit changed (by
  asking whoever made it). The Help Center doesn't describe a version
  history for Project instructions, so the option doesn't mention one.
- q-5.4-05 b relies on memory from one writer's own chats reaching their
  Project chats. The Help Center supports that a Project uses account
  memory from chats outside Projects unless "Use account memory" is off;
  the stem leaves that setting unstated.
- q-5.4-06 d (upload the official procedure as well) is partly helpful but
  leaves the draft in the folder; the `why` says Claude would still see two
  versions.
- Model and effort traps: q-5.4-01 c and q-5.4-03 b match the check's
  "bigger model" pattern. q-5.4-04 d and q-5.4-06 b ("raise the effort
  level") are the same kind of trap but don't match the word patterns.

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
| q-5.1-02 | HR: two jobs, two Projects | one Project for newsletter and press statements, styles bleeding → one Project for two clients, with a contractor for one client joining |
| q-5.1-04 | Operations: a what-if that shouldn't stick (named in the M10 brief) | workforce-plan Project, exploring a Denver office closure → lesson-plan Project, writing a deliberately flawed plan for a workshop |
| q-5.3-06 | Project management: instructions that grew (named in the M10 brief) | press-release instructions grown to 50 lines with length clashes → job-ad instructions from two authors with clashing voices |
| q-5.4-01 | QA: test summaries that changed overnight (named in the M10 brief) | escalation summaries reordered by a shared Skill update → sales quotes showing pre-tax prices after a shared Skill update |
| q-5.4-02 | Operations: one person's report is missing data (named in the M10 brief; almost word for word) | logistics coordinator's carrier delays missing, connector needs reconnecting → one school office member can't open the bus-route sheet after its sharing changed |

Other M10 Step 0 changes in Domain 5:

- **Gmail labels (q-5.2-03 b, l-5.2-01).** The Help Center lists "Manage
  email organization with labels and threads" among the Gmail connector's
  abilities, but doesn't confirm that Claude can search by label, and its
  limitations say "Some advanced Gmail filters may not be supported"
  ([Use Google Workspace connectors](https://support.claude.com/en/articles/10166901-use-google-workspace-connectors)).
  Option b ("put the client's emails under one label and have Claude read only
  that") is replaced with a move the docs support: "Have Claude list the
  threads it will use, check that list, then draft the update from it." The
  Help Center says Claude's response cites the emails it used, and Claude
  searches "using natural language queries". Option d's `why` and the
  takeaway now say "subject words" instead of "a label". In l-5.2-01, "the
  senders, a label, and a date range" became "the senders, subject words and a
  date range". The "Conflicts and hedges" note on Gmail labels above is
  resolved by this change.
- **Google Docs added from Drive aren't a fixed copy.** The same article says
  "Google Docs added to chats and projects sync directly from Google Drive",
  and its FAQ: "The document continues to sync with the most up-to-date
  version in Google Drive." l-5.2-01 now says so and adds: for a fixed copy of
  a Google Doc or Sheet, export the approved version as a file (for example a
  PDF) and upload that. Its QA example now exports the approved spec as a PDF
  before uploading it. The older "refresh from Drive from time to time" line
  is gone. q-5.2-01 a and q-5.2-04 a now say "an exported copy of the
  approved …", and their `why`s say why (a Doc added from Drive stays
  linked). The "Conflicts and hedges" note on Drive freshness is settled in
  favor of the Help Center's "sync" wording.
- **Other "upload" options checked.** q-5.2-05 a uploads the approved leave
  policy, whose format the stem didn't give; the stem now says it is "a
  signed PDF", so the upload is a fixed copy. q-5.2-04 c (each officer
  downloads and uploads their own copy) already describes an export, and is
  wrong for another reason (each copy holds whatever drafts were there).
  q-5.1-03 a, q-5.3-02 b, q-5.4-03 c, q-5.4-04 a and q-5.4-06 d don't say the
  source is a Google Doc or Sheet, and m-5.2-01 already has the learner
  download the doc as a text file before uploading it; none changed.
- **Reviewed flags.** Every D5 item that Step 0 didn't change is now
  `reviewed: true`. Changed items stay or become `reviewed: false` until the
  next master review: l-5.2-01, q-5.1-02, q-5.1-04, q-5.2-01, q-5.2-03,
  q-5.2-04, q-5.2-05, q-5.3-06, q-5.4-01, q-5.4-02.
