/** Web Worker de la IA: recibe una posición, busca en segundo plano y responde. */
import { buscarMovimiento } from "../ia/index.ts";
import type { PeticionIa, RespuestaIa } from "./ia-gestor.ts";

const alcance = self as unknown as {
  onmessage: ((evento: { data: PeticionIa }) => void) | null;
  postMessage(mensaje: RespuestaIa): void;
};

alcance.onmessage = (evento) => {
  const { id, tablero, jugador, nivel } = evento.data;
  const { columna } = buscarMovimiento(tablero, jugador, nivel);
  alcance.postMessage({ id, columna });
};
