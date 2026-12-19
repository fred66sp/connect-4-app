<script lang="ts">
/** Medalla de logro: hexágono con glifo por forma y candado mientras está bloqueada. */
import { defineComponent, type PropType } from "vue";
import type { Idioma } from "../comun/idioma.ts";
import { t } from "./textos.ts";

export type FormaMedalla = "estrella" | "trofeo" | "escudo" | "rayo";

let siguienteId = 0;

export default defineComponent({
  name: "MedallaLogro",
  props: {
    nombre: { type: String, required: true },
    descripcion: { type: String, required: true },
    desbloqueado: { type: Boolean, required: true },
    forma: { type: String as PropType<FormaMedalla>, required: true },
    progresoTexto: { type: String, required: true },
    idioma: { type: String as PropType<Idioma>, required: true },
  },
  data() {
    siguienteId += 1;
    return { uid: siguienteId };
  },
  computed: {
    idGradiente(): string {
      return `medalla-grad-${this.uid}`;
    },
    estado(): string {
      return t(this.idioma, this.desbloqueado ? "progreso.desbloqueado" : "progreso.bloqueado");
    },
  },
});
</script>

<template>
  <article class="medalla" :class="desbloqueado ? 'desbloqueada' : 'bloqueada'">
    <svg class="medalla-svg" width="96" height="96" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient :id="idGradiente" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" class="parada-acento" />
          <stop offset="55%" class="parada-acento-2" />
          <stop offset="100%" class="parada-acento-3" />
        </linearGradient>
      </defs>
      <polygon class="hexagono" points="48,6 84,27 84,69 48,90 12,69 12,27" :fill="`url(#${idGradiente})`" />
      <g class="glifo">
        <path
          v-if="forma === 'estrella'"
          class="glifo-relleno"
          d="M48 30 L52.4 42.6 L64.7 43.3 L55.1 50.7 L58.5 62.6 L48 55.7 L37.5 62.6 L40.9 50.7 L31.3 43.3 L43.6 42.6 Z"
        />
        <path
          v-else-if="forma === 'trofeo'"
          class="glifo-trazo"
          d="M38 30h20v11a10 10 0 0 1-20 0V30Z M38 34h-6a4 4 0 0 0 4 9h2 M58 34h6a4 4 0 0 1-4 9h-2 M48 51v8 M40 63h16"
        />
        <path
          v-else-if="forma === 'escudo'"
          class="glifo-relleno"
          d="M48 29l14 5v12c0 9-6 15-14 19-8-4-14-10-14-19V34l14-5Z"
        />
        <path v-else class="glifo-relleno" d="M52 27 37 51h10l-3 19 15-24h-10l3-19Z" />
      </g>
      <g v-if="!desbloqueado" class="candado">
        <path class="candado-arco" d="M42 55v-4a6 6 0 0 1 12 0v4" />
        <rect class="candado-cuerpo" x="37" y="55" width="22" height="17" rx="3" />
      </g>
    </svg>
    <div class="medalla-texto">
      <h3 class="medalla-nombre">{{ nombre }}</h3>
      <p class="medalla-descripcion">{{ descripcion }}</p>
      <p class="medalla-pie">
        <span class="medalla-estado">{{ estado }}</span>
        <span class="medalla-progreso">{{ progresoTexto }}</span>
      </p>
    </div>
  </article>
</template>

<style scoped>
.medalla {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: var(--c4-superficie);
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-l);
}
.medalla.desbloqueada {
  border-color: color-mix(in srgb, var(--c4-acento) 45%, var(--c4-borde));
}
.medalla.bloqueada {
  color: var(--c4-texto-suave);
}
.medalla-svg {
  flex-shrink: 0;
}
.parada-acento {
  stop-color: var(--c4-acento);
}
.parada-acento-2 {
  stop-color: var(--c4-acento-2);
}
.parada-acento-3 {
  stop-color: var(--c4-acento-3);
}
.hexagono {
  stroke: var(--c4-borde-fuerte);
  stroke-width: 2;
}
.desbloqueada .hexagono {
  stroke: var(--c4-acento);
}
.bloqueada .hexagono {
  fill: var(--c4-superficie-2);
  stroke-dasharray: 4 3;
  stroke: var(--c4-texto-tenue);
}
.glifo {
  color: var(--c4-acento-tinta);
}
.bloqueada .glifo {
  color: var(--c4-texto-tenue);
  opacity: 0.55;
}
.glifo-relleno {
  fill: currentColor;
}
.glifo-trazo {
  fill: none;
  stroke: currentColor;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.candado-arco {
  fill: none;
  stroke: var(--c4-texto-suave);
  stroke-width: 2.5;
  stroke-linecap: round;
}
.candado-cuerpo {
  fill: var(--c4-superficie);
  stroke: var(--c4-texto-suave);
  stroke-width: 2;
}
.medalla-texto {
  min-width: 0;
}
.medalla-nombre {
  margin: 0 0 2px;
  font-size: 15px;
  font-weight: 600;
}
.medalla-descripcion {
  margin: 0 0 6px;
  color: var(--c4-texto-suave);
  font-size: 13px;
}
.medalla-pie {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 10px;
  margin: 0;
  font-size: 12px;
}
.medalla-estado {
  color: var(--c4-acento);
  font-weight: 600;
}
.bloqueada .medalla-estado {
  color: var(--c4-texto-tenue);
}
.medalla-progreso {
  color: var(--c4-texto-tenue);
  font-family: var(--c4-fuente-mono);
}
</style>
