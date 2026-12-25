package shop

import (
	"errors"
	"fmt"
	"testing"
)

func page(sku, price, condition string) []byte {
	return fmt.Appendf(nil, `<html><script type="application/ld+json">
[{"@type":"Product","sku":%s,"offers":{"@type":"Offer","priceCurrency":"EUR","price":%s,"itemCondition":"%s","availability":"InStock"}}]
</script></html>`, sku, price, condition)
}

func TestParseRejectsOffersThatWouldSkewHistory(t *testing.T) {
	cases := map[string][]byte{
		"other product": page("999", `"816.0"`, "NewCondition"),
		"used item":     page("123", `"600.0"`, "UsedCondition"),
		"zero price":    page("123", `"0"`, "NewCondition"),
		"empty price":   page("123", `""`, "NewCondition"),
		"error page":    []byte("<html>Der Artikel ist nicht verfügbar</html>"),
	}
	for name, html := range cases {
		t.Run(name, func(t *testing.T) {
			if offer, err := parse(html, "123"); !errors.Is(err, ErrNoOffer) {
				t.Fatalf("got %+v, %v; want ErrNoOffer", offer, err)
			}
		})
	}
}

func TestParseReadsPriceAsTextOrNumber(t *testing.T) {
	for _, price := range []string{`"118.16"`, `118.16`} {
		offer, err := parse(page("123", price, "NewCondition"), "123")
		if err != nil || offer.Price != 118.16 || !offer.InStock {
			t.Fatalf("price %s: got %+v, %v", price, offer, err)
		}
	}
}
