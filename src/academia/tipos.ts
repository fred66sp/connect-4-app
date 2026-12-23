/**
 * Contrato del contenido didáctico de la Academia de Estrategia
 * (docs/PRD.md). Datos puros: ni Vue ni DOM.
 */

/** Una jugada de la demostración y lo que enseña. */
export interface PasoDemostracion {
  readonly columna: number;
  readonly texto: string;
}

/** Lo que se sabe de una columna que la persona puede elegir. */
export interface ExplicacionColumna {
  readonly columna: number;
  readonly texto: string;
}

/** Un paso interactivo: una decisión y sus consecuencias. */
export interface PasoEjercicio {
  readonly enunciado: string;
  readonly pista: string;
  readonly solucion: number;
  readonly explicaciones: readonly ExplicacionColumna[];
  /** Columna con la que responde el rival tras un acierto, si procede. */
  readonly respuestaRival: number | null;
  readonly textoAcierto: string;
  readonly textoRival: string | null;
  /** Resalta la línea ganadora tras la jugada. */
  readonly lineaGanadora: boolean;
}

export interface Ejercicio {
  /** Secuencia de columnas que genera la posición inicial con el motor. */
  readonly inicial: readonly number[];
  readonly pasos: readonly PasoEjercicio[];
  readonly conclusion: string;
}

export interface Demostracion {
  readonly inicial: readonly number[];
  readonly pasos: readonly PasoDemostracion[];
  readonly cierre: string;
}

export interface Leccion {
  readonly id: string;
  readonly numero: string;
  readonly titulo: string;
  readonly resumen: string;
  readonly conceptos: readonly string[];
  readonly explicacion: readonly string[];
  readonly principio: string;
  readonly demostracion: Demostracion;
  readonly ejercicio: Ejercicio;
  readonly conclusion: string;
}
