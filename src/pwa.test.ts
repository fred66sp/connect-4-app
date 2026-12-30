/**
 * PWA y despliegue: manifiesto válido, service worker cache-first sin recursos
 * externos e índice que enlaza el manifiesto. La presencia de estos ficheros
 * en `dist/` se comprueba tras `npm run build`.
 */
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

interface Manifest {
  readonly id: string;
  readonly name: string;
  readonly short_name: string;
  readonly start_url: string;
  readonly scope: string;
  readonly display: string;
  readonly background_color: string;
  readonly theme_color: string;
  readonly icons: ReadonlyArray<{ readonly src: string; readonly type: string; readonly sizes: string }>;
}

interface RespuestaFalsa {
  readonly ok: boolean;
  clone(): RespuestaFalsa;
  text(): Promise<string>;
}

function respuesta(texto: string, ok = true): RespuestaFalsa {
  return {
    ok,
    clone: () => respuesta(texto, ok),
    text: async () => texto,
  };
}

interface EntornoServicio {
  readonly manejadores: Map<string, (evento: Record<string, unknown>) => void>;
  readonly datos: Map<string, RespuestaFalsa>;
  readonly llamadas: { skipWaiting: number };
  readonly cachesEliminadas: string[];
}

function ejecutarServiceWorker(
  archivos: Readonly<Record<string, string>>,
  opciones: {
    fallar?: readonly string[];
    datos?: Map<string, RespuestaFalsa>;
    baseUrl?: string;
    sinRed?: boolean;
    clavesCache?: readonly string[];
  } = {},
): EntornoServicio {
  const manejadores = new Map<string, (evento: Record<string, unknown>) => void>();
  const datos = opciones.datos ?? new Map<string, RespuestaFalsa>();
  const fallar = new Set(opciones.fallar ?? []);
  const llamadas = { skipWaiting: 0 };
  const cachesEliminadas: string[] = [];

  const rutaDe = (clave: unknown): string => {
    if (typeof clave === "string") return clave;
    const url = (clave as { readonly url: string }).url;
    return new URL(url).pathname;
  };
  const cache = {
    add: async (clave: string) => {
      const ruta = rutaDe(clave);
      if (fallar.has(ruta)) throw new Error(`Fallo simulado: ${ruta}`);
      datos.set(ruta, respuesta(""));
    },
    put: async (clave: string, valor: RespuestaFalsa) => {
      datos.set(rutaDe(clave), valor);
    },
    match: async (clave: unknown) => datos.get(rutaDe(clave)),
    keys: async () => [...datos.keys()].map((ruta) => ({ url: `https://connect-iv.test${ruta}` })),
    delete: async (peticion: { readonly url: string }) => datos.delete(new URL(peticion.url).pathname),
  };
  const self = {
    addEventListener: (tipo: string, manejador: (evento: Record<string, unknown>) => void) => {
      manejadores.set(tipo, manejador);
    },
    skipWaiting: async () => {
      llamadas.skipWaiting += 1;
    },
    clients: { claim: async () => undefined },
    location: {
      origin: new URL(opciones.baseUrl ?? "https://connect-iv.test/").origin,
      href: new URL("sw.js", opciones.baseUrl ?? "https://connect-iv.test/").href,
    },
  };
  const fetchFalso = async (entrada: unknown): Promise<RespuestaFalsa> => {
    if (opciones.sinRed) throw new Error("Simulación sin red");
    const ruta = rutaDe(entrada);
    const texto = archivos[ruta];
    if (texto === undefined) return respuesta("", false);
    return respuesta(texto);
  };
  runInNewContext(serviceWorker, {
    self,
    caches: {
      open: async () => cache,
      keys: async () => opciones.clavesCache ?? ["connect-iv-v27"],
      delete: async (clave: string) => {
        cachesEliminadas.push(clave);
        return true;
      },
    },
    fetch: fetchFalso,
    URL,
    Promise,
    Response: { error: () => respuesta("", false) },
  });
  return { manejadores, datos, llamadas, cachesEliminadas };
}

async function esperarEvento(
  entorno: EntornoServicio,
  tipo: "install" | "activate" | "fetch",
  evento: Record<string, unknown>,
  campo: "waitUntil" | "respondWith",
): Promise<unknown> {
  const manejador = entorno.manejadores.get(tipo);
  if (!manejador) throw new Error(`Falta el manejador ${tipo}`);
  return new Promise((resolver, rechazar) => {
    manejador({
      ...evento,
      [campo]: (promesa: Promise<unknown>) => {
        Promise.resolve(promesa).then(resolver, rechazar);
      },
    });
  });
}

const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8")) as Manifest;
const serviceWorker = readFileSync("public/sw.js", "utf8");
const indice = readFileSync("index.html", "utf8");

describe("manifiesto de la aplicación", () => {
  it("declara identidad, arranque, colores e icono del logotipo", () => {
    expect(manifest.name).toBe("CONNECT IV — El arte de la estrategia");
    expect(manifest.short_name).toBe("CONNECT IV");
    expect(indice).toContain(`<title>${manifest.name}</title>`);
    expect(manifest.id).toBe("./");
    expect(manifest.start_url).toBe("./");
    expect(manifest.scope).toBe("./");
    expect(manifest.display).toBe("standalone");
    expect(manifest.background_color).toBe("#17110d");
    expect(manifest.theme_color).toBe("#17110d");
    expect(manifest.icons).toEqual([
      { src: "./favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ]);
    for (const baseManifiesto of [
      "https://connect-4-app.netlify.app/manifest.webmanifest",
      "https://fred66sp.github.io/connect-4-app/manifest.webmanifest",
    ]) {
      const baseCarpeta = baseManifiesto.slice(0, -"manifest.webmanifest".length);
      expect(new URL(manifest.id, baseManifiesto).pathname).toBe(new URL("./", baseCarpeta).pathname);
      expect(new URL(manifest.start_url, baseManifiesto).pathname).toBe(new URL("./", baseCarpeta).pathname);
      expect(new URL(manifest.scope, baseManifiesto).pathname).toBe(new URL("./", baseCarpeta).pathname);
      expect(new URL(manifest.icons[0]?.src ?? "", baseManifiesto).href).toBe(
        new URL(`${baseCarpeta}favicon.svg`).href,
      );
    }
  });

  it("el índice enlaza el manifiesto y declara el mismo color de tema", () => {
    expect(indice).toContain('<link rel="manifest" href="/manifest.webmanifest">');
    expect(indice).toContain('<link rel="icon" type="image/svg+xml" href="/favicon.svg">');
    expect(indice).toContain(
      '<meta name="theme-color" content="#f5ead1" media="(prefers-color-scheme: light)">',
    );
    expect(indice).toContain(`<meta name="theme-color" content="${manifest.theme_color}">`);
  });
});

describe("service worker", () => {
  it("precarga el shell, los assets construidos y aplica cache-first", () => {
    expect(serviceWorker).toContain('addEventListener("install"');
    expect(serviceWorker).toContain('"/index.html"');
    expect(serviceWorker).toContain("html.match");
    expect(serviceWorker).toContain("assets.add");
    expect(serviceWorker).toContain("pendientes");
    expect(serviceWorker).toContain("cache.add(url)");
    expect(serviceWorker).toContain("cache.match(request, { ignoreVary: true })");
    expect(serviceWorker).toContain("cache.put(request");
    expect(serviceWorker).toContain("skipWaiting");
    expect(serviceWorker).toContain("clients.claim");
  });

  it("responde sin red a las navegaciones con el índice cacheado", () => {
    expect(serviceWorker).toMatch(/request\.mode === "navigate"/);
    expect(serviceWorker).toContain("cache.put(RUTA_INDICE");
    expect(serviceWorker).toContain("cache.match(RUTA_INDICE, { ignoreVary: true })");
  });

  it("busca en la caché ignorando Vary para que el offline no quede en blanco", () => {
    const busquedas = serviceWorker.split("\n").filter((linea) => linea.includes("cache.match("));
    expect(busquedas.length).toBeGreaterThanOrEqual(2);
    for (const linea of busquedas) expect(linea).toContain("ignoreVary: true");
  });

  it("no depende de servicios externos", () => {
    expect(serviceWorker).not.toMatch(/https?:\/\//);
  });

  it("la instalación no se aborta si falla un recurso opcional", async () => {
    const entorno = ejecutarServiceWorker(
      {
        "/index.html": '<script src="/assets/app-1.js"></script>',
        "/assets/app-1.js": 'import "/assets/worker-1.js";',
        "/assets/worker-1.js": "self.onmessage = () => {};",
      },
      { fallar: ["/art/sky-original.webp"] },
    );
    await esperarEvento(entorno, "install", {}, "waitUntil");
    expect(entorno.llamadas.skipWaiting).toBe(1);
    expect(entorno.datos.has("/index.html")).toBe(true);
    expect(entorno.datos.has("/assets/app-1.js")).toBe(true);
    expect(entorno.datos.has("/assets/worker-1.js")).toBe(true);
    expect(entorno.datos.has("/art/sky-original.webp")).toBe(false);
  });

  it("al llegar un índice nuevo poda los assets de builds anteriores", async () => {
    const datos = new Map<string, RespuestaFalsa>([
      ["/index.html", respuesta('<script src="/assets/viejo.js"></script>')],
      ["/assets/viejo.js", respuesta("old")],
      ["/assets/viejo.css", respuesta("oldcss")],
      ["/art/sky-original.webp", respuesta("img")],
    ]);
    const nuevoHtml = '<script src="/assets/nuevo.js"></script>';
    const entorno = ejecutarServiceWorker(
      {
        "/": nuevoHtml,
        "/index.html": nuevoHtml,
        "/assets/nuevo.js": "console.log(1);",
      },
      { datos },
    );
    const respuestaNavegacion = await esperarEvento(
      entorno,
      "fetch",
      {
        request: { method: "GET", mode: "navigate", url: "https://connect-iv.test/" },
      },
      "respondWith",
    );
    expect((respuestaNavegacion as RespuestaFalsa).ok).toBe(true);
    expect(entorno.datos.has("/assets/viejo.js")).toBe(false);
    expect(entorno.datos.has("/assets/viejo.css")).toBe(false);
    expect(entorno.datos.has("/art/sky-original.webp")).toBe(true);
  });

  it("precarga y sirve offline dentro de la subruta /connect-4-app/ sin tocar la raíz", async () => {
    const html = '<script type="module" src="/connect-4-app/assets/index-1.js"></script>';
    const entorno = ejecutarServiceWorker(
      {
        "/connect-4-app/": html,
        "/connect-4-app/index.html": html,
        "/connect-4-app/assets/index-1.js": 'import "/connect-4-app/assets/ia.worker-1.js";',
        "/connect-4-app/assets/ia.worker-1.js": "self.onmessage = null;",
      },
      { baseUrl: "https://fred66sp.github.io/connect-4-app/" },
    );
    await esperarEvento(entorno, "install", {}, "waitUntil");
    expect(entorno.datos.has("/connect-4-app/")).toBe(true);
    expect(entorno.datos.has("/connect-4-app/index.html")).toBe(true);
    expect(entorno.datos.has("/connect-4-app/assets/index-1.js")).toBe(true);
    expect(entorno.datos.has("/connect-4-app/assets/ia.worker-1.js")).toBe(true);
    expect(entorno.datos.has("/connect-4-app/art/sky-original.webp")).toBe(true);
    expect(entorno.datos.has("/index.html")).toBe(false);
    expect(entorno.datos.has("/art/sky-original.webp")).toBe(false);

    await esperarEvento(
      entorno,
      "fetch",
      { request: { method: "GET", mode: "navigate", url: "https://fred66sp.github.io/connect-4-app/" } },
      "respondWith",
    );
    const sinRed = ejecutarServiceWorker(
      {},
      {
        baseUrl: "https://fred66sp.github.io/connect-4-app/",
        datos: entorno.datos,
        sinRed: true,
      },
    );
    const offline = (await esperarEvento(
      sinRed,
      "fetch",
      { request: { method: "GET", mode: "navigate", url: "https://fred66sp.github.io/connect-4-app/" } },
      "respondWith",
    )) as RespuestaFalsa;
    expect(offline.ok).toBe(true);
    expect(await offline.text()).toBe(html);
  });

  it("invalida el precache anterior al activar la versión nueva sin tocar cachés ajenas", async () => {
    expect(serviceWorker).toContain('const CACHE = "connect-iv-v35"');
    const entorno = ejecutarServiceWorker(
      {},
      {
        clavesCache: ["connect-iv-v34", "connect-iv-v35", "jade-vi-v17", "otra-cache"],
      },
    );
    await esperarEvento(entorno, "activate", {}, "waitUntil");
    expect(entorno.cachesEliminadas).toEqual(["connect-iv-v34"]);
  });

  it("precarga el marcador y las ilustraciones locales del gabinete", () => {
    expect(serviceWorker).toContain("/fonts/inconsolata-var.woff2");
    const arte = ["sky-original", "grain", "leather", "footer-original"];
    for (const nombre of arte) {
      const ruta = `/art/${nombre}.webp`;
      expect(serviceWorker).toContain(`"${ruta}"`);
      expect(readFileSync(`public${ruta}`, "utf8")).toMatch(/^RIFF[\s\S]{1,4}WEBP/);
    }
    expect(serviceWorker).not.toContain("/art/human-original.webp");
    for (let indice = 0; indice < 5; indice++) {
      const ruta = `/art/personaje-${indice}-original.webp`;
      expect(serviceWorker).toContain(`"${ruta}"`);
      expect(readFileSync(`public${ruta}`, "utf8")).toMatch(/^RIFF[\s\S]{1,4}WEBP/);
    }
    for (const escena of [
      "parlor-original",
      "study-original",
      "study-light-original",
      "study-sunset-original",
      "study-dark-original",
      "parlor-variant-original",
      "academia-dia-original",
      "academia-noche-original",
    ]) {
      const avif = `/art/${escena}.avif`;
      expect(serviceWorker).toContain(`"${avif}"`);
      expect(serviceWorker).not.toContain(`"/art/${escena}.webp"`);
      expect(readFileSync(`public${avif}`, "utf8").slice(4, 12)).toBe("ftypavif");
    }
    for (const escena of [
      "parlor-original",
      "study-original",
      "study-light-original",
      "study-sunset-original",
      "study-dark-original",
      "parlor-variant-original",
      "academia-dia-original",
      "academia-noche-original",
    ]) {
      expect(readFileSync(`public/art/${escena}.webp`, "utf8")).toMatch(/^RIFF[\s\S]{1,4}WEBP/);
    }
    for (const cielo of ["sky-coast", "sky-valley", "sky-alpine"]) {
      expect(serviceWorker).not.toContain(`"/art/${cielo}.webp"`);
    }
    expect(serviceWorker).toContain('"/art/cartela.webp"');
    expect(serviceWorker).toContain('"/art/esquina.svg"');
    expect(serviceWorker).toContain('"/art/filigrana.svg"');
    expect(serviceWorker).toContain('"/art/separador.svg"');
    for (let nivel = 0; nivel < 5; nivel++) {
      const ruta = `/art/rival-${nivel}-original.webp`;
      expect(serviceWorker).toContain(`"${ruta}"`);
      expect(readFileSync(`public${ruta}`, "utf8")).toMatch(/^RIFF[\s\S]{1,4}WEBP/);
    }
  });

  it("precarga las ocho portadas de la Academia como WebP con transparencia", () => {
    for (const libro of [
      "centro",
      "doble-amenaza",
      "amenazas-superpuestas",
      "paridad",
      "defensa",
      "iniciativa",
      "finales",
      "analisis",
    ]) {
      const ruta = `/art/academia-libro-${libro}-original.webp`;
      expect(serviceWorker).toContain(`"${ruta}"`);
      expect(readFileSync(`public${ruta}`, "utf8")).toMatch(/^RIFF[\s\S]{1,4}WEBP/);
    }
  });

  it("precarga medallones, condecoraciones bloqueadas y capitulares", () => {
    for (const id of [
      "estratega",
      "ingeniera",
      "profesor",
      "aristocrata",
      "capitan",
      "principiante",
      "facil",
      "normal",
      "dificil",
      "experto",
    ]) {
      const ruta = `/art/medallon-${id}-original.webp`;
      expect(serviceWorker).toContain(`"${ruta}"`);
      expect(readFileSync(`public${ruta}`, "utf8")).toMatch(/^RIFF[\s\S]{1,4}WEBP/);
    }
    for (const nombre of [
      "primera-victoria",
      "en-racha",
      "rival-domado",
      "cabeza-fria",
      "maestro-de-la-maquina",
      "a-pulso",
      "veterano",
      "serie-ganada",
    ]) {
      const ruta = `/art/medalla-${nombre}-bloqueada-lista.webp`;
      expect(serviceWorker).toContain(`"${ruta}"`);
      expect(readFileSync(`public${ruta}`, "utf8")).toMatch(/^RIFF[\s\S]{1,4}WEBP/);
    }
    for (const letra of ["a", "e", "n", "t", "u"]) {
      const ruta = `/art/capitular-${letra}-original.webp`;
      expect(serviceWorker).toContain(`"${ruta}"`);
      expect(readFileSync(`public${ruta}`, "utf8")).toMatch(/^RIFF[\s\S]{1,4}WEBP/);
    }
  });

  it("precarga los 21 iconos victorianos como WebP locales con alfa", () => {
    expect(serviceWorker).toContain('const CACHE = "connect-iv-v35"');
    const iconos = [
      "icono-inicio",
      "icono-jugar",
      "icono-academia",
      "icono-configuracion",
      "icono-progreso",
      "icono-sonido",
      "icono-silencio",
      "icono-tema-claro",
      "icono-tema-oscuro",
      "icono-tema-auto",
      "icono-continuar",
      "icono-personaje",
      "icono-adversario",
      "icono-clasica",
      "icono-rapida",
      "icono-mejor-de-tres",
      "icono-entrenamiento",
      "icono-cerrar",
      "icono-anterior",
      "icono-siguiente",
      "icono-confirmar",
    ];
    for (const nombre of iconos) {
      const ruta = `/art/${nombre}.webp`;
      expect(serviceWorker).toContain(`"${ruta}"`);
      expect(readFileSync(`public${ruta}`, "utf8")).toMatch(/^RIFF[\s\S]{1,4}WEBP/);
    }
  });

  it("precarga las ocho condecoraciones pequeñas y deja las grandes bajo demanda", () => {
    expect(serviceWorker).toContain('const CACHE = "connect-iv-v35"');
    const medallas = [
      "primera-victoria",
      "en-racha",
      "rival-domado",
      "cabeza-fria",
      "maestro-de-la-maquina",
      "a-pulso",
      "veterano",
      "serie-ganada",
    ];
    for (const nombre of medallas) {
      const grande = `/art/medalla-${nombre}.webp`;
      const lista = `/art/medalla-${nombre}-lista.webp`;
      expect(serviceWorker).not.toContain(`"${grande}"`);
      expect(serviceWorker).toContain(`"${lista}"`);
      expect(readFileSync(`public${lista}`, "utf8")).toMatch(/^RIFF[\s\S]{1,4}WEBP/);
    }
  });
});
