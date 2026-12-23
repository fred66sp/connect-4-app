<script lang="ts">
/**
 * Academia de Estrategia: índice de lecciones y área de aprendizaje.
 * El contenido vive en src/academia y las reglas en el motor; este componente
 * solo orquesta el estado de la demostración y del ejercicio.
 */
import { defineComponent } from "vue";
import {
  JUGADOR_ACADEMIA,
  LECCIONES,
  type Leccion,
  type PasoEjercicio,
  tableroDeSecuencia,
} from "../academia/index.ts";
import type { Movimiento } from "../dominio/index.ts";
import {
  crearTablero,
  estadoDelTablero,
  type Jugador,
  otroJugador,
  type Posicion,
  soltar,
  type Tablero,
  turnoDeTablero,
} from "../motor/index.ts";
import Icono from "./Icono.vue";
import TableroConnect from "./TableroConnect.vue";
import { type ClaveTexto, t } from "./textos.ts";

type TipoMensaje = "info" | "acierto" | "error" | "pista";

function movimiento(columna: number, fila: number, jugador: Jugador): Movimiento {
  return { columna, fila, jugador };
}

export default defineComponent({
  name: "AcademiaEstrategia",
  components: { Icono, TableroConnect },
  emits: {
    practicar: () => true,
  },
  data() {
    return {
      leccionActiva: null as string | null,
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
  },
  methods: {
    texto(clave: ClaveTexto, valores?: Record<string, string | number>): string {
      return t(clave, valores);
    },
    abrirLeccion(id: string): void {
      this.leccionActiva = id;
      this.iniciarLeccion();
    },
    volverAlIndice(): void {
      this.leccionActiva = null;
    },
    iniciarLeccion(): void {
      this.iniciarDemo();
      this.iniciarEjercicio();
    },
    // --- Demostración ---
    iniciarDemo(): void {
      const leccion = this.leccion;
      if (!leccion) return;
      this.demoTablero = tableroDeSecuencia(leccion.demostracion.inicial);
      this.demoPaso = 0;
      this.demoUltima = null;
      this.demoLinea = null;
      this.demoTexto = this.texto("academia.demoInicio");
    },
    siguienteDemo(): void {
      const leccion = this.leccion;
      if (!leccion || this.demoCompleta) {
        this.iniciarDemo();
        return;
      }
      const paso = leccion.demostracion.pasos[this.demoPaso];
      if (!paso) return;
      const jugada = soltar(
        this.demoTablero,
        paso.columna,
        turnoDeTablero(this.demoTablero, JUGADOR_ACADEMIA),
      );
      if (!jugada) return;
      this.demoTablero = jugada.tablero;
      this.demoUltima = movimiento(jugada.columna, jugada.fila, jugada.jugador);
      const estado = estadoDelTablero(jugada.tablero);
      this.demoLinea = estado.tipo === "victoria" ? estado.linea : null;
      this.demoTexto = paso.texto;
      this.demoPaso += 1;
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
      if (this.resuelto || this.seleccion !== null || !this.paso) return;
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
  <section class="vista academia escena escena-academia" aria-labelledby="titulo-academia">
    <header class="vista-cabecera academia-cabecera">
      <p class="etiqueta">{{ texto("academia.capitulo") }}</p>
      <h1 id="titulo-academia">{{ texto("academia.titulo") }}</h1>
      <p class="vista-subtitulo">{{ texto("academia.subtitulo") }}</p>
      <p class="vista-descripcion">{{ texto("academia.introduccion") }}</p>
    </header>

    <template v-if="!leccion">
      <section class="academia-indice" aria-labelledby="titulo-indice">
        <div class="academia-indice-cabecera">
          <h2 id="titulo-indice" class="titulo-seccion">{{ texto("academia.indice") }}</h2>
          <p class="academia-indice-desc">{{ texto("academia.indiceDesc") }}</p>
        </div>
        <div class="estanteria">
          <div class="estante">
            <button
              v-for="entrada in lecciones"
              :key="entrada.id"
              type="button"
              class="lomo"
              :class="`lomo-${entrada.id}`"
              :aria-label="texto('academia.abrir', { numero: entrada.numero, titulo: entrada.titulo })"
              @click="abrirLeccion(entrada.id)"
            >
              <span class="lomo-cinta" aria-hidden="true" />
              <span class="lomo-numero">{{ entrada.numero }}</span>
              <span class="lomo-titulo">{{ entrada.titulo }}</span>
              <span class="lomo-resumen">{{ entrada.resumen }}</span>
              <span class="lomo-icono" aria-hidden="true"><Icono nombre="academia" /></span>
            </button>
          </div>
          <div class="estante-madera" aria-hidden="true" />
        </div>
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
        <nav class="academia-migas" aria-label="Navegación de la Academia">
          <button class="boton secundario academia-volver" type="button" @click="volverAlIndice">
            <Icono nombre="flecha" class="academia-volver-icono" />
            {{ texto("academia.volver") }}
          </button>
          <span class="academia-miga-leccion">{{
            texto("academia.leccion", { numero: leccion.numero })
          }}</span>
        </nav>

        <article class="academia-lectura academia-panel panel pergamino" aria-labelledby="titulo-leccion">
          <p class="etiqueta">{{ texto("academia.leccion", { numero: leccion.numero }) }}</p>
          <h2 id="titulo-leccion" class="academia-titulo-leccion">{{ leccion.titulo }}</h2>
          <p class="academia-resumen-leccion">{{ leccion.resumen }}</p>
          <div class="academia-prosa">
            <p v-for="(parrafo, indice) in leccion.explicacion" :key="indice">{{ parrafo }}</p>
          </div>
          <blockquote class="academia-principio">
            <span class="academia-principio-etiqueta">{{ texto("academia.principio") }}</span>
            <p>{{ leccion.principio }}</p>
          </blockquote>
        </article>

        <div class="academia-aprendizaje">
          <section
            class="academia-demostracion academia-panel panel pergamino"
            aria-labelledby="titulo-demostracion"
          >
            <h3 id="titulo-demostracion" class="titulo-seccion">{{ texto("academia.demostracion") }}</h3>
            <div class="academia-tablero">
              <TableroConnect
                :tablero="demoTablero"
                :turno="1"
                :linea="demoLinea"
                :ultima="demoUltima"
                :animar="true"
                deshabilitado
              />
            </div>
            <p class="academia-demo-texto" role="status" aria-live="polite">{{ demoTexto }}</p>
            <div class="academia-demo-pie">
              <span class="academia-paso">
                {{ texto("academia.paso", { n: Math.min(demoPaso + 1, demoTotal), total: demoTotal }) }}
              </span>
              <button class="boton secundario" type="button" @click="siguienteDemo">
                {{ demoCompleta ? texto("academia.repetir") : texto("academia.siguientePaso") }}
              </button>
            </div>
            <p v-if="demoCompleta" class="academia-demo-cierre">{{ leccion.demostracion.cierre }}</p>
          </section>

          <section
            class="academia-ejercicio academia-panel panel pergamino"
            aria-labelledby="titulo-ejercicio"
          >
            <div class="academia-ejercicio-cabecera">
              <h3 id="titulo-ejercicio" class="titulo-seccion">{{ paso?.enunciado }}</h3>
              <span class="academia-paso">
                {{ texto("academia.ejercicio", { n: pasoActual + 1, total: totalPasos }) }}
              </span>
            </div>
            <div class="academia-tablero">
              <TableroConnect
                :tablero="tablero"
                :turno="turno"
                :linea="linea"
                :ultima="ultima"
                :animar="true"
                :deshabilitado="resuelto"
                @jugar="jugarColumna"
              />
            </div>
            <p
              class="academia-mensaje"
              :class="`academia-mensaje-${tipoMensaje}`"
              role="status"
              aria-live="polite"
            >
              <span class="academia-mensaje-etiqueta">{{ texto(etiquetaMensaje) }}</span>
              {{ mensaje }}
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
          </section>
        </div>

        <section
          class="academia-conclusion academia-panel panel pergamino"
          aria-labelledby="titulo-conclusion"
        >
          <h3 id="titulo-conclusion" class="titulo-seccion">{{ texto("academia.conclusion") }}</h3>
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
  padding-bottom: 40px;
}

.escena-academia {
  padding-block: clamp(16px, 2.6vw, 34px) clamp(34px, 4.5vw, 56px);
}
.escena-academia::before {
  background-image: var(--c4-escena-academia);
}
.academia-cabecera {
  max-width: 820px;
  margin-inline: auto;
  padding: clamp(18px, 2.6vw, 28px) clamp(18px, 3vw, 34px) 34px;
  border: 1px solid color-mix(in srgb, var(--c4-borde) 55%, transparent);
  border-radius: 4px;
  background: color-mix(in srgb, var(--c4-fondo) 84%, transparent);
  box-shadow: 0 18px 40px -32px rgba(0, 0, 0, 0.85);
}
.vista-subtitulo {
  margin: -4px 0 10px;
  font-style: italic;
  color: var(--c4-texto-suave);
  font-size: clamp(15px, 1.8vw, 18px);
}
.academia-indice {
  margin-top: 26px;
}
.academia-indice-cabecera {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 12px;
  padding: 10px 16px;
  border-radius: 3px;
  background: color-mix(in srgb, var(--c4-fondo) 84%, transparent);
}
.academia-indice-desc {
  margin: 0;
  color: var(--c4-texto-suave);
  font-size: 14px;
}
/* --- Estantería --- */
.estanteria {
  position: relative;
  padding: clamp(16px, 2.4vw, 30px) clamp(12px, 2vw, 26px) 0;
  border-radius: 6px;
  border: 1px solid var(--c4-borde);
  background:
    linear-gradient(180deg, rgba(0, 0, 0, 0.28), transparent 28%, rgba(0, 0, 0, 0.22)),
    repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.06) 0 3px, transparent 3px 11px),
    linear-gradient(180deg, var(--c4-superficie-3), var(--c4-superficie-2) 55%, var(--c4-superficie));
  box-shadow:
    var(--c4-sombra),
    inset 0 1px 0 var(--c4-reflejo);
}
.estante {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: clamp(10px, 1.6vw, 22px);
  min-height: 400px;
}
.estante-madera {
  height: 18px;
  margin: 0 calc(-1 * clamp(12px, 2vw, 26px));
  background: linear-gradient(180deg, var(--c4-borde-fuerte), var(--c4-borde) 40%, var(--c4-fondo-2));
  box-shadow: 0 10px 18px -10px rgba(0, 0, 0, 0.6);
}
.lomo {
  position: relative;
  flex: 0 1 132px;
  min-width: 0;
  min-height: 348px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 52px 10px;
  border-radius: 4px 4px 2px 2px;
  border: 1px solid var(--c4-borde);
  border-bottom: 5px solid var(--c4-borde-fuerte);
  color: var(--c4-papel-tinta);
  background:
    linear-gradient(90deg, rgba(0, 0, 0, 0.14), transparent 12%, transparent 88%, rgba(0, 0, 0, 0.2)),
    linear-gradient(180deg, var(--lomo-1), var(--lomo-2));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.22),
    0 8px 16px -12px rgba(0, 0, 0, 0.8);
  cursor: pointer;
  transition:
    transform var(--c4-dur-micro) var(--c4-curva),
    box-shadow var(--c4-dur-micro) var(--c4-curva);
  writing-mode: vertical-rl;
  text-orientation: mixed;
}
.lomo:nth-child(1) {
  min-height: 332px;
}
.lomo:nth-child(2) {
  min-height: 384px;
}
.lomo:nth-child(3) {
  min-height: 360px;
}
.lomo:nth-child(4) {
  min-height: 344px;
}
.lomo:hover,
.lomo:focus-visible {
  transform: translateY(-6px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.3),
    0 16px 24px -14px rgba(0, 0, 0, 0.85);
}
.lomo-centro {
  --lomo-1: var(--c4-papel-placa-1);
  --lomo-2: var(--c4-papel-placa-2);
}
.lomo-doble-amenaza {
  --lomo-1: #245c55;
  --lomo-2: #123c38;
  color: #f3e7cb;
}
.lomo-amenazas-superpuestas {
  --lomo-1: #71302a;
  --lomo-2: #4a1d19;
  color: #f6e6c8;
}
.lomo-paridad {
  --lomo-1: #4c3820;
  --lomo-2: #2c1e10;
  color: #f0ddb8;
}
.lomo-cinta {
  position: absolute;
  inset: 10px 8px auto;
  height: 3px;
  background: linear-gradient(
    90deg,
    transparent,
    var(--c4-borde-fuerte) 18%,
    var(--c4-acento-3) 50%,
    var(--c4-borde-fuerte) 82%,
    transparent
  );
}
.lomo-numero {
  position: absolute;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  writing-mode: horizontal-tb;
  font-family: var(--c4-fuente-mono, monospace);
  font-size: 13px;
  letter-spacing: 0.18em;
  padding: 5px 9px;
  border: 1px solid currentColor;
  border-radius: 2px;
  opacity: 0.9;
}
.lomo-titulo {
  font-family: var(--c4-fuente-titulo, serif);
  font-size: clamp(14px, 1.15vw, 17px);
  letter-spacing: 0.05em;
  line-height: 1.18;
  text-align: center;
}
.lomo-resumen {
  display: none;
}
.lomo-icono {
  position: absolute;
  bottom: 14px;
  left: 50%;
  transform: translateX(-50%);
  writing-mode: horizontal-tb;
  opacity: 0.75;
}
/* --- Lección --- */
.academia-leccion {
  display: grid;
  gap: clamp(18px, 2.4vw, 28px);
  margin-top: 22px;
}
.academia-migas {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.academia-volver {
  gap: 8px;
}
.academia-volver-icono {
  transform: rotate(180deg);
}
.academia-miga-leccion {
  font-family: var(--c4-fuente-titulo, serif);
  font-size: 12px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--c4-texto-suave);
  padding: 4px 10px;
  border-radius: 2px;
  background: color-mix(in srgb, var(--c4-fondo) 82%, transparent);
}
.academia-lectura {
  padding: clamp(18px, 2.6vw, 30px);
}
.academia-titulo-leccion {
  margin: 2px 0 6px;
  font-size: clamp(24px, 3.2vw, 34px);
}
.academia-resumen-leccion {
  margin: 0 0 14px;
  font-style: italic;
  color: var(--c4-papel-tinta-tenue);
}
.academia-prosa {
  columns: 2 340px;
  column-gap: 30px;
}
.academia-prosa p {
  margin: 0 0 12px;
  line-height: 1.6;
}
.academia-principio {
  margin: 16px 0 0;
  padding: 16px 20px;
  border: 1px solid var(--c4-borde-fuerte);
  border-left: 4px solid var(--c4-papel-acento);
  border-radius: 3px;
  background: color-mix(in srgb, var(--c4-papel-acento) 8%, transparent);
}
.academia-principio-etiqueta {
  display: block;
  font-family: var(--c4-fuente-titulo, serif);
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--c4-papel-acento);
  margin-bottom: 6px;
}
.academia-principio p {
  margin: 0;
  font-size: clamp(16px, 1.9vw, 19px);
  font-style: italic;
}
.academia-aprendizaje {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(18px, 2.4vw, 28px);
  align-items: start;
}
.academia-demostracion,
.academia-ejercicio {
  padding: clamp(16px, 2.2vw, 24px);
  display: grid;
  gap: 12px;
}
.academia-ejercicio-cabecera {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}
.academia-ejercicio-cabecera .titulo-seccion {
  margin: 0;
}
.academia-tablero {
  width: min(100%, 520px);
  margin-inline: auto;
}
.academia-paso {
  font-family: var(--c4-fuente-mono, monospace);
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--c4-papel-tinta-tenue);
}
.academia-demo-texto {
  min-height: 3.6em;
  margin: 0;
  line-height: 1.5;
}
.academia-demo-pie {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.academia-demo-cierre {
  margin: 0;
  padding-top: 10px;
  border-top: 1px solid var(--c4-borde);
  color: var(--c4-papel-tinta-tenue);
  font-style: italic;
  line-height: 1.55;
}
.academia-mensaje {
  margin: 0;
  min-height: 4.8em;
  padding: 12px 14px;
  border: 1px solid var(--c4-borde);
  border-left-width: 4px;
  border-radius: 3px;
  background: color-mix(in srgb, var(--c4-papel-hover-alto) 32%, transparent);
  line-height: 1.5;
}
.academia-mensaje-etiqueta {
  display: block;
  font-family: var(--c4-fuente-titulo, serif);
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  margin-bottom: 4px;
}
.academia-mensaje-info {
  border-left-color: var(--c4-papel-acento);
}
.academia-mensaje-info .academia-mensaje-etiqueta {
  color: var(--c4-papel-acento);
}
.academia-mensaje-acierto {
  border-left-color: var(--c4-papel-victoria);
}
.academia-mensaje-acierto .academia-mensaje-etiqueta {
  color: var(--c4-papel-victoria);
}
.academia-mensaje-error {
  border-left-color: var(--c4-papel-peligro);
}
.academia-mensaje-error .academia-mensaje-etiqueta {
  color: var(--c4-papel-peligro);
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
  padding-top: 10px;
  border-top: 1px solid var(--c4-borde);
  color: var(--c4-papel-tinta-tenue);
  font-style: italic;
}
.academia-conclusion {
  padding: clamp(16px, 2.2vw, 24px);
}
.academia-conclusion p {
  margin: 0;
  line-height: 1.6;
}
.academia-navegacion {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
.academia-practica {
  margin-top: clamp(22px, 3vw, 34px);
  padding: clamp(18px, 2.6vw, 28px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}
.academia-practica p {
  margin: 6px 0 0;
  color: var(--c4-papel-tinta-tenue);
  max-width: 62ch;
}
@media (max-width: 960px) {
  .academia-aprendizaje {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 760px) {
  .estante {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    min-height: 0;
  }
  .lomo {
    writing-mode: horizontal-tb;
    min-height: 0;
    padding: 16px 12px;
    text-align: left;
    align-items: flex-start;
  }
  .lomo:nth-child(n) {
    min-height: 0;
  }
  .lomo-numero,
  .lomo-icono {
    position: static;
    transform: none;
  }
  .lomo-numero {
    align-self: flex-start;
  }
  .lomo-icono {
    align-self: flex-end;
  }
  .lomo-titulo {
    text-align: left;
  }
  .lomo-resumen {
    display: block;
    font-size: 13px;
    line-height: 1.45;
    opacity: 0.85;
  }
  .lomo-icono {
    margin-top: 4px;
  }
  .academia-prosa {
    columns: 1;
  }
  .academia-navegacion {
    flex-direction: column-reverse;
  }
  .academia-navegacion .boton {
    width: 100%;
  }
}
@media (max-width: 460px) {
  .estante {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
