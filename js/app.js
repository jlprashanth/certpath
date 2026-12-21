// CertPath entry point: hash router, app chrome, startup.
import { h, focusEl, toast, clearToasts } from './dom.js';
import { t, setLocale } from './i18n.js';
import * as store from './store.js';
import { initServiceWorker } from './sw-client.js';
import home from './views/home.js';
import courseView from './views/course.js';
import skillView from './views/skill.js';
import reviewView from './views/review.js';
import mockView from './views/mock.js';
import progressView from './views/progress.js';
import { missionList, missionView } from './views/missions.js';
import settingsView from './views/settings.js';
import aboutView from './views/about.js';
import { notFound } from './views/common.js';

// Routes use the URL hash (#/course/ccao-f) so GitHub Pages needs no rewrites.
const ROUTES = [
  { re: /^$/, view: home, tab: 'courses' },
  { re: /^course\/([\w-]+)$/, keys: ['courseId'], view: courseView, tab: 'courses' },
  { re: /^course\/([\w-]+)\/skill\/([\w.-]+)$/, keys: ['courseId', 'skillId'], view: skillView, tab: 'courses' },
  { re: /^course\/([\w-]+)\/review$/, keys: ['courseId'], view: reviewView, tab: 'courses' },
  { re: /^course\/([\w-]+)\/mock$/, keys: ['courseId'], view: mockView, tab: 'courses' },
  { re: /^course\/([\w-]+)\/progress$/, keys: ['courseId'], view: progressView, tab: 'courses' },
  { re: /^course\/([\w-]+)\/missions$/, keys: ['courseId'], view: missionList, tab: 'courses' },
  { re: /^course\/([\w-]+)\/mission\/([\w.-]+)$/, keys: ['courseId', 'missionId'], view: missionView, tab: 'courses' },
  { re: /^settings$/, view: settingsView, tab: 'settings' },
  { re: /^about$/, view: aboutView, tab: 'about' },
];

const main = document.getElementById('main');
const backLink = document.getElementById('back');
const topTitle = document.getElementById('topbar-title');
const tabbar = document.getElementById('tabbar');
let renderToken = 0;
let firstRender = true;
let pendingUpdate = null; // apply() for a ready service-worker update, or null
let inFocusMode = false; // true while the current screen is a lesson, question or review

function match(path) {
  for (const r of ROUTES) {
    const m = path.match(r.re);
    if (m) return { route: r, params: Object.fromEntries((r.keys ?? []).map((k, i) => [k, decodeURIComponent(m[i + 1])])) };
  }
  return null;
}

async function render() {
  const token = ++renderToken;
  const path = location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
  const found = match(path);
  main.setAttribute('aria-busy', 'true');

  let view;
  try {
    view = found ? await found.route.view({ params: found.params, rerender: render }) : notFound();
  } catch (e) {
    console.error(e);
    view = notFound(t('errorLoadContent'));
  }
  if (token !== renderToken) return; // the user navigated again meanwhile

  main.replaceChildren(view.node);
  main.removeAttribute('aria-busy');
  document.title = view.title && view.title !== t('appName') ? `${view.title} · ${t('appName')}` : t('appName');

  // Top bar: Back (or Close in focus mode) when the view has a parent.
  if (view.back) {
    backLink.hidden = false;
    backLink.href = view.back;
    backLink.querySelector('.label').textContent = view.focusMode ? t('close') : t('back');
    backLink.querySelector('.icon').textContent = view.focusMode ? '✕' : '‹';
    backLink.setAttribute('aria-label', view.focusMode ? t('close') : t('back'));
  } else {
    backLink.hidden = true;
  }
  topTitle.textContent = t('appName');

  // Bottom tabs: hidden while answering questions to keep the screen calm.
  inFocusMode = Boolean(view.focusMode);
  document.body.classList.toggle('focus-mode', inFocusMode);
  syncUpdateBanner();
  const tab = found?.route.tab;
  for (const a of tabbar.querySelectorAll('a')) {
    if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }

  window.scrollTo({ top: 0 });
  // Move focus to the new page's heading so screen readers announce it,
  // but not on first load (that would skip the page landmarks).
  if (!firstRender) focusEl(view.heading ?? main);
  firstRender = false;
}

function buildChrome() {
  document.getElementById('skip').textContent = t('skipToContent');
  backLink.append(h('span', { class: 'icon', 'aria-hidden': 'true' }, '‹'), h('span', { class: 'label' }, t('back')));
  tabbar.setAttribute('aria-label', t('mainNavLabel'));
  const tabs = [
    ['courses', '#/', t('navCourses'), 'M4 5h16v2H4zm0 6h16v2H4zm0 6h10v2H4z'],
    ['settings', '#/settings', t('navSettings'), 'M12 8a4 4 0 100 8 4 4 0 000-8zm8.9 5.3l1.6 1.3-2 3.4-2-.7a8 8 0 01-1.8 1l-.3 2.2h-4l-.3-2.2a8 8 0 01-1.8-1l-2 .7-2-3.4 1.6-1.3a8 8 0 010-2.6L2.3 9.4l2-3.4 2 .7a8 8 0 011.8-1L8.4 3.5h4l.3 2.2a8 8 0 011.8 1l2-.7 2 3.4-1.6 1.3a8 8 0 010 2.6z'],
    ['about', '#/about', t('navAbout'), 'M11 10h2v7h-2zm0-3h2v2h-2zm1-5a10 10 0 100 20 10 10 0 000-20zm0 18a8 8 0 110-16 8 8 0 010 16z'],
  ];
  tabbar.replaceChildren(h('ul', { role: 'list' }, tabs.map(([key, href, label, d]) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    svg.append(path);
    return h('li', {}, h('a', { href, 'data-tab': key }, svg, h('span', {}, label)));
  })));
}

// The update banner stays out of the way while the user is answering (it would
// cover Submit / Next, and tapping it reloads the app). It appears on the next
// normal screen, with extra bottom padding so it never covers content.
function syncUpdateBanner() {
  const banner = document.getElementById('update-banner');
  const visible = Boolean(pendingUpdate) && !inFocusMode;
  banner.hidden = !visible;
  document.body.classList.toggle('has-update-banner', visible);
}

function showUpdateBanner(apply) {
  const banner = document.getElementById('update-banner');
  const btn = banner.querySelector('button');
  btn.textContent = t('updateAvailable');
  btn.disabled = false;
  btn.onclick = () => {
    btn.textContent = t('updating');
    btn.disabled = true;
    apply();
  };
  pendingUpdate = apply;
  syncUpdateBanner();
}

function start() {
  setLocale('en');
  buildChrome();

  let warnedSave = false;
  store.setSaveErrorHandler((kind) => {
    if (warnedSave) return;
    warnedSave = true;
    toast(kind === 'quota' ? t('saveFailedQuota') : t('saveFailedOther'), { assertive: true, ms: 8000 });
  });
  const notice = store.load();
  if (notice) toast(notice === 'newer' ? t('storageFromNewerVersion') : t('storageWasCorrupt'), { assertive: true, ms: 10000 });

  // Ask the browser not to evict our data under storage pressure (best effort).
  navigator.storage?.persist?.().catch(() => {});

  window.addEventListener('hashchange', () => {
    clearToasts();
    render();
  });
  window.addEventListener('offline', () => toast(t('offlineNotice')));
  render();
  initServiceWorker({ onUpdateReady: showUpdateBanner });
}

start();
