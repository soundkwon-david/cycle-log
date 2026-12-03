/* 인터넷이 없어도 앱이 열리도록 화면 파일을 기기에 보관한다.
   기록은 여기서 다루지 않는다 — 기록은 화면 코드가 기기 저장소에 따로 둔다.
   화면을 고쳐 올렸으면 아래 이름의 숫자를 하나 올려주면 옛 보관본이 지워진다. */
const CACHE = 'cycle-log-v1';
const ASSETS = ['./', 'index.html', 'manifest.webmanifest',
  'fonts/PretendardVariable.woff2',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); })
    .then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return;
  /* 화면: 연결돼 있으면 새 버전을 받고, 안 되면 보관본 */
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(function (r) {
      const copy = r.clone();
      caches.open(CACHE).then(function (c) { c.put('index.html', copy); });
      return r;
    }).catch(function () { return caches.match('index.html'); }));
    return;
  }
  /* 글꼴·아이콘: 보관본 먼저 */
  e.respondWith(caches.match(e.request).then(function (hit) {
    return hit || fetch(e.request).then(function (r) {
      const copy = r.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return r;
    });
  }));
});
