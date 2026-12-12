import { h } from '../dom.js';
import { t } from '../i18n.js';
import { loadCourse } from '../data.js';

export function messageView(title, text, { back = '#/' } = {}) {
  const heading = h('h1', {}, title);
  return {
    title,
    back,
    heading,
    node: h('section', { class: 'stack' },
      heading,
      h('p', {}, text),
      h('a', { class: 'btn', href: '#/' }, t('goHome'))),
  };
}

export const notFound = (text = t('errorNotFound')) => messageView(t('errorTitle'), text);

/** Load a course or return a ready-made error view. */
export async function withCourse(courseId) {
  try {
    const course = await loadCourse(courseId);
    if (!course) return { error: notFound() };
    return { course };
  } catch (e) {
    console.error(e);
    return { error: messageView(t('errorTitle'), t('errorLoadContent')) };
  }
}

export const coursePath = (course, ...rest) => ['#/course', course.id, ...rest].join('/');

/** "Scenario 3: Multi-Agent Research System" for a question that names a scenario, else null. */
export function scenarioName(course, question) {
  if (question.scenario === undefined) return null;
  const sc = (course.scenarios ?? []).find((x) => x.id === question.scenario);
  return sc ? t('scenarioLabel', { n: sc.id, title: sc.title }) : null;
}
