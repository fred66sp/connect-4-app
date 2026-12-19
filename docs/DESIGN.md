# DESIGN — CONNECT 4 Studio

Sistema visual del producto. Los tokens viven en `src/interfaz/tema.css`; este
documento explica el criterio, no los duplica enteros.

## 1. Concepto

Un juego de estrategia con mesa de noche azul, fichas con volumen y una
interfaz serena alrededor. La referencia de familia es LEXIGRID Studio, pero
CONNECT 4 Studio tiene identidad propia: el tablero es el protagonista y la
paleta gira en torno a turquesa, violeta y oro sobre azul noche.

- **Mesa de juego**: el tablero conserva su azul noche en ambos temas; es un
  objeto físico, no una tarjeta administrativa.
- **Superficies con profundidad**: degradados suaves, borde fino, reflejo
  superior y sombra amplia y difusa.
- **Luz contenida**: el acento aparece en bordes, etiquetas y estados, nunca
  como bloques saturados.
- **Movimiento al servicio del juego**: caída de ficha, resaltado de victoria y
  transición de vista; nada decorativo compite con el tablero.

## 2. Color

Valores oscuros (marca) y claros equivalentes, ambos en `tema.css`:

| Token | Oscuro | Claro | Uso |
|---|---|---|---|
| `--c4-fondo` | `#070d18` | `#f5f3ec` | Fondo de la aplicación |
| `--c4-superficie` | `#0d1726` | `#ffffff` | Tarjetas, paneles, controles |
| `--c4-superficie-2` | `#142235` | `#e9ede3` | Superficies secundarias |
| `--c4-texto` | `#eaf2fb` | `#14201b` | Texto principal |
| `--c4-texto-suave` | `#a2b4c9` | `#51625a` | Texto secundario |
| `--c4-borde` | `#223650` | `#d3d8cc` | Bordes de control |
| `--c4-acento` | `#4ee0c8` | `#146c58` | Turquesa: acción y foco |
| `--c4-acento-2` | `#a995ff` | `#5b45b0` | Violeta: máquina y gráficos |
| `--c4-acento-3` | `#f0c674` | `#8a5a00` | Oro: victoria y serie |
| `--c4-tablero` | `#0a1b2a` | `#0a1b2a` | Mesa de juego, constante |
| `--c4-hueco` | `#051019` | `#051019` | Huecos del tablero |

Fichas: la humana usa coral cálido (`--c4-ficha-humana-*`) y la máquina violeta
frío (`--c4-ficha-maquina-*`). **Nunca se identifican solo por color**: la ficha
humana lleva un anillo interior y la de la máquina un rombo de cuatro puntas,
también en la previsualización y en las muestras de jugador.

El modo claro se activa por `prefers-color-scheme` o por `data-theme="light"`;
`tema.test.ts` comprueba que ambos bloques no divergen.

## 3. Tipografía

- **Fira Sans** (400/500/600/700), local en `public/fonts`, para interfaz y
  prosa. Licencia OFL junto a los ficheros.
- **Inconsolata** variable para cifras, chips, marcadores y reloj; da el tono de
  marcador de juego.
- Escala: h1 `clamp(28px, 4.4vw, 46px)`, h2 `clamp(19px, 2.2vw, 24px)`, cuerpo
  15px, texto auxiliar 12,5–13,5px. Interlineado 1,5 en prosa y 1,15 en títulos.

## 4. Forma y profundidad

- Radios pequeños: `3px`, `4px` en controles y tarjetas, `8px` en paneles,
  `14px` en el tablero y la mesa. Solo fichas y huecos son círculos.
- Sombra en dos niveles (`--c4-sombra`, `--c4-sombra-suave`), siempre difusa.
- Grano de película en SVG data-URI al 6 % sobre el ambiente; nunca sobre el
  contenido.
- Ambiente: tres radial-gradients de baja intensidad (turquesa, violeta, oro)
  con animación lenta `alternate`, desactivada con movimiento reducido.

## 5. Componentes

### Tablero SVG (`TableroConnect.vue`)
- `viewBox 0 0 700 660`: franja superior para la ficha fantasma y tablero de
  700×600, celda 96, margen 14.
- Huecos con gradiente radial, borde y sombra interior; fichas con gradiente
  radial, aro, reflejo elíptico y marca interior propia.
- Columna activa resaltada al pasar el ratón o enfocar; ficha fantasma
  translúcida antes de soltar.
- Línea ganadora: halo dorado con `filter: drop-shadow`.
- Caída animada solo de la última ficha, con `--c4-dur-ficha` y
  `--c4-curva-caida`; con movimiento reducido no hay animación.
- Debajo, siete botones de columna (40px de alto mínimo) con nombre accesible y
  navegación con flechas. Es la vía de ratón, tacto y teclado.

### Botones y controles
- Primario: turquesa a violeta, tinta oscura, sombra de acento.
- Secundario: superficie con borde; el hover enciende el acento.
- Iconos de 34×34 con borde; segmentados con `aria-pressed`; interruptores
  nativos estilizados.

### Gráficos
- Donut de resultados, línea de evolución, barras por dificultad y actividad de
  14 días, todos en SVG propio a partir de props; sin librerías.
- Medallas hexagonales con glifo por logro y candado cuando están bloqueadas.

## 6. Movimiento

| Token | Valor | Uso |
|---|---|---|
| `--c4-dur-micro` | 140 ms | Hover y estados |
| `--c4-dur-entrada` | 220 ms | Entrada de vista |
| `--c4-dur-panel` | 340 ms | Diálogos |
| `--c4-dur-ficha` | 330 ms | Caída de ficha |
| `--c4-dur-celebracion` | 1100 ms | Celebración |
| `--c4-dur-ambiente` | 26 s | Aurora de fondo |

Con `prefers-reduced-motion: reduce` todos los tokens caen a `0.01ms` y los
componentes cortan además sus animaciones decorativas.

## 7. Criterios de calidad

1. Ninguna pantalla parece un panel administrativo: hay mesa, fichas y marcador.
2. El tablero es legible antes que decorativo; el contraste de fichas y huecos
   se mantiene.
3. Cada estado tiene texto además de color.
4. Ningún recurso externo: tipografías locales, SVG en línea y grano data-URI.
5. La interfaz responde de 360px a escritorio sin perder el tablero.
