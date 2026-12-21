import { h, progressBar, externalLink } from '../dom.js';
import { t } from '../i18n.js';
import { courseProgress } from '../store.js';
import { courseStats, domainStats, skillStats, nextSkill } from '../learning.js';
import { withCourse, coursePath } from './common.js';
import { timeLeftMs, formatClock } from '../mock.js';

// "2026-12-07" → "7 Dec 2026"; "2026-11" (a guide that names only a month) → "Nov 2026".
function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const opts = d ? { day: 'numeric', month: 'short', year: 'numeric' } : { month: 'short', year: 'numeric' };
  return new Date(y, m - 1, d || 1).toLocaleDateString(undefined, opts);
}

function formatMoney({ amount, currency }) {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount) + ` ${currency}`;
  } catch {
    return `${amount} ${currency}`;
  }
}

function examFacts(course) {
  const e = course.exam;
  const rows = [
    [t('examItems'), e.items.scored !== undefined ? t('examItemsValue', e.items) : String(e.items.total)],
    e.itemsNote ? ['', e.itemsNote] : null,
    [t('examTime'), t('examTimeValue', { minutes: e.timeMinutes })],
    [t('examFormat'), e.format],
    [t('examPass'), t('examPassValue', { score: e.passMark.score, min: e.passMark.scaleMin, max: e.passMark.scaleMax.toLocaleString() })],
    [t('examFee'), formatMoney(e.fee)],
    e.delivery ? [t('examDelivery'), e.delivery] : null,
    [t('examValidity'), t('examValidityValue', { months: e.validityMonths })],
    e.scoreReport ? [t('examScoreReport'), e.scoreReport] : null,
    e.prerequisites ? [t('examPrereq'), e.prerequisites] : null,
    e.intendedCandidate ? [t('examCandidate'), e.intendedCandidate] : null,
    [t('examGuide'), t('examGuideValue', { version: e.guideVersion, date: formatDate(e.guideEffectiveDate) })],
  ].filter(Boolean);

  return h('details', { class: 'card facts' },
    h('summary', {}, h('h2', {}, t('examFactsTitle'))),
    h('dl', {}, rows.map(([k, v]) => k
      ? [h('dt', {}, k), h('dd', {}, v)]
      : h('dd', { class: 'note' }, v))),
    h('p', {}, externalLink(e.officialGuideUrl, t('examGuideLink'), t('opensInNewTab'))));
}

function framework(course) {
  const f = course.framework;
  if (!f) return null;
  return h('aside', { class: 'card framework', 'aria-labelledby': 'fw-h' },
    h('h2', { id: 'fw-h' }, f.title),
    f.summary ? h('p', {}, f.summary) : null,
    h('ul', { class: 'fw-list', role: 'list' }, f.items.map((it) =>
      h('li', {}, h('strong', {}, it.name), ' — ', it.text))));
}

// The exam's scenarios (CCAR-F), collapsed: each with its summary and main domains.
function scenarios(course) {
  const list = course.scenarios ?? [];
  if (!list.length) return null;
  return h('details', { class: 'card scenarios' },
    h('summary', {}, h('h2', {}, t('scenariosTitle'))),
    h('p', { class: 'muted small' }, t('scenariosIntro', { n: list.length })),
    h('ol', { class: 'scenario-list', role: 'list' }, list.map((sc) => h('li', {},
      h('h3', {}, t('scenarioLabel', { n: sc.id, title: sc.title })),
      h('p', {}, sc.summary),
      sc.primaryDomains?.length
        ? h('p', { class: 'muted small' }, `${t('scenarioPrimary')}: ${sc.primaryDomains.map((d) => course.domainsById.get(d)?.title ?? d).join(', ')}`)
        : null))));
}

function skillRow(course, cp, skill) {
  const st = skillStats(course, cp, skill.id);
  const statusText = {
    'empty': t('skillNoContent'),
    'not-started': t('skillNotStarted'),
    'in-progress': t('skillInProgress'),
    'done': t('skillDone'),
  }[st.status];
  const pct = st.pct !== null ? t('skillPercent', { pct: st.pct }) : null;
  const missions = course.missionsBySkill.get(skill.id) ?? [];

  const main = [
    h('span', { class: 'skill-id' }, skill.id),
    h('span', { class: 'skill-main' },
      h('span', { class: 'skill-title' }, skill.title),
      h('span', { class: `skill-status status-${st.status}` }, [statusText, pct].filter(Boolean).join(' · '))),
  ];
  return h('li', { class: 'skill-row' },
    st.hasContent
      ? h('a', { class: 'skill-link', href: coursePath(course, 'skill', skill.id) }, main, h('span', { class: 'chev', 'aria-hidden': 'true' }, '›'))
      : h('div', { class: 'skill-link is-disabled' }, main),
    missions.length
      ? h('a', { class: `chip${st.missionsDone === missions.length ? ' chip-done' : ''}`, href: coursePath(course, 'mission', missions[0].id) },
        st.missionsDone === missions.length ? `✓ ${t('skillMissionDoneChip')}` : t('skillMissionChip'))
      : null);
}

export default async function courseView({ params }) {
  const { course, error } = await withCourse(params.courseId);
  if (error) return error;
  const cp = courseProgress(course.id);
  const stats = courseStats(course, cp);
  const next = nextSkill(course, cp, null);
  const anyStarted = stats.answered > 0 || stats.lessonsSeen > 0;

  // When every skill with content is done, Continue reopens the last skill studied.
  const target = next ?? course.skillsById.get(cp.lastSkillId) ?? course.skills.find((s) => skillStats(course, cp, s.id).hasContent);
  const continueHref = target ? coursePath(course, 'skill', target.id) : null;
  const heading = h('h1', {}, course.title);

  const hasContent = (d) => (course.skillsByDomain.get(d.id) ?? []).some((s) => skillStats(course, cp, s.id).hasContent);
  const firstWithContent = course.domains.find(hasContent);
  const domains = course.domains.map((d) => {
    const ds = domainStats(course, cp, d.id);
    const label = `${d.title}: ${t('domainProgress', { started: ds.skillsStarted, total: ds.skills })}`;
    // A domain with no lessons or questions yet shows "Coming soon" instead of progress.
    const ready = hasContent(d);
    return h('li', { class: `card domain${ready ? '' : ' is-coming-soon'}` },
      h('details', { open: ds.skillsStarted > 0 || d === firstWithContent },
        h('summary', {},
          h('span', { class: 'domain-head' },
            h('h3', {}, d.title),
            h('span', { class: 'badge' }, t('domainWeight', { weight: d.weight }))),
          ready
            ? [
              progressBar(ds.skills ? (100 * ds.skillsStarted) / ds.skills : 0, label),
              h('span', { class: 'muted small' },
                [t('domainProgress', { started: ds.skillsStarted, total: ds.skills }), ds.pct !== null ? t('skillPercent', { pct: ds.pct }) : null].filter(Boolean).join(' · ')),
            ]
            : h('span', { class: 'domain-soon' },
              h('span', { class: 'badge badge-muted' }, t('domainComingSoon')),
              h('span', { class: 'muted small' }, t('domainComingSoonText')))),
        h('ul', { class: 'skill-list', role: 'list' }, (course.skillsByDomain.get(d.id) ?? []).map((s) => skillRow(course, cp, s)))));
  });

  return {
    title: course.code,
    back: '#/',
    heading,
    node: h('section', { class: 'stack' },
      h('p', { class: 'code' }, course.code),
      heading,
      h('div', { class: 'cta' },
        continueHref
          ? h('a', { class: 'btn primary block', href: continueHref },
            h('span', {}, anyStarted ? t('continue') : t('continueStart')),
            h('span', { class: 'btn-sub' }, t(next ? 'continueNext' : 'continueRedo', { skill: `${target.id} ${target.title}` })))
          : null,
        !next && anyStarted ? h('p', { class: 'muted small' }, t('allSkillsDone')) : null,
        h('a', { class: 'btn block mock-entry', href: coursePath(course, 'mock') },
          h('span', {}, t('mockButton')),
          h('span', { class: 'btn-sub' }, cp.mocks.active && timeLeftMs(cp.mocks.active) > 0
            ? t('mockButtonResume', { left: formatClock(timeLeftMs(cp.mocks.active)) })
            : t('mockButtonSub', { n: course.exam.items.total, minutes: course.exam.timeMinutes }))),
        h('a', { class: 'btn block', href: coursePath(course, 'review') },
          h('span', {}, t('reviewMistakes')),
          h('span', { class: `badge ${stats.reviewDue ? 'badge-warn' : 'badge-muted'}` },
            stats.reviewDue ? t('reviewDueBadge', { n: stats.reviewDue }) : t('reviewNoneDue')))),
      h('nav', { class: 'link-row', 'aria-label': course.code },
        h('a', { class: 'btn small', href: coursePath(course, 'progress') }, t('viewProgress')),
        h('a', { class: 'btn small', href: coursePath(course, 'missions') }, t('viewMissions'))),
      examFacts(course),
      framework(course),
      scenarios(course),
      h('h2', {}, t('domainsTitle')),
      h('ul', { class: 'domain-list', role: 'list' }, domains)),
  };
}
