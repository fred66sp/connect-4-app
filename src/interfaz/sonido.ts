/**
 * Sonidos sintéticos con Web Audio: sin ficheros ni licencias. El
 * `AudioContext` se crea de forma perezosa en el primer tono con el sonido
 * activo; desactivado no se construye ni se reproduce nada.
 */

export type EventoSonido =
  "ficha" | "maquina" | "victoria" | "derrota" | "empate" | "deshacer" | "recompensa";

interface ParametroAudio {
  value: number;
  setValueAtTime(valor: number, cuando: number): void;
  exponentialRampToValueAtTime(valor: number, cuando: number): void;
}

interface NodoAudio {
  connect(destino: unknown): unknown;
}

interface OsciladorAudio extends NodoAudio {
  type: string;
  frequency: ParametroAudio;
  start(cuando?: number): void;
  stop(cuando?: number): void;
}

interface GananciaAudio extends NodoAudio {
  gain: ParametroAudio;
}

/** Frontera mínima con Web Audio; el contexto real se adapta en el borde. */
export interface ContextoAudio {
  readonly currentTime: number;
  readonly destination: unknown;
  createOscillator(): OsciladorAudio;
  createGain(): GananciaAudio;
}

export type CreadorContextoAudio = () => ContextoAudio | null;

export interface ReproductorSonido {
  reproducir(evento: EventoSonido): void;
}

export interface OpcionesReproductor {
  /** Se consulta en cada tono: apagado no construye ni usa el contexto. */
  activo: () => boolean;
  crearContexto?: CreadorContextoAudio;
}

const DURACION_MAXIMA_SEGUNDOS = 0.8;

const crearContextoDelNavegador: CreadorContextoAudio = () => {
  if (typeof AudioContext !== "function") return null;
  try {
    return new AudioContext() as unknown as ContextoAudio;
  } catch {
    return null;
  }
};

interface Tono {
  readonly frecuencia: number;
  readonly inicio: number;
  readonly duracion: number;
  readonly volumen: number;
  readonly tipo?: OscillatorType;
}

function emitir(contexto: ContextoAudio, tono: Tono): void {
  const oscilador = contexto.createOscillator();
  const ganancia = contexto.createGain();
  oscilador.type = tono.tipo ?? "sine";
  oscilador.frequency.value = tono.frecuencia;
  ganancia.gain.setValueAtTime(0.0001, tono.inicio);
  ganancia.gain.exponentialRampToValueAtTime(tono.volumen, tono.inicio + 0.015);
  ganancia.gain.exponentialRampToValueAtTime(0.0001, tono.inicio + tono.duracion);
  oscilador.connect(ganancia);
  ganancia.connect(contexto.destination);
  oscilador.start(tono.inicio);
  oscilador.stop(tono.inicio + tono.duracion);
}

function tonosDe(evento: EventoSonido, ahora: number): readonly Tono[] {
  switch (evento) {
    case "ficha":
      return [
        { frecuencia: 196, inicio: ahora, duracion: 0.09, volumen: 0.16, tipo: "triangle" },
        { frecuencia: 392, inicio: ahora + 0.015, duracion: 0.07, volumen: 0.08 },
      ];
    case "maquina":
      return [
        { frecuencia: 155, inicio: ahora, duracion: 0.1, volumen: 0.15, tipo: "triangle" },
        { frecuencia: 311, inicio: ahora + 0.015, duracion: 0.08, volumen: 0.07 },
      ];
    case "victoria":
      return [
        ...[523.25, 659.25, 783.99, 1046.5].map((frecuencia, paso) => ({
          frecuencia,
          inicio: ahora + paso * 0.11,
          duracion: 0.22,
          volumen: 0.18,
        })),
        { frecuencia: 261.63, inicio: ahora + 0.33, duracion: 0.42, volumen: 0.1, tipo: "triangle" },
      ];
    case "recompensa":
      return [659.25, 783.99, 987.77].map((frecuencia, paso) => ({
        frecuencia,
        inicio: ahora + paso * 0.12,
        duracion: 0.32,
        volumen: 0.13,
        tipo: "triangle",
      }));
    case "derrota":
      return [392, 329.63, 261.63].map((frecuencia, paso) => ({
        frecuencia,
        inicio: ahora + paso * 0.14,
        duracion: 0.24,
        volumen: 0.16,
      }));
    case "empate":
      return [
        { frecuencia: 440, inicio: ahora, duracion: 0.16, volumen: 0.14 },
        { frecuencia: 440, inicio: ahora + 0.2, duracion: 0.2, volumen: 0.14 },
      ];
    case "deshacer":
      return [
        { frecuencia: 330, inicio: ahora, duracion: 0.08, volumen: 0.12 },
        { frecuencia: 247, inicio: ahora + 0.06, duracion: 0.1, volumen: 0.12 },
      ];
  }
}

/**
 * Crea un reproductor con estado de activación consultable. Cada reproductor
 * cachea su propio contexto, de modo que apagado antes del primer tono no
 * construye ninguno.
 */
export function crearReproductorSonido(opciones: OpcionesReproductor): ReproductorSonido {
  const crearContexto = opciones.crearContexto ?? crearContextoDelNavegador;
  let contexto: ContextoAudio | null | undefined;

  const obtenerContexto = (): ContextoAudio | null => {
    if (contexto === undefined) contexto = crearContexto();
    return contexto;
  };

  return {
    reproducir(evento) {
      if (!opciones.activo()) return;
      const actual = obtenerContexto();
      if (!actual) return;
      for (const tono of tonosDe(evento, actual.currentTime)) emitir(actual, tono);
    },
  };
}

/** Límite de duración documentado en las pruebas; los tonos son breves. */
export const MAXIMA_DURACION_TONO_SEGUNDOS = DURACION_MAXIMA_SEGUNDOS;
