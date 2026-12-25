// Package shop reads prices from Alternate product pages.
package shop

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"path"
	"regexp"
	"strconv"
	"strings"
	"time"
)

const (
	userAgent   = "pc-daily-update (+https://pc.mathiiis.de)"
	maxPageSize = 5 << 20
)

var (
	ErrNoOffer = errors.New("no matching offer on page")

	structuredData = regexp.MustCompile(`(?s)<script[^>]*application/ld\+json[^>]*>(.*?)</script>`)
	client         = &http.Client{Timeout: 30 * time.Second}
)

type Offer struct {
	Price   float64
	InStock bool
}

type product struct {
	Type  string          `json:"@type"`
	SKU   json.RawMessage `json:"sku"`
	Offer struct {
		Price        json.RawMessage `json:"price"`
		Currency     string          `json:"priceCurrency"`
		Condition    string          `json:"itemCondition"`
		Availability string          `json:"availability"`
	} `json:"offers"`
}

func Fetch(ctx context.Context, url string) (Offer, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return Offer{}, err
	}
	req.Header.Set("User-Agent", userAgent)

	res, err := client.Do(req)
	if err != nil {
		return Offer{}, err
	}
	defer res.Body.Close()

	if res.StatusCode != http.StatusOK {
		return Offer{}, fmt.Errorf("shop answered %s", res.Status)
	}
	page, err := io.ReadAll(io.LimitReader(res.Body, maxPageSize))
	if err != nil {
		return Offer{}, err
	}
	return parse(page, path.Base(url))
}

func parse(page []byte, sku string) (Offer, error) {
	for _, match := range structuredData.FindAllSubmatch(page, -1) {
		for _, p := range decodeProducts(match[1]) {
			if p.Type != "Product" || unquote(p.SKU) != sku {
				continue
			}
			if p.Offer.Currency != "EUR" || !strings.HasSuffix(p.Offer.Condition, "NewCondition") {
				continue
			}
			price, err := strconv.ParseFloat(unquote(p.Offer.Price), 64)
			if err != nil || price <= 0 {
				continue
			}
			return Offer{
				Price:   price,
				InStock: strings.HasSuffix(p.Offer.Availability, "InStock"),
			}, nil
		}
	}
	return Offer{}, ErrNoOffer
}

func decodeProducts(data []byte) []product {
	data = bytes.TrimSpace(data)
	var many []product
	if json.Unmarshal(data, &many) == nil {
		return many
	}
	var one product
	if json.Unmarshal(data, &one) == nil {
		return []product{one}
	}
	return nil
}

func unquote(raw json.RawMessage) string {
	return strings.Trim(string(raw), `"`)
}
