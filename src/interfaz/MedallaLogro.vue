<script lang="ts">
/** Medalla de logro: cinta, corona de laurel, disco de latón con esmalte y glifo grabado. */
import { defineComponent, type PropType } from "vue";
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
    idCinta(): string {
      return `medalla-cinta-${this.uid}`;
    },
    idHoja(): string {
      return `medalla-hoja-${this.uid}`;
    },
    estado(): string {
      return t(this.desbloqueado ? "progreso.desbloqueado" : "progreso.bloqueado");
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
          <stop offset="38%" class="metal-medio" />
          <stop offset="54%" class="metal-claro" />
          <stop offset="100%" class="metal-oscuro" />
        </linearGradient>
        <radialGradient :id="idCampo" cx="34%" cy="26%" r="78%">
          <stop offset="0%" class="campo-claro" />
          <stop offset="60%" class="campo-medio" />
          <stop offset="100%" class="campo-oscuro" />
        </radialGradient>
        <linearGradient :id="idCinta" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" class="cinta-clara" />
          <stop offset="52%" class="cinta-media" />
          <stop offset="100%" class="cinta-oscura" />
        </linearGradient>
        <path :id="idHoja" d="M0 4.8 C-2.6 2.4 -2.6 -2 0 -4.8 C2.6 -2 2.6 2.4 0 4.8 Z" />
      </defs>
      <g class="medallon">
        <g class="cinta">
          <path class="cinta-banda" d="M24 2 39 2 47 28 36 32Z" :fill="`url(#${idCinta})`" />
          <path class="cinta-banda" d="M57 2 72 2 60 32 49 28Z" :fill="`url(#${idCinta})`" />
          <path class="cinta-filete" d="M29.5 3.5 38.5 25.5" />
          <path class="cinta-filete" d="M66.5 3.5 57.5 25.5" />
        </g>
        <g class="laurel">
          <path class="laurel-ramo" d="M47 85.9 A34 34 0 0 1 14.4 53.1" />
          <path class="laurel-ramo" d="M49 85.9 A34 34 0 0 0 81.6 53.1" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(40.9 85.3) rotate(252)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(33.1 82.6) rotate(268)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(26.1 78) rotate(283)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(20.5 72) rotate(298)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(16.5 64.7) rotate(312)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(14.3 56.7) rotate(326)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(55.1 85.3) rotate(108)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(62.9 82.6) rotate(92)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(69.9 78) rotate(77)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(75.5 72) rotate(62)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(79.5 64.7) rotate(48)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(81.7 56.7) rotate(34)" />
        </g>
        <circle class="medallon-canto" cx="48" cy="52" r="30.5" :fill="`url(#${idGradiente})`" />
        <circle class="medallon-cordon" cx="48" cy="52" r="29" />
        <circle class="medallon-filete" cx="48" cy="52" r="27.5" />
        <circle class="medallon-campo" cx="48" cy="52" r="25.2" :fill="`url(#${idCampo})`" />
        <path class="medallon-brillo" d="M23.1 42.9 A26.5 26.5 0 0 1 38.9 27.1" />
        <polygon
          class="hexagono"
          points="48,31 66.2,41.5 66.2,62.5 48,73 29.8,62.5 29.8,41.5"
          :fill="`url(#${idGradiente})`"
        />
        <polygon class="hexagono-grabado" points="48,34 63.6,43 63.6,61 48,70 32.4,61 32.4,43" />
        <g class="glifo" transform="translate(48 53) scale(.78) translate(-48 -46.5)">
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
        <g v-if="!desbloqueado" class="candado" transform="translate(37 39) scale(.75)">
          <circle class="candado-placa" cx="48" cy="49" r="15" />
          <path class="candado-arco" d="M42.5 46v-3.6a5.5 5.5 0 0 1 11 0V46" />
          <rect class="candado-cuerpo" x="39" y="45.5" width="18" height="14" rx="2.5" />
          <circle class="candado-hoja" cx="48" cy="51.3" r="1.8" />
          <path class="candado-garganta" d="M48 52.2v3.4" />
        </g>
        <g v-else class="sello">
          <circle class="sello-fondo" cx="75" cy="75" r="12" />
          <circle class="sello-filete" cx="75" cy="75" r="9.4" />
          <path class="sello-marca" d="m69.6 75 3.9 3.9 7.3-8.3" />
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
  /* Materiales del gabinete: latón, esmalte y cinta, comunes a ambos temas. */
  --lat-claro: #f9e3a2;
  --lat-medio: #c99a4e;
  --lat-oscuro: #6f4820;
  --tinta-grabado: #2a170b;
  position: relative;
  display: flex;
  flex-direction: column;
  text-align: center;
  align-items: center;
  gap: 6px;
  height: 100%;
  min-width: 0;
  padding: 14px 12px;
  color: var(--c4-texto);
  background:
    radial-gradient(
      circle at 50% 0%,
      color-mix(in srgb, var(--c4-acento-3) 10%, transparent),
      transparent 58%
    ),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--c4-superficie) 93%, var(--c4-acento-3)),
      var(--c4-superficie)
    );
  border: 1px solid var(--c4-borde);
  border-radius: var(--c4-radio-l);
  box-shadow: inset 0 1px 0 color-mix(in srgb, #fff 6%, transparent);
}
.medalla.desbloqueada {
  border-color: color-mix(in srgb, var(--c4-acento-3) 48%, var(--c4-borde));
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-acento-3) 16%, transparent),
    inset 0 1px 0 color-mix(in srgb, #fff 8%, transparent);
}
.medalla.bloqueada {
  color: var(--c4-texto-suave);
  background: color-mix(in srgb, var(--c4-superficie) 72%, var(--c4-fondo));
  border-color: var(--c4-borde);
  border-style: dashed;
}
.medalla-svg {
  display: block;
  flex: 0 0 auto;
  width: 96px;
  height: 96px;
}
.metal-claro {
  stop-color: var(--lat-claro);
}
.metal-medio {
  stop-color: var(--lat-medio);
}
.metal-oscuro {
  stop-color: var(--lat-oscuro);
}
.campo-claro {
  stop-color: color-mix(in srgb, var(--c4-acento) 78%, white);
}
.campo-medio {
  stop-color: var(--c4-acento);
}
.campo-oscuro {
  stop-color: color-mix(in srgb, var(--c4-acento) 55%, black);
}
.cinta-clara {
  stop-color: color-mix(in srgb, var(--c4-acento-2) 74%, white);
}
.cinta-media {
  stop-color: var(--c4-acento-2);
}
.cinta-oscura {
  stop-color: color-mix(in srgb, var(--c4-acento-2) 62%, black);
}
.bloqueada .metal-claro {
  stop-color: color-mix(in srgb, var(--c4-borde-fuerte) 32%, var(--c4-superficie-2));
}
.bloqueada .metal-medio {
  stop-color: color-mix(in srgb, var(--c4-borde-fuerte) 70%, var(--c4-superficie-2));
}
.bloqueada .metal-oscuro {
  stop-color: color-mix(in srgb, var(--c4-borde-fuerte) 55%, var(--c4-fondo));
}
.bloqueada .campo-claro {
  stop-color: color-mix(in srgb, var(--c4-borde-fuerte) 28%, var(--c4-superficie-2));
}
.bloqueada .campo-medio {
  stop-color: color-mix(in srgb, var(--c4-borde-fuerte) 42%, var(--c4-superficie-2));
}
.bloqueada .campo-oscuro {
  stop-color: color-mix(in srgb, var(--c4-borde-fuerte) 48%, var(--c4-fondo));
}
.bloqueada .cinta-clara {
  stop-color: color-mix(in srgb, var(--c4-borde) 50%, var(--c4-superficie-2));
}
.bloqueada .cinta-media {
  stop-color: color-mix(in srgb, var(--c4-borde) 66%, var(--c4-superficie-2));
}
.bloqueada .cinta-oscura {
  stop-color: color-mix(in srgb, var(--c4-borde) 50%, var(--c4-fondo));
}
.cinta-banda {
  stroke: color-mix(in srgb, var(--c4-acento-2) 55%, black);
  stroke-width: 0.7;
  stroke-linejoin: round;
}
.cinta-filete {
  fill: none;
  stroke: color-mix(in srgb, var(--c4-acento-3) 60%, white);
  stroke-width: 0.7;
  opacity: 0.6;
}
.bloqueada .cinta-banda {
  stroke: var(--c4-texto-tenue);
  stroke-dasharray: 2.5 2;
}
.bloqueada .cinta-filete {
  stroke: var(--c4-texto-tenue);
  opacity: 0.4;
}
.laurel {
  color: color-mix(in srgb, var(--lat-medio) 58%, var(--lat-oscuro));
}
.laurel-ramo {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.1;
  stroke-linecap: round;
}
.laurel-hoja {
  fill: currentColor;
  opacity: 0.92;
}
.bloqueada .laurel {
  color: var(--c4-texto-tenue);
  opacity: 0.55;
}
.medallon-canto {
  stroke: color-mix(in srgb, var(--lat-oscuro) 78%, black);
  stroke-width: 1.1;
}
.medallon-cordon {
  fill: none;
  stroke: color-mix(in srgb, var(--lat-oscuro) 76%, black);
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-dasharray: 0.1 5.6;
  opacity: 0.75;
}
.medallon-filete {
  fill: none;
  stroke: color-mix(in srgb, var(--lat-oscuro) 62%, black);
  stroke-width: 0.7;
  opacity: 0.65;
}
.medallon-campo {
  stroke: color-mix(in srgb, var(--lat-oscuro) 74%, black);
  stroke-width: 1;
}
.medallon-brillo {
  fill: none;
  stroke: color-mix(in srgb, var(--lat-claro) 70%, white);
  stroke-width: 1.2;
  stroke-linecap: round;
  opacity: 0.55;
}
.bloqueada .medallon-canto,
.bloqueada .medallon-cordon,
.bloqueada .medallon-filete,
.bloqueada .medallon-campo {
  stroke: var(--c4-texto-tenue);
}
.bloqueada .medallon-cordon {
  opacity: 0.45;
}
.bloqueada .medallon-brillo {
  display: none;
}
.hexagono {
  stroke: color-mix(in srgb, var(--lat-oscuro) 80%, black);
  stroke-width: 1;
  stroke-linejoin: round;
}
.hexagono-grabado {
  fill: none;
  stroke: var(--tinta-grabado);
  stroke-width: 0.75;
  stroke-linejoin: round;
  opacity: 0.55;
}
.desbloqueada .hexagono {
  stroke: color-mix(in srgb, var(--lat-oscuro) 82%, black);
}
.bloqueada .hexagono {
  fill: var(--c4-superficie-2);
  stroke: var(--c4-texto-tenue);
  stroke-dasharray: 3 2.5;
}
.bloqueada .hexagono-grabado {
  stroke: var(--c4-texto-tenue);
  opacity: 0.6;
}
.glifo {
  color: var(--tinta-grabado);
}
.bloqueada .glifo {
  color: var(--c4-texto-tenue);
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
.sello-fondo {
  fill: var(--c4-acento);
  stroke: var(--lat-medio);
  stroke-width: 2;
}
.sello-filete {
  fill: none;
  stroke: color-mix(in srgb, var(--c4-acento-tinta) 50%, transparent);
  stroke-width: 0.9;
}
.sello-marca {
  fill: none;
  stroke: var(--c4-acento-tinta);
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.medalla-texto {
  min-width: 0;
}
.medalla-nombre {
  margin: 0 0 2px;
  color: var(--c4-texto);
  font-family: var(--c4-fuente-titulo);
  font-size: 15px;
  font-weight: 700;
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
  font-family: var(--c4-fuente-mono);
  font-variant-numeric: lining-nums tabular-nums;
}
</style>
