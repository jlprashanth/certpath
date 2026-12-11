import { h, externalLink } from '../dom.js';
import { t } from '../i18n.js';
import { loadCourses, loadCourse } from '../data.js';
import { getAppVersion } from '../sw-client.js';

export default async function aboutView() {
  const heading = h('h1', {}, t('aboutTitle'));
  const version = h('p', { class: 'muted small' }, t('aboutVersionUnknown'));
  getAppVersion().then((v) => { if (v) version.textContent = t('aboutVersion', { version: v }); });

  // Official guide links for every course whose content is available.
  const guides = [];
  try {
    for (const c of await loadCourses()) {
      if (c.status !== 'active') continue;
      const course = await loadCourse(c.id).catch(() => null);
      if (course?.exam?.officialGuideUrl) {
        guides.push(h('li', {}, externalLink(course.exam.officialGuideUrl, t('aboutGuideLink', { code: course.code }), t('opensInNewTab'))));
      }
    }
  } catch { /* offline with nothing cached: disclaimer still shows */ }

  return {
    title: t('aboutTitle'),
    back: null,
    heading,
    node: h('section', { class: 'stack' },
      heading,
      h('p', { class: 'lead' }, t('aboutIntro')),
      h('section', { class: 'card disclaimer', 'aria-labelledby': 'disc-h' },
        h('h2', { id: 'disc-h' }, t('aboutDisclaimerTitle')),
        h('p', {}, t('aboutDisclaimer')),
        guides.length ? h('ul', { role: 'list', class: 'plain-list' }, guides) : null),
      h('section', { 'aria-labelledby': 'priv-h' },
        h('h2', { id: 'priv-h' }, t('aboutPrivacyTitle')),
        h('p', {}, t('aboutPrivacy'))),
      h('section', { 'aria-labelledby': 'off-h' },
        h('h2', { id: 'off-h' }, t('aboutOfflineTitle')),
        h('p', {}, t('aboutOffline'))),
      version),
  };
}
