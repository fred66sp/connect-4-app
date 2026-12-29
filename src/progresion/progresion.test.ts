/**
 * Pruebas de progresión: historial derivado de partidas reales, estadísticas
 * (nunca inventadas) y logros objetivos que se desbloquean una sola vez.
 */
import { describe, expect, it } from "vitest";
import {
  aplicarJugada,
  crearPartida,
  type ModoJuego,
  type Partida,
  type ResultadoSerie,
} from "../dominio/index.ts";
import type { NivelIa } from "../ia/index.ts";
import { crearAlmacenMemoria } from "../persistencia/almacen.ts";
import type { PersonajeHumano } from "../persistencia/preferencias.ts";
import {
  actividad,
  calcularEstadisticas,
  cargarHistorial,
  cargarLogros,
  crearRegistro,
  cumpleLogro,
  duracionMedia,
  esHistorial,
  guardarHistorial,
  guardarLogros,
  historialDePersonaje,
  IDS_LOGROS,
  LOGROS_POR_PERSONAJE_VACIO,
  logrosCumplidos,
  nuevosLogros,
  paginarHistorial,
  porcentaje,
  porNivel,
  type RegistroPartida,
  rachas,
  unirHistorial,
  valorLogro,
} from "./index.ts";

const HOY = "2026-12-19";

function registro(
  parcial: Partial<RegistroPartida> & { readonly resultado: RegistroPartida["resultado"] },
): RegistroPartida {
  return {
    fecha: "2026-12-19T10:00:00.000Z",
    modo: "clasica" as ModoJuego,
    nivel: "normal" as NivelIa,
    personaje: "estratega" as PersonajeHumano,
    duracionMs: 60_000,
    movimientos: 12,
    ayudas: 0,
    serie: null as ResultadoSerie | null,
    ...parcial,
  };
}

function partidaGanada(): Partida {
  let partida = crearPartida({ modo: "clasica", nivel: "normal", comienza: "humano" });
  for (const columna of [0, 0, 1, 1, 2, 2, 3]) {
    const siguiente = aplicarJugada(partida, columna);
    if (!siguiente) throw new Error("fixture ilegal");
    partida = siguiente;
  }
  return partida;
}

describe("historial", () => {
  it("deriva una entrada de una partida terminada y rechaza la que sigue en juego", () => {
    const ganada = partidaGanada();
    const entrada = crearRegistro({
      partida: ganada,
      fecha: "2026-12-19T10:00:00.000Z",
      duracionMs: 45_000.4,
      serie: null,
      personaje: "ingeniera",
    });
    expect(entrada).toEqual({
      fecha: "2026-12-19T10:00:00.000Z",
      modo: "clasica",
      nivel: "normal",
      personaje: "ingeniera",
      resultado: "victoria",
      duracionMs: 45_000,
      movimientos: 7,
      ayudas: 0,
      serie: null,
    });
    const enCurso = crearPartida({ modo: "clasica", nivel: "normal", comienza: "humano" });
    expect(
      crearRegistro({ partida: enCurso, fecha: HOY, duracionMs: 0, serie: null, personaje: "estratega" }),
    ).toBeNull();
  });

  it("hace roundtrip y descarta entradas con forma inválida", () => {
    const almacen = crearAlmacenMemoria();
    const historial = [registro({ resultado: "victoria" }), registro({ resultado: "empate" })];
    guardarHistorial(almacen, historial);
    const cargado = cargarHistorial(almacen);
    expect(cargado).toEqual({ ok: true, valor: historial });
    expect(esHistorial([{ resultado: "victoria" }])).toBe(false);
    expect(esHistorial([registro({ resultado: "victoria", duracionMs: -1 })])).toBe(false);
  });

  it("carga registros antiguos sin personaje y los asigna a El Estratega", () => {
    const almacen = crearAlmacenMemoria();
    const legado = {
      fecha: "2026-12-01T10:00:00.000Z",
      modo: "clasica",
      nivel: "normal",
      resultado: "victoria",
      duracionMs: 60_000,
      movimientos: 12,
      ayudas: 0,
      serie: null,
    };
    almacen.poner("connect4.historial", JSON.stringify({ version: 1, datos: [legado] }));
    const cargado = cargarHistorial(almacen);
    expect(cargado.ok).toBe(true);
    if (!cargado.ok) return;
    expect(cargado.valor).toHaveLength(1);
    expect(cargado.valor[0]?.personaje).toBe("estratega");
    expect(cargado.valor[0]?.resultado).toBe("victoria");
  });
});

describe("estadísticas", () => {
  it("con historial vacío no inventa datos", () => {
    const estadisticas = calcularEstadisticas([], HOY);
    expect(estadisticas.partidas).toBe(0);
    expect(estadisticas.victorias).toBe(0);
    expect(estadisticas.porcentajeVictorias).toBeNull();
    expect(estadisticas.duracionMedia).toBeNull();
    expect(estadisticas.porNivel).toEqual([]);
    expect(estadisticas.actividad).toHaveLength(14);
    expect(estadisticas.actividad.every((dia) => dia.partidas === 0)).toBe(true);
    expect(estadisticas.actividad.at(-1)?.dia).toBe(HOY);
  });

  it("cuenta resultados y calcula el porcentaje", () => {
    const historial = [
      registro({ resultado: "victoria" }),
      registro({ resultado: "derrota" }),
      registro({ resultado: "victoria" }),
      registro({ resultado: "empate" }),
    ];
    const estadisticas = calcularEstadisticas(historial, HOY);
    expect(estadisticas.partidas).toBe(4);
    expect(estadisticas.victorias).toBe(2);
    expect(estadisticas.derrotas).toBe(1);
    expect(estadisticas.empates).toBe(1);
    expect(estadisticas.porcentajeVictorias).toBe(50);
    expect(porcentaje(1, 3)).toBe(33);
    expect(porcentaje(0, 0)).toBeNull();
  });

  it("calcula racha actual y mejor racha", () => {
    const secuencia = [
      registro({ resultado: "victoria" }),
      registro({ resultado: "victoria" }),
      registro({ resultado: "derrota" }),
      registro({ resultado: "victoria" }),
      registro({ resultado: "victoria" }),
      registro({ resultado: "victoria" }),
    ];
    expect(rachas(secuencia)).toEqual({ actual: 3, mejor: 3 });
    expect(rachas([registro({ resultado: "victoria" }), registro({ resultado: "empate" })])).toEqual({
      actual: 0,
      mejor: 1,
    });
  });

  it("la duración media excluye las partidas sin duración", () => {
    const media = duracionMedia([
      registro({ resultado: "victoria", duracionMs: 10_000 }),
      registro({ resultado: "derrota", duracionMs: 20_000 }),
      registro({ resultado: "empate", duracionMs: 0 }),
    ]);
    expect(media).toEqual({ mediaMs: 15_000, n: 2 });
  });

  it("agrupa por nivel solo los niveles con partidas", () => {
    const grupos = porNivel([
      registro({ resultado: "victoria", nivel: "normal" }),
      registro({ resultado: "derrota", nivel: "normal" }),
      registro({ resultado: "victoria", nivel: "experto" }),
    ]);
    expect(grupos).toHaveLength(2);
    const normal = grupos.find((grupo) => grupo.nivel === "normal");
    expect(normal).toEqual({
      nivel: "normal",
      partidas: 2,
      victorias: 1,
      derrotas: 1,
      empates: 0,
      porcentaje: 50,
    });
  });

  it("la actividad cuenta partidas por día en la ventana", () => {
    const dias = actividad(
      [
        registro({ resultado: "victoria", fecha: "2026-12-19T09:00:00.000Z" }),
        registro({ resultado: "derrota", fecha: "2026-12-19T11:00:00.000Z" }),
        registro({ resultado: "empate", fecha: "2026-12-17T11:00:00.000Z" }),
        registro({ resultado: "empate", fecha: "2026-01-01T11:00:00.000Z" }),
      ],
      HOY,
    );
    expect(dias.at(-1)).toEqual({ dia: HOY, partidas: 2 });
    expect(dias.find((dia) => dia.dia === "2026-12-17")?.partidas).toBe(1);
    expect(dias.reduce((suma, dia) => suma + dia.partidas, 0)).toBe(3);
  });

  it("las partidas con ayudas se cuentan aparte", () => {
    const estadisticas = calcularEstadisticas(
      [registro({ resultado: "victoria", ayudas: 2 }), registro({ resultado: "derrota", ayudas: 0 })],
      HOY,
    );
    expect(estadisticas.partidasConAyudas).toBe(1);
  });

  it("pagina el historial del más reciente al más antiguo sin perder ni duplicar", () => {
    const historial = Array.from({ length: 10 }, (_, indice) =>
      registro({ resultado: "victoria", movimientos: indice + 1 }),
    );
    const primera = paginarHistorial(historial, "todas", 1);
    expect(primera.totalPaginas).toBe(2);
    expect(primera.pagina).toBe(1);
    expect(primera.registros.map((r) => r.movimientos)).toEqual([10, 9, 8, 7, 6, 5, 4, 3]);
    const segunda = paginarHistorial(historial, "todas", 2);
    expect(segunda.registros.map((r) => r.movimientos)).toEqual([2, 1]);
    expect([...primera.registros, ...segunda.registros].map((r) => r.movimientos)).toEqual([
      10, 9, 8, 7, 6, 5, 4, 3, 2, 1,
    ]);
    expect(paginarHistorial(historial, "todas", 9).pagina).toBe(2);
  });

  it("filtra por resultado y acota la página a las disponibles", () => {
    const historial = [
      registro({ resultado: "derrota", movimientos: 1 }),
      registro({ resultado: "victoria", movimientos: 2 }),
      registro({ resultado: "empate", movimientos: 3 }),
      registro({ resultado: "victoria", movimientos: 4 }),
    ];
    const victorias = paginarHistorial(historial, "victorias", 1);
    expect(victorias.registros.map((r) => r.movimientos)).toEqual([4, 2]);
    expect(victorias.totalPaginas).toBe(1);
    const derrotas = paginarHistorial(historial, "derrotas", 1);
    expect(derrotas.registros.map((r) => r.movimientos)).toEqual([1]);
    expect(paginarHistorial([], "todas", 1)).toEqual({
      registros: [],
      pagina: 1,
      totalPaginas: 1,
    });
  });

  it("acota un tamaño de página no finito", () => {
    const historial = Array.from({ length: 10 }, (_, indice) =>
      registro({ resultado: "victoria", movimientos: indice + 1 }),
    );
    const infinita = paginarHistorial(historial, "todas", 1, Infinity);
    expect(infinita.pagina).toBe(1);
    expect(infinita.totalPaginas).toBe(1);
    expect(infinita.registros).toHaveLength(10);
    const noNumero = paginarHistorial(historial, "todas", 1, NaN);
    expect(noNumero.pagina).toBe(1);
    expect(noNumero.totalPaginas).toBe(2);
    expect(noNumero.registros.map((r) => r.movimientos)).toEqual([10, 9, 8, 7, 6, 5, 4, 3]);
  });
});

describe("logros", () => {
  it("sin historial no hay ninguno", () => {
    expect(logrosCumplidos([])).toEqual([]);
    for (const logro of IDS_LOGROS) expect(valorLogro(logro, [])).toBe(0);
  });

  it("la primera victoria desbloquea su logro y el de jugar sin ayudas", () => {
    const historial = [registro({ resultado: "victoria", ayudas: 0 })];
    expect(cumpleLogro("primera_victoria", historial)).toBe(true);
    expect(cumpleLogro("victoria_sin_ayudas", historial)).toBe(true);
    expect(cumpleLogro("victoria_experto", historial)).toBe(false);
    expect(nuevosLogros(historial, [])).toEqual(
      expect.arrayContaining(["primera_victoria", "victoria_sin_ayudas"]),
    );
  });

  it("un logro desbloqueado no se repite", () => {
    const historial = [registro({ resultado: "victoria" })];
    const desbloqueados = nuevosLogros(historial, []);
    expect(nuevosLogros(historial, desbloqueados)).toEqual([]);
  });

  it("evalúa racha, nivel máximo, diez partidas y serie", () => {
    const historial = [
      registro({ resultado: "victoria", nivel: "experto" }),
      registro({ resultado: "victoria" }),
      registro({ resultado: "victoria", serie: "ganada" }),
      ...Array.from({ length: 7 }, () => registro({ resultado: "derrota" })),
    ];
    expect(cumpleLogro("racha_tres", historial)).toBe(true);
    expect(cumpleLogro("victoria_experto", historial)).toBe(true);
    expect(cumpleLogro("diez_partidas", historial)).toBe(true);
    expect(cumpleLogro("serie_ganada", historial)).toBe(true);
    expect(valorLogro("racha_tres", historial)).toBe(3);
    expect(valorLogro("diez_partidas", historial)).toBe(10);
  });

  it("persiste los desbloqueados por personaje y descarta listas inválidas o duplicadas", () => {
    const almacen = crearAlmacenMemoria();
    const logros = { ...LOGROS_POR_PERSONAJE_VACIO, ingeniera: ["primera_victoria", "racha_tres"] as const };
    guardarLogros(almacen, logros);
    expect(cargarLogros(almacen)).toEqual({ ok: true, valor: logros });
    almacen.poner(
      "connect4.logros",
      JSON.stringify({ version: 1, datos: ["primera_victoria", "primera_victoria"] }),
    );
    expect(cargarLogros(almacen).ok).toBe(false);
  });

  it("carga la lista antigua de logros bajo El Estratega sin perderla", () => {
    const almacen = crearAlmacenMemoria();
    almacen.poner(
      "connect4.logros",
      JSON.stringify({ version: 1, datos: ["primera_victoria", "racha_tres"] }),
    );
    const cargado = cargarLogros(almacen);
    expect(cargado.ok).toBe(true);
    if (!cargado.ok) return;
    expect(cargado.valor.estratega).toEqual(["primera_victoria", "racha_tres"]);
    expect(cargado.valor.ingeniera).toEqual([]);
  });

  it("separa historial y logros por personaje", () => {
    const historial = [
      registro({ resultado: "victoria", personaje: "estratega" }),
      registro({ resultado: "derrota", personaje: "capitan" }),
      registro({ resultado: "victoria", nivel: "experto", personaje: "capitan" }),
    ];
    expect(historialDePersonaje(historial, "estratega")).toHaveLength(1);
    expect(historialDePersonaje(historial, "capitan")).toHaveLength(2);
    expect(nuevosLogros(historialDePersonaje(historial, "capitan"), [])).toEqual(
      expect.arrayContaining(["primera_victoria", "victoria_experto"]),
    );
    expect(nuevosLogros(historialDePersonaje(historial, "profesor"), [])).toEqual([]);
  });
});

describe("fusión de historiales entre pestañas", () => {
  it("une sin duplicar y conserva el orden guardado", () => {
    const a = registro({ resultado: "victoria", fecha: "2026-12-19T10:00:00.000Z" });
    const b = registro({ resultado: "derrota", fecha: "2026-12-19T11:00:00.000Z" });
    const c = registro({ resultado: "empate", fecha: "2026-12-19T12:00:00.000Z" });
    expect(unirHistorial([a, b], [b, c])).toEqual([a, b, c]);
  });
});
