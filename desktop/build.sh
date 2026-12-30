#!/usr/bin/env bash
# Compila el frontend de escritorio y Connect-IV.exe para Windows AMD64 desde WSL.
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
desktop_dir="$repo_root/desktop"
dist_dir="$desktop_dir/dist"
public_dir="$repo_root/public"
syso="$desktop_dir/rsrc_windows_amd64.syso"
out="$desktop_dir/bin/Connect-IV.exe"

cleanup() {
	rm -f "$syso"
}
trap cleanup EXIT

rm -rf "$dist_dir"
(
	cd "$repo_root"
	npm run build:desktop
)

# El frontend completo debe estar incrustado: índice, chunks JS, worker de IA y
# copia exacta de los recursos públicos.
if [ ! -f "$dist_dir/index.html" ] || [ ! -d "$dist_dir/assets" ]; then
	echo "Falta index.html o assets en $dist_dir" >&2
	exit 1
fi
for patron in 'index-*.js' 'ia-*.js' 'ia.worker-*.js'; do
	if ! find "$dist_dir/assets" -maxdepth 1 -type f -name "$patron" -print -quit | grep -q .; then
		echo "Falta el chunk $patron en $dist_dir/assets" >&2
		exit 1
	fi
done
while IFS= read -r -d '' file; do
	rel="${file#"$public_dir"/}"
	if [ ! -f "$dist_dir/$rel" ] || ! cmp -s "$file" "$dist_dir/$rel"; then
		echo "La copia pública no coincide: $rel" >&2
		exit 1
	fi
done < <(find "$public_dir" -type f -print0)
if grep -R -q 'serviceWorker.register' "$dist_dir/assets"; then
	echo "El build de escritorio no debe registrar el service worker" >&2
	exit 1
fi

mkdir -p "$desktop_dir/bin"
(
	cd "$desktop_dir"
	go tool go-winres make \
		--in assets/windows/winres.json \
		--out "$desktop_dir/rsrc" \
		--arch amd64
	GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build \
		-tags production \
		-trimpath \
		-ldflags="-H=windowsgui" \
		-o "$out" .
)

echo "Generado $out ($(stat -c '%s' "$out") bytes)"
