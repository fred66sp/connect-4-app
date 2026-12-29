#!/usr/bin/env bash
#
# Deja el servidor de desarrollo de la aplicación en segundo plano: arranca
# `vite dev` y deja su registro y su pid en .run/.
#
#   ./serve-web.sh          arranca el servidor si no está ya en marcha
#   ./serve-web.sh status   dice si está en marcha y dónde escucha
#   ./serve-web.sh stop     lo para
#
# El puerto es el 5174 (para convivir con otros proyectos Vite de la máquina) o
# el que diga $PORT. El servidor se reconoce por el puerto en el que escucha, no
# por el pid que guardó este script: si se arrancó a mano con `npm run dev`
# también se ve y se para desde aquí. Un proceso ajeno en ese puerto no se toca.
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$root"

state="$root/.run"
pidfile="$state/serve-web.pid"
logfile="$state/serve-web.log"
port="${PORT:-5174}"
address="http://localhost:$port"

# listening devuelve el pid que escucha en el puerto, o nada.
listening() {
	local out=""
	if command -v ss >/dev/null 2>&1; then
		out="$(ss -lptnH "sport = :$port" 2>/dev/null | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2 || true)"
	fi
	if [[ -z "$out" ]] && command -v lsof >/dev/null 2>&1; then
		out="$(lsof -ti "tcp:$port" -sTCP:LISTEN 2>/dev/null | head -1 || true)"
	fi
	printf '%s' "$out"
}

# ours dice si el pid es el servidor de este proyecto y no otro proceso.
ours() {
	local pid="${1:-}"
	[[ -n "$pid" ]] || return 1
	ps -p "$pid" -o args= 2>/dev/null | grep -Fq -- "$root/node_modules"
}

# server devuelve el pid del servidor en marcha, lo arrancará quien lo arrancara.
server() {
	local pid
	pid="$(cat "$pidfile" 2>/dev/null || true)"
	if ours "$pid"; then
		printf '%s' "$pid"
		return 0
	fi
	pid="$(listening)"
	if ours "$pid"; then
		printf '%s' "$pid"
	fi
	return 0
}

# failed cuenta por qué no arrancó y retira el pid que ya no vale.
failed() {
	echo "El servidor no arrancó. Registro:" >&2
	cat "$logfile" >&2 2>/dev/null || true
	rm -f "$pidfile"
}

start() {
	local pid
	pid="$(server)"
	if [[ -n "$pid" ]]; then
		echo "El servidor ya está en marcha (pid $pid): $address"
		return
	fi

	[[ -x node_modules/.bin/vite ]] || { echo "Faltan dependencias: ejecuta npm install." >&2; return 1; }

	mkdir -p "$state"
	: >"$logfile"

	# Se ejecuta el binario de vite directamente: sin npx no hay proceso
	# envoltorio y el pid de .run/ es el del servidor que escucha.
	nohup "$root/node_modules/.bin/vite" --port "$port" --strictPort >>"$logfile" 2>&1 &
	echo $! >"$pidfile"

	# Se espera al anuncio de la dirección y a que el proceso siga vivo después.
	for _ in {1..100}; do
		kill -0 "$(cat "$pidfile")" 2>/dev/null || { failed; return 1; }
		grep -qE "Local:.*$port|ready in" "$logfile" && break
		sleep 0.1
	done
	sleep 0.2
	kill -0 "$(cat "$pidfile")" 2>/dev/null || { failed; return 1; }

	echo "Servidor en marcha (pid $(cat "$pidfile")): $address"
	echo "  Aplicación:     $address"
	echo "Registro: $logfile"
}

stop() {
	local pid
	pid="$(server)"
	if [[ -z "$pid" ]]; then
		rm -f "$pidfile"
		echo "El servidor no está en marcha."
		return
	fi

	kill "$pid" 2>/dev/null || true
	for _ in {1..50}; do
		kill -0 "$pid" 2>/dev/null || break
		sleep 0.1
	done
	kill -9 "$pid" 2>/dev/null || true

	rm -f "$pidfile"
	echo "Servidor parado."
}

status() {
	local pid
	pid="$(server)"
	if [[ -n "$pid" ]]; then
		echo "En marcha (pid $pid): $address"
	else
		echo "Parado."
	fi
}

case "${1:-start}" in
start) start ;;
stop) stop ;;
status) status ;;
*)
	echo "Uso: $0 [start|stop|status]" >&2
	exit 2
	;;
esac
