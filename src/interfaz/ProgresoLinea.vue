<script lang="ts">
/** Evolución en polilínea con área degradada; admite series de un punto. */
import { defineComponent, type PropType } from "vue";

let siguienteId = 0;

const ANCHO = 300;
const ALTO = 110;
const MARGEN = 10;
const BASE = ALTO - MARGEN;

export default defineComponent({
  name: "ProgresoLinea",
  props: {
    puntos: { type: Array as PropType<readonly number[]>, required: true },
    etiqueta: { type: String, required: true },
  },
  data() {
    siguienteId += 1;
    return { uid: siguienteId };
  },
  computed: {
    depurados(): number[] {
      return this.puntos.map((valor) => Math.max(0, Math.min(1, valor)));
    },
    coordenadas(): { x: number; y: number }[] {
      const total = this.depurados.length;
      return this.depurados.map((valor, indice) => {
        const x = total <= 1 ? ANCHO / 2 : MARGEN + (indice / (total - 1)) * (ANCHO - MARGEN * 2);
        const y = BASE - valor * (BASE - MARGEN);
        return { x, y };
      });
    },
    polilinea(): string {
      return this.coordenadas.map((punto) => `${punto.x},${punto.y}`).join(" ");
    },
    area(): string {
      const puntos = this.coordenadas;
      const primero = puntos[0];
      const ultimo = puntos.at(-1);
      if (!primero || !ultimo) return "";
      const trazo = puntos.map((punto) => `L ${punto.x} ${punto.y}`).join(" ");
      return `M ${primero.x} ${BASE} ${trazo} L ${ultimo.x} ${BASE} Z`;
    },
    idGradiente(): string {
      return `linea-grad-${this.uid}`;
    },
    base(): number {
      return BASE;
    },
    ancho(): number {
      return ANCHO;
    },
    alto(): number {
      return ALTO;
    },
    descripcion(): string {
      return `${this.etiqueta}: ${this.puntos.length} puntos`;
    },
    puntoUnico(): { x: number; y: number } | null {
      return this.puntos.length === 1 ? (this.coordenadas[0] ?? null) : null;
    },
  },
});
</script>

<template>
  <svg
    v-if="puntos.length > 0"
    class="linea"
    :viewBox="`0 0 ${ancho} ${alto}`"
    role="img"
    :aria-label="descripcion"
    focusable="false"
  >
    <title>{{ etiqueta }}</title>
    <defs>
      <linearGradient :id="idGradiente" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" class="parada-acento" />
        <stop offset="100%" class="parada-cobre" />
      </linearGradient>
    </defs>
    <g aria-hidden="true">
      <line class="rejilla" x1="0" y1="32.5" :x2="ancho" y2="32.5" />
      <line class="rejilla" x1="0" y1="55" :x2="ancho" y2="55" />
      <line class="rejilla" x1="0" y1="77.5" :x2="ancho" y2="77.5" />
    </g>
    <line class="eje" x1="0" :y1="base" :x2="ancho" :y2="base" />
    <path v-if="puntos.length > 1" class="area" :d="area" :fill="`url(#${idGradiente})`" />
    <polyline
      v-if="puntos.length > 1"
      class="trazo"
      :points="polilinea"
      fill="none"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <g v-if="puntos.length > 1" class="puntos" aria-hidden="true">
      <circle
        v-for="(punto, indice) in coordenadas"
        :key="indice"
        class="punto-linea"
        :cx="punto.x"
        :cy="punto.y"
        r="2.2"
      />
    </g>
    <circle v-if="puntoUnico" class="punto" :cx="puntoUnico.x" :cy="puntoUnico.y" r="4" />
  </svg>
</template>

<style scoped>
.linea {
  display: block;
  width: 100%;
  height: auto;
}
.rejilla {
  stroke: var(--c4-borde);
  stroke-width: 1;
  stroke-dasharray: 2 3;
  opacity: 0.7;
}
.eje {
  stroke: var(--c4-borde-fuerte);
  stroke-width: 1.2;
}
.parada-acento {
  stop-color: var(--c4-acento);
  stop-opacity: 0.34;
}
.parada-cobre {
  stop-color: var(--c4-acento-2);
  stop-opacity: 0.03;
}
.trazo {
  stroke: var(--c4-acento);
  stroke-width: 2.5;
}
.punto,
.punto-linea {
  fill: var(--c4-acento);
  stroke: var(--c4-superficie);
  stroke-width: 1;
}
.punto {
  stroke-width: 1.2;
}
</style>
