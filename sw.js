// Service Worker：网络优先（在线时永远最新），离线回退缓存——车间/赛道没信号也能用。
// 本地存为 sw_src.txt，经 Contents API 推到远端路径 sw.js。
var CACHE = 'fsc-teamhub-v2.3';
self.addEventListener('install', function (e) { e.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('fsc-teamhub-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var u;
  try { u = new URL(e.request.url); } catch (err) { return; }
  if (u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      if (res && (res.ok || res.type === 'opaque')) {
        var cp = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, cp); });
      }
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (m) {
        if (m) return m;
        return caches.match('./'); // 离线兜底：任意未缓存路径回主页
      });
    })
  );
});
