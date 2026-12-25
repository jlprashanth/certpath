// CertPath service worker.
//
// RELEASE: bump APP_VERSION for every deploy. The cache name comes from it,
// so a new version installs a fresh cache, users see "New version available",
// and old caches are deleted once they update.
const APP_VERSION = '1.3.0';
const CACHE = `certpath-${APP_VERSION}`;

// The app shell. `node scripts/check-content.mjs` fails if a file in js/,
// css/ or icons/ is missing here, or if an entry here doesn't exist.
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './js/data.js',
  './js/dom.js',
  './js/i18n.js',
  './js/learning.js',
  './js/mock.js',
  './js/richtext.js',
  './js/store.js',
  './js/sw-client.js',
  './js/translate.js',
  './js/strings/en.js',
  './js/views/about.js',
  './js/views/common.js',
  './js/views/course.js',
  './js/views/home.js',
  './js/views/language.js',
  './js/views/missions.js',
  './js/views/mock.js',
  './js/views/progress.js',
  './js/views/question.js',
  './js/views/review.js',
  './js/views/settings.js',
  './js/views/skill.js',
  './icons/icon.svg',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];

// Bypass the HTTP cache when filling a new version's cache.
const fresh = (url) => new Request(url, { cache: 'reload' });

// Content is discovered from content/courses.json, so adding a course or a
// domain file needs no change here.
async function precacheContent(cache) {
  const listUrl = './content/courses.json';
  const res = await fetch(fresh(listUrl));
  if (!res.ok) throw new Error(`${listUrl}: HTTP ${res.status}`);
  await cache.put(listUrl, res.clone());
  const { courses } = await res.json();

  for (const c of courses) {
    const courseUrl = `./${c.path}course.json`;
    let r;
    try {
      r = await fetch(fresh(courseUrl));
    } catch (e) {
      if (c.status === 'active') throw e;
      continue;
    }
    if (!r.ok) {
      if (c.status === 'active') throw new Error(`${courseUrl}: HTTP ${r.status}`);
      continue; // coming-soon courses may have no files yet
    }
    await cache.put(courseUrl, r.clone());
    const course = await r.json();
    const translated = Object.entries(course.translations ?? {}).flatMap(([lang, names]) => names.map((f) => `${lang}/${f}`));
    await cache.addAll([...course.domainFiles, ...translated].map((f) => fresh(`./${c.path}${f}`)));
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map(fresh));
    await precacheContent(cache);
    // No skipWaiting() here: the page asks for it when the user taps "update".
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('certpath-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  const type = event.data?.type;
  if (type === 'SKIP_WAITING') self.skipWaiting();
  if (type === 'GET_VERSION') event.ports[0]?.postMessage({ version: APP_VERSION });
});

const scopePath = new URL(self.registration.scope).pathname;

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(scopePath)) return;

  if (req.mode === 'navigate') {
    event.respondWith(appShell(req));
  } else if (url.pathname.startsWith(`${scopePath}content/`)) {
    event.respondWith(staleWhileRevalidate(event, req));
  } else {
    event.respondWith(cacheFirst(req));
  }
});

// Navigations always get the cached index.html (the router reads the hash).
async function appShell(req) {
  const cache = await caches.open(CACHE);
  return (await cache.match('./index.html')) ?? fetch(req);
}

// Code and icons: served from this version's cache. They change only when
// APP_VERSION changes, so all files always come from the same release.
async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  return hit ?? fetch(req);
}

// Content: answer from cache right away, refresh the cache in the background,
// so content fixes reach users on their next visit even without a release.
async function staleWhileRevalidate(event, req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  const network = fetch(req.url, { cache: 'no-cache' }).then((res) => {
    if (res.ok) return cache.put(req, res.clone()).then(() => res);
    return res;
  });
  if (hit) {
    event.waitUntil(network.catch(() => {}));
    return hit;
  }
  return network;
}
