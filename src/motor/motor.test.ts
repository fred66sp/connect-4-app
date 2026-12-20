/**
 * Pruebas del motor puro (docs/motor.md): gravedad, turnos, victoria en las
 * cuatro orientaciones y ambos sentidos, empate, estado terminal y rechazo de
 * jugadas ilegales. No tocan navegador, Vue ni persistencia.
 */
import { describe, expect, it } from "vitest";
import {
  CELDAS,
  type Celda,
  celdaEn,
  columnaAmenaza,
  columnaGanadora,
  columnasDisponibles,
  crearTablero,
  esTableroValido,
  estadoDelTablero,
  estadoTrasJugada,
  FILAS,
  fichasTotales,
  indice,
  lineaGanadora,
  soltar,
  type Tablero,
  tableroLleno,
  turnoDeTablero,
} from "./index.ts";

/**
 * Fixture de prueba: filas de arriba a abajo, `H` humano, `M` máquina, `.` vacía.
 * Las filas que falten por arriba se rellenan vacías.
 */
function tableroDesde(filas: readonly string[]): Tablero {
  const celdas: Celda[] = Array.from({ length: CELDAS }, () => 0);
  const normalizadas = [...filas];
  while (normalizadas.length < FILAS) normalizadas.unshift(".......");
  normalizadas.forEach((texto, indiceTexto) => {
    const fila = FILAS - 1 - indiceTexto;
    [...texto].forEach((caracter, columna) => {
      celdas[indice(fila, columna)] = caracter === "H" ? 1 : caracter === "M" ? 2 : 0;
    });
  });
  return { celdas };
}

function soltarVarias(tablero: Tablero, jugadas: readonly (readonly [number, number])[]): Tablero {
  let actual = tablero;
  for (const [columna, jugador] of jugadas) {
    const resultado = soltar(actual, columna, jugador as 1 | 2);
    if (!resultado) throw new Error(`jugada ilegal en la columna ${columna}`);
    actual = resultado.tablero;
  }
  return actual;
}

describe("tablero", () => {
  it("nace vacío, con 42 celdas y válido", () => {
    const tablero = crearTablero();
    expect(tablero.celdas).toHaveLength(CELDAS);
    expect(tablero.celdas.every((celda) => celda === 0)).toBe(true);
    expect(esTableroValido(tablero)).toBe(true);
    expect(tableroLleno(tablero)).toBe(false);
    expect(columnasDisponibles(tablero)).toHaveLength(7);
  });

  it("la ficha cae hasta la primera posición libre desde abajo", () => {
    let tablero = crearTablero();
    for (let jugadas = 0; jugadas < 3; jugadas += 1) {
      const resultado = soltar(tablero, 3, jugadas % 2 === 0 ? 1 : 2);
      expect(resultado?.fila).toBe(jugadas);
      tablero = resultado?.tablero ?? tablero;
    }
    expect(celdaEn(tablero, 0, 3)).toBe(1);
    expect(celdaEn(tablero, 1, 3)).toBe(2);
    expect(celdaEn(tablero, 2, 3)).toBe(1);
    expect(esTableroValido(tablero)).toBe(true);
  });

  it("no muta el tablero recibido", () => {
    const original = crearTablero();
    const copia = JSON.stringify(original);
    soltar(original, 0, 1);
    expect(JSON.stringify(original)).toBe(copia);
  });

  it("rechaza columnas llenas y columnas inexistentes", () => {
    let tablero = crearTablero();
    for (let i = 0; i < FILAS; i += 1) {
      tablero = soltar(tablero, 2, i % 2 === 0 ? 1 : 2)?.tablero ?? tablero;
    }
    expect(soltar(tablero, 2, 1)).toBeNull();
    expect(columnasDisponibles(tablero)).not.toContain(2);
    for (const columna of [-1, 7, 1.5, Number.NaN]) expect(soltar(tablero, columna, 1)).toBeNull();
  });

  it("el turno se deriva del número de fichas", () => {
    let tablero = crearTablero();
    expect(turnoDeTablero(tablero, 1)).toBe(1);
    tablero = soltarVarias(tablero, [[0, 1]]);
    expect(turnoDeTablero(tablero, 1)).toBe(2);
    tablero = soltarVarias(tablero, [[0, 2]]);
    expect(turnoDeTablero(tablero, 1)).toBe(1);
    expect(fichasTotales(tablero)).toBe(2);
  });

  it("detecta un tablero inválido con ficha flotante", () => {
    const flotante = tableroDesde([".......", ".......", ".......", ".......", "...H...", "......."]);
    expect(esTableroValido(flotante)).toBe(false);
  });
});

describe("victorias", () => {
  it("horizontal en ambos sentidos", () => {
    const izquierda = tableroDesde([".......", ".......", ".......", ".......", ".......", "HHHH..."]);
    expect(lineaGanadora(izquierda, 0, 0, 1)).toHaveLength(4);
    expect(lineaGanadora(izquierda, 0, 3, 1)).toHaveLength(4);
    const derecha = tableroDesde([".......", ".......", ".......", ".......", ".......", "...HHHH"]);
    expect(lineaGanadora(derecha, 0, 4, 1)).toHaveLength(4);
    expect(lineaGanadora(derecha, 0, 6, 1)).toHaveLength(4);
  });

  it("vertical en ambos sentidos", () => {
    const tablero = tableroDesde([".......", ".......", "..H....", "..H....", "..H....", "..H...."]);
    expect(lineaGanadora(tablero, 2, 2, 1)).toHaveLength(4);
    expect(lineaGanadora(tablero, 3, 2, 1)).toHaveLength(4);
  });

  it("diagonal ascendente en ambos sentidos", () => {
    const tablero = tableroDesde([".......", ".......", "....H..", "...H...", "..H....", ".H....."]);
    expect(lineaGanadora(tablero, 0, 1, 1)).toHaveLength(4);
    expect(lineaGanadora(tablero, 3, 4, 1)).toHaveLength(4);
  });

  it("diagonal descendente en ambos sentidos", () => {
    const tablero = tableroDesde([".......", ".......", ".H.....", "..H....", "...H...", "....H.."]);
    expect(lineaGanadora(tablero, 3, 1, 1)).toHaveLength(4);
    expect(lineaGanadora(tablero, 0, 4, 1)).toHaveLength(4);
  });

  it("una línea de cinco se devuelve completa", () => {
    const tablero = tableroDesde([".......", ".......", ".......", ".......", ".......", "HHHHH.."]);
    expect(lineaGanadora(tablero, 0, 2, 1)).toHaveLength(5);
  });

  it("tres fichas o fichas mezcladas no ganan", () => {
    const tres = tableroDesde([".......", ".......", ".......", ".......", ".......", "HHH...."]);
    expect(lineaGanadora(tres, 0, 0, 1)).toBeNull();
    const mezcla = tableroDesde([".......", ".......", ".......", ".......", ".......", "HHMH..."]);
    expect(lineaGanadora(mezcla, 0, 0, 1)).toBeNull();
  });
});

describe("estado terminal", () => {
  it("victoria tras la jugada que conecta cuatro", () => {
    const tablero = soltarVarias(crearTablero(), [
      [0, 1],
      [0, 2],
      [1, 1],
      [1, 2],
      [2, 1],
      [2, 2],
      [3, 1],
    ]);
    const estado = estadoDelTablero(tablero);
    expect(estado).toEqual({
      tipo: "victoria",
      jugador: 1,
      linea: [
        { fila: 0, columna: 0 },
        { fila: 0, columna: 1 },
        { fila: 0, columna: 2 },
        { fila: 0, columna: 3 },
      ],
    });
    expect(estadoTrasJugada(tablero, 0, 3, 1).tipo).toBe("victoria");
  });

  it("empate cuando el tablero se llena sin ganador", () => {
    // Partida completa sin ganador, alcanzable por turnos alternos (21 fichas cada uno).
    const tablero = tableroDesde(["MHMMMHM", "HMHHHMH", "MHMMMHM", "HMHHHMH", "MHMMMHM", "HMHHHMH"]);
    expect(esTableroValido(tablero)).toBe(true);
    expect(tableroLleno(tablero)).toBe(true);
    expect(estadoDelTablero(tablero)).toEqual({ tipo: "empate" });
    expect(estadoTrasJugada(tablero, 0, 0, 1).tipo).not.toBe("victoria");
  });

  it("en curso mientras queden huecos y no haya línea", () => {
    expect(estadoDelTablero(crearTablero())).toEqual({ tipo: "en_curso" });
  });
});

describe("consultas tácticas", () => {
  it("encuentra la columna de victoria inmediata", () => {
    const tablero = tableroDesde([".......", ".......", ".......", ".......", ".......", "HHH...."]);
    expect(columnaGanadora(tablero, 1)).toBe(3);
    expect(columnaGanadora(tablero, 2)).toBeNull();
  });

  it("prefiere el centro cuando varias columnas ganan", () => {
    const tablero = tableroDesde([".......", ".......", ".......", ".......", ".......", ".HH.HH."]);
    expect(columnaGanadora(tablero, 1)).toBe(3);
  });

  it("detecta la amenaza del rival", () => {
    const tablero = tableroDesde([".......", ".......", ".......", ".......", ".......", "MMM...."]);
    expect(columnaAmenaza(tablero, 1)).toBe(3);
    expect(columnaAmenaza(tablero, 2)).toBeNull();
  });
});
