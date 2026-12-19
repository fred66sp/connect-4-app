/**
 * Niveles de dificultad de la IA (docs/ia.md). Cada nivel se diferencia por
 * comportamiento real: profundidad de búsqueda, probabilidad de error
 * deliberado y presupuesto de tiempo y nodos. No hay modelos externos.
 */

export const NIVELES_IA = ["principiante", "facil", "normal", "dificil", "experto"] as const;

export type NivelIa = (typeof NIVELES_IA)[number];

export interface PerfilNivel {
  readonly nivel: NivelIa;
  /** Profundidad máxima de búsqueda en jugadas. */
  readonly profundidad: number;
  /** Probabilidad (0..1) de jugar una columna legal al azar. */
  readonly azar: number;
  /** Probabilidad de dejar pasar una victoria inmediata (solo el principiante). */
  readonly omiteVictoria: number;
  /** Probabilidad de no bloquear una amenaza inmediata. */
  readonly omiteBloqueo: number;
  /** Presupuesto de tiempo de la búsqueda en milisegundos. */
  readonly presupuestoMs: number;
  /** Presupuesto de nodos visitados. */
  readonly presupuestoNodos: number;
  /** Profundización iterativa: cada iteración mejora la anterior si cabe en el presupuesto. */
  readonly iterativa: boolean;
}

export const PERFILES: Readonly<Record<NivelIa, PerfilNivel>> = {
  principiante: {
    nivel: "principiante",
    profundidad: 1,
    azar: 0.55,
    omiteVictoria: 0.5,
    omiteBloqueo: 0.7,
    presupuestoMs: 30,
    presupuestoNodos: 2_000,
    iterativa: false,
  },
  facil: {
    nivel: "facil",
    profundidad: 2,
    azar: 0.25,
    omiteVictoria: 0,
    omiteBloqueo: 0.4,
    presupuestoMs: 60,
    presupuestoNodos: 8_000,
    iterativa: false,
  },
  normal: {
    nivel: "normal",
    profundidad: 4,
    azar: 0.06,
    omiteVictoria: 0,
    omiteBloqueo: 0,
    presupuestoMs: 120,
    presupuestoNodos: 40_000,
    iterativa: false,
  },
  dificil: {
    nivel: "dificil",
    profundidad: 6,
    azar: 0,
    omiteVictoria: 0,
    omiteBloqueo: 0,
    presupuestoMs: 250,
    presupuestoNodos: 120_000,
    iterativa: false,
  },
  experto: {
    nivel: "experto",
    profundidad: 9,
    azar: 0,
    omiteVictoria: 0,
    omiteBloqueo: 0,
    presupuestoMs: 700,
    presupuestoNodos: 400_000,
    iterativa: true,
  },
};

export function esNivelIa(valor: unknown): valor is NivelIa {
  return typeof valor === "string" && NIVELES_IA.some((nivel) => nivel === valor);
}

export function perfilDe(nivel: NivelIa): PerfilNivel {
  return PERFILES[nivel];
}
