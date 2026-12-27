/* CVku service worker: bisa dipakai luring setelah kunjungan pertama. */
var CACHE = "cvku-55fc20a46f";
var PRECACHE = ["./", "panduan/cara-membuat-cv-ats/", "panduan/contoh-cv-fresh-graduate/", "panduan/contoh-surat-lamaran-kerja/", "panduan/contoh-email-lamaran-kerja/", "panduan/berkas-lamaran-kerja-online/", "buat-cv/", "cek-cv-ats/", "surat-lamaran/", "daftar-riwayat-hidup-pns/", "panduan/", "tentang/", "assets/css/style.css?v=d9c8506f", "assets/js/metrics.js?v=f57c2a56", "assets/js/engine.js?v=1d844352", "assets/js/contoh.js?v=db509a62", "assets/js/core.js?v=96e0fec2", "assets/js/editor-cv.js?v=d64d53ca", "assets/js/editor-surat.js?v=5eec9722", "assets/js/beranda.js?v=9ac039d1", "assets/js/drh.js?v=bb9c717b", "assets/js/kata-kerja.js?v=cfb7fc61", "assets/js/cek-ats.js?v=c340b576", "assets/fonts/cv/caladea-400.woff2", "assets/fonts/cv/caladea-400i.woff2", "assets/fonts/cv/caladea-700.woff2", "assets/fonts/cv/carlito-400.woff2", "assets/fonts/cv/carlito-400i.woff2", "assets/fonts/cv/carlito-700.woff2", "assets/fonts/cv/pjs-400.woff2", "assets/fonts/cv/pjs-400i.woff2", "assets/fonts/cv/pjs-700.woff2", "assets/fonts/ui/pjs-500.woff2", "assets/fonts/ui/pjs-800.woff2", "assets/img/favicon.svg", "manifest.webmanifest"];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PRECACHE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE && k.indexOf('cvku-') === 0; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var url = new URL(req.url); if (url.origin !== self.location.origin || url.pathname.indexOf(new URL(self.registration.scope).pathname) !== 0) return;
  if (req.mode === 'navigate' || /\.(json|xml)$/.test(url.pathname)) {
    e.respondWith(fetch(req).then(function (res) { if (res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); } return res; })
      .catch(function () { return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match(new URL('./', self.registration.scope).href); }); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (r) { return r || fetch(req).then(function (res) { if (res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); } return res; }); }));
});
