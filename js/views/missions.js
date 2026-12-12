// Missions: hands-on tasks in claude.ai, with a checklist and "Mark done".
import { h, toast, paragraphs, inlineRich } from '../dom.js';
import { t } from '../i18n.js';
import { courseProgress, updateCourse } from '../store.js';
import { withCourse, coursePath, notFound } from './common.js';

export async function missionList({ params }) {
  const { course, error } = await withCourse(params.courseId);
  if (error) return error;
  const cp = courseProgress(course.id);
  const heading = h('h1', {}, t('missionsTitle'));

  const items = course.skills.flatMap((s) => (course.missionsBySkill.get(s.id) ?? []).map((m) => {
    const done = cp.missions[m.id]?.done;
    return h('li', {},
      h('a', { class: 'card link-card mission-card', href: coursePath(course, 'mission', m.id) },
        h('span', { class: 'eyebrow' }, t('missionForSkill', { skill: `${s.id} ${s.title}` })),
        h('span', { class: 'card-title' }, m.title),
        done ? h('span', { class: 'badge badge-ok' }, `✓ ${t('missionDone')}`) : null));
  }));

  return {
    title: t('missionsTitle'),
    back: coursePath(course),
    heading,
    node: h('section', { class: 'stack' },
      h('p', { class: 'eyebrow' }, course.code),
      heading,
      h('p', { class: 'muted' }, t('missionsIntro')),
      items.length ? h('ul', { class: 'card-list', role: 'list' }, items) : h('p', { class: 'empty' }, t('missionsEmpty'))),
  };
}

export async function missionView({ params }) {
  const { course, error } = await withCourse(params.courseId);
  if (error) return error;
  const m = course.missionsById.get(params.missionId);
  if (!m) return notFound(t('missionNotFound'));
  const skill = course.skillsById.get(m.skillId);
  const saved = () => courseProgress(course.id).missions[m.id] ?? { done: false, doneAt: null, checked: [] };
  const heading = h('h1', {}, m.title);

  const checklist = h('ul', { class: 'checklist', role: 'list' }, m.checklist.map((item, i) => {
    const id = `mc-${i}`;
    return h('li', {},
      h('input', {
        type: 'checkbox',
        id,
        checked: saved().checked.includes(i),
        onchange: (e) => updateCourse(course.id, (c) => {
          const s = c.missions[m.id] ?? { done: false, doneAt: null, checked: [] };
          const set = new Set(s.checked);
          if (e.target.checked) set.add(i);
          else set.delete(i);
          s.checked = [...set].sort((a, b) => a - b);
          c.missions[m.id] = s;
        }),
      }),
      h('label', { for: id }, inlineRich(item)));
  }));

  const doneBtn = h('button', { class: 'btn primary block', type: 'button', 'aria-pressed': 'false' });
  const status = h('p', { class: 'mission-status', 'aria-live': 'polite' });
  const paint = () => {
    const done = saved().done;
    doneBtn.textContent = done ? t('missionMarkNotDone') : t('missionMarkDone');
    doneBtn.className = `btn block ${done ? '' : 'primary'}`;
    doneBtn.setAttribute('aria-pressed', String(done));
    status.textContent = done ? `✓ ${t('missionDone')}` : '';
  };
  doneBtn.addEventListener('click', () => {
    updateCourse(course.id, (c) => {
      const s = c.missions[m.id] ?? { done: false, doneAt: null, checked: [] };
      s.done = !s.done;
      s.doneAt = s.done ? new Date().toISOString() : null;
      c.missions[m.id] = s;
    });
    paint();
    if (saved().done) toast(t('missionDoneToast'));
  });
  paint();

  return {
    title: m.title,
    back: coursePath(course, 'missions'),
    heading,
    node: h('article', { class: 'stack mission' },
      h('p', { class: 'eyebrow' }, t('missionForSkill', { skill: `${skill.id} ${skill.title}` })),
      heading,
      h('section', {}, h('h2', {}, t('missionGoal')), paragraphs(m.goal)),
      h('aside', { class: 'safety', 'aria-labelledby': 'safety-h' },
        h('h2', { id: 'safety-h' }, h('span', { 'aria-hidden': 'true' }, '⚠︎ '), t('missionSafety')),
        paragraphs(m.safetyNote)),
      h('section', {}, h('h2', {}, t('missionSteps')), h('ol', { class: 'steps' }, m.steps.map((s) => h('li', {}, inlineRich(s))))),
      m.checklist.length ? h('section', {}, h('h2', {}, t('missionChecklist')), checklist) : null,
      status,
      doneBtn),
  };
}
