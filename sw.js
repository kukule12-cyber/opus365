/* opus365 — 홈 화면 앱 서비스 워커
   버전: 2.15.4 · 제작자: 김동규 (kukule12@gmail.com) · © 2026 김동규. All rights reserved.
   이 앱 껍데기(아이콘·첫 화면)만 저장해 두고, 업무 허브 내용은 늘 인터넷에서 새로 불러옵니다. */
const CACHE = 'opus365-shell-2.15.4';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png',
  './icon-maskable.png', './apple-touch-icon.png', './favicon-32.png', './favicon-48.png', './opening-font.woff2', './wordmark.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('opus365-shell-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // 첫 화면: 인터넷 먼저, 안 되면 저장해 둔 것
    // 브라우저가 잠깐 기억해 둔(최대 10분) 옛 첫 화면 말고, 늘 서버에 새로 물어봄
    e.respondWith(fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put('./index.html', copy));
      return res;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  // 아이콘 등: 저장해 둔 것 먼저
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req)));
});
