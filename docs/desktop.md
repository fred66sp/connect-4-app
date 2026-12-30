# Piloto de escritorio para Windows 11

## Compilar y distribuir

Desde la raíz del proyecto en WSL, con Node.js 26, npm y Go 1.27.3 o posterior:

```bash
npm ci
bash desktop/build.sh
```

El script construye el frontend de escritorio, comprueba los recursos,
genera los recursos nativos y compila `desktop/bin/Connect-IV.exe` para
Windows AMD64. La primera compilación puede requerir acceso a los registros
de dependencias de npm y Go. `go-winres` v0.3.3 se instala como herramienta del
módulo Go; no hace falta instalar Wails CLI ni un compilador C para Windows.
El enlace usa `GOOS=windows GOARCH=amd64 CGO_ENABLED=0`, `-tags production`
y `-ldflags="-H=windowsgui"`. El icono deriva de `public/favicon.svg` y el
manifiesto declara DPI por monitor v2.

Copia solo `Connect-IV.exe` a una carpeta local de Windows 11 y ejecútalo.
El equipo de destino necesita Microsoft Edge WebView2 Runtime instalado
antes de la prueba sin conexión. El ejecutable no requiere un servidor,
instalador del juego, Node.js, Go ni ficheros de arte junto a él. El piloto
no incluye instalador, firma ni actualización automática.

## Qué se comparte con la web

Wails **v3.2.0** es el contenedor Go. Es la última versión estable publicada
del framework. Aquí no se reutiliza el mecanismo de abrir un fichero:
`go:embed` incluye el build Vue y el servidor interno de Wails se lo entrega a
WebView2 desde `http://wails.localhost`, sin un servicio TCP independiente.
No se usa `file://` ni un servidor Vite en producción.

`npm run build:desktop` usa la base `/` y escribe en `desktop/dist/`.
`rutaPublica` sigue usando `import.meta.env.BASE_URL`. El modo `desktop` solo
omite el registro del service worker: Netlify y GitHub Pages lo conservan.
La interfaz, el motor, la IA en Web Worker y el sonido Web Audio son los mismos
que en la web. El contenedor no aporta lógica de juego.

## Dónde se guarda el progreso

El perfil WebView2 se guarda en `%LOCALAPPDATA%\ConnectIV`, fuera de la carpeta
del ejecutable. El registro de errores se guarda allí como `connect-iv.log`
cuando se puede escribir en esa carpeta. Si el ejecutable falla al abrirse y
no muestra un diálogo, consulta ese registro.

El juego escribe las mismas claves `connect4.*` en `localStorage`: preferencias,
instantánea, historial y logros. El personaje seleccionado se conserva en las
preferencias y las estadísticas se derivan del historial. WebView2 separa estos
datos de los perfiles de los navegadores. Mover el ejecutable no equivale a
mover los datos a otro equipo o usuario. No hay migración automática desde la web.

## Evidencia estática y de compilación

En WSL pasaron `npm test`, `npm run typecheck`, `npm run lint`,
`npm run build`, el build de Pages con `--base=/connect-4-app/` y
`npm run build:desktop`. Biome informa advertencias y una diferencia entre la
versión del esquema de configuración y la de la CLI.

El contraste de los tres builds comprueba las rutas de HTML, CSS y del worker,
la copia íntegra de `public/` y que solo los builds web registren `sw.js`.
`bash desktop/build.sh` genera un PE32+ AMD64 de subsistema Windows GUI,
con manifiesto DPI e icono. La prueba de tamaño inicial se ejecuta con
`cd desktop && go test sizing.go sizing_test.go`.

En Windows 11 Pro con WebView2, la prueba con UI Automation y un perfil
aislado confirma la apertura de la portada, el acceso a Configuración y una
partida completada contra la IA en nivel Normal, con reanudación tras cerrar y
volver a abrir. Una comprobación adicional confirma que la ventana arranca
maximizada sin intervención y permite restaurar, minimizar y cerrar.
Estas pruebas no desconectan la red ni evalúan la equivalencia visual.

El PO revisó el piloto con arranque maximizado y dio su visto bueno.

Tras actualizar Wails de v3.0.0-beta.26 a v3.2.0, en WSL pasan
`bash desktop/build.sh` y, desde `desktop`,
`GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go vet .` y
`go test sizing.go sizing_test.go`. La lista de comprobación en Windows 11 está
pendiente de repetirse con esta versión: las pruebas registradas más arriba
corresponden a v3.0.0-beta.26.

## Lista de comprobación en Windows 11

Haz la prueba con WebView2 instalado y sin haber arrancado antes el piloto en
ese usuario de prueba. Desconecta la red **antes** del primer arranque.
Conserva las evidencias de los casos que fallen y la versión de Windows y
WebView2 usada.

| Recorrido | Resultado esperado |
|---|---|
| Arranque y portada | Abre sin red, sin consola y sin recursos junto al ejecutable. Título e icono propios; portada, tipografías, imágenes y ornamentos como en la web. |
| Configuración y fichas | Se pueden escoger personaje, adversario y dificultad. Las fichas y sus modales cargan el arte y responden como en web. |
| IA | Termina una partida y comprueba que la IA responde en cada uno de los cinco niveles. Sin errores de carga del worker ni jugadas ilegales. |
| Academia y progreso | Completa un ejercicio; revisa estadísticas, historial y condecoraciones, incluido un desbloqueo. |
| Persistencia | Cambia tema, sonido y personaje, completa una partida y deja otra en curso. Cierra y vuelve a abrir: se conservan preferencias, partida, historial, estadísticas y logros. |
| Sonido, temas y ventana | Comprueba los efectos y el silencio, ambos temas y el arranque maximizado con barra de título y controles nativos. Restaura la ventana, comprueba que recupera un tamaño menor y redimensiónala. Incluye una configuración de DPI superior al 100 % y, si está disponible, un cambio de monitor. |
| Red y errores | Confirma que el juego no necesita peticiones a servicios externos ni presenta errores de carga. Distingue el origen interno de Wails de las peticiones del propio runtime. |

Para registrar métricas comparables, mide desde la ejecución hasta que la
portada responde, e informa por separado del tiempo de la primera apertura y de
las posteriores. En el Administrador de tareas, mide el ejecutable y sus
procesos WebView2 tanto en la portada en reposo como durante un turno de la IA.
Indica la dificultad, resolución y DPI. El script informa del tamaño del
ejecutable generado.
