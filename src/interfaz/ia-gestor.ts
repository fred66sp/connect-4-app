/**
 * Gestor de la IA en segundo plano: ata cada petición a un identificador y
 * descarta respuestas antiguas. Una petición nueva cancela la anterior
 * terminando la fuente (Worker) y creando una limpia; así un cálculo largo
 * nunca retrasa ni contamina la partida siguiente.
 */
import type { NivelIa } from "../ia/index.ts";
import type { Jugador, Tablero } from "../motor/index.ts";

export interface PeticionIa {
  readonly id: number;
  readonly tablero: Tablero;
  readonly jugador: Jugador;
  readonly nivel: NivelIa;
}

export interface RespuestaIa {
  readonly id: number;
  readonly columna: number | null;
}

/** Fuente mínima del cálculo: un Web Worker real o un doble de prueba. */
export interface FuenteIa {
  postMessage(peticion: PeticionIa): void;
  onmessage: ((evento: { data: RespuestaIa }) => void) | null;
  terminate(): void;
}

export interface GestorIa {
  pedir(tablero: Tablero, jugador: Jugador, nivel: NivelIa): Promise<number | null>;
  cancelar(): void;
}

export function crearGestorIa(crearFuente: () => FuenteIa | null): GestorIa {
  let fuente: FuenteIa | null = null;
  let siguienteId = 1;
  let pendiente: { readonly id: number; readonly resolver: (columna: number | null) => void } | null = null;

  function cancelar(): void {
    const actual = pendiente;
    pendiente = null;
    actual?.resolver(null);
    if (fuente) {
      fuente.terminate();
      fuente = null;
    }
  }

  function obtenerFuente(): FuenteIa | null {
    if (!fuente) {
      fuente = crearFuente();
      if (fuente) {
        fuente.onmessage = (evento) => {
          const respuesta = evento.data;
          // Solo se aplica la respuesta de la petición vigente.
          if (pendiente && respuesta.id === pendiente.id) {
            const actual = pendiente;
            pendiente = null;
            actual.resolver(respuesta.columna);
          }
        };
      }
    }
    return fuente;
  }

  function pedir(tablero: Tablero, jugador: Jugador, nivel: NivelIa): Promise<number | null> {
    cancelar();
    const id = siguienteId;
    siguienteId += 1;
    const actual = obtenerFuente();
    if (!actual) return Promise.resolve(null);
    return new Promise((resolver) => {
      pendiente = { id, resolver };
      // Copia plana: el estado reactivo de Vue no es clonable por el Worker
      // (DataCloneError) y el cálculo no debe compartir memoria con la vista.
      actual.postMessage({ id, tablero: { celdas: [...tablero.celdas] }, jugador, nivel });
    });
  }

  return { pedir, cancelar };
}
