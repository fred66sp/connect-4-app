// Package main provides the CONNECT IV Windows desktop container.
package main

import (
	"embed"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"sync/atomic"
	"time"

	"github.com/wailsapp/wails/v3/pkg/application"
	"github.com/wailsapp/wails/v3/pkg/events"
)

const (
	appName        = "CONNECT IV"
	windowTitle    = "CONNECT IV — El arte de la estrategia"
	profileDirName = "ConnectIV"
	logFileName    = "connect-iv.log"
)

const (
	exitOK      = 0
	exitStartup = 1
	exitRuntime = 2
)

//go:embed all:dist
var dist embed.FS

func main() {
	os.Exit(run())
}

func run() int {
	assets, assetsErr := loadAssets()
	profilePath, profileErr := profileDir()
	startupErr := errors.Join(assetsErr, profileErr)

	var logPath string
	if profilePath != "" {
		if err := os.MkdirAll(profilePath, 0o755); err != nil {
			startupErr = errors.Join(startupErr, fmt.Errorf("E-PROFILE-001: crear %s: %w", profilePath, err))
		} else {
			logPath = filepath.Join(profilePath, logFileName)
		}
	}
	if startupErr != nil {
		logError(logPath, startupErr)
	}

	options := application.Options{
		Name:        appName,
		Description: "CONNECT IV — El arte de la estrategia",
		Assets: application.AssetOptions{
			DisableLogging: true,
		},
		Windows: application.WindowsOptions{
			WebviewUserDataPath: profilePath,
		},
	}
	if assets != nil {
		options.Assets.Handler = application.BundledAssetFileServer(assets)
	}

	var showingDialog atomic.Bool
	options.ErrorHandler = func(err error) {
		logError(logPath, err)
		var fatal *application.FatalError
		if !errors.As(err, &fatal) || !showingDialog.CompareAndSwap(false, true) {
			return
		}
		cause := err
		if unwrapped := errors.Unwrap(fatal); unwrapped != nil {
			cause = unwrapped
		}
		if app := application.Get(); app != nil {
			app.Dialog.Error().SetTitle(appName).SetMessage(startupMessage(cause, logPath)).Show()
		}
	}

	app := application.New(options)
	app.Event.OnApplicationEvent(events.Common.ApplicationStarted, func(*application.ApplicationEvent) {
		if startupErr != nil {
			showingDialog.Store(true)
			app.Dialog.Error().SetTitle(appName).SetMessage(startupMessage(startupErr, logPath)).Show()
			app.Quit()
			return
		}
		primary := app.Screen.GetPrimary()
		width, height := initialWindowSize(0, 0)
		if primary != nil {
			width, height = initialWindowSize(primary.WorkArea.Width, primary.WorkArea.Height)
		}
		app.Window.NewWithOptions(application.WebviewWindowOptions{
			Name:             "main",
			Title:            windowTitle,
			URL:              "/",
			Width:            width,
			Height:           height,
			InitialPosition:  application.WindowCentered,
			StartState:       application.WindowStateMaximised,
			Screen:           primary,
			Hidden:           false,
			BackgroundColour: application.NewRGB(0x17, 0x11, 0x0d),
			Windows: application.WindowsWindow{
				Theme:       application.SystemDefault,
				DisableMenu: true,
			},
		})
	})

	if err := app.Run(); err != nil {
		err = fmt.Errorf("E-RUNTIME-001: %w", err)
		logError(logPath, err)
		fmt.Fprintln(os.Stderr, err)
		return exitRuntime
	}
	if startupErr != nil {
		fmt.Fprintln(os.Stderr, startupErr)
		return exitStartup
	}
	return exitOK
}

// loadAssets devuelve la raíz embebida con el build de escritorio ya validado
// por build.sh.
func loadAssets() (fs.FS, error) {
	assets, err := fs.Sub(dist, "dist")
	if err != nil {
		return nil, fmt.Errorf("E-ASSETS-001: %w", err)
	}
	if _, err := fs.Stat(assets, "index.html"); err != nil {
		return nil, fmt.Errorf("E-ASSETS-001: falta index.html embebido: %w", err)
	}
	return assets, nil
}

// profileDir usa %LOCALAPPDATA%, que en Go es UserCacheDir, para que el perfil
// de WebView2 y el almacenamiento local sean estables entre reinicios.
func profileDir() (string, error) {
	base, err := os.UserCacheDir()
	if err != nil {
		return "", fmt.Errorf("E-PROFILE-001: no se pudo resolver LOCALAPPDATA: %w", err)
	}
	if !filepath.IsAbs(base) {
		return "", fmt.Errorf("E-PROFILE-001: LOCALAPPDATA no es una ruta absoluta: %q", base)
	}
	return filepath.Join(base, profileDirName), nil
}

func startupMessage(err error, logPath string) string {
	message := "No se pudo iniciar CONNECT IV.\n\n" + err.Error()
	if logPath != "" {
		message += "\n\nRegistro: " + logPath
	}
	return message
}

func logError(path string, err error) {
	if path == "" {
		return
	}
	f, openErr := os.OpenFile(path, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0o644)
	if openErr != nil {
		return
	}
	// Un fallo al cerrar no invalida el diagnóstico que ya se intentó escribir.
	defer func() { _ = f.Close() }()
	if _, writeErr := fmt.Fprintf(f, "%s %v\n", time.Now().Format(time.RFC3339), err); writeErr != nil {
		return
	}
}
