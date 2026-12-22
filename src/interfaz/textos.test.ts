/**
 * Textos de la interfaz: un único diccionario castellano, ninguna entrada
 * vacía y la interpolación solo sustituye los campos conocidos.
 */
import { describe, expect, it } from "vitest";
import { LOGROS } from "../progresion/logros.ts";
import { interpolar, TEXTOS, t } from "./textos.ts";

const claves = Object.keys(TEXTOS).sort();

describe("diccionario", () => {
  it("declara las claves del castellano sin duplicados", () => {
    expect(claves.length).toBeGreaterThan(100);
    expect(new Set(claves).size).toBe(claves.length);
  });

  it("ningún texto está vacío", () => {
    for (const [clave, valor] of Object.entries(TEXTOS)) {
      expect(valor.length, clave).toBeGreaterThan(0);
    }
  });

  it("cada logro tiene nombre y descripción", () => {
    const diccionario = TEXTOS as Record<string, string>;
    for (const { id } of LOGROS) {
      expect(diccionario[`logro.${id}`]).toBeTruthy();
      expect(diccionario[`logro.${id}.desc`]).toBeTruthy();
    }
  });

  it("conserva el castellano y la identidad CONNECT IV", () => {
    expect(TEXTOS["marca.nombre"]).toBe("CONNECT IV");
    expect(TEXTOS["marca.lema"]).toBe("El arte de la estrategia");
    expect(TEXTOS["inicio.titulo"]).toBe("Cuatro en línea contra la máquina.");
    expect(TEXTOS["nivel.experto"]).toBe("Experto");
    const clavesEscena = [
      "nav.principal",
      "inicio.capitulo",
      "inicio.rivalesTitulo",
      "inicio.rivalesDesc",
      "config.capitulo",
      "config.personaje",
      "config.personajeElegido",
      "config.rivalElegido",
      "retrato.personaje",
      "retrato.rival",
      "juego.duelo",
      "juego.desafiante",
      "juego.adversario",
      "juego.acciones",
      "juego.fichasHumano",
      "juego.fichasMaquina",
      "progreso.capitulo",
    ] as const;
    for (const clave of clavesEscena) {
      expect(TEXTOS[clave], clave).toBeTruthy();
    }
    expect(t("retrato.rival", { rival: "Experto" })).toBe("Retrato de Experto");
    expect(t("retrato.personaje", { personaje: "El Capitán" })).toBe("Retrato de El Capitán");
  });

  it("declara los cinco personajes humanos con nombre y descripción", () => {
    const diccionario = TEXTOS as Record<string, string>;
    const personajes = ["estratega", "ingeniera", "profesor", "aristocrata", "capitan"];
    for (const personaje of personajes) {
      expect(diccionario[`personaje.${personaje}`]).toBeTruthy();
      expect(diccionario[`personaje.${personaje}.desc`]).toBeTruthy();
    }
    expect(diccionario["config.personaje"]).toBe("Tu personaje");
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

  it("t devuelve el texto y permite interpolar", () => {
    expect(t("juego.tuTurno")).toBe("Tu turno");
    expect(t("juego.columna", { n: 2, fichas: 1 })).toBe("Columna 2: 1 fichas");
  });
});
