# Authoring notes — CCAO-F Domain 6 (Responsible Use, Data Protection, and Governance)

Written on 2026-12-12 (milestone M10). Every new item is `reviewed: false`
until an independent review session or the owner's master review checks it.

## Sources read

**Official exam guide v1.1, effective 2026-12-07** (`officialGuideUrl`), read
in full for Domain 6 (17%):

- **Use-Case Appropriateness:** evaluating a proposed use for task
  suitability, delegation limits, trust in third-party Skills and connectors,
  and the Anthropic Usage Policy, and classifying it as appropriate,
  appropriate with safeguards, or inappropriate, with a documented rationale.
- **Data Protection in Practice:** sensitive, confidential or regulated
  information; classification; redaction and anonymization; upload judgment
  for code-executed analysis; memory and incognito controls, consistent with
  organizational policy.
- **Policy, Ethics, and Diligence:** observed usage against organizational
  AI policies; compliance gaps; ethical risks such as bias and transparency
  failures; Diligence lapses; policy gap versus training gap; the corrective
  action that closes the gap.

Also read: Section 1 ("apply data-sensitivity, governance, and
responsible-use judgment"); Section 2 ("apply organizational policy on data
sensitivity and responsible use"); Section 3 (candidates "exercise
independent judgment within defined organizational policies and AI
governance frameworks", work "where organizational policies govern data
sensitivity and acceptable AI use", and use "memory controls including
incognito chats"); Section 6 (review the Usage Policy and help-center
guidance on memory and incognito chats; practice "preparing a sensitive
dataset for analysis in line with organizational policy").

**Sample item 3** (Domain 6) was read with its rationale. Its scenario (an
HR business partner de-identifying an attrition spreadsheet with names,
home addresses, salaries, ratings and exit-interview comments before
code-executed analysis) and its wording are not reused. No D6 item is an HR
dataset for attrition analysis. Its rationale shapes skill 6.2: data must be
transformed before it is shared; free text is "a non-obvious source of
identifying detail"; incognito controls "retention and memory but do not
change what is disclosed"; restricting who sees results still uploads
identifiable data; anonymizing after upload shares the data first.
q-6.2-03 and the 6.2 mission apply the same principles to an education
survey and a made-up event-feedback file.

**Anthropic Usage Policy** ([anthropic.com/legal/aup](https://www.anthropic.com/legal/aup)),
the version effective Dec 8, 2026, read in full on 2026-12-12:

- Universal Usage Standards used: no fake reviews or fake personas ("Do Not
  Engage in Deceptive Campaigns or Artificial Activity"); no impersonating
  real individuals to "falsely attribute content"; privacy (no sharing
  personal information without consent); no scoring people on
  "trustworthiness or social behavior without notification or their
  consent"; no systems that "infer emotions of a natural person, except for
  medical or safety reasons"; no unmasking people "from anonymous or
  pseudonymous activity" to surveil them.
- High-risk Use Case Requirements used: for recommendations in areas
  including **Employment** (screening, ranking or rejecting candidates;
  setting shifts, hours or pay; evaluating performance; discipline) and
  **Education and credentials** (admitting, rejecting or ranking applicants),
  a "qualified person must meaningfully review" the output "with the
  authority to change or modify it" before it's used, and the person
  affected "must be clearly told that AI was used". The exclusions cover
  "internal drafting, research, summarization, or analysis that is not the
  ultimate High-risk AI Recommendation". Items describe this in plain words
  ("a qualified person reviews and decides, and the person affected is told
  AI was involved").

**Help Center (support.claude.com) and claude.com/docs**, read on
2026-12-12:

| Page | Used for |
|---|---|
| [Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude) | "Only install skills from trusted sources. When installing a skill from a less-trusted source—including one shared by a colleague—review it before enabling"; read the bundled files, scripts and dependencies; watch for instructions to connect to untrusted external network sources; main risks are prompt injection and data exfiltration; skill scanning exists only on Enterprise plans when turned on. |
| [Skills overview (docs)](https://claude.com/docs/skills/overview) | "Skills someone shares with you, and skills you upload yourself, aren't reviewed by Anthropic"; a Skill's instructions and scripts run as part of the conversation. |
| [Connector verification (docs)](https://claude.com/docs/connectors/verification) | Verified, Community and Custom labels; Verified "isn't a security audit"; Community connectors are screened, not reviewed in depth; the developer controls the tools and can change them; Anthropic doesn't control how a third-party connector handles data; review requested permission scopes; prompt-injection risk. |
| [Use connectors to extend Claude's capabilities](https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities) | Connecting grants access "to access and potentially modify data" with your permissions; "Only connect services you trust and need"; on Team and Enterprise an Owner enables connectors; owners can set each tool to Always allow, Always ask or Blocked. |
| [Get started with custom connectors using remote MCP](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp) | Custom connectors reach services "not verified by Anthropic"; only connect trusted servers; limit scopes; a shared credential gives everyone its access; monitor changes in tool behavior. |
| [Use Claude's chat search and memory…](https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context) | Memory off for one chat in the + menu (stays in history; works in Projects); review and delete memory in Settings; deleting a chat doesn't remove memory made from it; by default memory doesn't save sensitive topics such as health or religion unless the user turns that on; on Team and Enterprise, owners control memory and incognito chats follow the organization's retention and exports. |
| [Use incognito chats](https://support.claude.com/en/articles/12260368-use-incognito-chats) | Incognito chats aren't saved to history or memory; only outside Projects; on Team and Enterprise they're included in organizational data exports and kept under the organization's retention policy; in the new Claude experience they can't create files or run code. |
| [Create and edit files with Claude](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude) | Code execution runs in a sandbox; owners control network access; with network access on, prompt injection could try to send data out. Used only for the mission's setting name and for "the whole file is uploaded". |
| [Use Google Workspace connectors](https://support.claude.com/en/articles/10166901-use-google-workspace-connectors) | Claude reaches only what the connected account can open and "only accesses your data when you explicitly ask". |
| [Google Drive connector (docs)](https://claude.com/docs/connectors/google/drive) | Read on 2026-12-12 (M11). Besides letting Claude search Drive, "you can pick specific Drive files yourself" (+ > Connectors > Add from Google Drive); the picker lists Google Docs, Sheets and Slides; once connected, Claude searches and reads without asking. Basis for q-6.2-05 a. |

Data-retention periods and model-training terms: the incognito and memory
articles give retention periods, and the Workspace article mentions
training settings for consumer accounts. No item states a period or a
training term. Items and the 6.2 lesson say instead that what is kept, and
how it may be used, depends on the account and its settings, and to check
the organization's policy. (privacy.claude.com, which the training articles
link to, was not reachable from this session.)

## Conflicts and hedges

- **Guide vs. Help Center on incognito.** No conflict. The guide's sample
  rationale says incognito controls retention and memory, not disclosure;
  the Help Center adds that on Team and Enterprise plans incognito chats are
  still kept under the organization's retention rules and appear in data
  exports. Items use both points.
- **Skill review.** The docs say shared and uploaded Skills "aren't reviewed
  by Anthropic"; the Help Center says Enterprise organizations can turn on a
  scan for malicious content. These don't conflict (a scan isn't a review of
  what a Skill does with your data), but items don't claim either way that a
  Skill was scanned.
- **"Not appropriate" vs. "appropriate with safeguards".** Several uses
  could be argued either way (for example an automated hiring step that
  could be redesigned). Items classify the use *as described*, and say so in
  the `why` where a redesign would change the outcome (q-6.1-04 e, q-6.1-05,
  q-6.1-06 b).
- **Left out on purpose:** retention periods, training terms, plan prices,
  admin-only settings beyond "owners decide", model versions and published
  figures.

## Skill 6.1 — Use-case appropriateness

Lesson l-6.1-01, questions q-6.1-01 to q-6.1-06 (2 easy, 2 medium, 2 hard;
2 Select TWO), mission m-6.1-01 (the "classify five made-up uses, with
reasons" mission).

The three outcomes are balanced across the items:

| Outcome | Items |
|---|---|
| Appropriate | q-6.1-02; q-6.1-04 a; lesson QA and communications examples |
| Appropriate with safeguards | q-6.1-03; q-6.1-05; q-6.1-06 b; lesson QA example |
| Not appropriate | q-6.1-01; q-6.1-04 b; q-6.1-06 a; lesson communications and operations examples |

| Guide topic | Items |
|---|---|
| Task suitability | q-6.1-02, q-6.1-04 a and d; lesson QA example |
| Delegation limits (high-risk decisions about people) | q-6.1-04 c and e, q-6.1-05; lesson QA example (release call) |
| Trust in third-party Skills | q-6.1-06; lesson question 3; mission use 5 |
| Trust in third-party connectors | q-6.1-03; lesson question 3; mission use 5 |
| Usage Policy | q-6.1-01 (fake reviews), q-6.1-04 b (unmasking), q-6.1-04 c and e and q-6.1-05 (high-risk requirements); lesson communications (impersonation) and operations (emotion inference) examples |
| Classification with a written rationale | every item; mission steps 2–6 |

Overlap check: q-4.2-02 (D4) keeps a redundancy conversation with a person,
and q-4.2-03 keeps refund decisions with a person; those test delegation as
workflow design. D6 instead asks for a classification with a reason and
ties it to the Usage Policy's high-risk requirements, which D4 doesn't cite.
No lesson example shares a situation with a 6.1 question.

Choices worth a reviewer's look:

- q-6.1-02 tests over-caution: a plain internal summary is simply
  appropriate. A reviewer may feel "the usual check" is itself a safeguard;
  the `why` frames it as ordinary Discernment, not an extra safeguard.
- q-6.1-03 rests on owners being able to set connector tools to Blocked
  ("Use connectors to extend Claude's capabilities"). On a personal plan the
  user would turn tools off themselves; the option says "allow only the
  read tools" without naming who does it.
- q-6.1-04 b (unmasking anonymous survey authors) is classified on two
  grounds: the broken promise of anonymity, and the Usage Policy's line on
  unmasking people to surveil them. The policy's wording ties unmasking to
  harm or surveillance; the `why` says "a form of surveillance".
- q-6.1-04 d (translating the handbook) is right as a use but wrongly
  classified; some readers may expect "appropriate" without safeguards.
  The `why` says a fluent reviewer is the safeguard.
- The lesson's QA example calls "Claude decides whether the release ships"
  not appropriate on accountability grounds, not because the Usage Policy
  forbids it.

## Skill 6.2 — Data protection in practice

Lesson l-6.2-01, questions q-6.2-01 to q-6.2-06 (2 easy, 2 medium, 2 hard;
2 Select TWO), mission m-6.2-01 (the "de-identify a made-up document before
asking Claude to analyze it" mission).

| Guide topic | Items |
|---|---|
| Classification before data goes anywhere | q-6.2-01 (public data needs no anonymizing), q-6.2-05 (restricted files left out of a connector request), q-6.2-06 (the approved account); lesson step 1; mission step 2 |
| Redaction and anonymization (identifiers out, codes in, key kept outside) | q-6.2-06 b; lesson QA example; mission step 3 |
| Free text and small groups still identify people | q-6.2-03; lesson communications example; mission steps 3–4 |
| Upload judgment for code-run analysis | q-6.2-03, q-6.2-06; mission step 5 |
| Memory and incognito on purpose, in line with policy | q-6.2-02, q-6.2-04; lesson project-management example |
| Incognito changes what's kept, not what's disclosed | q-6.2-02, q-6.2-03 c, q-6.2-05 c, q-6.2-06 c; lesson and common trap |
| Which account | q-6.2-06; lesson step 1 |

Help Center facts the items rest on:

- A chat with memory turned off in the + menu doesn't use or add to memory
  and stays in chat history; an incognito chat isn't saved to history or
  memory (memory article; "Use incognito chats"). Basis for q-6.2-04.
- On Team and Enterprise plans, incognito chats are kept under the
  organization's retention policy and included in its data exports
  ("Use incognito chats"). Basis for q-6.2-02 b's `why`; no period is given.
- In the new Claude experience, incognito chats can't create files or run
  code ("Use incognito chats"). q-6.2-03 c's `why` says "in some versions".
- You can pick specific Drive files and attach them to a chat instead of
  letting Claude search (Drive connector docs). Basis for q-6.2-05 a (M11).
- Memory doesn't save sensitive topics by default (memory article); lesson
  only.

Overlap check against D1–D5 and the sample: q-3.3-02 (D3) uses incognito
for a personal, non-work message, and q-5.1-04 (D5) turns memory off for one
Project chat. D6 asks a different question: which control fits a policy
(q-6.2-04 has to keep the chat in history, so incognito is wrong), and what
the controls don't do (q-6.2-02). q-1.2-05, q-1.3-02, q-2.2-07 and
q-3.1-02 use "anonymized" data as a given; none tests how to get there.
Sample item 3's scenario isn't reused: q-6.2-03 is a teacher survey where
names were already removed, and the question is what still identifies
people; q-6.2-06 is about the account and the fields, not the method.

Choices worth a reviewer's look:

- q-6.2-01 is an over-caution item: the right answer is to go ahead with
  public data. The stem says the data is on the public website so the class
  is clear.
- q-6.2-04 d's `why` and q-6.2-06 rest on a made-up policy in the stem. The
  items test following the stated policy, not a general rule about which
  account is allowed.
- q-6.2-05 b: whether Claude would "open" files it is told to skip depends
  on how the request is handled; the `why` keeps to the safe reading that a
  whole-folder request reads the folder.
- The mission uses a Settings label that differs by version ("Create and
  edit files" or "Code execution and file creation"), and both are named.

## Skill 6.3 — Policy, ethics, and diligence

Lesson l-6.3-01, questions q-6.3-01 to q-6.3-06 (2 easy, 2 medium, 2 hard;
2 Select TWO), mission m-6.3-01 (audit four made-up observations against a
made-up five-line policy).

| Guide topic | Items |
|---|---|
| Observed use compared with a policy | q-6.3-01, q-6.3-05, q-6.3-06; mission |
| Policy gap (the policy doesn't cover it) | q-6.3-01; q-6.3-05 (connectors); q-6.3-06 b; lesson HR example (shared Skill); mission (b) |
| Training gap (it does, but people don't know or apply it) | q-6.3-04; q-6.3-05 (review rule); q-6.3-06 a; mission (a) and (c) |
| No gap (the policy working) | q-6.3-06 e; mission (d) |
| Bias | q-6.3-03; lesson QA example |
| Transparency failures | q-6.3-02; lesson marketing example; mission (c) |
| Diligence lapses | q-6.3-02, q-6.3-04; lesson |
| Choosing the corrective action that closes the gap | every question; mission step 6 |

The test the lesson teaches ("if someone had read and understood the
policy, would they have done the right thing?") decides every item. Two
items (q-6.3-05 and q-6.3-06) have a policy gap and a training gap side by
side, so a learner can't answer by spotting one keyword.

Overlap check: q-2.2-07 (D2) flags a biased generalization in an exit-
interview summary as a verification problem; q-6.3-03 is about a pattern
across many outputs and the process fix (same criteria, human review before
decisions), which D2 doesn't test. q-4.4-04 (D4) corrects a colleague's
overtrust in a clause number; q-6.3-04 is about a policy that already
covered the check. The lesson's HR example (since M11: one policy gap, a
shared Skill the policy doesn't mention) uses a situation no 6.3 question
uses; the earlier "one audit, two gaps" example repeated q-6.3-06's shape.

Choices worth a reviewer's look:

- q-6.3-02 has a clear rule and a checklist step that was skipped; the
  item treats it as a transparency failure fixed by correcting the report
  and finding out why the step was missed. A reviewer may prefer the label
  "Diligence lapse" too; the lesson lists both.
- q-6.3-03 b's `why` ties the review to the Usage Policy's high-risk
  requirement for evaluating candidates. Interview summaries are arguably
  "internal summarization" (excluded), but they feed a hiring decision; the
  item relies only on review before the decision, which is good practice
  either way.
- q-6.3-04 d is the one stock trap in 6.3 ("a more capable model").
- q-6.3-06 b: since M11 the stem says the policy "says nothing about
  personal accounts", so the answer no longer depends on reading "may use"
  as "only".

## M11 fixes (2026-12-12)

Sources re-read: the exam guide (Domain 6), the Usage Policy effective
Dec 8, 2026 (High-risk Use Case Requirements), and the Google Drive
connector docs page. APP_VERSION 0.8.1.

| Item | Fix |
|---|---|
| l-6.1-01 | `plainWords`, question 2: dropped "Internal drafts and summaries that aren't the decision itself are outside that rule." The high-risk rule covers recommendations that screen, rank, evaluate or decide something about a specific person, even internal ones (q-6.3-03 already treats candidate summaries that way). New text: internal recommendations of that kind are included; general information, and drafts that don't screen, rank, evaluate or decide anything about a person (such as interview questions written from a job description), are outside it. |
| q-6.1-02 | The annual report is "published", not "approved", in the stem, option a, the `why`s and the takeaway, so nobody reads it as unreleased results. |
| q-6.2-05 | The right answer relied on naming files keeping Claude out of the rest of the folder, which the docs don't confirm. Now the documented move: pick the route plans and maintenance logs from Drive yourself and attach only those. The stem says they are Google Docs and Sheets (the picker lists those). New `why` and takeaway; the wrong options' `why`s still fit. |
| l-6.3-01 | HR example "one audit, two gaps" repeated q-6.3-06's situation and was close to q-6.3-05. Replaced with "a shared Skill the policy doesn't mention": one policy gap, in a situation no 6.3 question uses. |
| q-6.3-06 | Stem adds "It says nothing about personal accounts." so option b doesn't depend on reading "may use" as "only". |

Review flags: every D1–D6 lesson, question and mission is `reviewed: true`
except the five items above, which stay `reviewed: false` until the next
master review.
