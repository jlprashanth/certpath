import { h, progressBar } from '../dom.js';
import { t } from '../i18n.js';
import { loadCourses, loadCourse } from '../data.js';
import { courseProgress } from '../store.js';
import { courseStats } from '../learning.js';
import { messageView } from './common.js';

export default async function home() {
  let courses;
  try {
    courses = await loadCourses();
  } catch (e) {
    console.error(e);
    return messageView(t('errorTitle'), t('errorLoadContent'));
  }

  const cards = await Promise.all(courses.map(async (c) => {
    const active = c.status === 'active';
    let stats = null;
    if (active) {
      try {
        const course = await loadCourse(c.id);
        stats = course ? courseStats(course, courseProgress(c.id)) : null;
      } catch { /* card still renders without stats */ }
    }
    const body = [
      h('div', { class: 'card-top' },
        h('span', { class: 'code' }, c.code),
        h('span', { class: `badge ${active ? 'badge-ok' : 'badge-muted'}` }, active ? t('courseStatusActive') : t('courseStatusComingSoon'))),
      h('h2', { class: 'card-title' }, c.title),
      stats && stats.total > 0 ? [
        progressBar((100 * stats.answered) / stats.total, t('courseCardProgress', stats)),
        h('p', { class: 'muted small' }, t('courseCardProgress', stats)),
      ] : null,
    ];
    return h('li', {},
      active
        ? h('a', { class: 'card course-card link-card', href: `#/course/${c.id}` }, body)
        : h('div', { class: 'card course-card is-disabled', 'aria-disabled': 'true' }, body));
  }));

  const heading = h('h1', {}, t('homeTitle'));
  return {
    title: t('appName'),
    heading,
    node: h('section', { class: 'stack' },
      heading,
      h('p', { class: 'lead' }, t('homeIntro')),
      h('ul', { class: 'card-list', role: 'list' }, cards),
      h('p', { class: 'muted small center' }, h('a', { href: '#/about' }, t('unofficialShort')))),
  };
}
