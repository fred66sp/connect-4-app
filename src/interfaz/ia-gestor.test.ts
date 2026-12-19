/**
 * Pruebas del gestor de la IA: respuestas emparejadas por identidad, descarte
 * de respuestas viejas y cancelación con terminación de la fuente.
 */

import { describe, expect, it, vi } from "vitest";
import { reactive } from "vue";
import { crearTablero } from "../motor/index.ts";
import { crearGestorIa, type FuenteIa, type PeticionIa, type RespuestaIa } from "./ia-gestor.ts";

function fuenteFalsa(): FuenteIa & {
  peticiones: PeticionIa[];
  terminada: boolean;
  responder: (r: RespuestaIa) => void;
} {
  const fuente = {
    peticiones: [] as PeticionIa[],
    terminada: false,
    onmessage: null as ((evento: { data: RespuestaIa }) => void) | null,
    postMessage(peticion: PeticionIa) {
      fuente.peticiones.push(peticion);
    },
    terminate() {
      fuente.terminada = true;
    },
    responder(respuesta: RespuestaIa) {
      fuente.onmessage?.({ data: respuesta });
    },
  };
  return fuente;
}

describe("gestor de la IA", () => {
  it("resuelve solo con la respuesta de la petición vigente", async () => {
    const fuente = fuenteFalsa();
    const gestor = crearGestorIa(() => fuente);
    const primera = gestor.pedir(crearTablero(), 1, "normal");
    expect(fuente.peticiones[0]?.id).toBe(1);
    fuente.responder({ id: 1, columna: 3 });
    await expect(primera).resolves.toBe(3);
  });

  it("una petición nueva cancela la anterior y descarta su respuesta tardía", async () => {
    const fuentes: ReturnType<typeof fuenteFalsa>[] = [];
    const gestor = crearGestorIa(() => {
      const fuente = fuenteFalsa();
      fuentes.push(fuente);
      return fuente;
    });
    const primera = gestor.pedir(crearTablero(), 1, "normal");
    const vieja = fuentes[0];
    const segunda = gestor.pedir(crearTablero(), 2, "experto");
    expect(vieja?.terminada).toBe(true);
    await expect(primera).resolves.toBeNull();
    // Respuesta tardía de la fuente vieja: se ignora.
    vieja?.responder({ id: 1, columna: 0 });
    const nueva = fuentes[1];
    expect(nueva?.peticiones[0]?.id).toBe(2);
    nueva?.responder({ id: 2, columna: 5 });
    await expect(segunda).resolves.toBe(5);
  });

  it("cancelar termina la fuente y resuelve sin movimiento", async () => {
    const fuente = fuenteFalsa();
    const gestor = crearGestorIa(() => fuente);
    const pendiente = gestor.pedir(crearTablero(), 1, "experto");
    gestor.cancelar();
    await expect(pendiente).resolves.toBeNull();
    expect(fuente.terminada).toBe(true);
  });

  it("envía una copia plana clonable aunque el tablero sea reactivo", async () => {
    const fuente = fuenteFalsa();
    const gestor = crearGestorIa(() => fuente);
    const tablero = reactive(crearTablero());
    const pendiente = gestor.pedir(tablero, 1, "normal");
    const enviado = fuente.peticiones[0];
    expect(enviado).toBeDefined();
    expect(() => structuredClone(enviado)).not.toThrow();
    fuente.responder({ id: 1, columna: 3 });
    await expect(pendiente).resolves.toBe(3);
  });

  it("sin fuente disponible devuelve null sin romper", async () => {
    const terminar = vi.fn();
    const gestor = crearGestorIa(() => null);
    await expect(gestor.pedir(crearTablero(), 1, "normal")).resolves.toBeNull();
    expect(terminar).not.toHaveBeenCalled();
  });
});
