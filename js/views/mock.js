// Mock exam: a timed, exam-length paper. Intro (start / resume / history) →
// questions (no feedback, flag, jump) → answer grid → confirm → results by
// domain with every question explained. The clock never pauses: the attempt
// and its deadline are saved, so closing the app doesn't stop time.
import { h, focusEl, paragraphs, inlineRich, progressBar, toast } from '../dom.js';
import { t } from '../i18n.js';
import { courseProgress, updateCourse } from '../store.js';
import { recordAnswer } from '../learning.js';
import {
  buildMock, scoreMock, timeLeftMs, isTimeUp, formatClock, attemptCounts,
  answersToRecord, shouldDiscard, domainPct, MOCK_TARGET_PCT, MOCK_HISTORY_MAX,
} from '../mock.js';
import { withCourse, coursePath, scenarioName } from './common.js';
import { localizeQuestion } from '../translate.js';
import { currentTranslation, tagLang, translationNote } from './language.js';

const LETTERS = 'ABCDEFGHIJ';
const WARN_AT_MINUTES = [30, 10, 5, 1];

function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
}

export default async function mockView({ params }) {
  const { course, error } = await withCourse(params.courseId);
  if (error) return error;
  const tr = await currentTranslation(course); // only for the explanations in the results

  const container = h('div', { class: 'flow mock' });
  const view = { title: t('mockTitle'), back: coursePath(course), focusMode: true, heading: null, node: container };
  let ticker = null;
  let pendingClock = null; // starts the clock once its screen is on the page

  const mocks = () => courseProgress(course.id).mocks;
  const active = () => mocks().active;
  const save = (fn) => updateCourse(course.id, (c) => fn(c.mocks, c));

  function stopTicker() {
    if (ticker) clearInterval(ticker);
    ticker = null;
  }

  function show({ node, heading }, focus = true) {
    stopTicker();
    container.replaceChildren(node);
    view.heading = heading;
    if (pendingClock) {
      const start = pendingClock;
      pendingClock = null;
      start();
    }
    if (focus) {
      window.scrollTo({ top: 0 });
      focusEl(heading);
    }
  }

  // A live clock for the attempt. Finishes the attempt when time runs out.
  function clock() {
    const a = active();
    const el = h('span', { class: 'mock-clock-time' }, formatClock(timeLeftMs(a)));
    const wrap = h('p', { class: 'mock-clock', role: 'timer', 'aria-label': t('mockTimerLabel') },
      h('span', { class: 'mock-clock-label' }, `${t('mockTimerLabel')} `), el);
    let warned = new Set(WARN_AT_MINUTES.filter((m) => timeLeftMs(a) <= m * 60_000));
    pendingClock = () => { ticker = setInterval(() => {
      if (!container.isConnected) return stopTicker();
      const cur = active();
      if (!cur) return stopTicker();
      const left = timeLeftMs(cur);
      el.textContent = formatClock(left);
      wrap.classList.toggle('is-low', left <= 5 * 60_000);
      for (const m of WARN_AT_MINUTES) {
        if (left <= m * 60_000 && !warned.has(m)) {
          warned = new Set([...warned, m]);
          toast(t('mockTimeWarning', { n: m }), { assertive: true });
        }
      }
      if (left === 0) {
        stopTicker();
        finish();
      }
    }, 1000); };
    wrap.classList.toggle('is-low', timeLeftMs(a) <= 5 * 60_000);
    return wrap;
  }

  // ---------- Intro ----------
  function introStep() {
    const n = course.exam.items.total;
    const heading = h('h1', {}, t('mockTitle'));
    const m = mocks();
    const a = m.active;
    const scen = course.exam.scenariosPerExam && course.scenarios?.length;

    let actionBlock;
    if (a) {
      const counts = attemptCounts(a, course);
      actionBlock = h('section', { class: 'card mock-active', 'aria-labelledby': 'mock-active-h' },
        h('h2', { id: 'mock-active-h' }, t('mockInProgressTitle')),
        h('p', {}, t('mockInProgressText', { answered: counts.answered, total: counts.total, left: formatClock(timeLeftMs(a)) })),
        h('button', { class: 'btn primary block', type: 'button', onclick: () => show(questionStep(a.current ?? 0)) }, t('mockResume')),
        h('button', { class: 'btn block', type: 'button', onclick: () => show(confirmStep()) }, t('mockEndNow')));
    } else {
      actionBlock = h('button', { class: 'btn primary block', type: 'button', onclick: start }, t('mockStart'));
    }

    const history = m.history.length
      ? h('section', { class: 'stack', 'aria-labelledby': 'mock-hist-h' },
        h('h2', { id: 'mock-hist-h' }, t('mockHistoryTitle')),
        h('ul', { class: 'mock-history', role: 'list' }, m.history.map((r) => h('li', {},
          h('strong', {}, t('mockHistoryRow', { date: formatDate(r.finishedAt), pct: r.pct, correct: r.correct, total: r.total })),
          h('span', { class: 'muted small' }, ` · ${t('mockHistoryTime', { timedOut: r.timedOut, used: r.usedMinutes, minutes: r.minutes })}`)))),
        m.last ? h('button', { class: 'btn block', type: 'button', onclick: () => show(resultsStep(m.last, null)) }, t('mockReviewLast')) : null)
      : null;

    return {
      heading,
      node: h('section', { class: 'stack' },
        h('p', { class: 'eyebrow' }, course.code),
        heading,
        h('p', {}, t('mockIntro', { n, minutes: course.exam.timeMinutes })),
        scen ? h('p', {}, t('mockIntroScenarios', { n: course.exam.scenariosPerExam, total: course.scenarios.length })) : null,
        h('section', { class: 'card', 'aria-labelledby': 'mock-rules-h' },
          h('h2', { id: 'mock-rules-h' }, t('mockRulesTitle')),
          h('ul', {}, ['mockRuleClock', 'mockRuleNoFeedback', 'mockRuleFlag', 'mockRuleUnanswered', 'mockRuleReview']
            .map((k) => h('li', {}, t(k))))),
        h('p', { class: 'muted small' }, t('mockTargetNote', { pct: MOCK_TARGET_PCT })),
        course.questions.length < 2 * n ? h('p', { class: 'muted small' }, t('mockRepeatNote')) : null,
        actionBlock,
        history),
    };
  }

  function start() {
    const attempt = buildMock(course, courseProgress(course.id));
    save((m) => { m.active = attempt; });
    if (attempt.qids.length < course.exam.items.total) {
      toast(t('mockIntroShort', { n: attempt.qids.length, minutes: attempt.minutes }), { ms: 8000 });
    }
    show(questionStep(0));
  }

  // ---------- One question ----------
  // `dir` is the way the user was moving, so a question removed from the
  // content since the attempt started is skipped in that direction.
  function questionStep(i, dir = 1) {
    const a = active();
    if (!a || isTimeUp(a)) return finishStep();
    let idx = i;
    while (idx >= 0 && idx < a.qids.length && !course.questionsById.has(a.qids[idx])) idx += dir;
    if (idx < 0 || idx >= a.qids.length) {
      // Nothing left that way: try the other way, else go to the answer list.
      idx = i;
      while (idx >= 0 && idx < a.qids.length && !course.questionsById.has(a.qids[idx])) idx -= dir;
      if (idx < 0 || idx >= a.qids.length) return gridStep();
    }
    i = idx;
    const qid = a.qids[i];
    const q = course.questionsById.get(qid);
    save((m) => { m.active.current = i; });
    const multi = q.selectCount > 1;
    const selected = new Set(a.answers[qid] ?? []);
    const order = (a.optionOrder[qid] ?? q.options.map((o) => o.id))
      .map((oid) => q.options.find((o) => o.id === oid)).filter(Boolean);
    const name = `mock-${qid}`;

    const counter = multi ? h('p', { class: 'counter', 'aria-live': 'polite' }, t('selectedCount', { selected: selected.size, n: q.selectCount })) : null;
    const persist = () => save((m) => { m.active.answers[qid] = [...selected]; });

    const options = order.map((o, k) => {
      const input = h('input', {
        type: multi ? 'checkbox' : 'radio', name, value: o.id, id: `${name}-${o.id}`, checked: selected.has(o.id),
        onchange: () => {
          if (multi) {
            if (input.checked && selected.size >= q.selectCount) {
              input.checked = false;
              toast(t('mockTooMany', { n: q.selectCount }));
              return;
            }
            if (input.checked) selected.add(o.id);
            else selected.delete(o.id);
            counter.textContent = t('selectedCount', { selected: selected.size, n: q.selectCount });
          } else {
            selected.clear();
            selected.add(o.id);
          }
          persist();
        },
      });
      return h('li', { class: 'option-item' }, h('label', { class: 'option', for: `${name}-${o.id}` },
        input,
        h('span', { class: 'letter', 'aria-hidden': 'true' }, LETTERS[k]),
        h('span', { class: 'option-text' }, inlineRich(o.text))));
    });

    const flagged = Boolean(a.flagged[qid]);
    const flagBtn = h('button', {
      class: `btn small mock-flag${flagged ? ' is-on' : ''}`, type: 'button', 'aria-pressed': String(flagged),
      onclick: () => {
        const on = flagBtn.getAttribute('aria-pressed') !== 'true';
        save((m) => {
          if (on) m.active.flagged[qid] = true;
          else delete m.active.flagged[qid];
        });
        flagBtn.setAttribute('aria-pressed', String(on));
        flagBtn.classList.toggle('is-on', on);
        flagBtn.lastChild.textContent = on ? t('mockFlagged') : t('mockFlag');
      },
    }, h('span', { 'aria-hidden': 'true' }, '⚑ '), h('span', {}, flagged ? t('mockFlagged') : t('mockFlag')));

    const last = i === a.qids.length - 1;
    const heading = h('h1', { class: 'eyebrow-heading' }, t('questionEyebrow', { n: i + 1, total: a.qids.length }));
    const node = h('article', { class: 'question mock-question' },
      h('div', { class: 'mock-bar' }, clock(), flagBtn),
      heading,
      progressBar((100 * (i + 1)) / a.qids.length, t('questionEyebrow', { n: i + 1, total: a.qids.length })),
      scenarioName(course, q) ? h('p', { class: 'scenario-label' }, scenarioName(course, q)) : null,
      h('div', { class: 'stem' }, paragraphs(q.stem)),
      h('fieldset', { class: 'options-fieldset' },
        h('legend', { class: `select-badge${multi ? ' multi' : ''}` }, multi ? t('selectN', { n: q.selectCount }) : t('chooseOne')),
        h('ol', { class: 'options', role: 'list' }, options)),
      counter,
      h('div', { class: 'mock-nav' },
        h('button', { class: 'btn', type: 'button', disabled: i === 0, onclick: () => show(questionStep(i - 1, -1)) }, `‹ ${t('mockPrev')}`),
        h('button', { class: 'btn primary', type: 'button', onclick: () => show(last ? gridStep() : questionStep(i + 1)) },
          last ? t('mockToGrid') : `${t('mockNext')} ›`)),
      h('button', { class: 'btn block', type: 'button', onclick: () => show(gridStep()) }, t('mockAllQuestions')));
    return { node, heading };
  }

  // ---------- Answer grid ----------
  function gridStep() {
    const a = active();
    if (!a || isTimeUp(a)) return finishStep();
    const counts = attemptCounts(a, course);
    const heading = h('h1', {}, t('mockGridTitle'));
    const cells = a.qids.map((qid, i) => {
      const q = course.questionsById.get(qid);
      if (!q) return h('li', {}, h('button', { type: 'button', class: 'mock-cell', disabled: true }, h('span', { class: 'mock-cell-n' }, String(i + 1))));
      const answered = (a.answers[qid] ?? []).length === q.selectCount;
      const flagged = Boolean(a.flagged[qid]);
      return h('li', {}, h('button', {
        type: 'button',
        class: `mock-cell${answered ? ' is-answered' : ''}${flagged ? ' is-flagged' : ''}`,
        'aria-label': t('mockGridItem', { n: i + 1, answered, flagged }),
        onclick: () => show(questionStep(i)),
      },
      h('span', { class: 'mock-cell-n' }, String(i + 1)),
      h('span', { class: 'mock-cell-mark', 'aria-hidden': 'true' }, `${answered ? '✓' : ''}${flagged ? '⚑' : ''}`)));
    });
    return {
      heading,
      node: h('section', { class: 'stack' },
        h('div', { class: 'mock-bar' }, clock()),
        heading,
        h('p', {}, t('mockGridSummary', counts)),
        h('p', { class: 'muted small' }, t('mockGridLegend')),
        h('ol', { class: 'mock-grid', role: 'list' }, cells),
        h('button', { class: 'btn primary block', type: 'button', onclick: () => show(confirmStep()) }, t('mockSubmit')),
        h('button', { class: 'btn block', type: 'button', onclick: () => show(questionStep(a.current ?? 0)) }, t('mockBackToQuestions'))),
    };
  }

  function confirmStep() {
    const a = active();
    if (!a || isTimeUp(a)) return finishStep();
    const counts = attemptCounts(a, course);
    const heading = h('h1', {}, t('mockConfirmTitle'));
    return {
      heading,
      node: h('section', { class: 'stack' },
        h('div', { class: 'mock-bar' }, clock()),
        heading,
        h('p', {}, t('mockGridSummary', counts)),
        counts.answered === 0
          ? h('p', { class: 'warn-text' }, t('mockConfirmDiscard'))
          : [
            counts.unanswered ? h('p', { class: 'warn-text' }, t('mockConfirmUnanswered', { n: counts.unanswered })) : h('p', {}, t('mockConfirmAll')),
            counts.flagged ? h('p', {}, t('mockConfirmFlagged', { n: counts.flagged })) : null,
          ],
        h('button', { class: 'btn primary block', type: 'button', onclick: finish },
          counts.answered === 0 ? t('mockDiscardYes') : t('mockConfirmYes')),
        h('button', { class: 'btn block', type: 'button', onclick: () => show(gridStep()) }, t('mockBackToQuestions'))),
    };
  }

  // ---------- Finish and results ----------
  // Ends the active attempt (Submit, End now, or time running out). An
  // attempt with nothing answered is discarded: no score, no history row, no
  // review changes. Otherwise it is scored, and only complete answers go into
  // the learning record (see answersToRecord in js/mock.js).
  function finishStep() {
    const a = active();
    if (!a) return introStep();
    const timedOut = isTimeUp(a);
    if (shouldDiscard(a, course)) {
      save((m) => { m.active = null; });
      toast(t('mockDiscarded'), { assertive: timedOut });
      return introStep();
    }
    if (timedOut) toast(t('mockTimeUp'), { assertive: true, ms: 8000 });
    const now = new Date(Math.min(Date.now(), new Date(a.deadline).getTime()));
    const result = scoreMock(a, course, timedOut ? new Date(a.deadline) : now);
    let added = 0;
    save((m, c) => {
      for (const { qid, isCorrect } of answersToRecord(a, course)) {
        const outcome = recordAnswer(c, qid, isCorrect);
        if (outcome === 'added' || outcome === 'reset') added += 1;
      }
      m.last = { result, qids: a.qids, optionOrder: a.optionOrder, answers: a.answers, scenarios: a.scenarios ?? null };
      const { perQuestion, ...summary } = result;
      m.history = [summary, ...m.history].slice(0, MOCK_HISTORY_MAX);
      m.active = null;
    });
    return resultsStep(mocks().last, added);
  }

  function finish() {
    show(finishStep());
  }

  function resultsStep(last, added) {
    const r = last.result;
    const heading = h('h1', {}, t('mockResultsTitle'));
    const pcts = course.domains.map((d) => ({ d, pct: domainPct(r, d.id) })).filter((x) => x.pct !== null);
    const weakest = pcts.length ? pcts.reduce((lo, x) => (x.pct < lo.pct ? x : lo)) : null;

    const domainRows = course.domains.map((d) => {
      const s = r.byDomain[d.id];
      if (!s || !s.total) return null;
      const pct = domainPct(r, d.id);
      return h('li', { class: 'mock-domain' },
        h('span', { class: 'mock-domain-head' },
          h('span', {}, d.title),
          weakest && weakest.d.id === d.id && pcts.length > 1 ? h('span', { class: 'badge badge-warn' }, t('mockWeakest')) : null),
        progressBar(pct, `${d.title}: ${pct}%`),
        h('span', { class: 'muted small' }, `${t('domainWeight', { weight: d.weight })} · ${t('mockDomainRow', { correct: s.correct, total: s.total, pct })}`));
    });

    const list = h('ol', { class: 'mock-review-list', role: 'list' }, last.qids.map((qid, i) => reviewItem(last, qid, i)).filter(Boolean));
    let missedOnly = false;
    const toggle = h('button', {
      class: 'btn small', type: 'button', 'aria-pressed': 'false',
      onclick: () => {
        missedOnly = !missedOnly;
        toggle.setAttribute('aria-pressed', String(missedOnly));
        toggle.textContent = missedOnly ? t('mockShowAll') : t('mockShowMissed');
        for (const li of list.children) li.hidden = missedOnly && li.dataset.ok === 'true';
      },
    }, t('mockShowMissed'));

    return {
      heading,
      node: h('section', { class: 'stack' },
        h('p', { class: 'eyebrow' }, course.code),
        heading,
        h('p', { class: 'mock-score' }, h('strong', {}, t('mockScore', r)), ' ', h('span', {}, t('mockScoreDetail', r))),
        h('p', {}, t('mockTimeUsed', { timedOut: r.timedOut, used: r.usedMinutes, minutes: r.minutes })),
        h('p', { class: r.pct >= MOCK_TARGET_PCT ? 'good-text' : 'warn-text' },
          r.pct >= MOCK_TARGET_PCT ? t('mockAboveTarget', { pct: MOCK_TARGET_PCT }) : t('mockBelowTarget', { pct: MOCK_TARGET_PCT })),
        added ? h('p', {}, t('mockAddedToReview', { n: added })) : null,
        h('h2', {}, t('mockByDomain')),
        h('ul', { class: 'mock-domains', role: 'list' }, domainRows.filter(Boolean)),
        h('p', { class: 'muted small' }, t('mockTargetNote', { pct: MOCK_TARGET_PCT })),
        h('div', { class: 'stack-sm' },
          h('a', { class: 'btn primary block', href: coursePath(course, 'review') }, t('mockGoReview')),
          h('button', { class: 'btn block', type: 'button', onclick: () => show(introStep()) }, t('mockAnother')),
          h('a', { class: 'btn block', href: coursePath(course) }, t('summaryBackToCourse'))),
        h('h2', {}, t('mockQuestionsTitle')),
        toggle,
        list),
    };
  }

  // One question in the results: verdict, the stem, every option marked with its "why", and the takeaway.
  function reviewItem(last, qid, i) {
    const english = course.questionsById.get(qid);
    if (!english) return null;
    const explained = localizeQuestion(english, tr);
    const q = explained.item;
    const ok = Boolean(last.result.perQuestion[qid]);
    const chosen = new Set(last.answers[qid] ?? []);
    const order = (last.optionOrder[qid] ?? q.options.map((o) => o.id))
      .map((oid) => q.options.find((o) => o.id === oid)).filter(Boolean);
    const domain = course.domainsById.get(course.skillsById.get(q.skillId)?.domainId);
    return h('li', { 'data-ok': String(ok) }, h('details', { class: `card mock-review ${ok ? 'is-ok' : 'is-wrong'}` },
      h('summary', {},
        h('span', { class: 'mock-review-verdict' }, h('span', { 'aria-hidden': 'true' }, ok ? '✓ ' : '✗ '), t('mockQRow', { n: i + 1, ok })),
        h('span', { class: 'muted small' }, ` · ${q.skillId} · ${domain?.title ?? ''}`)),
      scenarioName(course, q) ? h('p', { class: 'scenario-label' }, scenarioName(course, q)) : null,
      h('div', { class: 'stem' }, paragraphs(q.stem)),
      chosen.size === 0 ? h('p', { class: 'warn-text' }, t('mockUnanswered')) : null,
      translationNote(explained, 'why'),
      h('ol', { class: 'options', role: 'list' }, order.map((o, k) => h('li', {
        class: `option-item ${o.correct ? 'is-correct' : 'is-incorrect'}${chosen.has(o.id) ? ' is-chosen' : ''}`,
      },
      h('div', { class: 'option' },
        h('span', { class: 'letter', 'aria-hidden': 'true' }, LETTERS[k]),
        h('span', { class: 'option-text' }, inlineRich(o.text))),
      h('div', { class: 'option-feedback' },
        h('p', { class: 'verdict' },
          h('span', { 'aria-hidden': 'true' }, o.correct ? '✓ ' : '✗ '),
          o.correct ? t('optionCorrect') : t('optionIncorrect'),
          chosen.has(o.id) ? h('span', { class: 'chosen-tag' }, t('optionYourChoice')) : null),
        h('div', { class: 'why' }, tagLang(paragraphs(o.why), explained.tag)))))),
      h('section', { class: 'takeaway' }, h('h3', {}, t('takeaway')), tagLang(paragraphs(q.takeaway), explained.tag))));
  }

  // On open: an attempt whose time ran out while the app was closed is scored now.
  const a = active();
  if (a && isTimeUp(a)) show(finishStep(), false);
  else show(introStep(), false);
  return view;
}
