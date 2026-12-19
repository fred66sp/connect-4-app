<script lang="ts">
/** Actividad diaria en barras verticales; la opacidad crece con el valor. */
import { defineComponent, type PropType } from "vue";

export interface DiaActividad {
  readonly dia: string;
  readonly partidas: number;
}

let siguienteId = 0;

const ALTO_BARRA = 60;
const ALTO_MINIMO = 3;
const BASE = 72;

export default defineComponent({
  name: "ProgresoActividad",
  props: {
    dias: { type: Array as PropType<readonly DiaActividad[]>, required: true },
    etiqueta: { type: String, required: true },
  },
  data() {
    siguienteId += 1;
    return { uid: siguienteId };
  },
  computed: {
    idGradiente(): string {
      return `actividad-grad-${this.uid}`;
    },
    maximo(): number {
      return Math.max(1, ...this.dias.map((dia) => dia.partidas));
    },
    barras(): {
      dia: string;
      partidas: number;
      x: number;
      y: number;
      alto: number;
      opacidad: number;
      texto: string;
    }[] {
      return this.dias.map((dia, indice) => {
        const valor = Math.max(0, dia.partidas);
        const alto = valor === 0 ? ALTO_MINIMO : Math.max(ALTO_MINIMO, (valor / this.maximo) * ALTO_BARRA);
        const opacidad = valor === 0 ? 0.24 : 0.24 + 0.76 * (valor / this.maximo);
        return {
          dia: dia.dia,
          partidas: valor,
          x: 4 + indice * 22,
          y: BASE - alto,
          alto,
          opacidad,
          texto: `${dia.dia}: ${valor} ${valor === 1 ? "partida" : "partidas"}`,
        };
      });
    },
    ancho(): number {
      return Math.max(1, this.dias.length) * 22 + 8;
    },
    base(): number {
      return BASE;
    },
  },
});
</script>

<template>
  <svg class="actividad" :viewBox="`0 0 ${ancho} 80`" role="img" :aria-label="etiqueta" focusable="false">
    <title>{{ etiqueta }}</title>
    <defs>
      <linearGradient :id="idGradiente" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" class="parada-alta" />
        <stop offset="100%" class="parada-baja" />
      </linearGradient>
    </defs>
    <g aria-hidden="true">
      <line class="guia" x1="0" y1="32" :x2="ancho" y2="32" />
      <line class="guia" x1="0" y1="52" :x2="ancho" y2="52" />
    </g>
    <rect
      v-for="(barra, indice) in barras"
      :key="indice"
      class="barra-actividad"
      :x="barra.x"
      :y="barra.y"
      width="14"
      :height="barra.alto"
      rx="2"
      :fill="`url(#${idGradiente})`"
      :opacity="barra.opacidad"
      :aria-label="barra.texto"
    >
      <title>{{ barra.texto }}</title>
    </rect>
    <line class="eje" x1="0" :y1="base" :x2="ancho" :y2="base" />
  </svg>
</template>

<style scoped>
.actividad {
  display: block;
  width: 100%;
  height: auto;
}
.guia {
  stroke: var(--c4-borde);
  stroke-width: 1;
  stroke-dasharray: 2 3;
  opacity: 0.65;
}
.barra-actividad {
  stroke: color-mix(in srgb, var(--c4-acento) 70%, var(--c4-borde-fuerte));
  stroke-width: 0.6;
  transition: opacity var(--c4-dur-progreso) var(--c4-curva);
}
.parada-alta {
  stop-color: var(--c4-acento);
}
.parada-baja {
  stop-color: color-mix(in srgb, var(--c4-acento) 68%, var(--c4-superficie));
}
.eje {
  stroke: var(--c4-borde-fuerte);
  stroke-width: 1.2;
}
</style>
