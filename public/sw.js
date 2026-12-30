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
const CACHE = "connect-iv-v35";
// Base pública desde la URL del propio SW ("/" en Netlify, "/connect-4-app/" en GitHub Pages).
const BASE = new URL("./", self.location.href).pathname;
const enBase = (ruta) => `${BASE}${ruta.replace(/^\/+/, "")}`;
const RUTA_INDICE = enBase("/index.html");
const PREFIJO_ASSETS = enBase("/assets/");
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
  "/art/leather.webp",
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
  "/art/icono-inicio.webp",
  "/art/icono-jugar.webp",
  "/art/icono-academia.webp",
  "/art/icono-configuracion.webp",
  "/art/icono-progreso.webp",
  "/art/icono-sonido.webp",
  "/art/icono-silencio.webp",
  "/art/icono-tema-claro.webp",
  "/art/icono-tema-oscuro.webp",
  "/art/icono-tema-auto.webp",
  "/art/icono-continuar.webp",
  "/art/icono-personaje.webp",
  "/art/icono-adversario.webp",
  "/art/icono-clasica.webp",
  "/art/icono-rapida.webp",
  "/art/icono-mejor-de-tres.webp",
  "/art/icono-entrenamiento.webp",
  "/art/icono-cerrar.webp",
  "/art/icono-anterior.webp",
  "/art/icono-siguiente.webp",
  "/art/icono-confirmar.webp",
];

const OBLIGATORIOS = ["/", "/index.html"];

// Los assets llevan hash: se descubren leyendo el index.html construido y
// recorriendo las importaciones de los chunks JS (worker de la IA incluido).
async function descubrirAssets(html) {
  const patronAssets = new RegExp(`${PREFIJO_ASSETS}[^"'()\\s]+`, "g");
  const assets = new Set(html.match(patronAssets) ?? []);
  const pendientes = [...assets].filter((url) => url.endsWith(".js"));
  for (let i = 0; i < pendientes.length && assets.size < 64; i += 1) {
    const url = pendientes[i];
    if (!url) continue;
    try {
      const texto = await (await fetch(url)).text();
      for (const coincidencia of texto.matchAll(/(?:\.\/|assets\/)([A-Za-z0-9._-]+\.(?:js|css))/g)) {
        const ruta = `${PREFIJO_ASSETS}${coincidencia[1]}`;
        if (assets.has(ruta)) continue;
        assets.add(ruta);
        if (ruta.endsWith(".js")) pendientes.push(ruta);
      }
    } catch {
      // Si un chunk no se puede leer, se intentará cachear bajo demanda.
    }
  }
  return assets;
}

async function podarAssets(cache, vigentes) {
  const peticiones = await cache.keys();
  await Promise.all(
    peticiones
      .filter((peticion) => {
        const ruta = new URL(peticion.url).pathname;
        return ruta.startsWith(PREFIJO_ASSETS) && !vigentes.has(ruta);
      })
      .map((peticion) => cache.delete(peticion)),
  );
}

async function actualizarIndice(cache, respuesta) {
  const html = await respuesta.clone().text();
  const anterior = await cache.match(RUTA_INDICE, { ignoreVary: true });
  const htmlAnterior = anterior ? await anterior.text() : "";
  await cache.put(RUTA_INDICE, respuesta.clone());
  if (html !== htmlAnterior) {
    await podarAssets(cache, await descubrirAssets(html));
  }
}

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const obligatorios = OBLIGATORIOS.map(enBase);
      await Promise.all(obligatorios.map((url) => cache.add(url)));
      const opcionales = FIJOS.map(enBase).filter((url) => !obligatorios.includes(url));
      await Promise.all(opcionales.map((url) => cache.add(url).catch(() => undefined)));
      let html = "";
      try {
        html = await (await fetch(RUTA_INDICE)).text();
      } catch {
        // Sin red no se descubren assets; se cachearán bajo demanda.
      }
      const assets = await descubrirAssets(html);
      await Promise.all([...assets].map((url) => cache.add(url).catch(() => undefined)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    (async () => {
      const claves = await caches.keys();
      await Promise.all(
        claves
          .filter((clave) => clave.startsWith("connect-iv-") && clave !== CACHE)
          .map((clave) => caches.delete(clave)),
      );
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
          if (respuesta.ok) await actualizarIndice(cache, respuesta);
          return respuesta;
        } catch {
          return (await cache.match(RUTA_INDICE, { ignoreVary: true })) ?? Response.error();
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
