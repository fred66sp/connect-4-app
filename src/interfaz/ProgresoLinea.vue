<script lang="ts">
/** Evolución en polilínea de cobre sobre pergamino; admite series de un punto. */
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
    marcas(): { x1: number; x2: number; y1: number; y2: number }[] {
      return [0, 0.25, 0.5, 0.75, 1].map((fraccion) => {
        const x = MARGEN + fraccion * (ANCHO - MARGEN * 2);
        return { x1: x, x2: x, y1: BASE, y2: BASE + 4 };
      });
    },
    rejillas(): number[] {
      return [10, 32.5, 55, 77.5];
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
    margen(): number {
      return MARGEN;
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
    <rect class="marco" x="1" y="1" :width="ancho - 2" :height="alto - 2" rx="3" />
    <g aria-hidden="true">
      <line
        v-for="(y, indice) in rejillas"
        :key="indice"
        class="rejilla"
        :x1="margen"
        :y1="y"
        :x2="ancho - margen"
        :y2="y"
      />
    </g>
    <line class="eje" :x1="margen" :y1="base" :x2="ancho - margen" :y2="base" />
    <g aria-hidden="true">
      <line
        v-for="(marca, indice) in marcas"
        :key="indice"
        class="marca-eje"
        :x1="marca.x1"
        :y1="marca.y1"
        :x2="marca.x2"
        :y2="marca.y2"
      />
    </g>
    <path v-if="puntos.length > 1" class="area" :d="area" :fill="`url(#${idGradiente})`" />
    <polyline
      v-if="puntos.length > 1"
      class="trazo-halo"
      :points="polilinea"
      fill="none"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    />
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
        :key="`halo-${indice}`"
        class="punto-halo"
        :cx="punto.x"
        :cy="punto.y"
        r="5.4"
      />
      <circle
        v-for="(punto, indice) in coordenadas"
        :key="indice"
        class="punto-linea"
        :cx="punto.x"
        :cy="punto.y"
        r="2.3"
      />
    </g>
    <g v-if="puntoUnico">
      <circle class="punto-halo" :cx="puntoUnico.x" :cy="puntoUnico.y" r="8" aria-hidden="true" />
      <circle class="punto" :cx="puntoUnico.x" :cy="puntoUnico.y" r="4" />
    </g>
  </svg>
</template>

<style scoped>
.linea {
  display: block;
  width: 100%;
  height: auto;
}
.marco {
  fill: none;
  stroke: var(--c4-borde-fuerte);
  stroke-width: 0.8;
  opacity: 0.5;
}
.rejilla {
  stroke: var(--c4-borde);
  stroke-width: 0.8;
  stroke-dasharray: 2 3;
  opacity: 0.65;
}
.eje {
  stroke: var(--c4-borde-fuerte);
  stroke-width: 1.3;
}
.marca-eje {
  stroke: var(--c4-borde-fuerte);
  stroke-width: 1.2;
  opacity: 0.8;
}
.parada-acento {
  stop-color: var(--c4-acento);
  stop-opacity: 0.26;
}
.parada-cobre {
  stop-color: var(--c4-acento-2);
  stop-opacity: 0.02;
}
.trazo-halo {
  stroke: var(--c4-acento-2);
  stroke-width: 6.5;
  opacity: 0.16;
}
.trazo {
  stroke: var(--c4-acento-2);
  stroke-width: 2.4;
}
.punto-halo {
  fill: var(--c4-acento-2);
  opacity: 0.2;
}
.punto,
.punto-linea {
  fill: var(--c4-acento-2);
  stroke: var(--c4-superficie);
  stroke-width: 1;
}
.punto {
  stroke-width: 1.2;
}
</style>
