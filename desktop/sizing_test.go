package main

import "testing"

func TestInitialWindowSize(t *testing.T) {
	casos := []struct {
		nombre     string
		workWidth  int
		workHeight int
		wantWidth  int
		wantHeight int
	}{
		{"escritorio 1080p", 1920, 1040, 1440, 900},
		{"portátil con barra de tareas", 1366, 728, 1318, 680},
		{"4K al 200 por ciento en DIP", 1920, 1040, 1440, 900},
		{"ventana menor que el máximo", 1280, 720, 1232, 672},
		{"área útil reducida conserva margen", 800, 600, 752, 552},
		{"área menor que el margen", 40, 30, 40, 30},
		{"área ausente", 0, 1040, defaultWindowWidth, defaultWindowHeight},
		{"área negativa", 1920, -1, defaultWindowWidth, defaultWindowHeight},
	}

	for _, caso := range casos {
		t.Run(caso.nombre, func(t *testing.T) {
			width, height := initialWindowSize(caso.workWidth, caso.workHeight)
			if width != caso.wantWidth || height != caso.wantHeight {
				t.Errorf("initialWindowSize(%d, %d) = (%d, %d), want (%d, %d)",
					caso.workWidth, caso.workHeight, width, height, caso.wantWidth, caso.wantHeight)
			}
			if width <= 0 || height <= 0 {
				t.Errorf("initialWindowSize(%d, %d) devolvió dimensiones no positivas (%d, %d)",
					caso.workWidth, caso.workHeight, width, height)
			}
			if caso.workWidth > 0 && caso.workHeight > 0 {
				if width > caso.workWidth || height > caso.workHeight {
					t.Errorf("initialWindowSize(%d, %d) supera el área útil con (%d, %d)",
						caso.workWidth, caso.workHeight, width, height)
				}
			}
		})
	}
}
