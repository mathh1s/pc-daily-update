// Package server answers the API and serves the built site.
package server

import (
	"encoding/json"
	"log/slog"
	"net/http"
	"strings"

	"github.com/mathh1s/pc-daily-update/internal/catalog"
	"github.com/mathh1s/pc-daily-update/internal/store"
)

type part struct {
	catalog.Part
	store.Record
}

type overview struct {
	Budget   float64         `json:"budget"`
	Shipping float64         `json:"shipping"`
	Parts    []part          `json:"parts"`
	Builds   []catalog.Build `json:"builds"`
}

func New(c catalog.Catalog, prices *store.Store, webDir string) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/overview", func(w http.ResponseWriter, r *http.Request) {
		view := overview{Budget: c.Budget, Shipping: c.Shipping, Builds: c.Builds}
		for _, p := range c.Parts {
			view.Parts = append(view.Parts, part{p, prices.Get(p.ID)})
		}
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-cache")
		if err := json.NewEncoder(w).Encode(view); err != nil {
			slog.Warn("could not send overview", "error", err)
		}
	})
	mux.Handle("GET /", cached(http.FileServer(http.Dir(webDir))))
	return mux
}

func cached(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		policy := "no-cache"
		if strings.HasPrefix(r.URL.Path, "/assets/") {
			policy = "public, max-age=31536000, immutable"
		}
		w.Header().Set("Cache-Control", policy)
		next.ServeHTTP(w, r)
	})
}
