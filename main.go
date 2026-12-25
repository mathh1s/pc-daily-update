// Command pc-daily-update tracks part prices and serves them as a website.
package main

import (
	"cmp"
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"syscall"
	"time"
	_ "time/tzdata"

	"github.com/mathh1s/pc-daily-update/internal/catalog"
	"github.com/mathh1s/pc-daily-update/internal/server"
	"github.com/mathh1s/pc-daily-update/internal/store"
	"github.com/mathh1s/pc-daily-update/internal/updater"
)

func main() {
	if err := run(); err != nil {
		slog.Error("stopped", "error", err)
		os.Exit(1)
	}
}

func run() error {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	parts, err := catalog.Load()
	if err != nil {
		return err
	}
	prices, err := store.Open(filepath.Join(env("DATA_DIR", "data"), "prices.json"))
	if err != nil {
		return err
	}
	for _, part := range parts.Parts {
		prices.Seed(part.ID, store.Point{Date: parts.StartDate, Price: part.StartPrice})
	}

	zone, err := time.LoadLocation(env("TZ", "Europe/Berlin"))
	if err != nil {
		return err
	}
	daily, err := updater.New(parts.Parts, prices, zone, env("UPDATE_AT", "06:17"))
	if err != nil {
		return err
	}
	go daily.Run(ctx)

	site := &http.Server{
		Addr:              env("LISTEN_ADDR", ":8080"),
		Handler:           server.New(parts, prices, env("WEB_DIR", "web/dist")),
		ReadHeaderTimeout: 10 * time.Second,
	}
	go func() {
		<-ctx.Done()
		deadline, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		site.Shutdown(deadline)
	}()

	slog.Info("listening", "address", site.Addr)
	if err := site.ListenAndServe(); !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	return nil
}

func env(name, fallback string) string {
	return cmp.Or(os.Getenv(name), fallback)
}
