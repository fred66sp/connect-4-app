# Motor de reglas de CONNECT 4 Studio

Documentación del modelo de tablero y de las reglas de Connect 4 implementados en
`src/motor/`. El motor es TypeScript puro y sirve de base al dominio (`src/dominio/`)
y a la IA (`src/ia/`). Contraparte de producto: [`PRD.md`](PRD.md). IA:
[`ia.md`](ia.md).

## 1. Frontera y representación

El tablero es un modelo de datos plano y serializable de **6 filas × 7 columnas**
(42 celdas), declarado en `src/motor/tipos.ts`:

- `FILAS = 6`, `COLUMNAS = 7`, `CELDAS = 42`, `FICHAS_PARA_GANAR = 4`.
- `celdas` es un array de 42 elementos. El índice de una celda es
  `fila * 7 + columna` (`indice(fila, columna)`).
- La **fila 0 está en la base**; la fila 5 es la superior.
- Cada celda vale `0` (vacía), `1` (jugador humano) o `2` (máquina). Los números
  identifican jugador, nunca color (`Jugador = 1 | 2`, `Celda = 0 | Jugador`).
- Tipos auxiliares: `Posicion { fila, columna }`, `Tablero { celdas }`,
  `MovimientoAplicado { tablero, fila, columna, jugador }` y `EstadoTablero`, que
  es `en_curso`, `victoria` (con `jugador` y `linea`) o `empate`.

La superficie pública se exporta desde `src/motor/index.ts`.

## 2. Invariantes

Las invariantes están declaradas en las cabeceras de `src/motor/tablero.ts`
(I1–I4) y `src/motor/reglas.ts` (I5–I7). Se reproducen literalmente y se
explican a continuación.

| ID | Enunciado (código) | Explicación |
|---|---|---|
| I1 | exactamente `FILAS * COLUMNAS` celdas, cada una 0, 1 o 2. | Toda posición tiene 42 celdas y ningún valor fuera de `0`, `1` o `2`. `esTableroValido` lo comprueba con `tipoCeldaValida`. |
| I2 | gravedad: no hay ficha sobre un hueco en su misma columna. | Leída desde la base, cada columna es una tira contigua de fichas seguida de huecos; ninguna ficha flota. `esTableroValido` recorre cada columna de abajo arriba y rechaza cualquier ficha tras un hueco. |
| I3 | el tablero es inmutable: toda operación devuelve uno nuevo. | `soltar` copia `celdas` y devuelve un `Tablero` nuevo; `crearTablero` construye otro. Ninguna función modifica la entrada. |
| I4 | el turno se deriva del número de fichas alternando desde quien abre: con la persona empieza ella y con la máquina, la máquina. | `turnoDeTablero(tablero, empieza)` cuenta las fichas totales y alterna desde `empieza`. No se guarda un turno independiente. |
| I5 | una victoria es una línea continua de 4 o más fichas del mismo jugador. | `lineaGanadora` busca en horizontal, vertical y las dos diagonales, en ambos sentidos, y devuelve todas las posiciones contiguas de la línea cuando hay al menos cuatro. Una línea de cinco se devuelve completa. |
| I6 | tras una victoria o un empate no hay jugadas legales que cambien el estado. | `estadoTrasJugada` y `estadoDelTablero` devuelven `victoria` o `empate`; el dominio (`partidaTerminada`, `aplicarJugada`) rechaza cualquier jugada posterior. El tablero lleno también deja de ofrecer columnas. |
| I7 | las consultas no mutan el tablero. | `celdaEn`, `alturaColumna`, `columnaDisponible`, `columnasDisponibles`, `tableroLleno`, `fichasDe`, `turnoDeTablero`, `esTableroValido`, `lineaGanadora`, `estadoDelTablero`, `estadoTrasJugada`, `columnaGanadora` y `columnaAmenaza` son de solo lectura; las que simulan una jugada usan el tablero nuevo que devuelve `soltar`. |

## 3. API pública

### 3.1 Tablero (`src/motor/tablero.ts`)

| Símbolo | Contrato |
|---|---|
| `crearTablero()` | Devuelve un tablero vacío de 42 celdas a `0`. |
| `tipoCeldaValida(valor)` | Guarda de tipo para valores externos (persistencia): `true` solo para `0`, `1` o `2`. |
| `celdaEn(tablero, fila, columna)` | Celda en coordenadas o `null` si fila o columna no son enteros o quedan fuera del tablero. |
| `alturaColumna(tablero, columna)` | Número de fichas apiladas desde la base (0 a 6), respetando la gravedad. |
| `columnaDisponible(tablero, columna)` | `true` si la columna es entera, está entre 0 y 6 y tiene altura menor que 6. |
| `columnasDisponibles(tablero)` | Columnas jugables en orden natural `0..6`. |
| `tableroLleno(tablero)` | `true` si no queda ninguna columna disponible. |
| `fichasDe(tablero, jugador)` | Número de fichas del jugador en el tablero. |
| `turnoDeTablero(tablero, empieza)` | Jugador al que le toca según I4, alternando desde quien abre (`empieza`). |
| `soltar(tablero, columna, jugador)` | Aplica gravedad: coloca la ficha en la primera celda libre desde la base y devuelve `MovimientoAplicado` con el tablero nuevo, la fila y la columna. Devuelve `null` si la columna no existe o está llena. No muta la entrada. |
| `esTableroValido(tablero)` | Comprueba I1, I2 y que la diferencia de fichas entre jugadores sea como máximo 1 (coherencia de turnos). |

También se exportan `indice(fila, columna)` y `fichasTotales(tablero)`.

### 3.2 Reglas (`src/motor/reglas.ts`)

| Símbolo | Contrato |
|---|---|
| `lineaGanadora(tablero, fila, columna, jugador)` | Línea de 4 o más fichas del jugador en cualquier orientación y en ambos sentidos que pasa por la celda indicada, ordenada por fila y columna; `null` si no hay victoria. |
| `estadoDelTablero(tablero)` | Estado terminal de un tablero completo: `victoria` de la primera línea encontrada, `empate` si está lleno o `en_curso` si queda alguna jugada. |
| `estadoTrasJugada(tablero, fila, columna, jugador)` | Estado tras una ficha concreta: solo mira la línea que pasa por esa celda y si el tablero ha quedado lleno. |
| `columnaGanadora(tablero, jugador)` | Primera columna en el orden de preferencia `ORDEN_CENTRAL` (`[3, 2, 4, 1, 5, 0, 6]`) en la que el jugador gana de inmediato, o `null`. |
| `columnaAmenaza(tablero, jugador)` | Primera columna (centro primero) en la que el rival ganaría si jugara, o `null`; equivale a `columnaGanadora(tablero, otroJugador(jugador))`. |

También se exportan `ORDEN_CENTRAL` y `hayJugadas(tablero)`.

Las direcciones comprobadas en `reglas.ts` son `[0, 1]` (horizontal), `[1, 0]`
(vertical), `[1, 1]` (diagonal ascendente) y `[1, -1]` (diagonal descendente),
recorridas en los sentidos `+1` y `-1`.

## 4. Complejidad y pureza

- El motor no importa Vue, DOM, SVG, almacenamiento, red ni reloj. Solo depende
  de `tipos.ts` y `tablero.ts`/`reglas.ts` entre sí.
- `celdaEn`, `alturaColumna` (acotada a 6 pasos) y `columnaDisponible` son O(1)
  respecto al tamaño fijo del tablero. `columnasDisponibles`, `tableroLleno`,
  `fichasDe` y `esTableroValido` recorren como máximo 42 celdas. `soltar` copia
  el array de 42 celdas. `lineaGanadora` recorre como máximo la longitud de la
  línea en cada dirección. El coste es constante para el tablero 6 × 7 y no
  realiza asignaciones fuera de los objetos devueltos.
- Todas las operaciones son puras (I3, I7): sirven igual en Node, en la interfaz
  o en un Web Worker.

## 5. Cómo se prueba

`src/motor/motor.test.ts` (18 pruebas con Vitest, sin navegador, Vue ni
persistencia) usa una fixture ASCII: un array de filas de arriba abajo con `H`
humano, `M` máquina y `.` vacía, que se completa por arriba con filas vacías
hasta 6 y se convierte a `celdas` mediante `indice`. También usa `soltarVarias`
para encadenar jugadas legales.

Cobertura:

- **Tablero**: nace vacío con 42 celdas, gravedad al soltar en columna, no
  mutación (comparación JSON antes y después), rechazo de columna llena y de
  columnas inexistentes o no enteras (`-1`, `7`, `1.5`, `NaN`), derivación del
  turno y rechazo de tablero con ficha flotante.
- **Victorias**: horizontal, vertical y las dos diagonales, cada una comprobada
  desde ambos extremos de la línea; línea de cinco devuelta completa; tres
  fichas o fichas mezcladas no ganan.
- **Estado terminal**: victoria tras conectar cuatro, empate con el tablero
  lleno (fixture de 42 fichas, 21 por jugador) y `en_curso` en tablero vacío.
- **Consultas tácticas**: `columnaGanadora` encuentra la victoria inmediata,
  prefiere el centro cuando varias columnas ganan y `columnaAmenaza` detecta la
  victoria del rival sin confundirla con la propia.
