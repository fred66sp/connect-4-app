/**
 * Pruebas de la IA (docs/ia.md): legalidad siempre, victoria inmediata,
 * bloqueo, no mutación, presupuestos, cancelación, determinismo y diferencias
 * reales entre niveles. Sin navegador ni temporizadores.
 */
import { describe, expect, it } from "vitest";
import {
  CELDAS,
  type Celda,
  celdaEn,
  columnaGanadora,
  columnasDisponibles,
  crearTablero,
  esTableroValido,
  estadoDelTablero,
  FILAS,
  indice,
  type Jugador,
  otroJugador,
  soltar,
  type Tablero,
} from "../motor/index.ts";
import { buscarMovimiento, elegirMovimiento, NIVELES_IA, type NivelIa, perfilDe } from "./index.ts";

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

/** Azar reproducible (mulberry32) para que las pruebas no dependan de la máquina. */
function azarSembrado(semilla: number): () => number {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const siempre = (valor: number) => () => valor;

describe("legalidad y garantías", () => {
  it("juega partidas completas sin un solo movimiento ilegal", () => {
    for (const nivel of ["principiante", "facil", "normal"] as const) {
      let tablero = crearTablero();
      let jugador: Jugador = 1;
      let jugadas = 0;
      while (estadoDelTablero(tablero).tipo === "en_curso" && jugadas < 42) {
        const columna = elegirMovimiento(tablero, jugador, nivel, { azar: azarSembrado(jugadas + 7) });
        expect(columna).not.toBeNull();
        if (columna === null) break;
        expect(columnasDisponibles(tablero)).toContain(columna);
        const resultado = soltar(tablero, columna, jugador);
        expect(resultado).not.toBeNull();
        if (!resultado) break;
        tablero = resultado.tablero;
        expect(esTableroValido(tablero)).toBe(true);
        jugador = otroJugador(jugador);
        jugadas += 1;
      }
      expect(jugadas).toBeGreaterThan(6);
    }
  });

  it("devuelve null solo con el tablero lleno", () => {
    const lleno = tableroDesde(["MHMMMHM", "HMHHHMH", "MHMMMHM", "HMHHHMH", "MHMMMHM", "HMHHHMH"]);
    for (const nivel of NIVELES_IA) expect(elegirMovimiento(lleno, 1, nivel)).toBeNull();
  });

  it("no muta el tablero durante la búsqueda", () => {
    const tablero = tableroDesde([".......", ".......", ".......", "..M....", "..HM...", "M.HMM.."]);
    const copia = JSON.stringify(tablero);
    for (const nivel of NIVELES_IA) elegirMovimiento(tablero, 1, nivel);
    expect(JSON.stringify(tablero)).toBe(copia);
  });
});

describe("táctica", () => {
  const conVictoria = tableroDesde([".......", ".......", ".......", ".......", ".......", "HHH...."]);
  const conAmenaza = tableroDesde([".......", ".......", ".......", ".......", ".......", "MMM...."]);

  it("toma la victoria inmediata en todos los niveles", () => {
    for (const nivel of NIVELES_IA) {
      expect(elegirMovimiento(conVictoria, 1, nivel, { azar: siempre(1) })).toBe(3);
    }
  });

  it("normal, difícil y experto bloquean la amenaza inmediata", () => {
    for (const nivel of ["normal", "dificil", "experto"] as const) {
      expect(elegirMovimiento(conAmenaza, 1, nivel, { azar: siempre(1) })).toBe(3);
    }
  });

  it("el principiante puede dejar pasar la victoria a propósito", () => {
    const columna = elegirMovimiento(conVictoria, 1, "principiante", { azar: siempre(0) });
    expect(columna).not.toBe(3);
    expect(columna).not.toBeNull();
  });

  it("el fácil puede no bloquear, pero bloquea con el dado alto", () => {
    expect(elegirMovimiento(conAmenaza, 1, "facil", { azar: siempre(0) })).not.toBe(3);
    expect(elegirMovimiento(conAmenaza, 1, "facil", { azar: siempre(1) })).toBe(3);
  });
});

describe("presupuesto, cancelación y determinismo", () => {
  const posicion = tableroDesde([".......", ".......", "...M...", "..HM...", ".MHHM..", "MHHMH.."]);

  it("respeta el presupuesto de nodos de cada nivel", () => {
    for (const nivel of ["normal", "dificil"] as const) {
      const resultado = buscarMovimiento(crearTablero(), 1, nivel, { azar: siempre(1) });
      expect(resultado.nodos).toBeGreaterThan(0);
      expect(resultado.nodos).toBeLessThanOrEqual(perfilDe(nivel).presupuestoNodos);
      expect(resultado.columna).not.toBeNull();
    }
  });

  it("se detiene con la señal cancelada y conserva un movimiento legal", () => {
    const senal = { cancelado: true };
    const resultado = buscarMovimiento(posicion, 1, "experto", { senal, azar: siempre(1) });
    expect(resultado.abortada).toBe(true);
    expect(columnasDisponibles(posicion)).toContain(resultado.columna);
  });

  it("es determinista con el mismo azar inyectado", () => {
    const primera = elegirMovimiento(posicion, 1, "dificil", { azar: siempre(1) });
    const segunda = elegirMovimiento(posicion, 1, "dificil", { azar: siempre(1) });
    expect(primera).toBe(segunda);
  });

  it("los niveles se diferencian por comportamiento observable", () => {
    // El principiante con azar forzado juega la primera legal; el normal busca y juega el centro.
    expect(elegirMovimiento(crearTablero(), 1, "principiante", { azar: siempre(0) })).toBe(0);
    expect(elegirMovimiento(crearTablero(), 1, "normal", { azar: siempre(1) })).toBe(3);
    // El experto profudiza más que el normal en la misma posición.
    const normal = buscarMovimiento(crearTablero(), 1, "normal", { azar: siempre(1) });
    const experto = buscarMovimiento(crearTablero(), 1, "experto", { azar: siempre(1) });
    expect(experto.nodos).toBeGreaterThan(normal.nodos);
    expect(experto.profundidad).toBeGreaterThanOrEqual(normal.profundidad);
  });

  it("resuelve posiciones complejas sin fallar", () => {
    const compleja = tableroDesde(["M.M.H..", ".MHHM..", "MMHHM..", "HMMHH..", "HMHHMM.", "HHMHHM."]);
    for (const nivel of NIVELES_IA) {
      const resultado = buscarMovimiento(compleja, 2, nivel, { azar: siempre(1) });
      expect(columnasDisponibles(compleja)).toContain(resultado.columna);
    }
  });
});

describe("niveles declarados", () => {
  it("cinco niveles ordenados por profundidad creciente", () => {
    expect(NIVELES_IA).toHaveLength(5);
    const profundidades = NIVELES_IA.map((nivel: NivelIa) => perfilDe(nivel).profundidad);
    expect(profundidades).toEqual([...profundidades].sort((a, b) => a - b));
    expect(new Set(profundidades).size).toBe(5);
  });

  it("la amenaza se reconoce con el mismo motor de reglas que el adversario", () => {
    const tablero = tableroDesde([".......", ".......", ".......", ".......", ".......", "MMM...."]);
    expect(columnaGanadora(tablero, 2)).toBe(3);
    expect(celdaEn(tablero, 0, 3)).toBe(0);
    expect(indice(0, 3)).toBe(3);
  });
});
