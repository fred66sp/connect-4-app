/*
 * CONNECT IV — service worker. Offline tras la primera carga: en `install` se
 * precargan las rutas fijas, el arte local y los assets construidos que
 * referencia el index.html del build. Las navegaciones van primero a la red
 * (un build nuevo llega sin esperar al SW) y caen al índice cacheado sin red;
 * los assets con hash son inmutables y se sirven cache-first. Las búsquedas
 * ignoran `Vary` para que el offline no quede en blanco con servidores que
 * emiten `Vary: Origin`. Sin backend ni servicios externos.
 */
const CACHE = "connect-iv-v14";
const FIJOS = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/favicon.svg",
  "/fonts/inconsolata-var.woff2",
  "/fonts/alegreya-latin.woff2",
  "/fonts/cinzel-latin.woff2",
  "/art/sky-original.webp",
  "/art/sky-coast.webp",
  "/art/sky-valley.webp",
  "/art/sky-alpine.webp",
  "/art/cartela.webp",
  "/art/esquina.svg",
  "/art/filigrana.svg",
  "/art/separador.svg",
  "/art/human-original.webp",
  "/art/grain.webp",
  "/art/footer-original.webp",
  "/art/parlor-original.webp",
  "/art/study-original.webp",
  "/art/parlor-variant-original.webp",
  "/art/rival-0-original.webp",
  "/art/rival-1-original.webp",
  "/art/rival-2-original.webp",
  "/art/rival-3-original.webp",
  "/art/rival-4-original.webp",
  "/art/medalla-primera-victoria.webp",
  "/art/medalla-en-racha.webp",
  "/art/medalla-rival-domado.webp",
  "/art/medalla-cabeza-fria.webp",
  "/art/medalla-maestro-de-la-maquina.webp",
  "/art/medalla-a-pulso.webp",
  "/art/medalla-veterano.webp",
  "/art/medalla-serie-ganada.webp",
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(FIJOS);
      // Los assets llevan hash: se descubren leyendo el index.html construido.
      const html = await (await fetch("/index.html")).text();
      const assets = new Set(html.match(/\/assets\/[^"'()\s]+/g) ?? []);
      await Promise.all([...assets].map((url) => cache.add(url).catch(() => undefined)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    (async () => {
      const claves = await caches.keys();
      await Promise.all(claves.filter((clave) => clave !== CACHE).map((clave) => caches.delete(clave)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (evento) => {
  const { request } = evento;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  evento.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      // Navegación primero por red: un build nuevo llega sin esperar al SW; sin
      // red se sirve el índice precargado. Los assets con hash son inmutables.
      if (request.mode === "navigate") {
        try {
          const respuesta = await fetch(request);
          if (respuesta.ok) await cache.put("/index.html", respuesta.clone());
          return respuesta;
        } catch {
          return (await cache.match("/index.html", { ignoreVary: true })) ?? Response.error();
        }
      }
      const guardada = await cache.match(request, { ignoreVary: true });
      if (guardada) return guardada;
      try {
        const respuesta = await fetch(request);
        if (respuesta.ok) await cache.put(request, respuesta.clone());
        return respuesta;
      } catch {
        return Response.error();
      }
    })(),
  );
});
