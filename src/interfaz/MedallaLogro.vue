<script lang="ts">
/** Medalla de logro: medallón grabado con laurel, glifo por forma y candado si está bloqueada. */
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
    idCampo(): string {
      return `medalla-campo-${this.uid}`;
    },
    idHoja(): string {
      return `medalla-hoja-${this.uid}`;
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
        <linearGradient :id="idGradiente" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" class="metal-claro" />
          <stop offset="46%" class="metal-medio" />
          <stop offset="100%" class="metal-oscuro" />
        </linearGradient>
        <radialGradient :id="idCampo" cx="34%" cy="26%" r="78%">
          <stop offset="0%" class="campo-claro" />
          <stop offset="60%" class="campo-medio" />
          <stop offset="100%" class="campo-oscuro" />
        </radialGradient>
        <path :id="idHoja" d="M0 4.8 C-2.6 2.4 -2.6 -2 0 -4.8 C2.6 -2 2.6 2.4 0 4.8 Z" />
      </defs>
      <g class="medallon">
        <circle class="medallon-canto" cx="48" cy="48" r="44" :fill="`url(#${idGradiente})`" />
        <circle class="medallon-cordon" cx="48" cy="48" r="41.8" />
        <circle class="medallon-filete" cx="48" cy="48" r="39.2" />
        <circle class="medallon-campo" cx="48" cy="48" r="36.8" :fill="`url(#${idCampo})`" />
        <g class="laurel">
          <path class="laurel-ramo" d="M45.7 80.9 A33 33 0 0 1 15.7 54.9" />
          <path class="laurel-ramo" d="M50.3 80.9 A33 33 0 0 0 80.3 54.9" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(16.6 58.2) rotate(320)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(20.6 66.5) rotate(304)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(26.8 73.3) rotate(288)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(34.6 78.1) rotate(272)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(42.3 80.5) rotate(258)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(79.4 58.2) rotate(40)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(75.4 66.5) rotate(56)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(69.2 73.3) rotate(72)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(61.4 78.1) rotate(88)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(53.7 80.5) rotate(102)" />
        </g>
        <polygon
          class="hexagono"
          points="48,20 72.5,33.8 72.5,62.2 48,76 23.5,62.2 23.5,33.8"
          :fill="`url(#${idGradiente})`"
        />
        <polygon class="hexagono-grabado" points="48,24.5 68.7,36 68.7,60 48,71.5 27.3,60 27.3,36" />
        <g class="glifo">
          <path
            v-if="forma === 'estrella'"
            class="glifo-relleno"
            d="M48 30.5 L52 41.5 L63.7 41.9 L54.5 49.1 L57.7 60.3 L48 53.8 L38.3 60.3 L41.5 49.1 L32.3 41.9 L44 41.5 Z"
          />
          <path
            v-else-if="forma === 'trofeo'"
            class="glifo-trazo"
            d="M37.5 30h21v11.5c0 6.2-4.5 10.5-10.5 10.5S37.5 47.7 37.5 41.5V30Z M37.5 33.5h-5a4 4 0 0 0 4 9.5h1.8 M58.5 33.5h5a4 4 0 0 1-4 9.5h-1.8 M48 52v8 M41 62.5h14 M44 62.5v-2.5h8v2.5"
          />
          <path
            v-else-if="forma === 'escudo'"
            class="glifo-relleno"
            d="M48 29 63 34.5v12c0 8.5-6.2 14.7-15 19-8.8-4.3-15-10.5-15-19v-12L48 29Z"
          />
          <path v-else class="glifo-relleno" d="M51 28.5 37 49.5h9.5l-2.2 16 18-20.5H50.8L51 28.5Z" />
        </g>
        <g v-if="!desbloqueado" class="candado" transform="translate(36 36) scale(.8)">
          <circle class="candado-placa" cx="48" cy="49" r="15" />
          <path class="candado-arco" d="M42.5 46v-3.6a5.5 5.5 0 0 1 11 0V46" />
          <rect class="candado-cuerpo" x="39" y="45.5" width="18" height="14" rx="2.5" />
          <circle class="candado-hoja" cx="48" cy="51.3" r="1.8" />
          <path class="candado-garganta" d="M48 52.2v3.4" />
        </g>
        <g v-else>
          <circle
            cx="75"
            cy="75"
            r="13"
            fill="var(--c4-acento)"
            stroke="var(--c4-superficie)"
            stroke-width="2"
          />
          <path d="m69 75 4 4 8-9" fill="none" stroke="var(--c4-acento-tinta)" stroke-width="3" />
        </g>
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
  position: relative;
  display: flex;
  flex-direction: column;
  text-align: center;
  align-items: center;
  gap: 6px;
  padding: 14px 14px 14px 12px;
  color: var(--c4-texto);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--c4-superficie) 93%, var(--c4-acento-3)),
    var(--c4-superficie)
  );
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-l);
}
.medalla.desbloqueada {
  border-color: color-mix(in srgb, var(--c4-acento-3) 48%, var(--c4-borde));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c4-acento-3) 16%, transparent);
}
.medalla.bloqueada {
  color: var(--c4-texto-suave);
  background: color-mix(in srgb, var(--c4-superficie) 72%, var(--c4-fondo));
  border-color: var(--c4-borde);
  border-style: dashed;
}
.medalla-svg {
  flex: 0 0 auto;
  filter: drop-shadow(0 1.5px 1.5px color-mix(in srgb, black 26%, transparent));
}
.bloqueada .medalla-svg {
  filter: drop-shadow(0 1px 1px color-mix(in srgb, black 16%, transparent));
}
.metal-claro,
.campo-claro {
  stop-color: color-mix(in srgb, var(--c4-acento-3) 58%, white);
}
.metal-medio,
.campo-medio {
  stop-color: var(--c4-acento-3);
}
.metal-oscuro,
.campo-oscuro {
  stop-color: color-mix(in srgb, var(--c4-acento-3) 54%, black);
}
.bloqueada .metal-claro,
.bloqueada .campo-claro {
  stop-color: color-mix(in srgb, var(--c4-borde-fuerte) 42%, var(--c4-superficie-2));
}
.bloqueada .metal-medio,
.bloqueada .campo-medio {
  stop-color: color-mix(in srgb, var(--c4-borde-fuerte) 78%, var(--c4-superficie-2));
}
.bloqueada .metal-oscuro,
.bloqueada .campo-oscuro {
  stop-color: color-mix(in srgb, var(--c4-borde-fuerte) 60%, var(--c4-fondo));
}
.medallon-canto {
  stroke: color-mix(in srgb, var(--c4-acento-tinta) 45%, var(--c4-acento-3));
  stroke-width: 1.1;
}
.medallon-cordon {
  fill: none;
  stroke: color-mix(in srgb, var(--c4-acento-tinta) 50%, var(--c4-acento-3));
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-dasharray: 0.1 6.2;
  opacity: 0.8;
}
.medallon-filete {
  fill: none;
  stroke: color-mix(in srgb, var(--c4-acento-tinta) 36%, var(--c4-acento-3));
  stroke-width: 0.8;
  opacity: 0.7;
}
.medallon-campo {
  stroke: color-mix(in srgb, var(--c4-acento-tinta) 35%, var(--c4-acento-3));
  stroke-width: 0.9;
}
.laurel {
  color: color-mix(in srgb, var(--c4-acento-tinta) 55%, var(--c4-acento-3));
}
.laurel-ramo {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.1;
  stroke-linecap: round;
  opacity: 0.85;
}
.laurel-hoja {
  fill: currentColor;
  opacity: 0.9;
}
.hexagono {
  stroke: color-mix(in srgb, var(--c4-acento-tinta) 42%, var(--c4-acento-3));
  stroke-width: 1.2;
  stroke-linejoin: round;
}
.hexagono-grabado {
  fill: none;
  stroke: color-mix(in srgb, var(--c4-acento-tinta) 32%, var(--c4-acento-3));
  stroke-width: 0.8;
  stroke-linejoin: round;
  opacity: 0.8;
}
.desbloqueada .hexagono {
  stroke: color-mix(in srgb, var(--c4-acento-tinta) 55%, var(--c4-acento-3));
}
.bloqueada .hexagono {
  fill: var(--c4-superficie-2);
  stroke: var(--c4-texto-tenue);
  stroke-dasharray: 3 2.5;
}
.bloqueada .medallon-canto,
.bloqueada .medallon-cordon,
.bloqueada .medallon-filete,
.bloqueada .medallon-campo {
  stroke: var(--c4-texto-tenue);
}
.bloqueada .medallon-cordon {
  opacity: 0.5;
}
.bloqueada .laurel {
  color: var(--c4-superficie);
}
.glifo {
  color: var(--c4-acento-tinta);
}
.bloqueada .glifo {
  color: var(--c4-texto-suave);
}
.glifo-relleno {
  fill: currentColor;
}
.glifo-trazo {
  fill: none;
  stroke: currentColor;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.candado-placa {
  fill: var(--c4-superficie);
  stroke: var(--c4-borde-fuerte);
  stroke-width: 1.4;
}
.candado-arco {
  fill: none;
  stroke: var(--c4-texto);
  stroke-width: 2.4;
  stroke-linecap: round;
}
.candado-cuerpo {
  fill: var(--c4-superficie);
  stroke: var(--c4-texto);
  stroke-width: 2;
}
.candado-hoja {
  fill: var(--c4-texto);
}
.candado-garganta {
  fill: none;
  stroke: var(--c4-texto);
  stroke-width: 1.6;
  stroke-linecap: round;
}
.medalla-texto {
  min-width: 0;
}
.medalla-nombre {
  margin: 0 0 2px;
  color: var(--c4-texto);
  font-family: var(--c4-fuente);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.25;
}
.medalla-descripcion {
  margin: 0 0 6px;
  color: var(--c4-texto-suave);
  font-size: 13px;
  line-height: 1.45;
}
.medalla-pie {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px 10px;
  margin: 0;
  font-size: 12px;
}
.medalla-estado {
  color: var(--c4-acento);
  font-weight: 600;
  letter-spacing: 0.02em;
}
.bloqueada .medalla-nombre {
  color: var(--c4-texto-suave);
}
.bloqueada .medalla-estado {
  color: var(--c4-texto-tenue);
}
.medalla-progreso {
  color: var(--c4-texto-tenue);
  font-family: var(--c4-fuente);
  font-variant-numeric: lining-nums tabular-nums;
}
</style>
