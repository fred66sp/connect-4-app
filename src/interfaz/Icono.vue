<script lang="ts">
/** Iconografía propia de 24 px, trazo uniforme y color heredado. */
import { defineComponent, type PropType } from "vue";

export type NombreIcono =
  | "inicio"
  | "jugar"
  | "configuracion"
  | "progreso"
  | "claro"
  | "oscuro"
  | "sonido"
  | "silencio"
  | "deshacer"
  | "pista"
  | "cerrar"
  | "reiniciar"
  | "flecha";

export default defineComponent({
  name: "IconoInterfaz",
  props: {
    nombre: { type: String as PropType<NombreIcono>, required: true },
  },
});
</script>

<template>
  <svg
    class="icono"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <template v-if="nombre === 'inicio'">
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M10 20v-5h4v5" />
    </template>
    <template v-else-if="nombre === 'jugar'">
      <path d="M8 5.5 19 12 8 18.5Z" />
    </template>
    <template v-else-if="nombre === 'configuracion'">
      <path d="M4 7h16M4 17h16" />
      <circle cx="9" cy="7" r="2.5" />
      <circle cx="15" cy="17" r="2.5" />
    </template>
    <template v-else-if="nombre === 'progreso'">
      <path d="M5 20v-7M12 20V4M19 20v-11" />
    </template>
    <template v-else-if="nombre === 'claro'">
      <circle cx="12" cy="12" r="4" />
      <path
        d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7"
      />
    </template>
    <template v-else-if="nombre === 'oscuro'">
      <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z" />
    </template>
    <template v-else-if="nombre === 'sonido'">
      <path d="M4 9.5h3L12 5v14l-5-4.5H4Z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7 7 0 0 1 0 11" />
    </template>
    <template v-else-if="nombre === 'silencio'">
      <path d="M4 9.5h3L12 5v14l-5-4.5H4Z" />
      <path d="m16 9.5 5 5M21 9.5l-5 5" />
    </template>
    <template v-else-if="nombre === 'deshacer'">
      <path d="M8 7 4 11l4 4" />
      <path d="M4 11h10a5 5 0 0 1 0 10h-2" />
    </template>
    <template v-else-if="nombre === 'pista'">
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.5 10.8c.6.5 1 1.2 1 2V16h5v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" />
    </template>
    <template v-else-if="nombre === 'cerrar'">
      <path d="M6 6l12 12M18 6 6 18" />
    </template>
    <template v-else-if="nombre === 'reiniciar'">
      <path d="M20 12a8 8 0 1 1-2.34-5.66" />
      <path d="M20 4v5h-5" />
    </template>
    <template v-else-if="nombre === 'flecha'">
      <path d="M4 12h16M14 6l6 6-6 6" />
    </template>
  </svg>
</template>

<style scoped>
.icono {
  display: inline-block;
  flex-shrink: 0;
  vertical-align: middle;
}
</style>
