# Accesibilidad

Referencia: **WCAG 2.2 AA**. Este documento declara lo implementado y lo que
queda pendiente de verificación.

## 1. Implementado

### Estructura y navegación
- Un solo `<h1>` por vista y jerarquía de secciones con `aria-labelledby`.
- Navegación principal con botones y `aria-current="page"`.
- Enlace de salto al contenido como primer elemento enfocable, visible al
  recibir foco, con destino en el `<main tabindex="-1">`.

### Teclado y foco
- Todo control es un elemento nativo (`button`, `input`, `label`) o tiene rol y
  comportamiento equivalentes.
- Foco visible con `:focus-visible` (2px, contraste sobre ambos temas).
- Tablero: siete botones de columna; flechas izquierda y derecha mueven el foco
  entre columnas habilitadas.
- Diálogos con `role="dialog"`, `aria-modal="true"`, foco inicial y cierre con
  `Escape`; el foco no se atrapa formalmente (límite conocido).

### Lectura del estado
- El SVG del tablero es `role="img"` con `<title>` y `<desc>`: turno, fichas por
  columna y última jugada.
- Región `aria-live="polite"` que anuncia turno, columnas disponibles, jugada de
  cada bando y resultado.
- El estado visible («Tu turno», «La máquina piensa…», victoria/derrota/empate)
  se muestra como texto.

### Alternativas al color
- Fichas humanas con anillo interior; fichas de la máquina con rombo. Además
  hay etiqueta textual de jugador, no solo color.
- Resultados con chip de texto (Victoria/Derrota/Empate) y barras con valores.

### Contraste y legibilidad
- Tokens medidos para AA sobre sus fondos en ambos temas; el tablero mantiene
  fichas claras sobre mesa oscura.
- Tamaño de tacto: botones de 34–40px de alto mínimo y columnas de 40px; en
  pantallas estrechas se conserva.

### Movimiento y sonido
- `prefers-reduced-motion`: duraciones a cero y corte explícito de la aurora, la
  entrada de vistas, los diálogos y la caída de ficha.
- El sonido es opcional, se apaga desde cabecera y configuración, y no se
  construye contexto de audio si está desactivado.

### Idioma
- `lang="es"` en el documento y actualización a `en` al cambiar idioma; todos
  los textos visibles están en ambos idiomas.

## 2. Pendiente de verificación

- Auditoría con lector de pantalla real (NVDA/VoiceOver) y navegador con
  emulación táctil. La verificación visual y de interacción en navegador la
  realiza el PO según su preferencia registrada; en esta sesión solo se
  ejecutaron pruebas automatizadas en jsdom.
- Trampa de foco completa en los diálogos.
- Contraste medido con herramienta sobre el render final (los tokens están
  elegidos para AA, pero no se ejecutó un medidor automático).
