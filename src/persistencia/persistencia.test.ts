/**
 * Pruebas de persistencia: envoltorio versionado, descarte de datos corruptos,
 * instantánea coherente y claves propias que no comparten espacio con LEXIGRID.
 */
import { describe, expect, it } from "vitest";
import {
  aplicarJugada,
  crearPartida,
  crearSerie,
  type Partida,
  registrarResultado,
} from "../dominio/index.ts";
import { crearAlmacenMemoria } from "./almacen.ts";
import {
  borrarInstantanea,
  cargarInstantanea,
  esInstantanea,
  guardarInstantanea,
  type Instantanea,
} from "./instantanea.ts";
import {
  cargarPreferencias,
  esPersonajeHumano,
  guardarPreferencias,
  PERSONAJES_HUMANOS,
  PREFERENCIAS_POR_DEFECTO,
} from "./preferencias.ts";
import { CLAVES, cargarRegistro, guardarRegistro, VERSION_ESQUEMA } from "./registro.ts";

const FECHA = "2026-12-19T12:00:00.000Z";

/** Partida real tras cuatro jugadas: le toca a la persona (turno 1). */
function partidaEnCurso(): Partida {
  let partida = crearPartida({ modo: "clasica", nivel: "normal", comienza: "humano", id: 7 });
  for (const columna of [3, 3, 2, 4]) {
    const siguiente = aplicarJugada(partida, columna);
    if (!siguiente) throw new Error("fixture ilegal");
    partida = siguiente;
  }
  return partida;
}

/** Partida con la máquina en turno: una sola jugada humana. */
function partidaConTurnoMaquina(): Partida {
  const inicial = crearPartida({ modo: "clasica", nivel: "dificil", comienza: "humano", id: 8 });
  const siguiente = aplicarJugada(inicial, 3);
  if (!siguiente) throw new Error("fixture ilegal");
  return siguiente;
}

function instantaneaDe(partida: Partida, serie: Instantanea["serie"] = null): Instantanea {
  return {
    partida,
    serie,
    configuracion: {
      nivel: partida.nivel,
      modo: partida.modo,
      comienza: partida.comienza,
      ayudas: true,
    },
    guardadaEn: FECHA,
    transcurridoMs: 0,
  };
}

describe("almacén y registro versionado", () => {
  it("el almacén en memoria guarda, lista y borra cadenas", () => {
    const almacen = crearAlmacenMemoria();
    almacen.poner("a", "1");
    almacen.poner("b", "2");
    expect(almacen.obtener("a")).toBe("1");
    expect(almacen.claves()).toEqual(["a", "b"]);
    almacen.quitar("a");
    expect(almacen.obtener("a")).toBeNull();
  });

  it("guarda con envoltorio de versión y recupera el dato validado", () => {
    const almacen = crearAlmacenMemoria();
    guardarRegistro(almacen, "connect4.prueba", { valor: 4 });
    expect(JSON.parse(almacen.obtener("connect4.prueba") ?? "{}")).toEqual({
      version: VERSION_ESQUEMA,
      datos: { valor: 4 },
    });
    const resultado = cargarRegistro<{ valor: number }>(
      almacen,
      "connect4.prueba",
      (dato): dato is { valor: number } =>
        typeof dato === "object" && dato !== null && "valor" in dato && typeof dato.valor === "number",
    );
    expect(resultado).toEqual({ ok: true, valor: { valor: 4 } });
  });

  it("descarta un registro corrupto o con forma inválida y conserva el incompatible", () => {
    const almacen = crearAlmacenMemoria();
    almacen.poner("connect4.malo", "{sin json");
    expect(cargarRegistro(almacen, "connect4.malo", esInstantanea)).toEqual({
      ok: false,
      motivo: "corrupto",
    });
    expect(almacen.obtener("connect4.malo")).toBeNull();

    almacen.poner("connect4.viejo", JSON.stringify({ version: 99, datos: {} }));
    expect(cargarRegistro(almacen, "connect4.viejo", esInstantanea)).toEqual({
      ok: false,
      motivo: "incompatible",
    });
    expect(almacen.obtener("connect4.viejo")).not.toBeNull();

    almacen.poner("connect4.forma", JSON.stringify({ version: VERSION_ESQUEMA, datos: { hola: 1 } }));
    expect(cargarRegistro(almacen, "connect4.forma", esInstantanea)).toEqual({
      ok: false,
      motivo: "corrupto",
    });

    expect(cargarRegistro(almacen, "connect4.ausente", esInstantanea)).toEqual({
      ok: false,
      motivo: "ausente",
    });
  });
});

describe("preferencias", () => {
  it("por defecto no hay registro y los valores son los declarados", () => {
    const almacen = crearAlmacenMemoria();
    expect(cargarPreferencias(almacen)).toEqual({ ok: false, motivo: "ausente" });
    expect("idioma" in PREFERENCIAS_POR_DEFECTO).toBe(false);
    expect(PREFERENCIAS_POR_DEFECTO.ayudas).toBe(true);
    expect(PREFERENCIAS_POR_DEFECTO.personaje).toBe("estratega");
    expect(PERSONAJES_HUMANOS).toEqual(["estratega", "ingeniera", "profesor", "aristocrata", "capitan"]);
    expect(PERSONAJES_HUMANOS.every((personaje) => esPersonajeHumano(personaje))).toBe(true);
    expect(esPersonajeHumano("otro")).toBe(false);
  });

  it("hacen roundtrip y un valor inválido se descarta", () => {
    const almacen = crearAlmacenMemoria();
    const preferencias = {
      ...PREFERENCIAS_POR_DEFECTO,
      nivel: "experto" as const,
      personaje: "capitan" as const,
    };
    guardarPreferencias(almacen, preferencias);
    expect(cargarPreferencias(almacen)).toEqual({ ok: true, valor: preferencias });

    almacen.poner(CLAVES.preferencias, JSON.stringify({ version: 1, datos: { sonido: "sí" } }));
    expect(cargarPreferencias(almacen).ok).toBe(false);
  });

  it("un personaje inválido descarta el registro como corrupto", () => {
    const almacen = crearAlmacenMemoria();
    almacen.poner(
      CLAVES.preferencias,
      JSON.stringify({
        version: VERSION_ESQUEMA,
        datos: { ...PREFERENCIAS_POR_DEFECTO, personaje: "desconocido" },
      }),
    );
    expect(cargarPreferencias(almacen)).toEqual({ ok: false, motivo: "corrupto" });
    expect(almacen.obtener(CLAVES.preferencias)).toBeNull();
  });

  it("carga preferencias antiguas sin personaje y las normaliza a El Estratega", () => {
    const almacen = crearAlmacenMemoria();
    almacen.poner(
      CLAVES.preferencias,
      JSON.stringify({
        version: VERSION_ESQUEMA,
        datos: {
          apariencia: "dark",
          sonido: false,
          nivel: "dificil",
          modo: "clasica",
          comienza: "maquina",
          ayudas: false,
        },
      }),
    );
    const cargada = cargarPreferencias(almacen);
    expect(cargada).toEqual({
      ok: true,
      valor: {
        apariencia: "dark",
        sonido: false,
        nivel: "dificil",
        modo: "clasica",
        comienza: "maquina",
        ayudas: false,
        personaje: "estratega",
      },
    });
  });

  it("carga preferencias antiguas que todavía guardan idioma sin conservarlo", () => {
    const almacen = crearAlmacenMemoria();
    almacen.poner(
      CLAVES.preferencias,
      JSON.stringify({
        version: VERSION_ESQUEMA,
        datos: { ...PREFERENCIAS_POR_DEFECTO, idioma: "en", nivel: "dificil" },
      }),
    );
    const cargada = cargarPreferencias(almacen);
    expect(cargada.ok).toBe(true);
    if (cargada.ok) {
      expect(cargada.valor.nivel).toBe("dificil");
      expect("idioma" in cargada.valor).toBe(false);
    }
  });
});

describe("instantánea de partida", () => {
  it("hace roundtrip con una partida en curso y conserva el turno de la máquina", () => {
    const almacen = crearAlmacenMemoria();
    const instantanea = instantaneaDe(partidaConTurnoMaquina());
    guardarInstantanea(almacen, instantanea);
    const cargada = cargarInstantanea(almacen);
    expect(cargada.ok).toBe(true);
    if (!cargada.ok) return;
    expect(cargada.valor.partida.turno).toBe(2);
    expect(cargada.valor.partida.movimientos).toHaveLength(1);
    expect(cargada.valor.partida.tablero).toEqual(instantanea.partida.tablero);
  });

  it("recupera una partida en la que abre la máquina", () => {
    const almacen = crearAlmacenMemoria();
    let partida = crearPartida({ modo: "clasica", nivel: "normal", comienza: "maquina", id: 12 });
    guardarInstantanea(almacen, instantaneaDe(partida));
    expect(cargarInstantanea(almacen).ok).toBe(true);
    const jugada = aplicarJugada(partida, 3);
    if (!jugada) throw new Error("fixture ilegal");
    partida = jugada;
    guardarInstantanea(almacen, instantaneaDe(partida));
    const cargada = cargarInstantanea(almacen);
    expect(cargada.ok).toBe(true);
    if (cargada.ok) expect(cargada.valor.partida.turno).toBe(1);
  });

  it("guarda y recupera una serie al mejor de tres", () => {
    const almacen = crearAlmacenMemoria();
    let partida = crearPartida({ modo: "mejor_de_tres", nivel: "normal", comienza: "humano", id: 11 });
    const jugada = aplicarJugada(partida, 0);
    if (!jugada) throw new Error("fixture ilegal");
    partida = jugada;
    const serie = registrarResultado(crearSerie("normal"), "victoria");
    guardarInstantanea(almacen, instantaneaDe(partida, serie));
    const cargada = cargarInstantanea(almacen);
    expect(cargada.ok).toBe(true);
    if (cargada.ok) expect(cargada.valor.serie).toEqual(serie);
  });

  it("una serie ausente en mejor de tres o presente en clásica se descarta", () => {
    const almacen = crearAlmacenMemoria();
    guardarInstantanea(almacen, instantaneaDe(partidaEnCurso(), null));
    almacen.poner(
      CLAVES.instantanea,
      JSON.stringify({
        version: 1,
        datos: {
          ...instantaneaDe(partidaEnCurso()),
          partida: { ...partidaEnCurso(), modo: "mejor_de_tres" },
        },
      }),
    );
    expect(cargarInstantanea(almacen).ok).toBe(false);
  });

  it("descarta una instantánea incoherente: turno o tablero no corresponden al historial", () => {
    const almacen = crearAlmacenMemoria();
    const partida = partidaEnCurso();
    const conTurnoFalso = {
      ...instantaneaDe(partida),
      partida: { ...partida, turno: partida.turno === 1 ? 2 : 1 },
    };
    guardarInstantanea(almacen, conTurnoFalso as Instantanea);
    expect(cargarInstantanea(almacen)).toEqual({ ok: false, motivo: "corrupto" });

    const tableroFalso = {
      celdas: partida.tablero.celdas.map((celda) =>
        celda === 0 ? 1 : celda,
      ) as typeof partida.tablero.celdas,
    };
    guardarInstantanea(almacen, {
      ...instantaneaDe(partida),
      partida: { ...partida, tablero: tableroFalso },
    });
    expect(cargarInstantanea(almacen).ok).toBe(false);
  });

  it("carga instantáneas antiguas que todavía guardan idioma", () => {
    const almacen = crearAlmacenMemoria();
    almacen.poner(
      CLAVES.instantanea,
      JSON.stringify({
        version: VERSION_ESQUEMA,
        datos: { ...instantaneaDe(partidaEnCurso()), idioma: "en" },
      }),
    );
    expect(cargarInstantanea(almacen).ok).toBe(true);
  });

  it("se puede borrar explícitamente", () => {
    const almacen = crearAlmacenMemoria();
    guardarInstantanea(almacen, instantaneaDe(partidaEnCurso()));
    borrarInstantanea(almacen);
    expect(cargarInstantanea(almacen)).toEqual({ ok: false, motivo: "ausente" });
  });
});

describe("claves propias", () => {
  it("todas las claves llevan el prefijo connect4 y ninguna comparte espacio con LEXIGRID", () => {
    for (const clave of Object.values(CLAVES)) {
      expect(clave.startsWith("connect4.")).toBe(true);
      expect(clave).not.toContain("lexigrid");
    }
    expect(new Set(Object.values(CLAVES)).size).toBe(Object.values(CLAVES).length);
  });
});
