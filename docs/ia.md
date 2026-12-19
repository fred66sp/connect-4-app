# IA rival de CONNECT 4 Studio

Documentación de los niveles y de la búsqueda de la máquina (`src/ia/`) y de su
ejecución en segundo plano (`src/interfaz/ia.worker.ts`, `src/interfaz/ia-gestor.ts`).
Producto: [`PRD.md`](PRD.md). Reglas: [`motor.md`](motor.md).

La IA es local, sin modelos externos, y se apoya en el mismo motor de reglas que
valida las jugadas del humano: `lineaGanadora`, `columnaGanadora`,
`columnasDisponibles`, `soltar` y `estadoTrasJugada`.

## 1. Perfiles de nivel

`src/ia/niveles.ts` declara cinco niveles en `NIVELES_IA` y sus parámetros en
`PERFILES` (`perfilDe(nivel)` los devuelve; `esNivelIa` valida valores externos):

| nivel | profundidad | azar | omiteVictoria | omiteBloqueo | presupuestoMs | presupuestoNodos | iterativa |
|---|---:|---:|---:|---:|---:|---:|---|
| `principiante` | 1 | 0.55 | 0.5 | 0.7 | 30 | 2000 | false |
| `facil` | 2 | 0.25 | 0 | 0.4 | 60 | 8000 | false |
| `normal` | 4 | 0.06 | 0 | 0 | 120 | 40000 | false |
| `dificil` | 6 | 0 | 0 | 0 | 250 | 120000 | false |
| `experto` | 9 | 0 | 0 | 0 | 700 | 400000 | true |

Significado de cada campo (`PerfilNivel`):

- `profundidad`: profundidad máxima de búsqueda en jugadas.
- `azar`: probabilidad (0..1) de jugar una columna legal al azar como error
  deliberado.
- `omiteVictoria`: probabilidad de dejar pasar una victoria inmediata (solo el
  principiante).
- `omiteBloqueo`: probabilidad de no bloquear una amenaza inmediata.
- `presupuestoMs`: presupuesto de tiempo de búsqueda en milisegundos.
- `presupuestoNodos`: presupuesto de nodos visitados.
- `iterativa`: profundización iterativa; cada iteración mejora la anterior si
  cabe en el presupuesto.

`NIVELES_IA` está ordenado por profundidad creciente y las cinco profundidades
son distintas (1, 2, 4, 6 y 9).

## 2. Garantías

El comentario de cabecera de `src/ia/busqueda.ts` declara cinco garantías:

| ID | Enunciado (código) | Cómo se cumple |
|---|---|---|
| G1 | devuelve siempre una columna legal mientras exista alguna. | Al inicio se obtienen `columnasDisponibles`; si no hay ninguna devuelve `null`. Antes de responder comprueba que la columna elegida está en esa lista y, si no, usa la primera legal. |
| G2 | una victoria inmediata se juega salvo error deliberado configurado. | Antes de buscar se consulta `columnaGanadora(tablero, jugador)`. Solo el nivel con `omiteVictoria > 0` puede descartarla si `azar()` cae por debajo de esa probabilidad. |
| G3 | respeta `presupuestoNodos` y consulta el reloj de forma acotada. | `sinPresupuesto` corta cuando `ctx.nodos >= presupuestoNodos`, cuando la señal está cancelada o, cada `CHECK_RELOJ = 512` nodos, cuando ha pasado `presupuestoMs`. |
| G4 | con la señal cancelada termina pronto y conserva un movimiento legal. | Si `senal.cancelado` ya es cierto antes de empezar devuelve la primera columna legal con `abortada: true` y cero nodos. Durante la búsqueda la señal se consulta en cada nodo. |
| G5 | mismo tablero, nivel y azar inyectado → mismo movimiento. | Toda la aleatoriedad entra por `opciones.azar` (por defecto `Math.random`) y el desempate es determinista; las pruebas inyectan azar y reloj controlados. |

## 3. Algoritmo

Implementado en `src/ia/busqueda.ts` (`buscarMovimiento`, atajo
`elegirMovimiento`) y `src/ia/evaluacion.ts` (`evaluar`, `PESO_CENTRO`).

1. **Decisiones tácticas previas**, en este orden:
   - victoria inmediata con `columnaGanadora` (sujeta a `omiteVictoria`);
   - bloqueo de amenaza inmediata con `columnaGanadora` del rival (sujeto a
     `omiteBloqueo`); solo el bloqueo directo, no una búsqueda completa;
   - error deliberado: si `azar < perfil.azar`, devuelve una columna legal
     elegida con `azar`.
   Estas salidas devuelven `nodos: 0` y `profundidad: 0`.
2. **Negamax con poda alfa-beta**: en cada nodo se comprueba el presupuesto, se
   leen las columnas disponibles, se devuelve `0` si no hay jugadas y se evalúa
   el tablero al llegar a profundidad 0. Una victoria en una jugada vale
   `GANANCIA - distancia` (`GANANCIA = 1_000_000`, desempate por victoria más
   cercana); el empate vale `0`. La poda corta cuando `alfa >= poda`.
3. **Evaluación heurística** (`evaluar`): puntuación estática desde el punto de
   vista del jugador. Recorre todas las ventanas de cuatro celdas en las cuatro
   orientaciones; una ventana con fichas propias y rivales se ignora, las
   propias suman `VALOR_VENTANA = [0, 1, 14, 130, 100_000]` según cuántas
   contengan y las del rival restan ese valor multiplicado por `1.15`. Además
   suma `PESO_CENTRO = 6` por ficha propia en la columna central (columna 3) y
   resta lo mismo por las del rival. No detecta victorias: eso lo resuelve el
   motor con `estadoTrasJugada`.
4. **Ordenación de movimientos** (`ordenarColumnas`): prioriza ganar (3),
   bloquear (2) y luego el resto (1); a igual prioridad, centro primero
   `|columna - 3|` y, por último, la columna menor. Reduce el árbol explorado
   con la poda.
5. **Profundización iterativa**: solo en `experto` (`iterativa: true`). Recorre
   `d = 1..profundidad`; si una iteración no termina (`completa: false`) se
   detiene y conserva el mejor resultado anterior; sale antes si encuentra una
   puntuación de victoria. El resto de niveles busca de una vez a su
   `profundidad`.
6. **Desempate determinista**: en la raíz se actualiza la mejor columna solo con
   `valor > mejorValor` (estricto), de modo que a igual valor gana la primera
   columna del orden (centro primero).

`ResultadoBusqueda` devuelve `columna` (`number | null`), `nodos`,
`profundidad` y `abortada`. `OpcionesBusqueda` admite `senal`, `azar` y `ahora`
(reloj inyectable para pruebas; por defecto `Date.now`).

## 4. Ejecución en segundo plano

- **Web Worker** (`src/interfaz/ia.worker.ts`): recibe por `onmessage` una
  `PeticionIa { id, tablero, jugador, nivel }`, llama a `buscarMovimiento` y
  responde `RespuestaIa { id, columna }`. El cálculo no bloquea el hilo de la
  interfaz. Al no pasar `azar` ni reloj, el Worker usa los valores por defecto
  (`Math.random` y `Date.now`).
- **Gestor de respuestas obsoletas** (`src/interfaz/ia-gestor.ts`,
  `crearGestorIa`): expone `pedir(tablero, jugador, nivel): Promise<number | null>`
  y `cancelar()`.
  - Cada petición recibe un `id` creciente.
  - `pedir` cancela primero la petición anterior: la resuelve con `null` y
    termina la fuente (`FuenteIa.terminate()`).
  - La siguiente petición crea una fuente limpia (`crearFuente()`, null si no
    hay Worker disponible, en cuyo caso devuelve `null` sin romper).
  - Solo se aplica la respuesta cuyo `id` coincide con la petición pendiente;
    las respuestas tardías de fuentes antiguas se ignoran.
  - `cancelar` termina la fuente, resuelve `null` y deja el gestor sin fuente.

## 5. Límites conocidos

- El nivel **Experto no se declara invencible**: es una búsqueda con
  profundidad máxima 9 y presupuesto de 700 ms y 400 000 nodos, no un solucionador
  perfecto; puede no ver una secuencia más profunda que su presupuesto o su
  horizonte.
- La búsqueda está acotada por presupuesto de nodos y de tiempo (G3); al
  agotarse, el experto conserva el mejor movimiento de la última iteración
  completa y el resto de niveles el resultado parcial de la raíz, que puede ser
  un movimiento legal pero no óptimo.
- La evaluación es heurística (ventanas de cuatro, centro y penalización del
  rival); en posiciones complicadas no sustituye al motor de reglas para
  detectar victorias, que solo se comprueba en los nodos explorados.
- No hay libro de aperturas ni tabla de finales.

## 6. Pruebas

`src/ia/ia.test.ts` (14 pruebas, Vitest sin navegador ni temporizadores) usa
fixtures ASCII como las del motor y un azar sembrado `mulberry32` inyectado.

- **Legalidad y garantías**: partidas completas de principiante, fácil y normal
  sin movimientos ilegales y con tablero válido tras cada jugada; `null` solo
  con el tablero lleno en los cinco niveles; la búsqueda no muta el tablero.
- **Táctica**: victoria inmediata en todos los niveles con azar forzado a 1;
  normal, difícil y experto bloquean la amenaza inmediata; el principiante
  puede dejar pasar la victoria con azar 0; el fácil puede no bloquear con azar
  0 y bloquea con azar 1.
- **Presupuesto, cancelación y determinismo**: nodos dentro de
  `presupuestoNodos` en normal y difícil; señal cancelada devuelve `abortada`
  y columna legal; mismo tablero, nivel y azar inyectado dan el mismo
  movimiento; el principiante con azar 0 juega la primera legal, el normal con
  azar 1 juega el centro y el experto explora más nodos y alcanza profundidad
  mayor o igual que el normal; posiciones complejas resuelven con columna legal
  en los cinco niveles.
- **Niveles declarados**: cinco niveles con profundidades crecientes y
  distintas; la amenaza se reconoce con el mismo motor de reglas que usa el
  adversario.

El gestor de IA se prueba en `src/interfaz/ia-gestor.test.ts` (4 pruebas:
respuesta emparejada por identificador, cancelación de la petición anterior con
descarte de la respuesta tardía, `cancelar` termina la fuente y ausencia de
fuente devuelve `null`).
