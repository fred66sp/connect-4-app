// @vitest-environment jsdom
/**
 * Cabecera de sección: estructura accesible, icono decorativo, descripción
 * opcional, materialización del esmalte con doble filete y contraste AA.
 */
import { readFileSync } from "node:fs";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import CabeceraSeccion from "./CabeceraSeccion.vue";
import { ICONOS_ILUSTRADOS, type NombreIconoIlustrado } from "./Icono.vue";

const fuente = readFileSync("src/interfaz/CabeceraSeccion.vue", "utf8");

function luminancia(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((inicio) => {
    const canal = parseInt(hex.slice(inicio, inicio + 2), 16) / 255;
    return canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

function contraste(a: string, b: string): number {
  const [mayor, menor] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return ((mayor ?? 0) + 0.05) / ((menor ?? 0) + 0.05);
}

describe("CabeceraSeccion", () => {
  it("renderiza el encabezado, su título y la descripción sin rótulos de capítulo", () => {
    const app = mount(CabeceraSeccion, {
      props: {
        idTitulo: "titulo-prueba",
        titulo: "Prepara la partida",
        descripcion: "Elige tu personaje, adversario, modalidad y ayudas de juego.",
        icono: "configuracion",
      },
    });
    const cabecera = app.get("header.cabecera-seccion");
    expect(app.findAll("header.cabecera-seccion")).toHaveLength(1);
    const titulo = cabecera.get("h1#titulo-prueba.cabecera-seccion-titulo");
    expect(titulo.text()).toBe("Prepara la partida");
    expect(cabecera.get("p.cabecera-seccion-descripcion").text()).toBe(
      "Elige tu personaje, adversario, modalidad y ayudas de juego.",
    );
    expect(cabecera.find(".etiqueta").exists()).toBe(false);
    expect(cabecera.text()).not.toMatch(/capítulo/i);
  });

  it("marca el icono como decorativo y lo sirve desde el arte ilustrado", () => {
    const app = mount(CabeceraSeccion, {
      props: { idTitulo: "titulo-prueba", titulo: "Academia de Estrategia", icono: "academia" },
    });
    const icono = app.get("img.cabecera-seccion-icono");
    expect(icono.attributes("alt")).toBe("");
    expect(icono.attributes("aria-hidden")).toBe("true");
    expect(icono.attributes("src")).toBe(ICONOS_ILUSTRADOS.academia);
  });

  it("omite la descripción cuando está vacía o no se pasa", () => {
    for (const descripcion of [undefined, ""]) {
      const app = mount(CabeceraSeccion, {
        props: {
          idTitulo: "titulo-prueba",
          titulo: "Tu progreso",
          icono: "progreso",
          ...(descripcion === undefined ? {} : { descripcion }),
        },
      });
      expect(app.find("p.cabecera-seccion-descripcion").exists()).toBe(false);
    }
  });

  it("resuelve el icono de cada sección a su WebP", () => {
    const casos: Array<[NombreIconoIlustrado, string]> = [
      ["configuracion", "/art/icono-configuracion.webp"],
      ["academia", "/art/icono-academia.webp"],
      ["progreso", "/art/icono-progreso.webp"],
    ];
    for (const [icono, ruta] of casos) {
      const app = mount(CabeceraSeccion, {
        props: { idTitulo: "titulo-prueba", titulo: "Sección", icono },
      });
      expect(app.get("img.cabecera-seccion-icono").attributes("src")).toBe(ruta);
    }
  });

  it("materializa el esmalte opaco con doble filete de latón e icono adaptable", () => {
    for (const fragmento of [
      "var(--c4-grano)",
      "#1e504d",
      "#133a39",
      "#0b2728",
      "inset 0 0 0 4px",
      "inset 0 0 0 5px",
      "min-height: 120px",
      "margin: 0 auto 28px",
      "width: 60px",
      "width: 56px",
      "var(--c4-fuente-titulo)",
      "var(--c4-fuente)",
    ]) {
      expect(fuente, fragmento).toContain(fragmento);
    }
    expect(fuente).not.toContain("prefers-color-scheme");
    expect(fuente).not.toContain("data-theme");
    expect(fuente).not.toContain("separador.svg");
  });

  it("usa el mismo relleno superior en las vistas de Configuración, Progreso y Academia", () => {
    const app = readFileSync("src/interfaz/App.vue", "utf8");
    const academia = readFileSync("src/interfaz/Academia.vue", "utf8");
    expect(app).toContain(".escena-clara {\n  padding-block: clamp(14px, 2.4vw, 30px) 36px;");
    expect(academia).toContain(
      ".escena-academia {\n  padding-block: clamp(14px, 2.4vw, 30px) clamp(34px, 4.5vw, 56px);",
    );
  });

  it("mantiene contraste AA en los tonos marfil y dorado sobre el peor fondo de luz", () => {
    for (const texto of ["#f2ddb0", "#f9edce"]) {
      for (const fondo of ["#1e504d", "#2a5d58"]) {
        expect(contraste(texto, fondo), `${texto} sobre ${fondo}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
