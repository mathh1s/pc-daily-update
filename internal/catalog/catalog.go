// Package catalog holds the parts and builds the site tracks.
package catalog

import (
	_ "embed"
	"encoding/json"
	"fmt"
	"slices"
)

//go:embed catalog.json
var raw []byte

type Part struct {
	ID         string  `json:"id"`
	Slot       string  `json:"slot"`
	Role       string  `json:"role"`
	Name       string  `json:"name"`
	URL        string  `json:"url"`
	Card       *Card   `json:"card,omitempty"`
	StartPrice float64 `json:"startPrice"`
}

type Card struct {
	LengthMm    int  `json:"lengthMm"`
	HeightMm    int  `json:"heightMm"`
	ThicknessMm int  `json:"thicknessMm"`
	Fans        int  `json:"fans"`
	Lit         bool `json:"lit,omitempty"`
	SilverTrim  bool `json:"silverTrim,omitempty"`
}

type Build struct {
	ID     string   `json:"id"`
	Name   string   `json:"name"`
	Accent string   `json:"accent"`
	Parts  []string `json:"parts"`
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
	for _, build := range c.Builds {
		for _, id := range build.Parts {
			if !slices.ContainsFunc(c.Parts, func(p Part) bool { return p.ID == id }) {
				return Catalog{}, fmt.Errorf("%s lists unknown part %q", build.Name, id)
			}
		}
	}
	return c, nil
}
