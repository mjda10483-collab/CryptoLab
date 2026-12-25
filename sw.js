/**
 * CryptoLab — Offline-First PWA Service Worker
 * --------------------------------------------
 * Caches all local platform assets so CryptoLab works seamlessly offline.
 */
const CACHE_NAME = 'cryptolab-cache-v10.1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './i18n.js',
  './sound.js',
  './ciphers.js',
  './manual_guide.js',
  './vault.js',
  './stage.js',
  './game.js',
  './cryptanalysis.js',
  './stego.js',
  './home_fx.js',
  './companion.js',
  './robot3d.js',
  './profile.js',
  './app.js',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './og-preview.png',
  './assets/robot-datatide.png',
  './assets/robot-crimson.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS_TO_CACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Network-First with Cache Fallback so UI updates appear immediately when online,
  // while keeping full offline functionality when disconnected.
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }))
  );
});
