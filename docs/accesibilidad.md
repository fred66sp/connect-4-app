# Accesibilidad

Referencia: **WCAG 2.2 AA**. Este documento declara lo implementado y lo que
queda pendiente de verificación.

## 1. Implementado

### Estructura y navegación
- Un solo `<h1>` por vista y jerarquía de secciones con `aria-labelledby`.
- Navegación principal con botones y `aria-current="page"`.
- Enlace de salto al contenido como primer elemento enfocable, visible al
  recibir foco, con destino en el `<main tabindex="-1">`.
- La vitrina de condecoraciones del duelo es una `<section>` con `aria-label`
  «Condecoraciones»; el contador visible `n / total` queda `aria-hidden` y un
  texto visualmente oculto anuncia el resumen real de desbloqueados sobre el
  total.

### Teclado y foco
- Todo control es un elemento nativo (`button`, `input`, `label`) o tiene rol y
  comportamiento equivalentes.
- Foco visible con `:focus-visible` (2px, contraste sobre ambos temas).
- Al abrir o cambiar de lección en la Academia, la página sube al inicio y el
  foco pasa al título de la lección (`h1#titulo-leccion`, `tabindex="-1"`).
- Tablero: siete botones de columna; flechas izquierda y derecha mueven el foco
  entre columnas habilitadas.
- Vitrina: cada medalla es un `<button type="button">` con `aria-label` del
  nombre y `aria-describedby` apuntando al tooltip asociado (`role="tooltip"`
  con nombre, descripción, estado y progreso), visible al pasar el ratón o al
  recibir foco (`:focus-within`). El foco visible usa contorno de 2 px en el
  tono `--c4-papel-foco`.
- Diálogos: resultado, confirmación y desbloqueo usan `role="dialog"`,
  `aria-modal="true"`, `aria-labelledby` y foco inicial; se cierran con
  `Escape` y sus acciones. La navegación y la mesa quedan inactivas con
  `inert`. Al cancelar una nueva partida, el foco vuelve al botón que abrió la
  confirmación. La presentación de desbloqueo mueve el foco al diálogo y al
  siguiente de la cola, se cierra con «Continuar» o `Escape` y no atrapa el
  foco, igual que el diálogo de resultado.

### Lectura del estado
- El SVG del tablero es `role="img"` con `<title>` y `<desc>`: turno, fichas por
  columna y última jugada.
- Región `aria-live="polite"` que anuncia turno, columnas disponibles, jugada de
  cada bando, resultado y, en Progreso, el cambio de página o filtro del
  historial («Página X de Y»).
- La bandeja de avisos del duelo (`.mesa-mensajes`) es una región
  `role="status"` persistente que anuncia los avisos de victoria y amenaza y la
  sugerencia pedida.
- El estado visible («Tu turno», «La máquina piensa…», victoria/derrota/empate)
  se muestra como texto.

### Alternativas al color
- Fichas humanas con anillo interior; fichas de la máquina con rombo. Además
  hay etiqueta textual de jugador, no solo color.
- Resultados con chip de texto (Victoria/Derrota/Empate) y barras con valores.
- Las medallas son imágenes decorativas (`alt=""`, `aria-hidden="true"`); el
  nombre, la descripción, el estado y el progreso se muestran en texto HTML. Las
  bloqueadas combinan filtro CSS y candado, sin depender solo del color.
- En la vitrina, el candado SVG es `aria-hidden="true"` y `focusable="false"`,
  y el tooltip textual indica «Desbloqueado» o «Bloqueado» junto con el
  progreso; el candado y el filtro acompañan al texto, no lo sustituyen.

### Contraste y legibilidad
- Paleta orientada a AA en ambos temas; el tablero mantiene
  fichas claras sobre mesa oscura.
- Tamaño de tacto: botones de 34–44px de alto mínimo (44 px en `.boton` y en la
  paginación del historial) y columnas de 40px; en pantallas estrechas se
  conserva.

### Movimiento y sonido
- `prefers-reduced-motion`: duraciones mínimas (incluido `--c4-dur-laton`) y
  corte explícito de la entrada de vistas, los diálogos, la caída de ficha, la
  celebración, el halo, el destello y la presentación de desbloqueo; las
  partículas y el destello de desbloqueo se ocultan y el contenido permanece
  visible. En la vitrina se anulan el resplandor y el brillo de la medalla, se
  oculta el halo y el tooltip cambia sin transición, conservando medallas,
  contador y texto.
- El sonido es opcional, se apaga desde cabecera y configuración, y no se
  construye contexto de audio si está desactivado; `victoria`, `recompensa` y el
  resto de efectos respetan esa preferencia.

### Idioma
- `lang="es"` en el documento; la interfaz se ofrece solo en castellano, sin
  selector de idioma.

## 2. Pendiente de verificación

- Auditoría con lector de pantalla real (NVDA/VoiceOver) y emulación táctil
  real.
- Vitrina de condecoraciones: solo se comprobó visualmente en Chromium a
  1440×900 en ambos temas; no se verificó su comportamiento a 390 ni 768 px, ni
  el recorrido de foco, los tooltips y el resplandor con lector de pantalla real
  o puntero táctil.
- Verificación completa del recorrido del foco en los tres diálogos; el de
  desbloqueo no atrapa el foco, igual que el de resultado.
- Medición de contraste de todos los controles y estados con herramienta sobre
  el render final. La etiqueta de turno se comprobó en Chromium: 7,4:1 en claro
  y 9,3:1 en oscuro.
