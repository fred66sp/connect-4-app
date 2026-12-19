<script lang="ts">
/** Medalla de logro victoriana: cinta, corona de laurel, disco de latón con esmalte y glifo grabado. */
import { defineComponent, type PropType } from "vue";
import { t } from "./textos.ts";

export type FormaMedalla =
  "estrella" | "engranajes" | "torre" | "cristal" | "copa" | "rayo" | "corona" | "tres_estrellas";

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
  <article class="medalla" :class="[desbloqueado ? 'desbloqueada' : 'bloqueada', `forma-${forma}`]">
    <svg class="medalla-svg" width="96" height="96" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient :id="idGradiente" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" class="metal-claro" />
          <stop offset="34%" class="metal-medio" />
          <stop offset="52%" class="metal-claro" />
          <stop offset="78%" class="metal-medio" />
          <stop offset="100%" class="metal-oscuro" />
        </linearGradient>
        <radialGradient :id="idCampo" cx="34%" cy="26%" r="78%">
          <stop offset="0%" class="campo-claro" />
          <stop offset="58%" class="campo-medio" />
          <stop offset="100%" class="campo-oscuro" />
        </radialGradient>
        <linearGradient :id="idCinta" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" class="cinta-clara" />
          <stop offset="50%" class="cinta-media" />
          <stop offset="100%" class="cinta-oscura" />
        </linearGradient>
        <path :id="idHoja" d="M0 4.6 C-2.5 2.3 -2.5 -2 0 -4.6 C2.5 -2 2.5 2.3 0 4.6 Z" />
      </defs>
      <g class="medallon">
        <g class="cinta">
          <path class="cinta-banda" d="M23 2 39 2 47 27 36 32Z" :fill="`url(#${idCinta})`" />
          <path class="cinta-banda" d="M57 2 73 2 60 32 49 27Z" :fill="`url(#${idCinta})`" />
          <path class="cinta-sombra" d="M39 2 48 17 57 2 54 2 48 12 42 2Z" />
          <path class="cinta-filete" d="M28.5 3.5 38.5 25" />
          <path class="cinta-filete" d="M67.5 3.5 57.5 25" />
          <path class="cinta-filete" d="M25.5 4.5 35 26.5" />
          <path class="cinta-filete" d="M70.5 4.5 61 26.5" />
        </g>
        <g class="laurel">
          <path class="laurel-ramo" d="M47 86.4 A34.5 34.5 0 0 1 13.8 53.1" />
          <path class="laurel-ramo" d="M49 86.4 A34.5 34.5 0 0 0 82.2 53.1" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(41 86) rotate(252)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(34 83.5) rotate(267)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(27.6 79.3) rotate(282)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(22.4 73.7) rotate(296)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(18.6 67) rotate(309)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(16.2 59.7) rotate(321)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(15.3 52) rotate(332)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(55 86) rotate(108)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(62 83.5) rotate(93)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(68.4 79.3) rotate(78)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(73.6 73.7) rotate(64)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(77.4 67) rotate(51)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(79.8 59.7) rotate(39)" />
          <use :href="`#${idHoja}`" class="laurel-hoja" transform="translate(80.7 52) rotate(28)" />
          <circle class="laurel-baya" cx="39" cy="87.2" r="1.1" />
          <circle class="laurel-baya" cx="57" cy="87.2" r="1.1" />
          <circle class="laurel-baya" cx="14.5" cy="44" r="1.1" />
          <circle class="laurel-baya" cx="81.5" cy="44" r="1.1" />
        </g>
        <circle class="medallon-sombra" cx="48" cy="54" r="31" />
        <circle class="medallon-canto" cx="48" cy="52.5" r="30.5" :fill="`url(#${idGradiente})`" />
        <circle class="medallon-cordon" cx="48" cy="52.5" r="29" />
        <circle class="medallon-granos" cx="48" cy="52.5" r="26.7" />
        <circle class="medallon-filete" cx="48" cy="52.5" r="26" />
        <circle class="medallon-campo" cx="48" cy="52.5" r="24.6" :fill="`url(#${idCampo})`" />
        <path class="medallon-brillo" d="M23.4 43.6 A26 26 0 0 1 39 27.4" />
        <polygon
          class="hexagono"
          points="48,31.5 66,41.8 66,63.2 48,73.5 30,63.2 30,41.8"
          :fill="`url(#${idGradiente})`"
        />
        <polygon class="hexagono-grabado" points="48,34.5 63.4,43.4 63.4,61.6 48,70.5 32.6,61.6 32.6,43.4" />
        <g class="glifo" transform="translate(48 53) scale(.78) translate(-48 -46.5)">
          <path
            v-if="forma === 'estrella'"
            class="glifo-relleno"
            d="M48 28.8 52.4 40.6 65 41.2 55 48.8 58.5 60.8 48 53.6 37.5 60.8 41 48.8 31 41.2 43.6 40.6Z"
          />
          <template v-else-if="forma === 'engranajes'">
            <path
              class="glifo-relleno"
              d="M44 28 46.2 31.6 50.4 30.4 51.2 34.8 55.4 35.6 53.8 39.8 57 42.8 53.6 45.6 55 49.8 50.6 50.8 49.8 55.2 45.5 53.8 42.8 57 39.6 54 35.5 55.4 34.6 51 30.4 50.2 32 46 28.8 43 32.2 40.2 30.8 36 35.2 35 36 30.6 40.3 32 43 28.8Z"
            />
            <path
              class="glifo-relleno"
              d="M62 43.2 63.7 45.6 66.6 45 66.8 48 69.6 49.2 68.2 52 70 54.6 67.2 56.4 67.8 59.4 64.8 59.8 64 62.8 61.2 61.6 58.8 63.6 57 61 54 61.2 53.8 58.2 51 57 52.4 54.2 50.6 51.8 53.4 50 52.8 47 55.8 46.6 56.6 43.6 59.6 44.8Z"
            />
            <circle class="glifo-vacio" cx="43" cy="43" r="4.2" />
            <circle class="glifo-vacio" cx="60" cy="53.4" r="3.2" />
          </template>
          <template v-else-if="forma === 'torre'">
            <path
              class="glifo-relleno"
              d="M38 62.5V32.5h4.2v4.2h4.1v-4.2h4.4v4.2h4.2v-4.2h4.1v4.2h4.2v4.2h-2.2v18.4h2.6v3.2H38Zm8.4-2.8h3.4V50c0-1.9 1.3-3.3 3.1-3.3s3.1 1.4 3.1 3.3v9.7H56v-12h-9.6Z"
            />
          </template>
          <template v-else-if="forma === 'cristal'">
            <path class="glifo-relleno" d="M48 27.5 58.8 38.8 55.6 57.6 48 65 40.4 57.6 37.2 38.8Z" />
            <path class="glifo-linea" d="M48 27.5V65M37.2 38.8 48 46.2l10.8-7.4M40.4 57.6 48 46.2l7.6 11.4" />
          </template>
          <template v-else-if="forma === 'copa'">
            <path
              class="glifo-relleno"
              d="M36.5 28.5h23v12.2c0 6.8-4.7 11.2-11.5 11.2s-11.5-4.4-11.5-11.2Zm-5.2 3.2h3.2v7.7c0 4 2.3 6.4 5.8 7.1v3.2c-5.8-.2-9-3.3-9-9.2Zm27.4 0h3.2v8.8c0 5.9-3.2 9-9 9.2v-3.2c3.5-.7 5.8-3.1 5.8-7.1ZM48 52v9.3m-8.2 2.2h16.4v3.2H39.8Zm3.5-3.2h9.4l1 3.2H42.5Z"
            />
          </template>
          <path
            v-else-if="forma === 'rayo'"
            class="glifo-relleno"
            d="M51.5 27.5 35.8 50.2h10.4l-2.4 17 19.4-22.8H50.6Z"
          />
          <template v-else-if="forma === 'corona'">
            <path
              class="glifo-relleno"
              d="M33.5 34.5 39.4 48l8.6-15.5L56.6 48l5.9-13.5 2.3 26H31.2Zm3.9 21.3v4.8h22.2v-4.8Z"
            />
            <circle class="glifo-relleno" cx="33.2" cy="32.5" r="2.3" />
            <circle class="glifo-relleno" cx="48" cy="30.2" r="2.3" />
            <circle class="glifo-relleno" cx="62.8" cy="32.5" r="2.3" />
          </template>
          <template v-else>
            <path
              class="glifo-relleno"
              d="M48 27.6 51.2 36.6 60.8 36.8 53 42.6 55.8 51.8 48 46.4 40.2 51.8 43 42.6 35.2 36.8 44.8 36.6Z"
            />
            <path
              class="glifo-relleno"
              d="M36.2 51 38.5 56.4 44.2 56.6 39.7 60.2 41.2 65.8 36.2 62.5 31.2 65.8 32.7 60.2 28.2 56.6 33.9 56.4Z"
            />
            <path
              class="glifo-relleno"
              d="M59.8 51 62.1 56.4 67.8 56.6 63.3 60.2 64.8 65.8 59.8 62.5 54.8 65.8 56.3 60.2 51.8 56.6 57.5 56.4Z"
            />
          </template>
        </g>
        <g v-if="!desbloqueado" class="candado" transform="translate(36.5 38.5) scale(.75)">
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
  --campo-claro: #3d7d73;
  --campo-medio: #1c5b55;
  --campo-oscuro: #0a2d2c;
  --cinta-clara: #b55040;
  --cinta-media: #8e382d;
  --cinta-oscura: #4e1915;
  --glifo-color: #2a170b;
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
.medalla.forma-engranajes,
.medalla.forma-tres_estrellas {
  --campo-claro: #3f7b69;
  --campo-medio: #1c564c;
  --campo-oscuro: #092b29;
  --cinta-clara: #4f8d72;
  --cinta-media: #25624f;
  --cinta-oscura: #103629;
}
.medalla.forma-torre,
.medalla.forma-rayo {
  --campo-claro: #396a63;
  --campo-medio: #164b49;
  --campo-oscuro: #072728;
  --cinta-clara: #b75040;
  --cinta-media: #843127;
  --cinta-oscura: #471512;
}
.medalla.forma-cristal {
  --campo-claro: #5d8ea0;
  --campo-medio: #2b5d70;
  --campo-oscuro: #0e2d3d;
  --cinta-clara: #9fc6d4;
  --cinta-media: #5e8fa2;
  --cinta-oscura: #274b5c;
  --glifo-color: #e8fbff;
}
.medalla.forma-copa {
  --campo-claro: #4e7f70;
  --campo-medio: #22584f;
  --campo-oscuro: #0b2d2a;
  --cinta-clara: #e0bb6d;
  --cinta-media: #b17f32;
  --cinta-oscura: #5f3d12;
}
.medalla.forma-corona {
  --campo-claro: #7b4035;
  --campo-medio: #56271f;
  --campo-oscuro: #2b100e;
  --cinta-clara: #548b70;
  --cinta-media: #2a6250;
  --cinta-oscura: #11362a;
}
.medalla.desbloqueada {
  border-color: color-mix(in srgb, var(--c4-acento-3) 48%, var(--c4-borde));
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--c4-acento-3) 16%, transparent),
    inset 0 1px 0 color-mix(in srgb, #fff 8%, transparent);
}
.medalla.bloqueada {
  --campo-claro: color-mix(in srgb, var(--c4-borde-fuerte) 28%, var(--c4-superficie-2));
  --campo-medio: color-mix(in srgb, var(--c4-borde-fuerte) 42%, var(--c4-superficie-2));
  --campo-oscuro: color-mix(in srgb, var(--c4-borde-fuerte) 48%, var(--c4-fondo));
  --cinta-clara: color-mix(in srgb, var(--c4-borde) 56%, var(--c4-superficie-2));
  --cinta-media: color-mix(in srgb, var(--c4-borde) 70%, var(--c4-superficie-2));
  --cinta-oscura: color-mix(in srgb, var(--c4-borde) 55%, var(--c4-fondo));
  --glifo-color: var(--c4-texto-tenue);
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
  stop-color: var(--campo-claro);
}
.campo-medio {
  stop-color: var(--campo-medio);
}
.campo-oscuro {
  stop-color: var(--campo-oscuro);
}
.cinta-clara {
  stop-color: var(--cinta-clara);
}
.cinta-media {
  stop-color: var(--cinta-media);
}
.cinta-oscura {
  stop-color: var(--cinta-oscura);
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
.cinta-banda {
  stroke: color-mix(in srgb, var(--cinta-oscura) 70%, black);
  stroke-width: 0.7;
  stroke-linejoin: round;
}
.cinta-sombra {
  fill: color-mix(in srgb, #000 30%, transparent);
}
.cinta-filete {
  fill: none;
  stroke: color-mix(in srgb, var(--lat-claro) 62%, white);
  stroke-width: 0.65;
  opacity: 0.58;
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
.laurel-baya {
  fill: var(--lat-claro);
  stroke: var(--lat-oscuro);
  stroke-width: 0.4;
}
.bloqueada .laurel {
  color: var(--c4-texto-tenue);
  opacity: 0.55;
}
.medallon-sombra {
  fill: #000;
  opacity: 0.22;
}
.medallon-canto {
  stroke: color-mix(in srgb, var(--lat-oscuro) 78%, black);
  stroke-width: 1.2;
}
.medallon-cordon {
  fill: none;
  stroke: color-mix(in srgb, var(--lat-oscuro) 76%, black);
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-dasharray: 0.1 5.6;
  opacity: 0.78;
}
.medallon-granos {
  fill: none;
  stroke: color-mix(in srgb, var(--lat-claro) 55%, var(--lat-oscuro));
  stroke-width: 1.2;
  stroke-linecap: round;
  stroke-dasharray: 0.1 3.1;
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
.bloqueada .medallon-granos,
.bloqueada .medallon-filete,
.bloqueada .medallon-campo {
  stroke: var(--c4-texto-tenue);
}
.bloqueada .medallon-cordon,
.bloqueada .medallon-granos {
  opacity: 0.45;
}
.bloqueada .medallon-brillo,
.bloqueada .medallon-sombra {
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
  color: var(--glifo-color);
}
.glifo-relleno {
  fill: currentColor;
}
.forma-cristal .glifo-relleno {
  stroke: var(--c4-acento-3);
  stroke-width: 0.7;
}
.glifo-linea {
  fill: none;
  stroke: var(--campo-medio);
  stroke-width: 1.4;
  stroke-linejoin: round;
  opacity: 0.85;
}
.glifo-vacio {
  fill: var(--campo-medio);
}
.glifo-trazo {
  fill: none;
  stroke: currentColor;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.forma-estrella .glifo,
.forma-copa .glifo,
.forma-corona .glifo,
.forma-tres_estrellas .glifo {
  color: #2a170b;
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
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.01em;
  line-height: 1.25;
}
.medalla-descripcion {
  margin: 0 0 6px;
  color: var(--c4-texto-suave);
  font-size: 14px;
  line-height: 1.48;
}
.medalla-pie {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px 10px;
  margin: 0;
  font-size: 13px;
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
@media (prefers-reduced-motion: no-preference) {
  .medalla.desbloqueada .medallon {
    transition: transform var(--c4-dur-entrada) var(--c4-curva);
  }
  .medalla.desbloqueada:hover .medallon {
    transform: translateY(-1px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .medalla.desbloqueada .medallon {
    transition: none;
  }
  .medalla.desbloqueada:hover .medallon {
    transform: none;
  }
}
</style>
