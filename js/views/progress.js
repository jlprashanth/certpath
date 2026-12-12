// Progress report: % correct per domain and per skill, like the score report.
import { h, progressBar } from '../dom.js';
import { t } from '../i18n.js';
import { courseProgress } from '../store.js';
import { courseStats, domainStats, skillStats, PRACTICE_WINDOW_HOURS } from '../learning.js';
import { withCourse, coursePath } from './common.js';

function pctLine(s) {
  return s.pct === null ? t('progressNoAnswers') : t('skillPercent', { pct: s.pct });
}

export default async function progressView({ params }) {
  const { course, error } = await withCourse(params.courseId);
  if (error) return error;
  const cp = courseProgress(course.id);
  const cs = courseStats(course, cp);
  const heading = h('h1', {}, t('progressTitle'));

  const tile = (label, value) => h('li', { class: 'tile' }, h('span', { class: 'tile-value' }, value), h('span', { class: 'tile-label' }, label));

  return {
    title: t('progressTitle'),
    back: coursePath(course),
    heading,
    node: h('section', { class: 'stack' },
      h('p', { class: 'eyebrow' }, course.code),
      heading,
      h('p', { class: 'muted' }, t('progressIntro', { hours: PRACTICE_WINDOW_HOURS })),
      h('ul', { class: 'tiles', role: 'list' },
        tile(t('progressLessons'), t('ofTotal', { n: cs.lessonsSeen, total: cs.lessons })),
        tile(t('progressAnswered'), t('ofTotal', { n: cs.answered, total: cs.total })),
        tile(t('progressMissions'), t('ofTotal', { n: cs.missionsDone, total: cs.missions })),
        tile(t('progressInReview'), String(cs.reviewTotal))),
      h('ul', { class: 'domain-list', role: 'list' }, course.domains.map((d) => {
        const ds = domainStats(course, cp, d.id);
        return h('li', { class: 'card report' },
          h('div', { class: 'domain-head' },
            h('h2', {}, d.title),
            h('span', { class: 'badge' }, t('domainWeight', { weight: d.weight }))),
          h('p', { class: 'report-pct' }, pctLine(ds)),
          progressBar(ds.pct ?? 0, `${d.title}: ${pctLine(ds)}`),
          ds.total ? h('p', { class: 'muted small' }, t('progressAnsweredOf', ds)) : null,
          h('details', {},
            h('summary', {}, t('progressSkillsHeading')),
            h('ul', { class: 'report-skills', role: 'list' }, (course.skillsByDomain.get(d.id) ?? []).map((s) => {
              const ss = skillStats(course, cp, s.id);
              return h('li', {},
                h('span', { class: 'skill-id' }, s.id),
                h('span', { class: 'skill-main' },
                  h('span', { class: 'skill-title' }, s.title),
                  h('span', { class: 'muted small' }, ss.total ? `${pctLine(ss)} · ${t('progressAnsweredOf', ss)}` : t('skillNoContent'))));
            }))));
      }))),
  };
}
