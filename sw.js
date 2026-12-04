// 점검 리스트 앱 - 화면 파일을 폰에 저장해서 인터넷이 없어도 열리게 한다.
// 화면을 고친 뒤에는 CACHE 이름의 숫자를 올리면 폰에 새 화면이 받아진다.
const CACHE = 'jeomgeom-v6';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './logo-core.png', './logo-cts.png', './logo-fosod.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 같은 사이트의 화면 파일만: 저장된 것을 먼저 보여주고 뒤에서 새 파일로 갱신
// (데이터 요청은 구글 서버로 가므로 여기서 건드리지 않음)
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(e.request, { ignoreSearch: true });
      const net = fetch(e.request)
        .then((res) => { if (res.ok) cache.put(e.request, res.clone()); return res; })
        .catch(() => hit);
      return hit || net;
    })
  );
});
