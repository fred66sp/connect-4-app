package main

// Límites de la ventana en DIP. El área útil que entrega Wails ya está en DIP,
// de modo que el escalado por DPI se aplica antes de llegar aquí.
const (
	defaultWindowWidth  = 1280
	defaultWindowHeight = 800
	maxWindowWidth      = 1440
	maxWindowHeight     = 900
	windowMargin        = 24
)

// initialWindowSize devuelve el tamaño inicial de la ventana en DIP para un
// área útil. Deja margen alrededor salvo que el área sea demasiado pequeña y
// limita el tamaño al escritorio probado.
func initialWindowSize(workWidth, workHeight int) (int, int) {
	if workWidth <= 0 || workHeight <= 0 {
		return defaultWindowWidth, defaultWindowHeight
	}
	return min(fitWorkArea(workWidth), maxWindowWidth), min(fitWorkArea(workHeight), maxWindowHeight)
}

func fitWorkArea(workArea int) int {
	if workArea <= 2*windowMargin {
		return workArea
	}
	return workArea - 2*windowMargin
}
