<script lang="ts">
/** Actividad diaria en barras verticales; la opacidad crece con el valor. */
import { defineComponent, type PropType } from "vue";

export interface DiaActividad {
  readonly dia: string;
  readonly partidas: number;
}

const ALTO_BARRA = 60;
const ALTO_MINIMO = 3;
const BASE = 72;

export default defineComponent({
  name: "ProgresoActividad",
  props: {
    dias: { type: Array as PropType<readonly DiaActividad[]>, required: true },
    etiqueta: { type: String, required: true },
  },
  computed: {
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
    <rect
      v-for="(barra, indice) in barras"
      :key="indice"
      class="barra-actividad"
      :x="barra.x"
      :y="barra.y"
      width="14"
      :height="barra.alto"
      rx="2"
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
.barra-actividad {
  fill: var(--c4-acento);
  transition: opacity var(--c4-dur-progreso) var(--c4-curva);
}
.eje {
  stroke: var(--c4-borde);
  stroke-width: 1;
}
</style>
