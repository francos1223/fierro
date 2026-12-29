// Al cambiar cualquier archivo de la app, subir VERSION: así el celular recibe la actualización.
const VERSION = 'fierro-18';
const ARCHIVOS = ['./', 'index.html', 'styles.css', 'app.js', 'reglas.js', 'datos.js', 'figura.js', 'demo.js', 'nube.js', 'fuentes/geist.woff2', 'manifest.webmanifest', 'privacidad.html', 'terminos.html', 'favicon.ico', 'iconos/logo.webp', 'iconos/icono-180.png', 'iconos/icono-192.png', 'iconos/icono-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('fierro-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'actualizar') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
