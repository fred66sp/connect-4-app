/**
 * PWA y despliegue: manifiesto válido, service worker cache-first sin recursos
 * externos e índice que enlaza el manifiesto. La presencia de estos ficheros
 * en `dist/` se comprueba tras `npm run build`.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

interface Manifest {
  readonly name: string;
  readonly short_name: string;
  readonly start_url: string;
  readonly display: string;
  readonly background_color: string;
  readonly theme_color: string;
  readonly icons: ReadonlyArray<{ readonly src: string; readonly type: string; readonly sizes: string }>;
}

const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8")) as Manifest;
const serviceWorker = readFileSync("public/sw.js", "utf8");
const indice = readFileSync("index.html", "utf8");

describe("manifiesto de la aplicación", () => {
  it("declara identidad, arranque, colores e icono del logotipo", () => {
    expect(manifest.name).toBe("CONNECT IV — El arte de la estrategia");
    expect(manifest.short_name).toBe("CONNECT IV");
    expect(indice).toContain(`<title>${manifest.name}</title>`);
    expect(manifest.start_url).toBe("/");
    expect(manifest.display).toBe("standalone");
    expect(manifest.background_color).toBe("#17110d");
    expect(manifest.theme_color).toBe("#17110d");
    expect(manifest.icons).toEqual([
      { src: "/favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ]);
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
    expect(serviceWorker).toContain("cache.add(url)");
    expect(serviceWorker).toContain("cache.match(request, { ignoreVary: true })");
    expect(serviceWorker).toContain("cache.put(request");
    expect(serviceWorker).toContain("skipWaiting");
    expect(serviceWorker).toContain("clients.claim");
  });

  it("responde sin red a las navegaciones con el índice cacheado", () => {
    expect(serviceWorker).toMatch(/request\.mode === "navigate"/);
    expect(serviceWorker).toContain('cache.put("/index.html"');
    expect(serviceWorker).toContain('cache.match("/index.html", { ignoreVary: true })');
  });

  it("busca en la caché ignorando Vary para que el offline no quede en blanco", () => {
    const busquedas = serviceWorker.split("\n").filter((linea) => linea.includes("cache.match("));
    expect(busquedas).toHaveLength(2);
    for (const linea of busquedas) expect(linea).toContain("ignoreVary: true");
  });

  it("no depende de servicios externos", () => {
    expect(serviceWorker).not.toMatch(/https?:\/\//);
  });

  it("precarga el marcador y las ilustraciones locales del gabinete", () => {
    expect(serviceWorker).toContain("/fonts/inconsolata-var.woff2");
    const arte = ["sky-original", "grain", "footer-original"];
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

  it("precarga las ocho condecoraciones pequeñas y deja las grandes bajo demanda", () => {
    expect(serviceWorker).toContain('const CACHE = "connect-iv-v26"');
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
