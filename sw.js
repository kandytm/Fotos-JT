self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(clients.claim()); });
// Recibe las fotos enviadas con "Compartir" y las deja en espera para que la app las suba
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'POST' || url.origin !== location.origin || !url.pathname.endsWith('/compartir')) return;
  e.respondWith((async function () {
    var datos = await e.request.formData(), caja = await caches.open('compartidas'), i = 0;
    for (var f of datos.getAll('fotos')) {
      await caja.put('pendiente-' + Date.now() + '-' + (i++), new Response(f, { headers: {
        'content-type': f.type, 'x-nombre': encodeURIComponent(f.name), 'x-fecha': String(f.lastModified) } }));
    }
    return Response.redirect('./', 303);
  })());
});
