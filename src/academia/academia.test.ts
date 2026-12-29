import { describe, expect, it } from "vitest";
import {
  celdaEn,
  columnasDisponibles,
  crearTablero,
  esTableroValido,
  estadoDelTablero,
  soltar,
  turnoDeTablero,
} from "../motor/index.ts";
import { LECCIONES } from "./contenidos.ts";
import {
  amenazasApiladas,
  columnasGanadoras,
  direccionesDeConexion,
  duenoDeLaUltimaFicha,
  huecosDe,
  JUGADOR_ACADEMIA,
  jugadasGanadoras,
  tableroDeSecuencia,
} from "./ejercicios.ts";

describe("Academia: posiciones y ejercicios", () => {
  for (const leccion of LECCIONES) {
    describe(`Lección ${leccion.numero}: ${leccion.titulo}`, () => {
      it("la demostración es legal y no gana antes de su último paso", () => {
        let tablero = tableroDeSecuencia(leccion.demostracion.inicial);
        expect(esTableroValido(tablero)).toBe(true);
        expect(estadoDelTablero(tablero).tipo).toBe("en_curso");
        leccion.demostracion.pasos.forEach((paso, indice) => {
          const jugada = soltar(tablero, paso.columna, turnoDeTablero(tablero, JUGADOR_ACADEMIA));
          expect(jugada, `paso ${indice + 1}`).not.toBeNull();
          tablero = jugada!.tablero;
          const ultimo = indice === leccion.demostracion.pasos.length - 1;
          if (!ultimo) expect(estadoDelTablero(tablero).tipo, `paso ${indice + 1}`).toBe("en_curso");
        });
      });

      it("el ejercicio nace en curso, con turno de la persona, y cada paso es legal", () => {
        let tablero = tableroDeSecuencia(leccion.ejercicio.inicial);
        expect(esTableroValido(tablero)).toBe(true);
        expect(estadoDelTablero(tablero).tipo).toBe("en_curso");
        expect(turnoDeTablero(tablero, JUGADOR_ACADEMIA)).toBe(JUGADOR_ACADEMIA);
        for (const paso of leccion.ejercicio.pasos) {
          const legales = columnasDisponibles(tablero);
          expect(legales).toContain(paso.solucion);
          expect([...paso.explicaciones.map((e) => e.columna)].sort()).toEqual([...legales].sort());
          const jugada = soltar(tablero, paso.solucion, JUGADOR_ACADEMIA);
          expect(jugada).not.toBeNull();
          tablero = jugada!.tablero;
          if (paso.respuestaRival !== null) {
            const respuesta = soltar(tablero, paso.respuestaRival, 2);
            expect(respuesta).not.toBeNull();
            tablero = respuesta!.tablero;
            expect(estadoDelTablero(tablero).tipo).toBe("en_curso");
          }
        }
      });
    });
  }

  it("en el centro solo la solución gana", () => {
    const leccion = LECCIONES[0]!;
    const inicial = tableroDeSecuencia(leccion.ejercicio.inicial);
    for (const columna of columnasDisponibles(inicial)) {
      const jugada = soltar(inicial, columna, JUGADOR_ACADEMIA)!;
      const gana = estadoDelTablero(jugada.tablero).tipo === "victoria";
      expect(gana, `columna ${columna + 1}`).toBe(columna === leccion.ejercicio.pasos[0]!.solucion);
    }
  });

  it("la doble amenaza crea dos victorias y el rival solo puede cerrar una", () => {
    const leccion = LECCIONES[1]!;
    const inicial = tableroDeSecuencia(leccion.ejercicio.inicial);
    const [paso1, paso2] = leccion.ejercicio.pasos as [
      NonNullable<(typeof leccion.ejercicio.pasos)[0]>,
      NonNullable<(typeof leccion.ejercicio.pasos)[1]>,
    ];
    for (const columna of columnasDisponibles(inicial)) {
      if (columna === paso1.solucion) continue;
      const tablero = soltar(inicial, columna, JUGADOR_ACADEMIA)!.tablero;
      expect(columnasGanadoras(tablero, JUGADOR_ACADEMIA).length, `columna ${columna + 1}`).toBeLessThan(2);
    }
    const trasAcierto = soltar(inicial, paso1.solucion, JUGADOR_ACADEMIA)!.tablero;
    expect(columnasGanadoras(trasAcierto, JUGADOR_ACADEMIA)).toHaveLength(2);
    const trasRival = soltar(trasAcierto, paso1.respuestaRival!, 2)!.tablero;
    expect(columnasGanadoras(trasRival, JUGADOR_ACADEMIA)).toEqual([paso2.solucion]);
  });

  it("la amenaza superpuesta: gana ahora en la base y, con la base bloqueada, gana encima", () => {
    const leccion = LECCIONES[2]!;
    const columna = leccion.ejercicio.pasos[0]!.solucion;
    const inicial = tableroDeSecuencia(leccion.ejercicio.inicial);
    expect(columnasGanadoras(inicial, JUGADOR_ACADEMIA)).toEqual([columna]);
    const primera = soltar(inicial, columna, JUGADOR_ACADEMIA)!;
    expect(primera.fila).toBe(0);
    expect(estadoDelTablero(primera.tablero)).toMatchObject({ tipo: "victoria", jugador: 1 });

    const conBloqueo = tableroDeSecuencia(leccion.demostracion.inicial);
    expect(celdaEn(conBloqueo, 0, columna)).toBe(2);
    const segunda = soltar(conBloqueo, columna, JUGADOR_ACADEMIA)!;
    expect(segunda.fila).toBe(1);
    expect(estadoDelTablero(segunda.tablero)).toMatchObject({ tipo: "victoria", jugador: 1 });
  });

  it("en el final, la columna impar con menos huecos reserva antes la última ficha", () => {
    const leccion = LECCIONES[3]!;
    const inicial = tableroDeSecuencia(leccion.ejercicio.inicial);
    expect(columnasDisponibles(inicial)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(huecosDe(inicial, 0)).toBe(3);
    expect(huecosDe(inicial, 1)).toBe(5);
    for (const columna of columnasDisponibles(inicial)) {
      const dueno = duenoDeLaUltimaFicha(inicial, columna, JUGADOR_ACADEMIA);
      const impar = huecosDe(inicial, columna) % 2 === 1;
      expect(dueno, `columna ${columna + 1}`).toBe(impar ? 1 : 2);
    }
    expect(huecosDe(inicial, 0)).toBeLessThan(huecosDe(inicial, 1));
  });

  it("las jugadas ganadoras devuelven la casilla de caída y la línea completa", () => {
    const leccion = LECCIONES[1]!;
    const inicial = tableroDeSecuencia(leccion.ejercicio.inicial);
    const trasCentro = soltar(inicial, leccion.ejercicio.pasos[0]!.solucion, JUGADOR_ACADEMIA)!;
    const amenazas = jugadasGanadoras(trasCentro.tablero, JUGADOR_ACADEMIA);
    expect(amenazas.map((jugada) => jugada.columna)).toEqual([0, 4]);
    for (const amenaza of amenazas) {
      expect(amenaza.fila).toBe(0);
      expect(amenaza.linea).toHaveLength(4);
      expect(amenaza.linea).toContainEqual({ fila: amenaza.fila, columna: amenaza.columna });
    }
    expect(columnasGanadoras(trasCentro.tablero, JUGADOR_ACADEMIA)).toEqual([0, 4]);
  });

  it("la paridad de una columna decide quién pone su última ficha", () => {
    const tablero = tableroDeSecuencia([0, 0, 1, 6]);
    expect(huecosDe(tablero, 0)).toBe(4);
    expect(duenoDeLaUltimaFicha(tablero, 0, 1)).toBe(2);
    expect(huecosDe(tablero, 1)).toBe(5);
    expect(duenoDeLaUltimaFicha(tablero, 1, 1)).toBe(1);
  });

  it("las amenazas superpuestas apilan una segunda victoria sobre la casilla bloqueada", () => {
    const superpuestas = tableroDeSecuencia(LECCIONES[2]!.ejercicio.inicial);
    expect(amenazasApiladas(superpuestas, JUGADOR_ACADEMIA)).toEqual([
      { columna: 3, fila: 0, filaApilada: 1 },
    ]);
    expect(amenazasApiladas(tableroDeSecuencia(LECCIONES[0]!.ejercicio.inicial), JUGADOR_ACADEMIA)).toEqual(
      [],
    );
    expect(amenazasApiladas(tableroDeSecuencia(LECCIONES[3]!.ejercicio.inicial), JUGADOR_ACADEMIA)).toEqual(
      [],
    );
  });

  it("no declara apilada una amenaza si el bloqueo rival gana antes en otra línea", () => {
    const tablero = tableroDeSecuencia([
      5, 0, 4, 6, 1, 5, 1, 6, 1, 0, 5, 3, 3, 1, 6, 0, 2, 5, 6, 6, 2, 6, 3, 3, 5, 5, 2, 2, 0, 2, 1, 4,
    ]);
    expect(
      jugadasGanadoras(tablero, JUGADOR_ACADEMIA).map((jugada) => [jugada.columna, jugada.fila]),
    ).toEqual([[4, 2]]);
    expect(amenazasApiladas(tablero, JUGADOR_ACADEMIA)).toEqual([]);
  });

  it("las direcciones de conexión cruzan la casilla y se detienen ante el rival", () => {
    const jugada = soltar(crearTablero(), 3, JUGADOR_ACADEMIA);
    if (!jugada) throw new Error("Jugada central ilegal");
    const lineas = direccionesDeConexion(jugada.tablero, 0, 3, JUGADOR_ACADEMIA);
    expect(lineas.map((linea) => linea.length)).toEqual([7, 6, 4, 4]);
    for (const linea of lineas) expect(linea).toContainEqual({ fila: 0, columna: 3 });

    const conRival = tableroDeSecuencia([3, 1]);
    const lineasConRival = direccionesDeConexion(conRival, 0, 3, JUGADOR_ACADEMIA);
    expect(lineasConRival[0]).toEqual([
      { fila: 0, columna: 2 },
      { fila: 0, columna: 3 },
      { fila: 0, columna: 4 },
      { fila: 0, columna: 5 },
      { fila: 0, columna: 6 },
    ]);
    expect(lineasConRival[0]).not.toContainEqual({ fila: 0, columna: 1 });
  });

  it("cada lección declara sus conceptos fundamentales", () => {
    for (const leccion of LECCIONES) {
      expect(leccion.conceptos.length).toBeGreaterThan(0);
      for (const concepto of leccion.conceptos) expect(concepto.trim().length).toBeGreaterThan(0);
    }
  });

  it("en la defensa solo la solución evita la victoria inmediata del rival", () => {
    const leccion = LECCIONES[4]!;
    const inicial = tableroDeSecuencia(leccion.ejercicio.inicial);
    const paso = leccion.ejercicio.pasos[0]!;
    expect(columnasGanadoras(inicial, JUGADOR_ACADEMIA)).toEqual([]);
    expect(columnasGanadoras(inicial, 2)).toEqual([paso.solucion]);
    for (const columna of columnasDisponibles(inicial)) {
      const tablero = soltar(inicial, columna, JUGADOR_ACADEMIA)!.tablero;
      const amenazas = columnasGanadoras(tablero, 2);
      if (columna === paso.solucion) expect(amenazas).toEqual([]);
      else expect(amenazas, `columna ${columna + 1}`).toContain(paso.solucion);
    }
  });

  it("en la iniciativa solo la solución crea una amenaza única y el bloqueo abre la victoria", () => {
    const leccion = LECCIONES[5]!;
    const inicial = tableroDeSecuencia(leccion.ejercicio.inicial);
    const [paso1, paso2] = leccion.ejercicio.pasos as [
      NonNullable<(typeof leccion.ejercicio.pasos)[0]>,
      NonNullable<(typeof leccion.ejercicio.pasos)[1]>,
    ];
    expect(columnasGanadoras(inicial, JUGADOR_ACADEMIA)).toEqual([]);
    expect(columnasGanadoras(inicial, 2)).toEqual([]);
    for (const columna of columnasDisponibles(inicial)) {
      const tablero = soltar(inicial, columna, JUGADOR_ACADEMIA)!.tablero;
      const amenazas = columnasGanadoras(tablero, JUGADOR_ACADEMIA);
      if (columna === paso1.solucion) expect(amenazas).toEqual([paso1.solucion]);
      else expect(amenazas, `columna ${columna + 1}`).toEqual([]);
    }
    const trasAcierto = soltar(inicial, paso1.solucion, JUGADOR_ACADEMIA)!.tablero;
    const trasBloqueo = soltar(trasAcierto, paso1.respuestaRival!, 2)!.tablero;
    for (const columna of columnasDisponibles(trasBloqueo)) {
      const tablero = soltar(trasBloqueo, columna, JUGADOR_ACADEMIA)!.tablero;
      const gana = estadoDelTablero(tablero).tipo === "victoria";
      expect(gana, `columna ${columna + 1}`).toBe(columna === paso2.solucion);
    }
  });

  it("en el final solo la columna de la diagonal gana y la otra deja el tablero abierto", () => {
    const leccion = LECCIONES[6]!;
    const inicial = tableroDeSecuencia(leccion.ejercicio.inicial);
    const paso = leccion.ejercicio.pasos[0]!;
    expect([...columnasDisponibles(inicial)].sort((a, b) => a - b)).toEqual([0, 4]);
    expect(columnasGanadoras(inicial, JUGADOR_ACADEMIA)).toEqual([paso.solucion]);
    for (const columna of columnasDisponibles(inicial)) {
      const tablero = soltar(inicial, columna, JUGADOR_ACADEMIA)!.tablero;
      const estado = estadoDelTablero(tablero).tipo;
      if (columna === paso.solucion) expect(estado).toBe("victoria");
      else expect(estado).toBe("en_curso");
    }
  });

  it("en el análisis el primer paso bloquea la vertical y el segundo remata la diagonal", () => {
    const leccion = LECCIONES[7]!;
    const inicial = tableroDeSecuencia(leccion.ejercicio.inicial);
    const [paso1, paso2] = leccion.ejercicio.pasos as [
      NonNullable<(typeof leccion.ejercicio.pasos)[0]>,
      NonNullable<(typeof leccion.ejercicio.pasos)[1]>,
    ];
    expect(columnasGanadoras(inicial, 2)).toEqual([paso1.solucion]);
    for (const columna of columnasDisponibles(inicial)) {
      const tablero = soltar(inicial, columna, JUGADOR_ACADEMIA)!.tablero;
      const amenazas = columnasGanadoras(tablero, 2);
      if (columna === paso1.solucion) expect(amenazas).toEqual([]);
      else expect(amenazas, `columna ${columna + 1}`).toContain(paso1.solucion);
    }
    const trasBloqueo = soltar(inicial, paso1.solucion, JUGADOR_ACADEMIA)!.tablero;
    const trasRival = soltar(trasBloqueo, paso1.respuestaRival!, 2)!.tablero;
    expect(columnasGanadoras(trasRival, JUGADOR_ACADEMIA)).toEqual([paso2.solucion]);
  });
});
