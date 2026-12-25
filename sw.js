/* 브이로그 스튜디오(v3) 서비스 워커
   - 화면(HTML)은 네트워크 우선 → 새로 배포하면 바로 반영
   - 아이콘·폰트·샘플 컷은 캐시 우선 → 오프라인에서도 실행
   - 캐시 이름의 버전을 올리면 예전 캐시는 자동 삭제 */
var VERSION = 'vlogcam-2026-12-25-v5';
var CORE = [
  './',
  './index.html',
  './manifest.json',
  './favicon.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './assets/fonts/PretendardVariable.woff2',
  './assets/clips/01-taean-sunset.jpg',
  './assets/clips/02-window-latte.jpg',
  './assets/clips/03-cat-nap.jpg',
  './assets/clips/04-breakwater-walk.jpg',
  './assets/clips/05-evening-alley.jpg',
  './assets/clips/sample-breakwater.mp4',
  './assets/clips/sample-taean-sunset.mp4',
  './assets/clips/sample-evening-alley.mp4'
];

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(VERSION).then(function(c){
      return Promise.all(CORE.map(function(u){
        return c.add(new Request(u, { cache: 'reload' })).catch(function(){});
      }));
    }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== VERSION; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;

  var isPage = req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') >= 0;
  if (isPage){
    e.respondWith(
      // 네트워크 우선 + HTTP 캐시도 건너뛰어 새로 배포한 index.html이 첫 새로고침에 바로 내려오게 한다
      fetch(req, { cache: 'no-store' }).then(function(res){
        if (res && res.ok && res.type === 'basic'){
          var copy = res.clone();
          caches.open(VERSION).then(function(c){ c.put('./index.html', copy); });
        }
        return res;
      }).catch(function(){
        return caches.match(req).then(function(hit){ return hit || caches.match('./index.html'); });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function(hit){
      if (hit) return hit;
      return fetch(req).then(function(res){
        if (res && res.status === 200 && res.type === 'basic'){
          var copy = res.clone();
          caches.open(VERSION).then(function(c){ c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
