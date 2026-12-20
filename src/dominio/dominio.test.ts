/**
 * Pruebas del dominio de partida (docs/PRD.md): turnos, bloqueos, terminal,
 * deshacer de entrenamiento, ayudas y serie al mejor de tres.
 */
import { describe, expect, it } from "vitest";
import {
  aplicarJugada,
  aplicarJugadaHumana,
  aplicarJugadaMaquina,
  crearPartida,
  crearSerie,
  deshacerPermitido,
  deshacerRonda,
  esTurnoHumano,
  partidaTerminada,
  registrarResultado,
  registrarSugerencia,
  resultadoSerie,
  serieTerminada,
  sugerirColumna,
  usoAyudas,
  victoriaInmediata,
} from "./index.ts";

function partidaNueva(comienza: "humano" | "maquina" = "humano") {
  return crearPartida({ modo: "entrenamiento", nivel: "normal", comienza, id: 1 });
}

/** Juega una lista de columnas encadenando el turno que toque. */
function jugar(columnas: readonly number[]) {
  let partida = partidaNueva();
  for (const columna of columnas) {
    const siguiente = aplicarJugada(partida, columna);
    if (!siguiente) throw new Error(`jugada rechazada en la columna ${columna}`);
    partida = siguiente;
  }
  return partida;
}

describe("ciclo de partida", () => {
  it("el turno inicial depende de quién comienza", () => {
    expect(esTurnoHumano(partidaNueva("humano"))).toBe(true);
    expect(esTurnoHumano(partidaNueva("maquina"))).toBe(false);
  });

  it("alterna el turno con cada jugada", () => {
    const partida = jugar([3]);
    expect(esTurnoHumano(partida)).toBe(false);
    expect(jugar([3, 4]).turno).toBe(1);
  });

  it("rechaza jugar fuera de turno", () => {
    const inicial = partidaNueva();
    expect(aplicarJugadaHumana(inicial, 3)).not.toBeNull();
    expect(aplicarJugadaMaquina(inicial, 3)).toBeNull();
    const trasHumano = jugar([3]);
    expect(aplicarJugadaHumana(trasHumano, 3)).toBeNull();
    expect(aplicarJugadaMaquina(trasHumano, 3)).not.toBeNull();
  });

  it("rechaza columnas llenas y columnas inexistentes", () => {
    let partida = partidaNueva();
    for (let i = 0; i < 6; i += 1) {
      partida = aplicarJugada(partida, 0) ?? partida;
    }
    expect(aplicarJugada(partida, 0)).toBeNull();
    expect(aplicarJugada(partida, 9)).toBeNull();
  });

  it("termina con victoria del humano y bloquea jugadas posteriores", () => {
    const partida = jugar([0, 0, 1, 1, 2, 2, 3]);
    expect(partida.estado).toBe("victoria");
    expect(partida.ganador).toBe(1);
    expect(partida.linea).toHaveLength(4);
    expect(partidaTerminada(partida)).toBe(true);
    expect(aplicarJugada(partida, 4)).toBeNull();
    expect(aplicarJugadaHumana(partida, 4)).toBeNull();
    expect(aplicarJugadaMaquina(partida, 4)).toBeNull();
  });

  it("termina con derrota cuando gana la máquina", () => {
    const partida = jugar([0, 1, 0, 1, 0, 1, 6, 1]);
    expect(partida.estado).toBe("derrota");
    expect(partida.ganador).toBe(2);
  });
});

describe("deshacer de entrenamiento", () => {
  it("retira la última jugada humana y la respuesta de la máquina", () => {
    const partida = jugar([3, 4, 5, 6]);
    const antes = partida.movimientos.slice(0, 2);
    const deshecha = deshacerRonda(partida);
    expect(deshecha).not.toBeNull();
    expect(deshecha?.movimientos).toEqual(antes);
    expect(deshecha?.turno).toBe(1);
    expect(deshecha?.estado).toBe("jugando");
    expect(deshecha?.tablero.celdas.filter((celda) => celda !== 0)).toHaveLength(2);
  });

  it("si la máquina aún no respondió, retira solo la jugada humana", () => {
    const partida = jugar([3, 4, 5]);
    const deshecha = deshacerRonda(partida);
    expect(deshecha?.movimientos).toHaveLength(2);
    expect(deshecha?.turno).toBe(1);
  });

  it("solo está permitido en entrenamiento y con jugadas humanas", () => {
    expect(deshacerPermitido(partidaNueva())).toBe(false);
    const clasica = crearPartida({ modo: "clasica", nivel: "normal", comienza: "humano" });
    expect(deshacerRonda(clasica)).toBeNull();
    expect(deshacerRonda(partidaNueva())).toBeNull();
  });

  it("tras deshacer, el historial y el tablero vuelven a ser coherentes", () => {
    const partida = jugar([3, 4, 3, 4]);
    const deshecha = deshacerRonda(partida);
    expect(deshecha?.tablero).toEqual(jugar([3, 4]).tablero);
    const siguiente = deshecha ? aplicarJugada(deshecha, 5) : null;
    expect(siguiente?.movimientos).toHaveLength(3);
  });

  it("con la máquina al inicio, deshacer devuelve el turno a la persona", () => {
    let partida = partidaNueva("maquina");
    partida = aplicarJugada(partida, 3) ?? partida;
    partida = aplicarJugada(partida, 3) ?? partida;
    const deshecha = deshacerRonda(partida);
    expect(deshecha?.turno).toBe(1);
    expect(deshecha?.movimientos).toHaveLength(1);
  });
});

describe("ayudas", () => {
  it("detecta la victoria inmediata y la amenaza sin inventar", () => {
    const victoria = jugar([0, 1, 0, 1, 0, 1]);
    expect(victoriaInmediata(victoria)).toBe(0);
    const amenaza = jugar([0, 1, 0, 1, 0, 1, 6, 1]);
    expect(victoriaInmediata(amenaza)).toBeNull();
  });

  it("la sugerencia es una columna legal y se contabiliza", () => {
    const partida = partidaNueva();
    const sugerida = sugerirColumna(partida);
    expect(sugerida).toBe(3);
    expect(usoAyudas(partida)).toBe(false);
    const conAyuda = registrarSugerencia(partida);
    expect(conAyuda.ayudas.sugerencias).toBe(1);
    expect(usoAyudas(conAyuda)).toBe(true);
    expect(conAyuda.tablero).toEqual(partida.tablero);
  });
});

describe("serie al mejor de tres", () => {
  it("termina al alcanzar dos victorias", () => {
    let serie = crearSerie("normal");
    expect(serieTerminada(serie)).toBe(false);
    serie = registrarResultado(serie, "victoria");
    expect(resultadoSerie(serie)).toBeNull();
    serie = registrarResultado(serie, "victoria");
    expect(serieTerminada(serie)).toBe(true);
    expect(resultadoSerie(serie)).toBe("ganada");
  });

  it("termina al alcanzar dos derrotas", () => {
    let serie = crearSerie("experto");
    serie = registrarResultado(serie, "derrota");
    serie = registrarResultado(serie, "derrota");
    expect(resultadoSerie(serie)).toBe("perdida");
  });

  it("se cierra como empate tras tres rondas sin dos victorias", () => {
    let serie = crearSerie("normal");
    serie = registrarResultado(serie, "victoria");
    serie = registrarResultado(serie, "derrota");
    serie = registrarResultado(serie, "empate");
    expect(serie.ronda).toBe(3);
    expect(serieTerminada(serie)).toBe(true);
    expect(resultadoSerie(serie)).toBe("empate");
  });
});
