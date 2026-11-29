// Keeps a copy of the app so it also works without internet (for example at the airport).
// Online, files always come from the network; the cache is only used as a fallback.
const CACHE_NAME = 'traveller-v2';

const APP_FILES = [
  './',
  'index.html',
  'manifest.json',
  'icon.svg',
  'css/styles.css',
  'js/storage.js',
  'js/labels.js',
  'js/helpers.js',
  'js/speech.js',
  'js/data.js',
  'js/progress.js',
  'js/router.js',
  'js/home.js',
  'js/category.js',
  'js/learn.js',
  'js/quiz.js',
  'js/interview.js',
  'js/practice.js',
  'js/profile.js',
  'js/plan.js',
  'js/settings.js',
  'js/me.js',
  'js/welcome.js',
  'js/app.js',
  'data/categories.json',
  'data/my-story.json',
  'data/plans.json'
];

async function cacheAppFiles() {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(APP_FILES);
  // The topic files are listed in categories.json.
  const response = await fetch('data/categories.json');
  const index = await response.json();
  await cache.addAll(index.categories.map((categoryId) => `data/${categoryId}.json`));
}

async function removeOldCaches() {
  const cacheNames = await caches.keys();
  await Promise.all(cacheNames
    .filter((cacheName) => cacheName !== CACHE_NAME)
    .map((cacheName) => caches.delete(cacheName)));
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.ok || response.type === 'opaque') {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cachedResponse = await cache.match(request, { ignoreSearch: true });
    if (cachedResponse) return cachedResponse;
    throw error;
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(cacheAppFiles().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(removeOldCaches().then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isOwnFile = url.origin === self.location.origin;
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (isOwnFile || isFont) {
    event.respondWith(networkFirst(event.request));
  }
});
