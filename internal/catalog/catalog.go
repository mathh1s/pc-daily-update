// Package catalog holds the parts and builds the site tracks.
package catalog

import (
	_ "embed"
	"encoding/json"
	"fmt"
)

//go:embed catalog.json
var raw []byte

type Part struct {
	ID         string  `json:"id"`
	Slot       string  `json:"slot"`
	Name       string  `json:"name"`
	Detail     string  `json:"detail"`
	URL        string  `json:"url"`
	LengthMm   int     `json:"lengthMm,omitempty"`
	StartPrice float64 `json:"startPrice"`
}

type Build struct {
	ID     string `json:"id"`
	Name   string `json:"name"`
	Accent string `json:"accent"`
	GPU    string `json:"gpu"`
	RAM    string `json:"ram"`
}

type Catalog struct {
	Budget    float64 `json:"budget"`
	Shipping  float64 `json:"shipping"`
	StartDate string  `json:"startDate"`
	Parts     []Part  `json:"parts"`
	Builds    []Build `json:"builds"`
}

func Load() (Catalog, error) {
	var c Catalog
	if err := json.Unmarshal(raw, &c); err != nil {
		return Catalog{}, fmt.Errorf("read catalog: %w", err)
	}
	return c, nil
}
