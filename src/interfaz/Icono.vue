<script lang="ts">
/** Iconografía victoriana de 24 px: siluetas grabadas con huecos y color heredado. */
import { defineComponent, type PropType } from "vue";

export type NombreIcono =
  | "inicio"
  | "jugar"
  | "configuracion"
  | "progreso"
  | "academia"
  | "claro"
  | "oscuro"
  | "sonido"
  | "silencio"
  | "deshacer"
  | "pista"
  | "cerrar"
  | "reiniciar"
  | "flecha"
  | "clasica"
  | "rapida"
  | "mejor_de_tres"
  | "entrenamiento";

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
      <path
        fill="currentColor"
        stroke="none"
        fill-rule="evenodd"
        d="M12 2.4 2.2 10.1v1.8L4.5 10v10h15V10l2.3 1.9v-1.8L12 2.4Zm-5.4 9.4h3.2v2.8H6.6v-2.8Zm8 0h3.2v2.8h-3.2v-2.8Zm-4.2 3.8h3.2v4.2h-3.2v-4.2Z"
      />
      <path fill="currentColor" stroke="none" d="M16.2 5.2H18v3.3h-1.8Z" />
    </template>
    <template v-else-if="nombre === 'jugar'">
      <path
        fill="currentColor"
        stroke="none"
        fill-rule="evenodd"
        d="M6.9 4.2 19.6 12 6.9 19.8V4.2Zm2.2 4.8v6l5.4-3-5.4-3Z"
      />
    </template>
    <template v-else-if="nombre === 'configuracion'">
      <path
        fill="currentColor"
        stroke="none"
        fill-rule="evenodd"
        d="M18.94 10.1 19.13 10.99 21.55 11.02 21.55 12.98 19.13 13.01 18.94 13.9 18.25 15.57 17.76 16.32 19.44 18.06 18.06 19.44 16.32 17.76 15.57 18.25 13.9 18.94 13.01 19.13 12.98 21.55 11.02 21.55 10.99 19.13 10.1 18.94 8.43 18.25 7.68 17.76 5.94 19.44 4.56 18.06 6.24 16.32 5.75 15.57 5.06 13.9 4.87 13.01 2.45 12.98 2.45 11.02 4.87 10.99 5.06 10.1 5.75 8.43 6.24 7.68 4.56 5.94 5.94 4.56 7.68 6.24 8.43 5.75 10.1 5.06 10.99 4.87 11.02 2.45 12.98 2.45 13.01 4.87 13.9 5.06 15.57 5.75 16.32 6.24 18.06 4.56 19.44 5.94 17.76 7.68 18.25 8.43ZM9.6 12a2.4 2.4 0 1 0 4.8 0 2.4 2.4 0 1 0-4.8 0ZM10.85 8.7a1.15 1.15 0 1 0 2.3 0 1.15 1.15 0 1 0-2.3 0ZM10.85 15.3a1.15 1.15 0 1 0 2.3 0 1.15 1.15 0 1 0-2.3 0ZM7.55 12a1.15 1.15 0 1 0 2.3 0 1.15 1.15 0 1 0-2.3 0ZM14.15 12a1.15 1.15 0 1 0 2.3 0 1.15 1.15 0 1 0-2.3 0Z"
      />
    </template>
    <template v-else-if="nombre === 'academia'">
      <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
        <path
          d="M12 6.6C9.6 4.9 6.6 4.4 3.4 5.2v13.1c3.2-.8 6.2-.3 8.6 1.4 2.4-1.7 5.4-2.2 8.6-1.4V5.2c-3.2-.8-6.2-.3-8.6 1.4Z"
        />
        <path d="M12 6.6v13.1" />
        <path
          d="M6 9.4c1.4 0 2.6.3 3.6.9M6 12.2c1.4 0 2.6.3 3.6.9M14.4 10.3c1-.6 2.2-.9 3.6-.9M14.4 13.1c1-.6 2.2-.9 3.6-.9"
        />
      </g>
    </template>
    <template v-else-if="nombre === 'progreso'">
      <g fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round">
        <path d="M11.4 20.4C7.2 19.9 4 17 2.8 12.8" />
        <path d="M12.6 20.4C16.8 19.9 20 17 21.2 12.8" />
      </g>
      <g fill="currentColor" stroke="none">
        <path d="M4.4 14.2C3 13 2.5 11.3 3 9.8c1.4.8 2.1 2.4 1.4 4.4Z" />
        <path d="M5.8 17.1C4.7 15.5 4.9 13.6 6 12.2c1 1.1 1 3-.2 4.9Z" />
        <path d="M8.5 19.5c-1-1.4-.8-3.2.4-4.5 1 1.1.9 2.9-.4 4.5Z" />
        <path d="M19.6 14.2c1.4-1.2 1.9-2.9 1.4-4.4-1.4.8-2.1 2.4-1.4 4.4Z" />
        <path d="M18.2 17.1c1.1-1.6.9-3.5-.2-4.9-1 1.1-1 3 .2 4.9Z" />
        <path d="M15.5 19.5c1-1.4.8-3.2-.4-4.5-1 1.1-.9 2.9.4 4.5Z" />
        <path d="M12 3.2l1.4 3.2 3.5.4-2.6 2.3.7 3.5L12 10.9l-3 1.7.7-3.5-2.6-2.3 3.5-.4Z" />
      </g>
    </template>
    <template v-else-if="nombre === 'claro'">
      <path
        fill="currentColor"
        stroke="none"
        fill-rule="evenodd"
        d="M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm0 1.6a2.9 2.9 0 1 1 0 5.8 2.9 2.9 0 0 1 0-5.8Z"
      />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <g fill="currentColor" stroke="none">
        <path d="M12 1 13 4.8h-2Z" />
        <path d="M12 23 13 19.2h-2Z" />
        <path d="M1 12l3.8-1v2Z" />
        <path d="M23 12l-3.8-1v2Z" />
        <path d="M3 3l2.7 1.4-1.3 1.3Z" />
        <path d="M21 3l-2.7 1.4 1.3 1.3Z" />
        <path d="M21 21l-2.7-1.4 1.3-1.3Z" />
        <path d="M3 21l2.7-1.4-1.3-1.3Z" />
      </g>
    </template>
    <template v-else-if="nombre === 'oscuro'">
      <path fill="currentColor" stroke="none" d="M15.6 3.1A8.8 8.8 0 1 0 20.9 15.7 7.4 7.4 0 0 1 15.6 3.1Z" />
      <g fill="currentColor" stroke="none">
        <path d="M17.8 3.7 18.5 5.4l1.8.2-1.4 1.2.4 1.8-1.5-.9-1.6.9.4-1.8-1.3-1.2 1.8-.2Z" />
        <path d="M20.7 8.2 21.1 9.2l1.1.1-.8.7.2 1.1-.9-.5-1 .5.3-1.1-.8-.7 1.1-.1Z" />
        <circle cx="18.2" cy="13.2" r=".75" />
      </g>
    </template>
    <template v-else-if="nombre === 'sonido'">
      <path
        fill="currentColor"
        stroke="none"
        d="M12 3.2c-2.6 0-4.4 2-4.4 4.8 0 2.1-.7 3.6-1.9 4.9-.4.4-.1 1 .4 1h11.8c.5 0 .8-.6.4-1-1.2-1.3-1.9-2.8-1.9-4.9 0-2.8-1.8-4.8-4.4-4.8Z"
      />
      <circle cx="12" cy="2.2" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="15.9" r="1.8" fill="currentColor" stroke="none" />
      <path
        d="M3.2 8.3c-1 2.4-1 5.1 0 7.5M20.8 8.3c1 2.4 1 5.1 0 7.5"
        fill="none"
        stroke="currentColor"
        stroke-width="1.3"
        stroke-linecap="round"
      />
    </template>
    <template v-else-if="nombre === 'silencio'">
      <path
        fill="currentColor"
        stroke="none"
        fill-rule="evenodd"
        d="M12 3.2c-2.6 0-4.4 2-4.4 4.8 0 2.1-.7 3.6-1.9 4.9-.4.4-.1 1 .4 1h11.8c.5 0 .8-.6.4-1-1.2-1.3-1.9-2.8-1.9-4.9 0-2.8-1.8-4.8-4.4-4.8ZM2.8 4.2 4.2 2.8 21.2 19.8 19.8 21.2Z"
      />
      <circle cx="12" cy="2.2" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="15.9" r="1.8" fill="currentColor" stroke="none" />
    </template>
    <template v-else-if="nombre === 'deshacer'">
      <path
        fill="currentColor"
        stroke="none"
        d="M8.5 4.5 2.4 9.6l6.1 5.2v-3.4c3.5 0 6.3 1.8 7.5 4.6l2.2-.9c-1.5-4.3-5.2-6.8-9.7-6.8V4.5Z"
      />
    </template>
    <template v-else-if="nombre === 'pista'">
      <path
        fill="currentColor"
        stroke="none"
        fill-rule="evenodd"
        d="M20.9 2.8C15.8 3 11 4.7 8 7.7 5.9 9.8 4.6 12.5 4.4 15.4c-.05 1.1.1 2 .4 2.8L2.8 21.2l3.8-2.2c.9.3 1.9.4 2.9.3 2.6-.2 5-1.4 6.6-3.5 2.5-3.2 3.3-7.5 4.8-13ZM19.1 4.7 5.5 18.4l-.8-.8L18.3 3.9Z"
      />
      <path
        d="M4.6 19.1 2.5 21.4"
        fill="none"
        stroke="currentColor"
        stroke-width="1.4"
        stroke-linecap="round"
      />
    </template>
    <template v-else-if="nombre === 'cerrar'">
      <g fill="currentColor" stroke="none">
        <path
          d="M2.4 3.4c1.6-.3 3.1-.1 4.2.8l13.2 13.2c.9 1.1 1.1 2.6.8 4.2-1.6.3-3.1.1-4.2-.8L3.2 7.6c-.9-1.1-1.1-2.6-.8-4.2Z"
        />
        <path
          d="M21.6 3.4c-1.6-.3-3.1-.1-4.2.8L4.2 17.4c-.9 1.1-1.1 2.6-.8 4.2 1.6.3 3.1.1 4.2-.8L20.8 7.6c.9-1.1 1.1-2.6.8-4.2Z"
        />
      </g>
    </template>
    <template v-else-if="nombre === 'reiniciar'">
      <path
        fill="currentColor"
        stroke="none"
        d="M12 4.6V1.8L7 6l5 4.2V7.4c2.7 0 4.8 2.1 4.8 4.8s-2.1 4.8-4.8 4.8-4.8-2.1-4.8-4.8H4.6c0 4.1 3.3 7.4 7.4 7.4s7.4-3.3 7.4-7.4-3.3-7.6-7.4-7.6Z"
      />
    </template>
    <template v-else-if="nombre === 'flecha'">
      <g fill="currentColor" stroke="none">
        <path d="M5.4 11.2h9.6V8.4L21.8 12l-6.8 3.6v-2.8H5.4Z" />
        <path d="M6.6 11.2 2 8.6v2.4l2.3 1.4ZM6.6 12.8 2 15.4v-2.4l2.3-1.4Z" />
      </g>
    </template>
    <template v-else-if="nombre === 'clasica'">
      <path
        fill="currentColor"
        stroke="none"
        d="M12 2.6 2.6 8.1v1.5h18.8V8.1L12 2.6ZM4.4 11h2.7v7.3H4.4V11Zm4.6 0h2.7v7.3H9V11Zm4.6 0h2.7v7.3h-2.7V11Zm4.5 0h2.7v7.3h-2.7V11ZM3 19.3h18V21H3v-1.7Z"
      />
    </template>
    <template v-else-if="nombre === 'rapida'">
      <path
        fill="currentColor"
        stroke="none"
        fill-rule="evenodd"
        d="M12 6.3a7.6 7.6 0 1 0 0 15.2 7.6 7.6 0 0 0 0-15.2Zm0 1.8a5.8 5.8 0 1 1 0 11.6 5.8 5.8 0 0 1 0-11.6Z"
      />
      <path fill="currentColor" stroke="none" d="M11.1 9.4h1.8v4.9l2.8 1.7-.9 1.5-3.7-2.2Z" />
      <circle cx="12" cy="13.7" r="1.2" fill="currentColor" stroke="none" />
      <path fill="currentColor" stroke="none" d="M10.2 2.4h3.6v2.3h-3.6Z" />
      <circle cx="12" cy="2.6" r="1.9" fill="none" stroke="currentColor" stroke-width="1.3" />
      <path fill="currentColor" stroke="none" d="M9.4 21.8h5.2v1.1H9.4Z" />
      <g fill="currentColor" stroke="none" opacity=".6">
        <circle cx="12" cy="8.6" r=".6" />
        <circle cx="16.8" cy="13.8" r=".6" />
        <circle cx="7.2" cy="13.8" r=".6" />
        <circle cx="12" cy="19" r=".6" />
      </g>
    </template>
    <template v-else-if="nombre === 'mejor_de_tres'">
      <g fill="currentColor" stroke="none">
        <path
          d="M5.4 5.8 6.28 8.09 8.73 8.22 6.83 9.76 7.46 12.13 5.4 10.8 3.34 12.13 3.97 9.76 2.07 8.22 4.52 8.09Z"
        />
        <path
          d="M12 5.7 12.88 7.99 15.33 8.12 13.43 9.66 14.06 12.03 12 10.7 9.94 12.03 10.57 9.66 8.67 8.12 11.12 7.99Z"
        />
        <path
          d="M18.6 5.8 19.48 8.09 21.93 8.22 20.03 9.76 20.66 12.13 18.6 10.8 16.54 12.13 17.17 9.76 15.27 8.22 17.72 8.09Z"
        />
      </g>
      <path
        d="M4.2 15.8c4.8 2.2 10.8 2.2 15.6 0M6.6 18.8c3.4 1.2 7.4 1.2 10.8 0"
        fill="none"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
    </template>
    <template v-else-if="nombre === 'entrenamiento'">
      <path
        fill="currentColor"
        stroke="none"
        fill-rule="evenodd"
        d="M11.2 5.2a7.8 7.8 0 1 0 0 15.6 7.8 7.8 0 0 0 0-15.6Zm0 1.8a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z"
      />
      <path
        fill="currentColor"
        stroke="none"
        fill-rule="evenodd"
        d="M11.2 8.9a3.9 3.9 0 1 0 0 7.8 3.9 3.9 0 0 0 0-7.8Zm0 1.6a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6Z"
      />
      <circle cx="11.2" cy="12.8" r="1.15" fill="currentColor" stroke="none" />
      <path fill="currentColor" stroke="none" d="M18.6 2.5 21.5 5.4 19.3 7.6 16.4 4.7Z" />
      <path fill="currentColor" stroke="none" d="M18.4 3.4 20.6 5.6 13.4 12.8 11.4 13 11.2 11Z" />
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
