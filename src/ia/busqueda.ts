/**
 * Búsqueda de la IA (docs/ia.md): negamax con poda alfa-beta, presupuesto
 * explícito de nodos y tiempo, cancelación cooperativa y desempates
 * deterministas. El tablero nunca se muta: cada jugada crea uno nuevo.
 *
 * Garantías:
 * - G1: devuelve siempre una columna legal mientras exista alguna.
 * - G2: una victoria inmediata se juega salvo error deliberado configurado.
 * - G3: respeta `presupuestoNodos` y consulta el reloj de forma acotada.
 * - G4: con la señal cancelada termina pronto y conserva un movimiento legal.
 * - G5: mismo tablero, nivel y azar inyectado → mismo movimiento.
 */
import {
  columnaGanadora,
  columnasDisponibles,
  estadoTrasJugada,
  type Jugador,
  lineaGanadora,
  otroJugador,
  soltar,
  type Tablero,
} from "../motor/index.ts";
import { evaluar } from "./evaluacion.ts";
import { type NivelIa, type PerfilNivel, perfilDe } from "./niveles.ts";

/** Señal cooperativa de cancelación; la activa quien posee la búsqueda. */
export interface SenalCancelacion {
  readonly cancelado: boolean;
}

export interface OpcionesBusqueda {
  readonly senal?: SenalCancelacion;
  /** Fuente de azar inyectable (pruebas); por defecto `Math.random`. */
  readonly azar?: () => number;
  /** Reloj inyectable (pruebas); por defecto `Date.now`. */
  readonly ahora?: () => number;
}

export interface ResultadoBusqueda {
  readonly columna: number | null;
  readonly nodos: number;
  readonly profundidad: number;
  readonly abortada: boolean;
}

const GANANCIA = 1_000_000;
const CHECK_RELOJ = 512;

interface Contexto {
  nodos: number;
  abortada: boolean;
  readonly presupuestoNodos: number;
  readonly presupuestoMs: number;
  readonly inicio: number;
  readonly ahora: () => number;
  readonly senal?: SenalCancelacion;
}

function sinPresupuesto(ctx: Contexto): boolean {
  if (ctx.senal?.cancelado) return true;
  if (ctx.nodos >= ctx.presupuestoNodos) return true;
  return ctx.nodos % CHECK_RELOJ === 0 && ctx.ahora() - ctx.inicio >= ctx.presupuestoMs;
}

/** Columnas legales ordenadas: ganar, bloquear y centro primero. */
function ordenarColumnas(tablero: Tablero, jugador: Jugador): readonly number[] {
  const prioridad = new Map<number, number>();
  for (const columna of columnasDisponibles(tablero)) {
    let valor = 1;
    const propia = soltar(tablero, columna, jugador);
    if (propia && lineaGanadora(propia.tablero, propia.fila, columna, jugador)) valor = 3;
    else {
      const rival = soltar(tablero, columna, otroJugador(jugador));
      if (rival && lineaGanadora(rival.tablero, rival.fila, columna, otroJugador(jugador))) valor = 2;
    }
    prioridad.set(columna, valor);
  }
  return [...prioridad.keys()].sort(
    (a, b) => (prioridad.get(b) ?? 0) - (prioridad.get(a) ?? 0) || Math.abs(a - 3) - Math.abs(b - 3) || a - b,
  );
}

/** Negamax con poda alfa-beta; devuelve la puntuación desde la vista de `jugador`. */
function negamax(
  tablero: Tablero,
  profundidad: number,
  alfa: number,
  beta: number,
  jugador: Jugador,
  ctx: Contexto,
  distancia: number,
): number {
  ctx.nodos += 1;
  if (sinPresupuesto(ctx)) {
    ctx.abortada = true;
    return 0;
  }
  const columnas = columnasDisponibles(tablero);
  if (columnas.length === 0) return 0;
  if (profundidad === 0) return evaluar(tablero, jugador);

  let mejor = -Number.POSITIVE_INFINITY;
  const poda = beta;
  for (const columna of ordenarColumnas(tablero, jugador)) {
    const jugada = soltar(tablero, columna, jugador);
    if (!jugada) continue;
    const estado = estadoTrasJugada(jugada.tablero, jugada.fila, columna, jugador);
    let valor: number;
    if (estado.tipo === "victoria") valor = GANANCIA - distancia;
    else if (estado.tipo === "empate") valor = 0;
    else
      valor = -negamax(
        jugada.tablero,
        profundidad - 1,
        -poda,
        -alfa,
        otroJugador(jugador),
        ctx,
        distancia + 1,
      );
    if (valor > mejor) mejor = valor;
    if (mejor > alfa) alfa = mejor;
    if (alfa >= poda) break;
  }
  return mejor === -Number.POSITIVE_INFINITY ? 0 : mejor;
}

interface MejorDeProfundidad {
  readonly columna: number;
  readonly valor: number;
  readonly completa: boolean;
}

function buscarRaiz(
  tablero: Tablero,
  jugador: Jugador,
  profundidad: number,
  ctx: Contexto,
): MejorDeProfundidad {
  let mejorColumna = -1;
  let mejorValor = -Number.POSITIVE_INFINITY;
  let alfa = -Number.POSITIVE_INFINITY;
  for (const columna of ordenarColumnas(tablero, jugador)) {
    const jugada = soltar(tablero, columna, jugador);
    if (!jugada) continue;
    const estado = estadoTrasJugada(jugada.tablero, jugada.fila, columna, jugador);
    const valor =
      estado.tipo === "victoria"
        ? GANANCIA
        : estado.tipo === "empate"
          ? 0
          : -negamax(
              jugada.tablero,
              profundidad - 1,
              -Number.POSITIVE_INFINITY,
              -alfa,
              otroJugador(jugador),
              ctx,
              1,
            );
    // Estricto: a igual valor gana la primera columna del orden (centro primero).
    if (valor > mejorValor) {
      mejorValor = valor;
      mejorColumna = columna;
    }
    if (valor > alfa) alfa = valor;
    if (ctx.abortada) break;
  }
  return { columna: mejorColumna, valor: mejorValor, completa: !ctx.abortada };
}

/**
 * Elige columna para `jugador` en `nivel`. Nunca devuelve una columna ilegal ni
 * muta el tablero; `null` solo con el tablero lleno.
 */
export function buscarMovimiento(
  tablero: Tablero,
  jugador: Jugador,
  nivel: NivelIa,
  opciones: OpcionesBusqueda = {},
): ResultadoBusqueda {
  const perfil: PerfilNivel = perfilDe(nivel);
  const azar = opciones.azar ?? Math.random;
  const legales = columnasDisponibles(tablero);
  if (legales.length === 0) return { columna: null, nodos: 0, profundidad: 0, abortada: false };

  // G4: cancelada antes de empezar, se devuelve una legal sin calcular nada.
  if (opciones.senal?.cancelado) {
    return { columna: legales[0] ?? null, nodos: 0, profundidad: 0, abortada: true };
  }

  const ctx: Contexto = {
    nodos: 0,
    abortada: false,
    presupuestoNodos: perfil.presupuestoNodos,
    presupuestoMs: perfil.presupuestoMs,
    inicio: (opciones.ahora ?? Date.now)(),
    ahora: opciones.ahora ?? Date.now,
    ...(opciones.senal ? { senal: opciones.senal } : {}),
  };

  // G2: victoria inmediata; el principiante puede dejarla pasar a propósito.
  const victoria = columnaGanadora(tablero, jugador);
  if (victoria !== null && !(perfil.omiteVictoria > 0 && azar() < perfil.omiteVictoria)) {
    return { columna: victoria, nodos: 0, profundidad: 0, abortada: false };
  }

  // Bloqueo inmediato: solo el bloqueo directo, no una búsqueda completa.
  const amenaza = columnaGanadora(tablero, otroJugador(jugador));
  if (amenaza !== null && !(perfil.omiteBloqueo > 0 && azar() < perfil.omiteBloqueo)) {
    return { columna: amenaza, nodos: 0, profundidad: 0, abortada: false };
  }

  // Error deliberado de los niveles bajos: una jugada legal al azar.
  if (perfil.azar > 0 && azar() < perfil.azar) {
    const indice = Math.min(legales.length - 1, Math.floor(azar() * legales.length));
    return { columna: legales[indice] ?? legales[0] ?? null, nodos: 0, profundidad: 0, abortada: false };
  }

  let columna = legales[0] ?? null;
  let profundidad = 0;
  if (perfil.iterativa) {
    for (let d = 1; d <= perfil.profundidad; d += 1) {
      const resultado = buscarRaiz(tablero, jugador, d, ctx);
      if (!resultado.completa) break;
      columna = resultado.columna >= 0 ? resultado.columna : columna;
      profundidad = d;
      if (resultado.valor >= GANANCIA - perfil.profundidad) break;
    }
  } else {
    const resultado = buscarRaiz(tablero, jugador, perfil.profundidad, ctx);
    columna = resultado.columna >= 0 ? resultado.columna : columna;
    profundidad = perfil.profundidad;
  }

  // Blindaje de G1: si algo saliera fuera de rango, una columna legal.
  const legal = columna !== null && legales.includes(columna);
  return {
    columna: legal ? columna : (legales[0] ?? null),
    nodos: ctx.nodos,
    profundidad,
    abortada: ctx.abortada,
  };
}

/** Atajo: solo la columna elegida. */
export function elegirMovimiento(
  tablero: Tablero,
  jugador: Jugador,
  nivel: NivelIa,
  opciones: OpcionesBusqueda = {},
): number | null {
  return buscarMovimiento(tablero, jugador, nivel, opciones).columna;
}
