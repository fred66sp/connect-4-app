<script lang="ts">
/**
 * Academia de Estrategia: índice de lecciones y área de aprendizaje.
 * El contenido vive en src/academia y las reglas en el motor; este componente
 * solo orquesta el estado de la demostración y del ejercicio.
 */
import { defineComponent, nextTick, type PropType } from "vue";
import {
  amenazasApiladas,
  direccionesDeConexion,
  JUGADOR_ACADEMIA,
  jugadasGanadoras,
  LECCIONES,
  type Leccion,
  type PasoEjercicio,
  tableroDeSecuencia,
} from "../academia/index.ts";
import type { Movimiento } from "../dominio/index.ts";
import {
  alturaColumna,
  celdaEn,
  crearTablero,
  estadoDelTablero,
  FILAS,
  type Jugador,
  otroJugador,
  type Posicion,
  soltar,
  type Tablero,
  turnoDeTablero,
} from "../motor/index.ts";
import Icono from "./Icono.vue";
import { rutaPublica } from "./rutas.ts";
import TableroConnect, {
  type CeldaGuia,
  type ColumnaGuia,
  type GuiaTablero,
  type LineaGuia,
} from "./TableroConnect.vue";
import { type ClaveTexto, t } from "./textos.ts";

type TipoMensaje = "info" | "acierto" | "error" | "pista";
type Fase = "demostracion" | "practica";

const PORTADAS: Record<string, string> = {
  centro: rutaPublica("/art/academia-libro-centro-original.webp"),
  "doble-amenaza": rutaPublica("/art/academia-libro-doble-amenaza-original.webp"),
  "amenazas-superpuestas": rutaPublica("/art/academia-libro-amenazas-superpuestas-original.webp"),
  paridad: rutaPublica("/art/academia-libro-paridad-original.webp"),
  defensa: rutaPublica("/art/academia-libro-defensa-original.webp"),
  iniciativa: rutaPublica("/art/academia-libro-iniciativa-original.webp"),
  finales: rutaPublica("/art/academia-libro-finales-original.webp"),
  analisis: rutaPublica("/art/academia-libro-analisis-original.webp"),
};

const CAPITULARES: Readonly<Record<string, string>> = {
  a: rutaPublica("/art/capitular-a-original.webp"),
  e: rutaPublica("/art/capitular-e-original.webp"),
  n: rutaPublica("/art/capitular-n-original.webp"),
  t: rutaPublica("/art/capitular-t-original.webp"),
  u: rutaPublica("/art/capitular-u-original.webp"),
};

function movimiento(columna: number, fila: number, jugador: Jugador): Movimiento {
  return { columna, fila, jugador };
}

export default defineComponent({
  name: "AcademiaEstrategia",
  components: { Icono, TableroConnect },
  props: {
    leccionInicial: { type: String as PropType<string | null>, default: null },
  },
  emits: {
    practicar: () => true,
  },
  data() {
    return {
      leccionActiva: null as string | null,
      fase: "demostracion" as Fase,
      // Demostración
      demoTablero: crearTablero(),
      demoPaso: 0,
      demoUltima: null as Movimiento | null,
      demoLinea: null as readonly Posicion[] | null,
      demoTexto: "",
      // Ejercicio
      pasoActual: 0,
      tablero: crearTablero(),
      turno: JUGADOR_ACADEMIA as Jugador,
      seleccion: null as number | null,
      tableroAnterior: null as Tablero | null,
      ultima: null as Movimiento | null,
      linea: null as readonly Posicion[] | null,
      mensaje: "",
      tipoMensaje: "info" as TipoMensaje,
      pistaVisible: false,
      resuelto: false,
    };
  },
  computed: {
    lecciones(): readonly Leccion[] {
      return LECCIONES;
    },
    leccion(): Leccion | null {
      return LECCIONES.find((leccion) => leccion.id === this.leccionActiva) ?? null;
    },
    capitularPrimera(): string | null {
      const parrafo = this.leccion?.explicacion[0];
      return parrafo === undefined ? null : this.capitularDe(parrafo);
    },
    indiceLeccion(): number {
      return LECCIONES.findIndex((leccion) => leccion.id === this.leccionActiva);
    },
    paso(): PasoEjercicio | null {
      return this.leccion?.ejercicio.pasos[this.pasoActual] ?? null;
    },
    totalPasos(): number {
      return this.leccion?.ejercicio.pasos.length ?? 0;
    },
    demoTotal(): number {
      return this.leccion?.demostracion.pasos.length ?? 0;
    },
    demoCompleta(): boolean {
      return this.demoPaso >= this.demoTotal;
    },
    hayAnterior(): boolean {
      return this.indiceLeccion > 0;
    },
    haySiguiente(): boolean {
      return this.indiceLeccion >= 0 && this.indiceLeccion < LECCIONES.length - 1;
    },
    etiquetaMensaje(): ClaveTexto {
      if (this.tipoMensaje === "acierto") return "academia.etiquetaAcierto";
      if (this.tipoMensaje === "error") return "academia.etiquetaError";
      if (this.tipoMensaje === "pista") return "academia.etiquetaPista";
      return "academia.etiquetaInfo";
    },
    tableroActivo(): Tablero {
      return this.fase === "demostracion" ? this.demoTablero : this.tablero;
    },
    turnoActivo(): Jugador {
      return this.fase === "demostracion" ? turnoDeTablero(this.demoTablero, JUGADOR_ACADEMIA) : this.turno;
    },
    lineaActiva(): readonly Posicion[] | null {
      return this.fase === "demostracion" ? this.demoLinea : this.linea;
    },
    ultimaActiva(): Movimiento | null {
      return this.fase === "demostracion" ? this.demoUltima : this.ultima;
    },
    deshabilitadoActivo(): boolean {
      return this.fase === "demostracion" || this.resuelto;
    },
    guiaDemo(): GuiaTablero {
      const leccion = this.leccion;
      if (!leccion) return {};
      const numerarFilas = leccion.id === "paridad";
      if (this.demoCompleta) return { numerarFilas };
      const columnas: ColumnaGuia[] = [];
      const celdas: CeldaGuia[] = [];
      const lineas: LineaGuia[] = [];
      if (leccion.id === "centro") {
        for (const columna of [2, 3, 4]) columnas.push({ columna, tipo: "central" });
      }
      this.anadirAmenazas(this.demoTablero, JUGADOR_ACADEMIA, celdas, lineas);
      if (leccion.id === "amenazas-superpuestas") {
        this.anadirApiladas(this.demoTablero, celdas, lineas);
      }
      if (leccion.id === "centro" && this.demoUltima && this.demoUltima.jugador === JUGADOR_ACADEMIA) {
        for (const direccion of direccionesDeConexion(
          this.demoTablero,
          this.demoUltima.fila,
          this.demoUltima.columna,
          JUGADOR_ACADEMIA,
        )) {
          lineas.push({ casillas: direccion, tipo: "direccion" });
        }
      }
      const paso = leccion.demostracion.pasos[this.demoPaso];
      if (paso) {
        const turno = turnoDeTablero(this.demoTablero, JUGADOR_ACADEMIA);
        const tipo = turno === JUGADOR_ACADEMIA ? "recomendada" : "estudio";
        columnas.push({ columna: paso.columna, tipo });
        const fila = alturaColumna(this.demoTablero, paso.columna);
        if (
          (leccion.id === "paridad" || turno === JUGADOR_ACADEMIA) &&
          fila < FILAS &&
          !celdas.some((celda) => celda.fila === fila && celda.columna === paso.columna)
        ) {
          celdas.push({ fila, columna: paso.columna, tipo: "objetivo" });
        }
      }
      return { columnas, celdas, lineas, numerarFilas };
    },
    guiaPractica(): GuiaTablero {
      const leccion = this.leccion;
      const numerarFilas = leccion?.id === "paridad";
      const paso = this.paso;
      if (!leccion || !paso || !this.pistaVisible || this.resuelto) return { numerarFilas };
      const columnas: ColumnaGuia[] = [{ columna: paso.solucion, tipo: "recomendada" }];
      const celdas: CeldaGuia[] = [];
      const lineas: LineaGuia[] = [];
      const tablero = this.tableroAnterior ?? this.tablero;
      this.anadirAmenazas(tablero, JUGADOR_ACADEMIA, celdas, lineas);
      if (leccion.id === "amenazas-superpuestas") {
        this.anadirApiladas(tablero, celdas, lineas);
      }
      const filaCaida = alturaColumna(tablero, paso.solucion);
      if (!celdas.some((celda) => celda.fila === filaCaida && celda.columna === paso.solucion)) {
        celdas.push({ fila: filaCaida, columna: paso.solucion, tipo: "objetivo" });
      }
      return { columnas, celdas, lineas, numerarFilas };
    },
    guiaActiva(): GuiaTablero {
      return this.fase === "demostracion" ? this.guiaDemo : this.guiaPractica;
    },
  },
  created() {
    if (this.leccionInicial && LECCIONES.some((leccion) => leccion.id === this.leccionInicial)) {
      this.abrirLeccion(this.leccionInicial);
    }
  },
  methods: {
    texto(clave: ClaveTexto, valores?: Record<string, string | number>): string {
      return t(clave, valores);
    },
    portadaDe(id: string): string {
      return PORTADAS[id] ?? "";
    },
    tienePortada(id: string): boolean {
      return Boolean(PORTADAS[id]);
    },
    anadirAmenazas(tablero: Tablero, jugador: Jugador, celdas: CeldaGuia[], lineas: LineaGuia[]): void {
      const jugadas = jugadasGanadoras(tablero, jugador);
      jugadas.forEach((jugada, indice) => {
        const tipo = jugadas.length > 1 ? "amenaza" : "objetivo";
        celdas.push(
          jugadas.length > 1
            ? { fila: jugada.fila, columna: jugada.columna, tipo, orden: indice + 1 }
            : { fila: jugada.fila, columna: jugada.columna, tipo },
        );
        lineas.push({
          casillas: jugada.linea,
          tipo: jugadas.length > 1 ? "amenaza" : "potencial",
        });
        if (jugada.fila > 0 && celdaEn(tablero, jugada.fila - 1, jugada.columna) !== 0) {
          celdas.push({ fila: jugada.fila - 1, columna: jugada.columna, tipo: "apoyo" });
        }
      });
    },
    anadirApiladas(tablero: Tablero, celdas: CeldaGuia[], lineas: LineaGuia[]): void {
      for (const amenaza of amenazasApiladas(tablero, JUGADOR_ACADEMIA)) {
        celdas.push({ fila: amenaza.filaApilada, columna: amenaza.columna, tipo: "apilada" });
        lineas.push({
          casillas: [
            { fila: amenaza.fila, columna: amenaza.columna },
            { fila: amenaza.filaApilada, columna: amenaza.columna },
          ],
          tipo: "vertical",
        });
      }
    },
    capitularDe(parrafo: string): string | null {
      const inicial = parrafo.trimStart().charAt(0).toLowerCase();
      return CAPITULARES[inicial] ?? null;
    },
    abrirLeccion(id: string): void {
      this.leccionActiva = id;
      this.fase = "demostracion";
      this.iniciarLeccion();
    },
    volverAlIndice(): void {
      this.leccionActiva = null;
    },
    cambiarFase(fase: Fase): void {
      this.fase = fase;
    },
    alPulsarFase(evento: KeyboardEvent): void {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(evento.key)) return;
      evento.preventDefault();
      let destino: Fase = this.fase;
      if (evento.key === "Home") destino = "demostracion";
      else if (evento.key === "End") destino = "practica";
      else if (evento.key === "ArrowRight") {
        destino = this.fase === "demostracion" ? "practica" : "demostracion";
      } else if (evento.key === "ArrowLeft") {
        destino = this.fase === "practica" ? "demostracion" : "practica";
      }
      this.fase = destino;
      const ref = destino === "demostracion" ? this.$refs.tabDemostracion : this.$refs.tabPractica;
      (ref as HTMLButtonElement | undefined)?.focus();
    },
    practicarLoAprendido(): void {
      this.fase = "practica";
      void nextTick(() => {
        (this.$refs.tabPractica as HTMLButtonElement | undefined)?.focus();
      });
    },
    iniciarLeccion(): void {
      this.iniciarDemo();
      this.iniciarEjercicio();
    },
    // --- Demostración ---
    iniciarDemo(): void {
      this.irAPasoDemo(0);
    },
    irAPasoDemo(paso: number): void {
      const leccion = this.leccion;
      if (!leccion) return;
      const total = leccion.demostracion.pasos.length;
      const destino = Math.max(0, Math.min(total, Math.trunc(paso)));
      let tablero = tableroDeSecuencia(leccion.demostracion.inicial);
      let ultima: Movimiento | null = null;
      let linea: readonly Posicion[] | null = null;
      let aplicados = 0;
      for (let indice = 0; indice < destino; indice += 1) {
        const pasoDemo = leccion.demostracion.pasos[indice];
        if (!pasoDemo) break;
        const jugada = soltar(tablero, pasoDemo.columna, turnoDeTablero(tablero, JUGADOR_ACADEMIA));
        if (!jugada) break;
        tablero = jugada.tablero;
        ultima = movimiento(jugada.columna, jugada.fila, jugada.jugador);
        const estado = estadoDelTablero(tablero);
        linea = estado.tipo === "victoria" ? estado.linea : null;
        aplicados += 1;
      }
      this.demoTablero = tablero;
      this.demoPaso = aplicados;
      this.demoUltima = ultima;
      this.demoLinea = linea;
      this.demoTexto =
        aplicados === 0
          ? this.texto("academia.demoInicio")
          : (leccion.demostracion.pasos[aplicados - 1]?.texto ?? this.texto("academia.demoInicio"));
    },
    avanzarDemo(): void {
      if (this.demoCompleta) {
        this.practicarLoAprendido();
        return;
      }
      this.irAPasoDemo(this.demoPaso + 1);
    },
    retrocederDemo(): void {
      this.irAPasoDemo(this.demoPaso - 1);
    },
    reiniciarDemo(): void {
      this.irAPasoDemo(0);
    },
    // --- Ejercicio ---
    iniciarEjercicio(): void {
      const leccion = this.leccion;
      if (!leccion) return;
      this.pasoActual = 0;
      this.tablero = tableroDeSecuencia(leccion.ejercicio.inicial);
      this.turno = turnoDeTablero(this.tablero, JUGADOR_ACADEMIA);
      this.seleccion = null;
      this.tableroAnterior = null;
      this.ultima = null;
      this.linea = null;
      this.mensaje = this.texto("academia.eligeColumna");
      this.tipoMensaje = "info";
      this.pistaVisible = false;
      this.resuelto = false;
    },
    jugarColumna(columna: number): void {
      if (this.fase !== "practica" || this.resuelto || this.seleccion !== null || !this.paso) return;
      const jugada = soltar(this.tablero, columna, JUGADOR_ACADEMIA);
      if (!jugada) {
        this.mensaje = this.texto("academia.columnaLlena", { n: columna + 1 });
        this.tipoMensaje = "error";
        return;
      }
      this.tableroAnterior = this.tablero;
      this.tablero = jugada.tablero;
      this.ultima = movimiento(jugada.columna, jugada.fila, jugada.jugador);
      this.seleccion = columna;
      this.mensaje = this.texto("academia.columnaElegida", { n: columna + 1 });
      this.tipoMensaje = "info";
    },
    deshacerSeleccion(): void {
      if (this.tableroAnterior) this.tablero = this.tableroAnterior;
      this.tableroAnterior = null;
      this.seleccion = null;
      this.ultima = null;
    },
    comprobar(): void {
      const paso = this.paso;
      if (!paso) return;
      if (this.seleccion === null) {
        this.mensaje = this.texto("academia.eligeColumna");
        this.tipoMensaje = "info";
        return;
      }
      if (this.seleccion === paso.solucion) {
        this.acertar(paso, false);
        return;
      }
      const explicacion =
        paso.explicaciones.find((explicacionColumna) => explicacionColumna.columna === this.seleccion)
          ?.texto ?? "";
      this.deshacerSeleccion();
      this.mensaje = explicacion;
      this.tipoMensaje = "error";
    },
    acertar(paso: PasoEjercicio, porSolucion: boolean): void {
      const estado = estadoDelTablero(this.tablero);
      this.linea = paso.lineaGanadora && estado.tipo === "victoria" ? estado.linea : null;
      let texto = paso.textoAcierto;
      if (paso.respuestaRival !== null) {
        const respuesta = soltar(this.tablero, paso.respuestaRival, otroJugador(JUGADOR_ACADEMIA));
        if (respuesta) {
          this.tablero = respuesta.tablero;
          this.ultima = movimiento(respuesta.columna, respuesta.fila, respuesta.jugador);
          this.turno = turnoDeTablero(this.tablero, JUGADOR_ACADEMIA);
          if (paso.textoRival) texto = `${texto} ${paso.textoRival}`;
        }
      }
      this.mensaje = porSolucion
        ? this.texto("academia.solucionMostrada", { n: paso.solucion + 1, texto })
        : texto;
      this.tipoMensaje = "acierto";
      this.seleccion = null;
      this.tableroAnterior = null;
      this.pistaVisible = false;
      if (this.pasoActual >= this.totalPasos - 1) {
        this.resuelto = true;
        this.mensaje = `${this.mensaje} ${this.texto("academia.completada")}`;
      } else {
        this.pasoActual += 1;
      }
    },
    pedirPista(): void {
      const paso = this.paso;
      if (!paso || this.resuelto) return;
      this.pistaVisible = true;
      this.mensaje = paso.pista;
      this.tipoMensaje = "pista";
    },
    verSolucion(): void {
      const paso = this.paso;
      if (!paso || this.resuelto) return;
      if (this.seleccion !== null) this.deshacerSeleccion();
      const jugada = soltar(this.tablero, paso.solucion, JUGADOR_ACADEMIA);
      if (!jugada) return;
      this.tablero = jugada.tablero;
      this.ultima = movimiento(jugada.columna, jugada.fila, jugada.jugador);
      this.seleccion = paso.solucion;
      this.acertar(paso, true);
    },
    reiniciarEjercicio(): void {
      this.iniciarEjercicio();
    },
    // --- Navegación entre lecciones ---
    leccionAnterior(): void {
      const anterior = LECCIONES[this.indiceLeccion - 1];
      if (anterior) this.abrirLeccion(anterior.id);
    },
    leccionSiguiente(): void {
      const siguiente = LECCIONES[this.indiceLeccion + 1];
      if (siguiente) this.abrirLeccion(siguiente.id);
    },
    practicar(): void {
      this.$emit("practicar");
    },
  },
});
</script>

<template>
  <section
    class="vista academia escena escena-academia"
    :class="leccion ? `academia-tratado-${leccion.id}` : null"
    :aria-labelledby="leccion ? 'titulo-leccion' : 'titulo-academia'"
  >
    <template v-if="!leccion">
      <header class="academia-presentacion">
        <Icono nombre="academia" class="academia-presentacion-icono" />
        <p class="etiqueta">{{ texto("academia.capitulo") }}</p>
        <h1 id="titulo-academia">{{ texto("academia.titulo") }}</h1>
        <p class="academia-subtitulo">{{ texto("academia.subtitulo") }}</p>
        <p class="academia-introduccion">{{ texto("academia.introduccion") }}</p>
      </header>

      <section class="academia-indice" aria-labelledby="titulo-indice">
        <div class="academia-indice-cabecera">
          <h2 id="titulo-indice" class="titulo-seccion">{{ texto("academia.indice") }}</h2>
          <p class="academia-indice-desc">{{ texto("academia.indiceDesc") }}</p>
        </div>
        <ul class="academia-catalogo">
          <li v-for="entrada in lecciones" :key="entrada.id" class="academia-volumen">
            <button
              type="button"
              class="libro"
              :class="`libro-${entrada.id}`"
              :aria-label="texto('academia.abrir', { numero: entrada.numero, titulo: entrada.titulo })"
              @click="abrirLeccion(entrada.id)"
            >
              <span class="libro-portada">
                <img
                  v-if="tienePortada(entrada.id)"
                  class="libro-imagen"
                  :src="portadaDe(entrada.id)"
                  alt=""
                  width="600"
                  height="800"
                  draggable="false"
                >
                <span v-else class="libro-imagen libro-imagen-provisional" aria-hidden="true">{{
                  entrada.numero
                }}</span>
              </span>
              <span class="libro-cartela">
                <span class="libro-numero" aria-hidden="true">{{ entrada.numero }}</span>
                <span class="libro-textos">
                  <span class="libro-titulo">{{ entrada.titulo }}</span>
                  <span class="libro-resumen">{{ entrada.resumen }}</span>
                </span>
                <span class="libro-accion">
                  {{ texto("academia.abrirLeccion") }}
                  <Icono nombre="flecha" class="libro-flecha" />
                </span>
              </span>
            </button>
          </li>
        </ul>
      </section>

      <section class="academia-practica academia-panel panel pergamino" aria-labelledby="titulo-practicar">
        <div>
          <h2 id="titulo-practicar" class="titulo-seccion">{{ texto("academia.practicar") }}</h2>
          <p>{{ texto("academia.practicarDesc") }}</p>
        </div>
        <button class="boton primario" type="button" @click="practicar">
          <Icono nombre="jugar" />
          {{ texto("academia.irAPreparar") }}
        </button>
      </section>
    </template>

    <template v-else>
      <div class="academia-leccion">
        <header class="academia-leccion-cabecera">
          <span class="academia-leccion-portada">
            <img
              v-if="tienePortada(leccion.id)"
              class="academia-leccion-portada-imagen"
              :src="portadaDe(leccion.id)"
              alt=""
              width="600"
              height="800"
              draggable="false"
            >
            <span
              v-else
              class="academia-leccion-portada-imagen academia-portada-provisional"
              aria-hidden="true"
              >{{
                leccion.numero
              }}</span
            >
          </span>
          <div class="academia-leccion-identidad">
            <p class="etiqueta academia-leccion-sello">
              <span>{{ texto("academia.identidad") }}</span>
              <span class="academia-leccion-numero">{{
                texto("academia.leccion", { numero: leccion.numero })
              }}</span>
            </p>
            <h1 id="titulo-leccion" class="academia-titulo-leccion">{{ leccion.titulo }}</h1>
            <p class="academia-contexto">{{ leccion.resumen }}</p>
          </div>
          <button class="boton secundario academia-indice-acceso" type="button" @click="volverAlIndice">
            <Icono nombre="academia" />
            {{ texto("academia.volver") }}
          </button>
        </header>

        <article class="academia-lectura academia-panel panel pergamino">
          <header class="academia-ficha-cabecera">
            <p class="etiqueta academia-ficha-etiqueta">{{ texto("academia.ficha") }}</p>
            <ul class="academia-conceptos" :aria-label="texto('academia.conceptos')">
              <li v-for="concepto in leccion.conceptos" :key="concepto" class="academia-concepto">
                {{ concepto }}
              </li>
            </ul>
          </header>
          <span class="academia-filete" aria-hidden="true"></span>
          <div class="academia-prosa">
            <p
              v-for="(parrafo, indice) in leccion.explicacion"
              :key="indice"
              :class="{ 'parrafo-capitular': indice === 0 && capitularPrimera !== null }"
            >
              <template v-if="indice === 0 && capitularPrimera !== null">
                <span class="sr-only">{{ parrafo }}</span>
                <img
                  class="capitular"
                  :src="capitularPrimera"
                  alt=""
                  aria-hidden="true"
                  width="256"
                  height="256"
                  decoding="async"
                  draggable="false"
                ><span aria-hidden="true" v-text="parrafo.slice(1)"></span>
              </template>
              <template v-else>{{ parrafo }}</template>
            </p>
          </div>
          <blockquote class="academia-principio">
            <span class="academia-principio-etiqueta">{{ texto("academia.principio") }}</span>
            <p>{{ leccion.principio }}</p>
          </blockquote>
        </article>

        <section class="academia-taller academia-panel panel pergamino" aria-label="Demostración y práctica">
          <div class="academia-fases" role="tablist" aria-label="Fases de la lección">
            <button
              id="tab-demostracion"
              ref="tabDemostracion"
              type="button"
              role="tab"
              class="academia-fase"
              :class="{ activa: fase === 'demostracion' }"
              :aria-selected="fase === 'demostracion'"
              aria-controls="panel-demostracion"
              :tabindex="fase === 'demostracion' ? 0 : -1"
              @click="cambiarFase('demostracion')"
              @keydown="alPulsarFase($event)"
            >
              <span class="academia-fase-numero" aria-hidden="true">I</span>
              {{ texto("academia.faseDemostracion") }}
            </button>
            <button
              id="tab-practica"
              ref="tabPractica"
              type="button"
              role="tab"
              class="academia-fase"
              :class="{ activa: fase === 'practica' }"
              :aria-selected="fase === 'practica'"
              aria-controls="panel-practica"
              :tabindex="fase === 'practica' ? 0 : -1"
              @click="cambiarFase('practica')"
              @keydown="alPulsarFase($event)"
            >
              <span class="academia-fase-numero" aria-hidden="true">II</span>
              {{ texto("academia.fasePractica") }}
            </button>
          </div>

          <div class="academia-tablero">
            <TableroConnect
              :tablero="tableroActivo"
              :turno="turnoActivo"
              :linea="lineaActiva"
              :ultima="ultimaActiva"
              :animar="true"
              :deshabilitado="deshabilitadoActivo"
              :guia="guiaActiva"
              @jugar="jugarColumna"
            />
          </div>

          <div
            v-if="fase === 'demostracion'"
            :key="fase"
            id="panel-demostracion"
            role="tabpanel"
            aria-labelledby="tab-demostracion"
            class="academia-fase-contenido"
          >
            <div class="academia-fase-cabecera">
              <h2 class="titulo-seccion">{{ texto("academia.demostracion") }}</h2>
              <span class="academia-paso">
                {{
                  demoPaso > 0
                    ? texto("academia.paso", { n: demoPaso, total: demoTotal })
                    : texto("academia.demoPasos", { total: demoTotal })
                }}
              </span>
            </div>
            <fieldset class="academia-demo-indicador" :aria-label="texto('academia.demoPasosIndicador')">
              <button
                v-for="n in demoTotal"
                :key="n"
                type="button"
                class="academia-demo-segmento"
                :class="{ completo: n <= demoPaso, actual: n === demoPaso }"
                :aria-current="n === demoPaso ? 'step' : undefined"
                :aria-label="texto('academia.verPaso', { n, total: demoTotal })"
                @click="irAPasoDemo(n)"
              >
                <span aria-hidden="true">{{ n }}</span>
              </button>
            </fieldset>
            <p class="academia-demo-texto" role="status" aria-live="polite">{{ demoTexto }}</p>
            <div class="academia-demo-pie">
              <button
                class="boton secundario academia-demo-anterior"
                type="button"
                :disabled="demoPaso === 0"
                @click="retrocederDemo"
              >
                {{ texto("academia.pasoAnterior") }}
              </button>
              <button class="boton primario academia-demo-siguiente" type="button" @click="avanzarDemo">
                {{ demoCompleta ? texto("academia.practicarLoAprendido") : texto("academia.siguientePaso") }}
              </button>
              <button
                class="boton fantasma academia-demo-reiniciar"
                type="button"
                :disabled="demoPaso === 0"
                @click="reiniciarDemo"
              >
                {{ texto("academia.reiniciar") }}
              </button>
            </div>
            <p v-if="demoCompleta" class="academia-demo-cierre">{{ leccion.demostracion.cierre }}</p>
          </div>

          <div
            v-else
            :key="fase"
            id="panel-practica"
            role="tabpanel"
            aria-labelledby="tab-practica"
            class="academia-fase-contenido"
          >
            <div class="academia-ejercicio-cabecera">
              <h2 class="titulo-seccion">{{ paso?.enunciado }}</h2>
              <span class="academia-paso">
                {{ texto("academia.ejercicio", { n: pasoActual + 1, total: totalPasos }) }}
              </span>
            </div>
            <p
              class="academia-mensaje"
              :class="`academia-mensaje-${tipoMensaje}`"
              role="status"
              aria-live="polite"
            >
              <span class="academia-mensaje-cuerpo" :key="`${tipoMensaje}-${mensaje}`">
                <span class="academia-mensaje-etiqueta">{{ texto(etiquetaMensaje) }}</span>
                {{ mensaje }}
              </span>
            </p>
            <div class="academia-acciones">
              <button
                class="boton primario"
                type="button"
                :disabled="seleccion === null || resuelto"
                @click="comprobar"
              >
                {{ texto("academia.comprobar") }}
              </button>
              <button class="boton secundario" type="button" :disabled="resuelto" @click="pedirPista">
                {{ texto("academia.pista") }}
              </button>
              <button class="boton secundario" type="button" :disabled="resuelto" @click="verSolucion">
                {{ texto("academia.solucion") }}
              </button>
              <button class="boton fantasma" type="button" @click="reiniciarEjercicio">
                {{ texto("academia.reiniciar") }}
              </button>
            </div>
            <p v-if="resuelto" class="academia-ejercicio-conclusion">{{ leccion.ejercicio.conclusion }}</p>
          </div>
        </section>

        <section
          class="academia-conclusion academia-panel panel pergamino"
          aria-labelledby="titulo-conclusion"
        >
          <h2 id="titulo-conclusion" class="titulo-seccion">{{ texto("academia.conclusion") }}</h2>
          <p>{{ leccion.conclusion }}</p>
        </section>

        <nav class="academia-navegacion" aria-label="Navegación entre lecciones">
          <button class="boton secundario" type="button" :disabled="!hayAnterior" @click="leccionAnterior">
            {{ texto("academia.anterior") }}
          </button>
          <button class="boton secundario" type="button" :disabled="!haySiguiente" @click="leccionSiguiente">
            {{ texto("academia.siguiente") }}
          </button>
        </nav>
      </div>
    </template>
  </section>
</template>

<style scoped>
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
/* Materiales del sistema: copiados de App.vue (scoped no alcanza a los hijos). */
.academia-panel {
  --c4-texto: var(--c4-papel-tinta);
  --c4-texto-suave: var(--c4-papel-tinta-suave);
  --c4-texto-tenue: var(--c4-papel-tinta-tenue);
  --c4-superficie: var(--c4-papel-1);
  --c4-superficie-2: var(--c4-papel-2);
  --c4-superficie-3: var(--c4-papel-3);
  --c4-borde: var(--c4-papel-borde-control);
  --c4-borde-fuerte: var(--c4-papel-borde-fuerte);
  --c4-acento: var(--c4-papel-acento);
  --c4-acento-tinta: var(--c4-papel-acento-tinta);
  --c4-acento-2: var(--c4-papel-acento-2);
  --c4-acento-3: var(--c4-papel-acento-3);
  --c4-foco: var(--c4-papel-foco);
  --c4-victoria: var(--c4-papel-victoria);
  --c4-peligro: var(--c4-papel-peligro);
  --ui-oro: var(--c4-papel-oro);
  --ui-borde-oro: var(--c4-papel-borde);
  color: var(--c4-texto);
  background:
    var(--c4-grano), radial-gradient(ellipse at 16% 0%, var(--c4-papel-brillo), transparent 56%),
    radial-gradient(ellipse at 100% 100%, var(--c4-papel-sombra), transparent 62%),
    linear-gradient(
      170deg,
      var(--c4-papel-grad-1) 0%,
      var(--c4-papel-grad-2) 56%,
      var(--c4-papel-grad-3) 100%
    );
  background-blend-mode: soft-light, normal, normal, normal;
  border: 1px solid var(--c4-papel-borde);
  border-radius: var(--c4-radio-l);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-brillo) 61%, transparent),
    inset 0 0 0 3px var(--c4-papel-1),
    inset 0 0 0 4px var(--c4-papel-filete),
    inset 0 0 34px var(--c4-papel-sombra-interior),
    var(--c4-papel-sombra-exterior);
}
.academia-panel::before,
.academia-panel::after {
  content: "";
  position: absolute;
  width: 24px;
  height: 24px;
  background: url("/art/esquina.svg") center / contain no-repeat;
  pointer-events: none;
  opacity: 0.68;
  filter: drop-shadow(0 1px 1px rgba(58, 34, 18, 0.32));
}
.academia-panel::before {
  top: 5px;
  left: 5px;
}
.academia-panel::after {
  right: 5px;
  bottom: 5px;
  transform: rotate(180deg);
}
.academia-panel > * {
  position: relative;
  z-index: 1;
}
/* Paneles principales: filete doble fino, esquinas mayores y filigrana central. */
.boton {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 10px 19px;
  border: 1px solid transparent;
  border-radius: var(--c4-radio-m);
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.01em;
  cursor: pointer;
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    background var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    color var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva),
    filter var(--c4-dur-micro) var(--c4-curva);
}
.boton .icono {
  width: 18px;
  height: 18px;
}
.boton.primario .icono,
.boton.destructivo .icono {
  color: var(--c4-laton-claro);
}
.boton.secundario .icono {
  color: var(--c4-papel-acento);
}
.boton:active:not(:disabled) {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 4px rgba(28, 16, 8, 0.38),
    inset 0 1px 0 rgba(255, 248, 224, 0.28);
}
.boton:focus-visible {
  outline: 2px solid var(--c4-foco);
  outline-offset: 3px;
}
.boton:disabled {
  opacity: 0.46;
  cursor: not-allowed;
  filter: saturate(0.55);
  box-shadow: 0 1px 2px rgba(28, 16, 8, 0.25);
}
.boton.primario {
  border-radius: 9px;
  color: #fff8df;
  background:
    radial-gradient(120% 90% at 50% 0%, rgba(255, 255, 255, 0.24), transparent 56%),
    linear-gradient(
      180deg,
      var(--c4-esmalte-claro) 0%,
      var(--c4-esmalte-medio) 24%,
      #123e3c 62%,
      var(--c4-esmalte-oscuro) 100%
    );
  border: 1px solid var(--c4-laton-medio);
  box-shadow: var(--ui-sombra-esmalte);
  text-shadow:
    0 1px 1px rgba(0, 0, 0, 0.55),
    0 -1px 0 rgba(255, 255, 255, 0.18);
}
.boton.primario:hover:not(:disabled) {
  filter: brightness(1.12);
  transform: translateY(-1px);
  border-color: var(--c4-laton-claro);
}
.boton.primario:active:not(:disabled) {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 5px rgba(4, 20, 19, 0.55),
    inset 0 0 0 2px rgba(230, 201, 135, 0.18),
    0 0 0 1px #4a2d12,
    0 1px 0 #4b3118;
}
.boton.secundario {
  border-radius: 9px;
  color: var(--c4-papel-tinta);
  background:
    radial-gradient(ellipse at 50% 0%, var(--c4-papel-brillo), transparent 62%),
    linear-gradient(
      180deg,
      var(--c4-pergamino-claro) 0%,
      var(--c4-pergamino-medio) 58%,
      var(--c4-pergamino-oscuro) 100%
    );
  border: 1px solid var(--c4-papel-borde-boton);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-borde) 16%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--c4-papel-brillo) 67%, transparent),
    inset 0 -6px 10px color-mix(in srgb, var(--c4-papel-sombra-interior) 78%, transparent),
    0 3px 5px rgba(28, 16, 8, 0.28);
  text-shadow: 0 1px 0 color-mix(in srgb, var(--c4-papel-brillo) 72%, transparent);
}
.boton.secundario:hover:not(:disabled) {
  border-color: var(--c4-papel-acento);
  color: var(--c4-papel-acento);
  background:
    radial-gradient(ellipse at 50% 0%, var(--c4-papel-brillo-alto), transparent 62%),
    linear-gradient(
      180deg,
      var(--c4-papel-hover-1) 0%,
      var(--c4-papel-hover-2) 58%,
      var(--c4-papel-hover-3) 100%
    );
  transform: translateY(-1px);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-acento) 12%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--c4-papel-brillo-alto) 76%, transparent),
    0 4px 8px rgba(28, 16, 8, 0.3);
}
.boton.secundario:active:not(:disabled) {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 5px rgba(90, 62, 30, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.35),
    0 1px 2px rgba(28, 16, 8, 0.3);
}
.boton.destructivo {
  border-radius: 9px;
  color: #fff3dd;
  background:
    radial-gradient(120% 90% at 50% 0%, rgba(255, 232, 214, 0.22), transparent 56%),
    linear-gradient(
      180deg,
      var(--c4-burdeos-claro) 0%,
      var(--c4-burdeos-medio) 26%,
      #5c1f1e 62%,
      var(--c4-burdeos-oscuro) 100%
    );
  border: 1px solid var(--c4-laton-medio);
  box-shadow: var(--ui-sombra-burdeos);
  text-shadow:
    0 1px 1px rgba(0, 0, 0, 0.55),
    0 -1px 0 rgba(255, 255, 255, 0.16);
}
.boton.destructivo:hover:not(:disabled) {
  filter: brightness(1.13);
  transform: translateY(-1px);
  border-color: var(--c4-laton-claro);
}
.boton.destructivo:active:not(:disabled) {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 5px rgba(28, 5, 5, 0.55),
    inset 0 0 0 2px rgba(230, 201, 135, 0.16),
    0 0 0 1px #3f2010,
    0 1px 0 #4a2b18;
}
.boton.fantasma {
  background: transparent;
  border-color: transparent;
  color: var(--c4-texto-suave);
}
.boton.fantasma:hover:not(:disabled) {
  color: var(--c4-texto);
  background: color-mix(in srgb, var(--c4-texto) 7%, transparent);
  transform: translateY(-1px);
}
.boton.ancho {
  width: 100%;
}
.etiqueta {
  margin: 0 0 9px;
  color: var(--c4-acento);
  font-family: var(--c4-fuente-titulo);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.14em;
  line-height: 1.4;
  text-transform: uppercase;
}
h1,
h2,
h3 {
  margin: 0;
  font-family: var(--c4-fuente-titulo);
  line-height: 1.2;
}
h1 {
  font-size: clamp(32px, 4.2vw, 50px);
  font-weight: 700;
  letter-spacing: 0.01em;
}
h2 {
  font-size: clamp(21px, 2.4vw, 28px);
  font-weight: 700;
}
h3 {
  font-size: 18px;
  font-weight: 700;
}
.academia {
  --academia-ancho: 840px;
  --academia-ancho-amplio: 1120px;
  padding-bottom: clamp(24px, 4vw, 48px);
  min-height: 100svh;
}

.escena-academia {
  padding-block: clamp(14px, 2.4vw, 30px) clamp(34px, 4.5vw, 56px);
  min-height: 100svh;
}
/* Mismo anclaje que .escena-clara; la doble clase vence a .escena::before de App.vue. */
.escena.escena-academia::before {
  inset: 0 0 auto 0;
  height: 100%;
  max-height: 100svh;
  background-image: var(--c4-escena-academia);
}

.titulo-seccion {
  margin: 0;
  font-family: var(--c4-fuente-titulo);
  font-size: clamp(19px, 2.2vw, 24px);
  font-weight: 700;
  line-height: 1.2;
}

.academia-panel {
  position: relative;
}

/* --- Presentación del índice --- */
.academia-presentacion {
  max-width: var(--academia-ancho);
  margin-inline: auto;
  padding: clamp(18px, 2.4vw, 28px) clamp(18px, 3vw, 32px);
  border: 1px solid color-mix(in srgb, var(--c4-borde) 62%, transparent);
  border-radius: 4px;
  background: color-mix(in srgb, var(--c4-fondo) 88%, transparent);
  box-shadow: 0 16px 34px -28px rgba(0, 0, 0, 0.8);
  animation: academia-entrada var(--c4-dur-entrada) var(--c4-curva) both;
}
.academia-presentacion-icono {
  display: block;
  width: 40px;
  height: 40px;
  margin-bottom: 8px;
}
.academia-subtitulo {
  margin: 8px 0 12px;
  font-style: italic;
  color: var(--c4-texto-suave);
  font-size: clamp(17px, 1.9vw, 20px);
  line-height: 1.4;
}
.academia-introduccion {
  margin: 0;
  max-width: 66ch;
  color: var(--c4-texto-suave);
  font-size: clamp(15.5px, 1.5vw, 17px);
  line-height: 1.6;
}

/* --- Índice: cuatro volúmenes con portada y cartela --- */
.academia-indice {
  max-width: var(--academia-ancho-amplio);
  margin: clamp(18px, 2.4vw, 28px) auto 0;
  animation: academia-entrada var(--c4-dur-entrada) var(--c4-curva) both;
}
.academia-indice-cabecera {
  max-width: var(--academia-ancho);
  margin-inline: auto;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px 18px;
  flex-wrap: wrap;
  padding: 10px 16px;
  border: 1px solid color-mix(in srgb, var(--c4-borde) 45%, transparent);
  border-radius: 3px;
  background: color-mix(in srgb, var(--c4-fondo) 90%, transparent);
}
.academia-indice-desc {
  margin: 0;
  color: var(--c4-texto-suave);
  font-size: 14.5px;
  line-height: 1.45;
  text-align: right;
}
.academia-catalogo {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(16px, 2.2vw, 28px);
  align-items: stretch;
  max-width: var(--academia-ancho-amplio);
  margin: 0 auto;
  padding: clamp(16px, 2.1vw, 24px) clamp(4px, 1.4vw, 16px) 0;
  list-style: none;
}
.academia-volumen {
  display: flex;
  width: 100%;
  max-width: 246px;
  min-width: 0;
  justify-self: center;
}
.libro {
  display: flex;
  flex-direction: column;
  gap: 11px;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.libro:focus-visible {
  outline: 2px solid var(--c4-foco);
  outline-offset: 5px;
}
.libro-portada {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 3 / 4;
}
.libro-imagen {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  filter: drop-shadow(0 13px 16px rgba(8, 4, 2, 0.52)) drop-shadow(0 2px 3px rgba(8, 4, 2, 0.45));
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    filter var(--c4-dur-micro) var(--c4-curva);
}
.libro-imagen-provisional,
.academia-portada-provisional {
  display: grid;
  place-items: center;
  border: 2px solid var(--c4-laton-medio);
  border-radius: 4px;
  background:
    linear-gradient(160deg, rgba(255, 233, 180, 0.16), transparent 52%),
    linear-gradient(160deg, var(--c4-esmalte-claro), var(--c4-esmalte-oscuro));
  color: var(--c4-acento-3);
  font-family: var(--c4-fuente-titulo);
  font-weight: 700;
  box-shadow:
    inset 0 0 0 1px rgba(255, 233, 180, 0.24),
    0 10px 16px -12px rgba(0, 0, 0, 0.7);
}
.libro-imagen-provisional {
  font-size: clamp(28px, 3vw, 44px);
}
.academia-portada-provisional {
  font-size: clamp(15px, 1.6vw, 20px);
}
.libro-cartela {
  display: grid;
  flex: 1;
  grid-template-columns: auto minmax(0, 1fr);
  align-content: start;
  gap: 2px 9px;
  padding: 9px 11px 8px;
  border: 1px solid var(--c4-papel-borde);
  border-radius: 3px;
  color: var(--c4-papel-tinta);
  background:
    radial-gradient(ellipse at 18% 0%, var(--c4-papel-brillo), transparent 58%),
    linear-gradient(180deg, var(--c4-papel-grad-1), var(--c4-papel-grad-2) 62%, var(--c4-papel-grad-3));
  box-shadow:
    inset 0 2px 0 color-mix(in srgb, var(--academia-acento-papel, var(--c4-papel-acento)) 62%, transparent),
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-brillo) 42%, transparent),
    0 6px 12px -9px rgba(8, 4, 2, 0.75);
  transition:
    border-color var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva);
}
.libro-numero {
  grid-row: 1 / span 2;
  display: grid;
  place-items: center;
  min-width: 26px;
  height: 26px;
  padding: 0 5px;
  border: 1px solid var(--c4-papel-borde);
  border-radius: 999px;
  background: color-mix(in srgb, var(--c4-papel-1) 72%, transparent);
  color: var(--academia-acento-papel, var(--c4-papel-acento));
  font-family: var(--c4-fuente-titulo);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
}
.libro-textos {
  display: grid;
  gap: 2px;
  min-width: 0;
}
.libro-titulo {
  font-family: var(--c4-fuente-titulo);
  font-size: clamp(15px, 1.15vw, 17px);
  font-weight: 700;
  line-height: 1.18;
}
.libro-resumen {
  color: var(--c4-papel-tinta-tenue);
  font-size: 13.5px;
  line-height: 1.42;
}
.libro-accion {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 4px;
  padding-top: 6px;
  border-top: 1px solid color-mix(in srgb, var(--c4-papel-borde) 34%, transparent);
  color: var(--c4-papel-acento);
  font-family: var(--c4-fuente-titulo);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.11em;
  line-height: 1.3;
  text-transform: uppercase;
}
.libro-flecha {
  width: 14px;
  height: 14px;
  flex: 0 0 auto;
  transition: transform var(--c4-dur-micro) var(--c4-curva);
}
.libro:hover .libro-imagen,
.libro:focus-visible .libro-imagen {
  transform: translateY(-5px);
  filter: drop-shadow(0 20px 24px rgba(8, 4, 2, 0.6)) drop-shadow(0 4px 5px rgba(8, 4, 2, 0.5))
    brightness(1.05);
}
.libro:hover .libro-cartela,
.libro:focus-visible .libro-cartela {
  border-color: var(--c4-laton-claro);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-brillo) 55%, transparent),
    0 8px 15px -9px rgba(8, 4, 2, 0.82);
}
.libro:hover .libro-flecha,
.libro:focus-visible .libro-flecha {
  transform: translateX(3px);
}

/* --- Lección: cabecera compacta y lectura editorial --- */
.academia-leccion {
  display: grid;
  grid-template-columns: minmax(0, 1.85fr) minmax(260px, 0.85fr);
  grid-template-areas:
    "cabecera cabecera"
    "lectura conclusion"
    "taller taller"
    "navegacion navegacion";
  gap: clamp(14px, 2vw, 22px);
  max-width: 1180px;
  margin-inline: auto;
  animation: academia-entrada var(--c4-dur-entrada) var(--c4-curva) both;
}
.libro-centro,
.academia-tratado-centro {
  --academia-acento: var(--c4-academia-centro);
  --academia-acento-papel: var(--c4-academia-centro-papel);
}
.libro-doble-amenaza,
.academia-tratado-doble-amenaza {
  --academia-acento: var(--c4-academia-doble-amenaza);
  --academia-acento-papel: var(--c4-academia-doble-amenaza-papel);
}
.libro-amenazas-superpuestas,
.academia-tratado-amenazas-superpuestas {
  --academia-acento: var(--c4-academia-superpuestas);
  --academia-acento-papel: var(--c4-academia-superpuestas-papel);
}
.libro-paridad,
.academia-tratado-paridad {
  --academia-acento: var(--c4-academia-paridad);
  --academia-acento-papel: var(--c4-academia-paridad-papel);
}
.libro-defensa,
.academia-tratado-defensa {
  --academia-acento: var(--c4-academia-defensa);
  --academia-acento-papel: var(--c4-academia-defensa-papel);
}
.libro-iniciativa,
.academia-tratado-iniciativa {
  --academia-acento: var(--c4-academia-iniciativa);
  --academia-acento-papel: var(--c4-academia-iniciativa-papel);
}
.libro-finales,
.academia-tratado-finales {
  --academia-acento: var(--c4-academia-finales);
  --academia-acento-papel: var(--c4-academia-finales-papel);
}
.libro-analisis,
.academia-tratado-analisis {
  --academia-acento: var(--c4-academia-analisis);
  --academia-acento-papel: var(--c4-academia-analisis-papel);
}
.academia-leccion-cabecera {
  position: relative;
  grid-area: cabecera;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px 20px;
  flex-wrap: wrap;
  padding: clamp(12px, 1.6vw, 18px) clamp(16px, 2.4vw, 26px);
  border: 1px solid color-mix(in srgb, var(--c4-borde) 60%, transparent);
  border-top: 2px solid color-mix(in srgb, var(--academia-acento) 60%, transparent);
  border-radius: 4px;
  background: color-mix(in srgb, var(--c4-fondo) 88%, transparent);
  box-shadow: 0 14px 28px -26px rgba(0, 0, 0, 0.8);
}
.academia-leccion-cabecera::after {
  content: "";
  position: absolute;
  right: clamp(16px, 2.4vw, 26px);
  bottom: 5px;
  width: 112px;
  height: 12px;
  background-color: var(--academia-acento);
  -webkit-mask: url("/art/separador.svg") center / contain no-repeat;
  mask: url("/art/separador.svg") center / contain no-repeat;
  opacity: 0.42;
  pointer-events: none;
}
.academia-leccion-portada {
  flex: 0 0 auto;
  width: clamp(48px, 4.6vw, 62px);
  aspect-ratio: 3 / 4;
  align-self: center;
  filter: drop-shadow(0 6px 8px rgba(8, 4, 2, 0.5));
}
.academia-leccion-portada-imagen {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
}
.academia-leccion-identidad {
  flex: 1 1 320px;
  min-width: 0;
}
.academia-leccion-sello {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
  margin-bottom: 6px;
  color: var(--academia-acento);
}
.academia-leccion-numero {
  padding-left: 9px;
  border-left: 1px solid color-mix(in srgb, currentColor 45%, transparent);
  color: var(--academia-acento);
  font-family: var(--c4-fuente-mono);
  font-size: 12px;
  letter-spacing: 0.08em;
}
.academia-titulo-leccion {
  margin: 0 0 6px;
  font-size: clamp(28px, 3.4vw, 40px);
  line-height: 1.12;
}
.academia-contexto {
  margin: 0;
  max-width: 68ch;
  color: var(--c4-texto-suave);
  font-size: clamp(16px, 1.7vw, 18px);
  font-style: italic;
  line-height: 1.5;
}
.academia-indice-acceso {
  flex: 0 0 auto;
}

.academia-lectura {
  grid-area: lectura;
  display: grid;
  grid-template-columns: minmax(0, 68ch) minmax(220px, 1fr);
  gap: clamp(14px, 2vw, 24px) clamp(18px, 2.5vw, 30px);
  align-items: start;
  padding: clamp(18px, 2.4vw, 30px);
}
.academia-ficha-cabecera {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  flex-wrap: wrap;
}
.academia-ficha-etiqueta {
  margin: 0;
  color: var(--academia-acento-papel, var(--c4-papel-acento));
}
.academia-conceptos {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.academia-concepto {
  padding: 3px 9px;
  border: 1px solid color-mix(in srgb, var(--academia-acento-papel, var(--c4-papel-acento)) 34%, transparent);
  border-radius: 3px;
  background: color-mix(in srgb, var(--academia-acento-papel, var(--c4-papel-acento)) 7%, transparent);
  color: var(--academia-acento-papel, var(--c4-papel-acento));
  font-family: var(--c4-fuente-titulo);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1.35;
  text-transform: uppercase;
}
.academia-filete {
  grid-column: 1 / -1;
  display: block;
  height: 14px;
  background-color: var(--academia-acento-papel, var(--c4-papel-acento));
  -webkit-mask: url("/art/separador.svg") center / contain no-repeat;
  mask: url("/art/separador.svg") center / contain no-repeat;
  opacity: 0.58;
  pointer-events: none;
}
.academia-prosa p {
  margin: 0 0 14px;
  font-size: clamp(16.5px, 1.5vw, 18px);
  line-height: 1.65;
}
.academia-prosa p.parrafo-capitular {
  display: flow-root;
}
.academia-prosa .capitular {
  float: left;
  width: 5.25rem;
  height: auto;
  margin: 0.3rem 0.7rem 0.2rem 0;
  border-radius: 3px;
  filter: drop-shadow(0 3px 5px rgba(8, 4, 2, 0.4));
}
.academia-prosa p:first-child:not(.parrafo-capitular)::first-letter {
  float: left;
  margin: 0.06em 0.1em 0 0;
  color: var(--academia-acento-papel, var(--c4-papel-acento));
  font-family: var(--c4-fuente-titulo);
  font-size: 3.05em;
  font-weight: 700;
  line-height: 0.82;
}
.academia-prosa p:last-child {
  margin-bottom: 0;
}
.academia-principio {
  margin: 0;
  padding: 4px 0 4px 16px;
  border: 0;
  border-left: 3px solid var(--academia-acento-papel, var(--c4-papel-acento));
  border-radius: 0;
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--academia-acento-papel, var(--c4-papel-acento)) 8%, transparent),
    transparent 84%
  );
}
.academia-principio-etiqueta {
  display: block;
  margin-bottom: 6px;
  color: var(--academia-acento-papel, var(--c4-papel-acento));
  font-family: var(--c4-fuente-titulo);
  font-size: 11.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.academia-principio p {
  margin: 0;
  font-size: clamp(16.5px, 1.7vw, 18.5px);
  font-style: italic;
  line-height: 1.55;
}

/* --- Taller: un tablero protagonista en dos fases --- */
.academia-taller {
  grid-area: taller;
  display: grid;
  grid-template-columns: minmax(410px, min(58%, 112svh - 276px)) minmax(0, 1fr);
  grid-template-areas:
    "fases fases"
    "tablero fase";
  column-gap: 0;
  row-gap: clamp(12px, 1.8vw, 18px);
  padding: clamp(14px, 2vw, 24px) 0;
  border: 0;
  outline: 1px solid var(--c4-papel-borde);
  outline-offset: -1px;
}
.academia-fases {
  grid-area: fases;
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  width: fit-content;
  max-width: 100%;
  margin-inline: auto;
  padding: 4px;
  border: 1px solid var(--c4-borde);
  border-radius: 4px;
  background: color-mix(in srgb, var(--c4-papel-tinta) 10%, transparent);
  box-shadow: inset 0 1px 3px rgba(58, 34, 18, 0.2);
}
.academia-fase {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 8px 16px;
  border: 1px solid transparent;
  border-radius: 3px;
  background: transparent;
  color: var(--c4-papel-tinta-suave);
  font: inherit;
  font-family: var(--c4-fuente-titulo);
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition:
    color var(--c4-dur-micro) var(--c4-curva),
    background var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva);
}
.academia-fase-numero {
  font-family: var(--c4-fuente-mono);
  font-size: 12px;
  opacity: 0.82;
}
.academia-fase:hover {
  color: var(--c4-papel-tinta);
  background: color-mix(in srgb, var(--c4-papel-1) 55%, transparent);
}
.academia-fase.activa {
  border-color: var(--c4-laton-medio);
  color: #fff8df;
  background:
    radial-gradient(120% 90% at 50% 0%, rgba(255, 255, 255, 0.24), transparent 56%),
    linear-gradient(
      180deg,
      var(--c4-esmalte-claro) 0%,
      var(--c4-esmalte-medio) 30%,
      #123e3c 65%,
      var(--c4-esmalte-oscuro) 100%
    );
  box-shadow:
    inset 0 1px 0 rgba(255, 248, 224, 0.36),
    inset 0 0 0 1px rgba(230, 201, 135, 0.22),
    inset 0 -6px 10px rgba(4, 20, 19, 0.4),
    0 2px 4px rgba(28, 16, 8, 0.34);
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.5);
}
.academia-fase:focus-visible {
  outline: 2px solid var(--c4-papel-foco);
  outline-offset: 2px;
}
.academia-tablero {
  grid-area: tablero;
  width: 100%;
  max-width: 700px;
  min-width: 0;
  margin-inline: auto;
}
.academia-fase-contenido {
  grid-area: fase;
  display: grid;
  align-self: start;
  gap: 12px;
  min-width: 0;
  padding-inline: clamp(16px, 2vw, 26px);
  padding-block: clamp(8px, 1.2vw, 18px) 0;
  container-type: inline-size;
  container-name: academia-fase;
  animation: academia-entrada var(--c4-dur-entrada) var(--c4-curva) both;
}
.academia-fase-cabecera,
.academia-ejercicio-cabecera {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px 14px;
  flex-wrap: wrap;
}
.academia-ejercicio-cabecera .titulo-seccion {
  flex: 1 1 360px;
  min-width: 0;
}
.academia-paso {
  color: var(--c4-papel-tinta-tenue);
  font-family: var(--c4-fuente-mono);
  font-size: 12.5px;
  letter-spacing: 0.06em;
  white-space: nowrap;
}
.academia-demo-indicador {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-inline-size: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.academia-demo-segmento {
  display: grid;
  place-items: center;
  min-width: 30px;
  min-height: 30px;
  padding: 4px 7px;
  border: 1px solid var(--c4-papel-borde-control);
  border-radius: 4px;
  background:
    radial-gradient(ellipse at 50% 0%, var(--c4-papel-brillo), transparent 62%),
    linear-gradient(180deg, var(--c4-papel-hover-1), var(--c4-papel-2));
  color: var(--c4-papel-tinta-suave);
  font-family: var(--c4-fuente-mono);
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--c4-papel-brillo) 55%, transparent),
    0 1px 2px rgba(28, 16, 8, 0.22);
  transition:
    color var(--c4-dur-micro) var(--c4-curva),
    background var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva),
    transform var(--c4-dur-micro) var(--c4-curva);
}
.academia-demo-segmento:hover {
  border-color: var(--academia-acento-papel, var(--c4-papel-acento));
  color: var(--c4-papel-tinta);
  transform: translateY(-1px);
}
.academia-demo-segmento:focus-visible {
  outline: 2px solid var(--c4-papel-foco);
  outline-offset: 2px;
}
.academia-demo-segmento.completo {
  border-color: var(--c4-laton-medio);
  color: #fff8df;
  background:
    radial-gradient(120% 90% at 50% 0%, rgba(255, 255, 255, 0.24), transparent 56%),
    linear-gradient(
      180deg,
      var(--c4-esmalte-claro) 0%,
      var(--c4-esmalte-medio) 55%,
      var(--c4-esmalte-oscuro) 100%
    );
  box-shadow:
    inset 0 1px 0 rgba(255, 248, 224, 0.36),
    inset 0 0 0 1px rgba(230, 201, 135, 0.22),
    0 1px 2px rgba(28, 16, 8, 0.3);
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.45);
}
.academia-demo-segmento.actual {
  border-color: var(--c4-laton-claro);
  box-shadow:
    0 0 0 2px color-mix(in srgb, var(--academia-acento-papel, var(--c4-papel-acento)) 55%, transparent),
    inset 0 1px 0 rgba(255, 248, 224, 0.35);
}
.academia-demo-texto {
  min-height: 5.4em;
  margin: 0;
  font-size: clamp(16px, 1.5vw, 17.5px);
  line-height: 1.6;
}
.academia-demo-pie {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  min-height: 44px;
}
.academia-demo-cierre {
  margin: 0;
  padding-top: 12px;
  border-top: 1px solid var(--c4-borde);
  color: var(--c4-papel-tinta-tenue);
  font-size: 16px;
  font-style: italic;
  line-height: 1.6;
}
.academia-mensaje {
  min-height: 7.8em;
  margin: 0;
  padding: 12px 14px;
  border: 1px solid var(--c4-borde);
  border-left-width: 4px;
  border-radius: 3px;
  background: color-mix(in srgb, var(--c4-papel-hover-alto) 32%, transparent);
  font-size: 16px;
  line-height: 1.55;
  transition:
    background-color var(--c4-dur-micro) var(--c4-curva),
    border-color var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva);
}
.academia-mensaje-etiqueta {
  display: block;
  margin-bottom: 4px;
  font-family: var(--c4-fuente-titulo);
  font-size: 11.5px;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}
.academia-mensaje-cuerpo {
  display: block;
}
.academia-mensaje-info {
  border-left-color: var(--academia-acento-papel, var(--c4-papel-acento));
}
.academia-mensaje-info .academia-mensaje-etiqueta {
  color: var(--academia-acento-papel, var(--c4-papel-acento));
}
.academia-mensaje-acierto {
  border-left-color: var(--c4-papel-victoria);
  background: color-mix(in srgb, var(--c4-papel-victoria) 9%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-victoria) 18%, transparent);
}
.academia-mensaje-acierto .academia-mensaje-etiqueta {
  color: var(--c4-papel-victoria);
}
.academia-mensaje-acierto .academia-mensaje-cuerpo {
  animation: academia-realce var(--c4-dur-entrada) var(--c4-curva) both;
}
.academia-mensaje-error {
  border-left-color: var(--c4-papel-peligro);
  background: color-mix(in srgb, var(--c4-papel-peligro) 9%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c4-papel-peligro) 18%, transparent);
}
.academia-mensaje-error .academia-mensaje-etiqueta {
  color: var(--c4-papel-peligro);
}
.academia-mensaje-error .academia-mensaje-cuerpo {
  animation: academia-realce var(--c4-dur-entrada) var(--c4-curva) both;
}
.academia-mensaje-pista {
  border-left-color: var(--c4-papel-acento-3);
}
.academia-mensaje-pista .academia-mensaje-etiqueta {
  color: var(--c4-papel-acento-3);
}
.academia-acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.academia-ejercicio-conclusion {
  margin: 0;
  padding-top: 12px;
  border-top: 1px solid var(--c4-borde);
  color: var(--c4-papel-tinta-tenue);
  font-size: 16px;
  font-style: italic;
  line-height: 1.6;
}
.academia-conclusion {
  grid-area: conclusion;
  display: grid;
  align-content: center;
  gap: 6px;
  padding: clamp(16px, 2.2vw, 24px) clamp(20px, 2.6vw, 30px);
}
.academia-conclusion h2 {
  color: var(--academia-acento-papel, var(--c4-papel-acento));
}
.academia-conclusion h2::after {
  content: "";
  display: block;
  width: 118px;
  max-width: 100%;
  height: 12px;
  margin-top: 8px;
  background-color: var(--academia-acento-papel, var(--c4-papel-acento));
  -webkit-mask: url("/art/separador.svg") left center / contain no-repeat;
  mask: url("/art/separador.svg") left center / contain no-repeat;
  opacity: 0.62;
}
.academia-conclusion p {
  max-width: 78ch;
  margin: 0;
  font-size: clamp(16px, 1.5vw, 17px);
  line-height: 1.65;
}
.academia-navegacion {
  grid-area: navegacion;
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
.academia-practica {
  max-width: var(--academia-ancho);
  margin: clamp(18px, 2.4vw, 28px) auto 0;
  padding: clamp(16px, 2.3vw, 24px) clamp(18px, 2.6vw, 28px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  animation: academia-entrada var(--c4-dur-entrada) var(--c4-curva) both;
}
@keyframes academia-entrada {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
}
@keyframes academia-realce {
  from {
    opacity: 0.5;
  }
}
.academia-practica p {
  max-width: 62ch;
  margin: 6px 0 0;
  color: var(--c4-papel-tinta-tenue);
  font-size: 16px;
  line-height: 1.55;
}

@media (max-width: 1200px) {
  .academia-lectura {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 980px) {
  .academia-leccion {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      "cabecera"
      "lectura"
      "taller"
      "conclusion"
      "navegacion";
  }
  .academia-taller {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      "fases"
      "tablero"
      "fase";
  }
}
@media (max-width: 960px) {
  .academia-catalogo {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    max-width: 660px;
    margin-inline: auto;
  }
}
@media (max-width: 760px) {
  .academia-indice-cabecera {
    align-items: flex-start;
  }
  .academia-indice-desc {
    text-align: left;
  }
  .academia-indice-acceso {
    width: 100%;
  }
  .academia-leccion-cabecera {
    align-items: flex-start;
  }
  .academia-leccion-identidad {
    flex: 1 1 160px;
  }
  .academia-fases {
    width: calc(100% - 28px);
  }
  .academia-fase {
    flex: 1 1 130px;
  }
  .academia-navegacion {
    flex-direction: column-reverse;
  }
  .academia-navegacion .boton {
    width: 100%;
  }
  .academia-acciones .boton {
    flex: 1 1 auto;
  }
}
@media (max-width: 560px) {
  .academia-presentacion,
  .academia-leccion-cabecera {
    padding: 16px 15px;
  }
  .academia-leccion-portada {
    width: 44px;
  }
  .academia-catalogo {
    gap: 14px;
    padding-inline: 0;
  }
  .libro {
    gap: 9px;
  }
  .libro-cartela {
    gap: 2px 7px;
    padding: 8px 9px 7px;
  }
  .libro-resumen {
    font-size: 13px;
  }
  .libro-accion {
    font-size: 10px;
    letter-spacing: 0.08em;
  }
  .academia-taller {
    padding: 14px 0;
  }
  .academia-demo-indicador {
    gap: 4px;
  }
  .academia-demo-segmento {
    min-width: 24px;
    min-height: 30px;
    padding: 3px 4px;
    font-size: 11px;
  }
  .academia-lectura {
    padding: 18px 16px;
  }
  .academia-conclusion {
    padding: 16px;
  }
  .academia-practica {
    padding: 18px 16px;
  }
  .academia-practica .boton {
    width: 100%;
  }
}
@media (max-width: 380px) {
  .academia-catalogo {
    grid-template-columns: minmax(0, 1fr);
    max-width: 280px;
  }
}
/* Cuando la columna de la fase es estrecha, los controles pasan a rejilla estable. */
@container academia-fase (max-width: 430px) {
  .academia-demo-pie {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-areas:
      "siguiente siguiente"
      "anterior reiniciar";
  }
  .academia-demo-anterior {
    grid-area: anterior;
  }
  .academia-demo-siguiente {
    grid-area: siguiente;
  }
  .academia-demo-reiniciar {
    grid-area: reiniciar;
  }
  .academia-demo-pie .boton {
    width: 100%;
  }
}
@media (prefers-reduced-motion: reduce) {
  .libro-imagen,
  .libro-cartela,
  .libro-flecha,
  .academia-fase,
  .academia-mensaje,
  .academia-demo-segmento {
    transition: none;
  }
  .libro:hover .libro-imagen,
  .libro:focus-visible .libro-imagen,
  .libro:hover .libro-flecha,
  .libro:focus-visible .libro-flecha,
  .academia-demo-segmento:hover {
    transform: none;
  }
  .academia-presentacion,
  .academia-indice,
  .academia-practica,
  .academia-leccion,
  .academia-fase-contenido,
  .academia-mensaje-cuerpo {
    animation: none;
  }
}
</style>
