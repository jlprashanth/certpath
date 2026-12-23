# CCAO-F watch list — product facts that could change

Written on 2026-12-12 (milestone M11). Every line is a fact about claude.ai,
its Help Center, its docs or the Usage Policy that a CCAO-F item relies on,
with the items that depend on it. When a source page changes, check the
listed items and set any changed item back to `reviewed: false`.

Groups are ordered by risk, riskiest first, and so are the lines in each
group. **High** = new, in beta, already inconsistent, or differs by version;
**Med** = a plan, label or setting name that has changed before; **Low** =
a stable behavior or policy rule.

The exam facts in `content/ccao-f/course.json` (70 items, 120 minutes,
720 of 1000, $99, 12 months, guide v1.1 effective 2026-12-07) come from the
official exam guide; recheck them whenever a new guide version appears.

## Google Drive connector — [claude.com/docs/connectors/google/drive](https://claude.com/docs/connectors/google/drive)

- **High — sources disagree.** The Help Center and the Drive docs disagree about files picked into a chat: the Drive docs say a picked file is a copy made when you pick it (later Drive edits aren't in it), while the Help Center describes Docs added to a chat as staying linked. l-5.2-01 therefore doesn't claim either; it says how a picked file behaves has changed between versions, and teaches exporting a fixed copy. Recheck both pages. — l-5.2-01
- **High.** You can pick specific Drive files yourself (+ → Connectors → Add from Google Drive, or Plugins → Files) to attach to a chat, instead of letting Claude search; the picker lists Docs, Sheets and Slides only. — q-6.2-05
- **High.** Drive files can be added only to a private Project's knowledge, and their content refreshes from Drive periodically. — l-5.2-01
- **Med.** Once connected, Claude searches and reads Drive without asking; only changes can be set to need approval. — q-6.2-05
- **Med.** The connector is turned on per conversation from the + menu. — l-5.2-01, q-5.2-03, q-5.2-04, q-4.3-05, m-5.2-01
- **Med.** A connector with lost access shows Reconnect. — l-5.4-01
- **Low.** Each person signs in with their own Google account, and Claude reaches only what that account can open. — l-5.2-01, q-4.3-05, q-5.4-02, q-6.2-05

## Claude Cowork and chat are one Claude — [support.claude.com/en/articles/16761823](https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude)

- **High.** The new unified claude.ai is on Pro, Max and Ultra, and on Team and Enterprise where turned on; menus differ from the classic version, which items mention as "names and menus differ between versions". — l-2.4-01, l-3.1-01, l-4.3-01, l-5.1-01, l-5.3-01
- **High.** There's no web search toggle in the new version; Claude searches when it helps. — m-2.2-01, l-3.1-01
- **High.** Research starts from the + menu (or `/deep-research`) in the new version; items name no menu path for it, only that menus differ. — l-3.1-01, q-3.1-01
- **High.** Editing an earlier message: branching isn't available in the new version, so old replies may be gone rather than switchable with arrows. — l-1.3-01, q-1.3-04, m-1.3-01
- **High.** Incognito chats can't create files or run code in the new version. — q-6.2-03
- **Med.** Claude can work through several steps from one request; a permission setting controls how often it checks in. — l-4.1-01

## Projects — [What are projects?](https://support.claude.com/en/articles/9517075-what-are-projects), [Create and manage projects](https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects), [Visibility and sharing](https://support.claude.com/en/articles/9519189-manage-project-visibility-and-sharing)

- **High.** A new version of Projects (beta) works as one conversation with parallel threads and can't be shared; every Project item describes classic Projects. — l-5.1-01 (says so); all sharing items below
- **Med.** Only classic Projects can be shared, on Team and Enterprise only, with "Can view" or "Can edit"; admins can turn sharing off. — q-1.2-02, l-4.3-01, q-4.3-05, q-5.1-02, q-5.3-04, q-5.4-05, q-5.2-04
- **Med.** "Use account memory" is a per-Project memory setting. By default Claude can also use a Project's memory in chats outside Projects; turning the setting off keeps the Project's memory separate. — l-3.3-01, l-5.1-01, q-3.3-06, q-5.1-04
- **Low.** Sharing a Project shares its knowledge and instructions, not members' chats. — l-4.3-01, q-4.3-05
- **Low.** Instructions apply to every chat in a Project; context isn't shared across chats unless it's in knowledge; each Project has its own memory. — l-3.1-01, q-3.1-03, l-5.1-01, q-5.1-05, l-5.3-01, q-5.3-01

## Memory — [Chat search and memory](https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context)

- **High.** Memory is reviewed in Settings → "Your Claude" → Manage (older layout: Settings → "Memory"). — m-3.3-01; generic "memory in Settings": l-3.3-01, q-3.3-03, q-3.3-05, q-3.3-06, m-5.4-01
- **Med.** Memory can be turned off for one chat in the + menu before the first message; that chat stays in history, and in a Project it doesn't use or add to the Project's memory. — l-3.3-01, l-5.1-01, q-5.1-04, l-6.2-01, q-6.2-04, q-6.2-06, m-6.2-01
- **Med.** A chat with memory off stays in history, and Claude can still find it when it searches past chats. — l-3.3-01, l-5.1-01, l-6.2-01
- **Med.** Memory is on by default on Free, Pro, Max and Ultra; owners control it on Team and Enterprise. — l-3.3-01, q-3.1-04
- **Med.** By default memory doesn't save sensitive topics such as health or religion. — l-6.2-01
- **Low.** In a Project, Claude uses that Project's memory plus memory from chats outside Projects, not other Projects' memory. — q-3.3-05, l-5.1-01, q-5.4-05
- **Low.** Deleting a chat doesn't remove memories already made from it. — q-3.3-02, l-6.2-01, q-6.2-06
- **Low.** You can update memory by telling Claude in a chat. — l-3.3-01

## Incognito — [Use incognito chats](https://support.claude.com/en/articles/12260368-use-incognito-chats)

- **Med.** On Team and Enterprise, incognito chats are still kept under the organization's retention policy and included in data exports. — l-6.2-01, q-6.2-02
- **Med.** Incognito chats are available only outside Projects. — q-3.3-05, l-5.1-01, q-5.1-04
- **Low.** Incognito chats aren't saved to history or memory and don't use memory; they control what's kept, not what's sent. — l-3.3-01, q-3.3-02, q-3.3-03, m-3.3-01, l-6.2-01, q-6.2-01, q-6.2-02, q-6.2-03, q-6.2-04, q-6.2-05, q-6.2-06

## Skills — [Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude), [What are skills?](https://support.claude.com/en/articles/12512176-what-are-skills), [Skills overview (docs)](https://claude.com/docs/skills/overview)

- **High.** On Team and Enterprise, members can share a Skill only if an owner allows it; shared Skills are view-only and recipients get updates automatically; Skills published to the organization stay on the approved version. — q-3.1-06, l-4.3-01, l-5.4-01, q-5.4-01, q-5.4-05
- **Med.** Skills need code execution turned on. — m-2.4-01
- **Med.** Shared and uploaded Skills aren't reviewed by Anthropic; review the files before enabling one (Enterprise can turn on a scan). — l-6.1-01, q-6.1-06, l-6.3-01
- **Low.** Skills load when a request matches and work across Claude; they aren't attached to one Project. — l-3.1-01, l-5.1-01, q-5.1-06

## Connectors — [Connector verification (docs)](https://claude.com/docs/connectors/verification), [Use connectors](https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities)

- **High.** Directory labels are Verified, Community and Custom; Verified isn't a security audit; Community means screened, not reviewed in depth. — l-6.1-01, q-6.1-03, m-6.1-01
- **Med.** Connector tools can be set to Always allow, Always ask or Blocked (by owners at work). Labels differ ("Always ask" or "Needs approval"), so items don't name them. — l-6.1-01, q-6.1-03
- **Med.** Connectors are under Customize → Connectors; menus vary between versions. — m-5.2-01
- **Med.** On Team and Enterprise an owner adds a connector, and each member connects their own account. — l-5.2-01, q-4.3-05
- **Low.** A connector acts with the connected account's permissions. — q-5.4-02, q-6.1-03, q-6.2-05

## Gmail connector — [claude.com/docs/connectors/google/gmail](https://claude.com/docs/connectors/google/gmail)

- **Med.** Claude searches email only when a request calls for it; a request can narrow by sender, date, subject or label (label-only search not shown in the docs). — q-5.2-03, q-5.2-05, q-5.4-04, m-5.2-01

## Files and code — [Create and edit files](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude)

- **High.** The setting is Settings → Capabilities → "Create and edit files" (older: "Code execution and file creation"). — m-2.4-01, m-3.1-01, m-4.1-01, m-6.2-01
- **Low.** Code execution and file creation are on every plan. — l-2.4-01, l-3.1-01

## Model and effort — [Change the model, effort, and thinking settings](https://support.claude.com/en/articles/8664678-change-the-model-effort-and-thinking-settings)

- **High.** Model names (Haiku, Sonnet, Opus, "at the time of writing"). — l-3.2-01
- **Med.** The model menu next to the send button holds model, effort and thinking; thinking is always on for the newest models. — l-3.2-01, m-3.2-01, q-3.2-01
- **Low.** Higher effort is more thorough but slower and uses more of the plan. — l-3.2-01, q-3.2-01, q-3.2-04

## Research and web search — [Use research](https://support.claude.com/en/articles/11088861-use-research-on-claude), [Web search](https://support.claude.com/en/articles/10684626-enable-and-use-web-search)

- **Med.** Research needs a paid plan and uses more of the plan's usage. — l-3.1-01, l-4.1-01, q-3.1-01
- **Low.** Web search is on free accounts and cites its sources. — m-2.2-01, q-2.2-06

## Personal instructions — [Personalization features](https://support.claude.com/en/articles/10185728-understanding-claude-s-personalization-features)

- **Med.** Account-wide instructions live in Settings ("Instructions", "Instructions for Claude" or "personal preferences", by version) and apply to all chats, Projects included. — q-1.3-01, q-3.1-04, q-3.1-06, l-5.3-01, q-5.1-01, q-5.3-04, q-5.4-05, m-5.3-01

## Artifacts and shared chats — [Artifacts](https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them), [Share a chat](https://support.claude.com/en/articles/16762496-share-a-chat-with-specific-people)

- **Med.** A shared chat is a view-only snapshot that recipients generally can't continue. — q-4.3-02
- **Low.** An artifact opens beside the chat and can be edited, revisited and shared, on every plan. — l-2.4-01, q-2.4-03, q-2.4-04, q-2.4-06, l-3.1-01, q-3.1-05, m-2.4-01, m-3.1-01

## Training cutoff — [How up-to-date is Claude's training data?](https://support.claude.com/en/articles/8114494-how-up-to-date-is-claude-s-training-data)

- **Low.** Each model has a training cutoff and may not know about later changes; items name no model or date. — l-2.2-01, q-2.2-08

## Usage limits — [How usage limits work](https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work)

- **Low.** Long chats get heavy; start a new chat from a checked summary. — l-1.3-01, l-3.3-01, q-3.3-01

## Usage Policy — [anthropic.com/legal/aup](https://www.anthropic.com/legal/aup) (effective Dec 8, 2026)

- **Low.** High-risk uses (employment: screening, ranking, pay, performance, discipline; education: admitting, ranking applicants) need a qualified person to review the output with power to change it, and the person affected must be told AI was used; this covers internal recommendations about a specific person, but not general information or drafts that don't screen, rank, evaluate or decide. — l-6.1-01, q-6.1-04, q-6.1-05, q-6.3-03, m-6.1-01
- **Low.** The disclosure that AI was used doesn't have to name Claude. — l-6.1-01
- **Low.** No making or suggesting law enforcement or criminal justice decisions (such as who to investigate, arrest or sentence), whatever the safeguards. — l-6.1-01, q-6.1-07
- **Low.** Chatbots that talk to customers must say they're AI. — l-6.1-01
- **Low.** No inferring a person's emotions except for medical or safety reasons. — l-6.1-01
- **Low.** No unmasking people from anonymous activity to surveil them. — q-6.1-04
- **Low.** No fake reviews or fake personas. — q-6.1-01
- **Low.** No impersonating real people to falsely attribute content. — l-6.1-01
- **Low.** No scoring people's trustworthiness without notice or consent. — l-6.1-01

## Suggested and not changed (Dec 23, 2026)

Ideas from an outside audit that were checked and left out on purpose.

- A "republish" step in q-2.4-04: not needed.
- "Editing a message starts a new branch" in l-1.3-01 and q-1.3-04: branching isn't available in the new claude.ai.
- Cutting "since..." reasons from right options only: reasons would then sit mostly on wrong options, the cue fixed in M7.
