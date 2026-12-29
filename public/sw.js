/*
 * CONNECT IV — service worker. Offline tras la primera carga: en `install` se
 * precargan las rutas fijas, el arte predeterminado y los assets construidos que
 * referencia el index.html del build; el resto del arte (cielos alternativos y
 * medallas grandes) se cachea bajo demanda en el primer uso. Las navegaciones van primero a la red
 * (un build nuevo llega sin esperar al SW) y caen al índice cacheado sin red;
 * los assets con hash son inmutables y se sirven cache-first. Las búsquedas
 * ignoran `Vary` para que el offline no quede en blanco con servidores que
 * emiten `Vary: Origin`. Sin backend ni servicios externos.
 */
const CACHE = "connect-iv-v26";
const FIJOS = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/favicon.svg",
  "/fonts/inconsolata-var.woff2",
  "/fonts/alegreya-latin.woff2",
  "/fonts/cinzel-latin.woff2",
  "/art/sky-original.webp",
  "/art/cartela.webp",
  "/art/esquina.svg",
  "/art/filigrana.svg",
  "/art/separador.svg",
  "/art/personaje-0-original.webp",
  "/art/personaje-1-original.webp",
  "/art/personaje-2-original.webp",
  "/art/personaje-3-original.webp",
  "/art/personaje-4-original.webp",
  "/art/grain.webp",
  "/art/footer-original.webp",
  "/art/parlor-original.avif",
  "/art/study-original.avif",
  "/art/study-light-original.avif",
  "/art/study-sunset-original.avif",
  "/art/study-dark-original.avif",
  "/art/parlor-variant-original.avif",
  "/art/academia-dia-original.avif",
  "/art/academia-noche-original.avif",
  "/art/academia-libro-centro-original.webp",
  "/art/academia-libro-doble-amenaza-original.webp",
  "/art/academia-libro-amenazas-superpuestas-original.webp",
  "/art/academia-libro-paridad-original.webp",
  "/art/academia-libro-defensa-original.webp",
  "/art/academia-libro-iniciativa-original.webp",
  "/art/academia-libro-finales-original.webp",
  "/art/academia-libro-analisis-original.webp",
  "/art/rival-0-original.webp",
  "/art/rival-1-original.webp",
  "/art/rival-2-original.webp",
  "/art/rival-3-original.webp",
  "/art/rival-4-original.webp",
  "/art/medalla-primera-victoria-lista.webp",
  "/art/medalla-en-racha-lista.webp",
  "/art/medalla-rival-domado-lista.webp",
  "/art/medalla-cabeza-fria-lista.webp",
  "/art/medalla-maestro-de-la-maquina-lista.webp",
  "/art/medalla-a-pulso-lista.webp",
  "/art/medalla-veterano-lista.webp",
  "/art/medalla-serie-ganada-lista.webp",
  "/art/medalla-primera-victoria-bloqueada-lista.webp",
  "/art/medalla-en-racha-bloqueada-lista.webp",
  "/art/medalla-rival-domado-bloqueada-lista.webp",
  "/art/medalla-cabeza-fria-bloqueada-lista.webp",
  "/art/medalla-maestro-de-la-maquina-bloqueada-lista.webp",
  "/art/medalla-a-pulso-bloqueada-lista.webp",
  "/art/medalla-veterano-bloqueada-lista.webp",
  "/art/medalla-serie-ganada-bloqueada-lista.webp",
  "/art/capitular-a-original.webp",
  "/art/capitular-e-original.webp",
  "/art/capitular-n-original.webp",
  "/art/capitular-t-original.webp",
  "/art/capitular-u-original.webp",
  "/art/medallon-estratega-original.webp",
  "/art/medallon-ingeniera-original.webp",
  "/art/medallon-profesor-original.webp",
  "/art/medallon-aristocrata-original.webp",
  "/art/medallon-capitan-original.webp",
  "/art/medallon-principiante-original.webp",
  "/art/medallon-facil-original.webp",
  "/art/medallon-normal-original.webp",
  "/art/medallon-dificil-original.webp",
  "/art/medallon-experto-original.webp",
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
