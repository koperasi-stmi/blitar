/* Service worker Koperasi Guru & Karyawan STM Islam Blitar.
   Data keuangan ada di Supabase (online) -> permintaan ke server data TIDAK pernah disimpan di cache.
   Hanya berkas situs sendiri (halaman, logo, manifest): jaringan dulu supaya selalu terbaru,
   cadangan dari cache bila offline agar aplikasi tetap bisa terbuka (data tetap butuh internet).
   Naikkan VERSI setiap ada perubahan agar cache lama dibuang. */
var VERSI = 'kop-v3';
var INTI = ['./', 'index.html', 'manifest.webmanifest', 'logo-koperasi.png', 'logo/ikon-192.png', 'logo/ikon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) {
    return Promise.all(INTI.map(function (u) {
      return fetch(new Request(u, { cache: 'no-cache' })).then(function (res) {
        if (res && res.ok) return c.put(u, res);
      }).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSI; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  if (new URL(r.url).origin !== location.origin) return;   /* Supabase, CDN, font: biarkan browser (tidak di-cache) */
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) {
      var salin = res.clone();
      caches.open(VERSI).then(function (c) { c.put(r, salin); });
    }
    return res;
  }).catch(function () {
    return caches.match(r, { ignoreSearch: true }).then(function (hit) {
      return hit || (r.mode === 'navigate' ? caches.match('index.html') : undefined);
    });
  }));
});
