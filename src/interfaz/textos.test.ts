/**
 * Textos de la interfaz: las dos lenguas cubren exactamente las mismas claves,
 * ninguna está vacía y la interpolación solo sustituye los campos conocidos.
 */
import { describe, expect, it } from "vitest";
import { IDIOMAS } from "../comun/idioma.ts";
import { LOGROS } from "../progresion/logros.ts";
import { interpolar, TEXTOS, t } from "./textos.ts";

const clavesEs = Object.keys(TEXTOS.es).sort();
const clavesEn = Object.keys(TEXTOS.en).sort();

describe("diccionario", () => {
  it("el castellano y el inglés tienen las mismas claves", () => {
    expect(clavesEn).toEqual(clavesEs);
    expect(clavesEs.length).toBeGreaterThan(100);
  });

  it("ningún texto está vacío en ninguna lengua", () => {
    for (const idioma of IDIOMAS) {
      for (const [clave, valor] of Object.entries(TEXTOS[idioma])) {
        expect(valor.length, `${idioma}:${clave}`).toBeGreaterThan(0);
      }
    }
  });

  it("cada logro tiene nombre y descripción en ambas lenguas", () => {
    for (const { id } of LOGROS) {
      for (const idioma of IDIOMAS) {
        const diccionario = TEXTOS[idioma] as Record<string, string>;
        expect(diccionario[`logro.${id}`]).toBeTruthy();
        expect(diccionario[`logro.${id}.desc`]).toBeTruthy();
      }
    }
  });

  it("traduce de verdad: al menos los títulos difieren", () => {
    expect(TEXTOS.es["inicio.titulo"]).not.toBe(TEXTOS.en["inicio.titulo"]);
    expect(TEXTOS.es["nivel.experto"]).toBe("Experto");
    expect(TEXTOS.en["nivel.experto"]).toBe("Expert");
  });

  it("conserva la identidad CONNECT IV y las claves de escena en ambas lenguas", () => {
    expect(TEXTOS.es["marca.nombre"]).toBe("CONNECT IV");
    expect(TEXTOS.en["marca.nombre"]).toBe("CONNECT IV");
    expect(TEXTOS.es["marca.lema"]).toBe("El arte de la estrategia");
    expect(TEXTOS.en["marca.lema"]).not.toBe(TEXTOS.es["marca.lema"]);
    const claves = [
      "nav.principal",
      "inicio.capitulo",
      "inicio.rivalesTitulo",
      "inicio.rivalesDesc",
      "config.capitulo",
      "config.rivalElegido",
      "retrato.humano",
      "retrato.rival",
      "juego.duelo",
      "juego.desafiante",
      "juego.adversario",
      "juego.acciones",
      "juego.fichasHumano",
      "juego.fichasMaquina",
      "progreso.capitulo",
    ] as const;
    for (const clave of claves) {
      expect(TEXTOS.es[clave], `es:${clave}`).toBeTruthy();
      expect(TEXTOS.en[clave], `en:${clave}`).toBeTruthy();
    }
    expect(t("es", "retrato.rival", { rival: "Experto" })).toBe("Retrato de Experto");
    expect(t("en", "retrato.rival", { rival: "Expert" })).toBe("Portrait of Expert");
  });
});

describe("interpolación", () => {
  it("sustituye los campos indicados", () => {
    expect(interpolar("Columna {n}: {fichas} fichas", { n: 3, fichas: 2 })).toBe("Columna 3: 2 fichas");
  });

  it("deja visible un campo desconocido en vez de romper", () => {
    expect(interpolar("Hola {nombre}", { otro: 1 })).toBe("Hola {nombre}");
  });

  it("sin valores devuelve el texto tal cual", () => {
    expect(interpolar("Texto plano")).toBe("Texto plano");
  });

  it("t devuelve la cadena de la lengua pedida", () => {
    expect(t("es", "juego.tuTurno")).toBe("Tu turno");
    expect(t("en", "juego.tuTurno")).toBe("Your turn");
  });
});
