// Package updater checks every part once a day.
package updater

import (
	"context"
	"fmt"
	"log/slog"
	"time"

	"github.com/mathh1s/pc-daily-update/internal/catalog"
	"github.com/mathh1s/pc-daily-update/internal/shop"
	"github.com/mathh1s/pc-daily-update/internal/store"
)

const pause = 3 * time.Second

type Updater struct {
	parts []catalog.Part
	store *store.Store
	zone  *time.Location
	at    time.Duration
}

func New(parts []catalog.Part, prices *store.Store, zone *time.Location, clock string) (*Updater, error) {
	at, err := time.Parse("15:04", clock)
	if err != nil {
		return nil, fmt.Errorf("update time must look like 06:17: %w", err)
	}
	offset := time.Duration(at.Hour())*time.Hour + time.Duration(at.Minute())*time.Minute
	return &Updater{parts: parts, store: prices, zone: zone, at: offset}, nil
}

func (u *Updater) Run(ctx context.Context) {
	for {
		u.checkMissing(ctx)
		next := u.next(time.Now().In(u.zone))
		slog.Info("next price check", "at", next)
		if !sleep(ctx, time.Until(next)) {
			return
		}
	}
}

func (u *Updater) checkMissing(ctx context.Context) {
	today := time.Now().In(u.zone).Format(time.DateOnly)
	for _, part := range u.parts {
		if u.store.Get(part.ID).Latest().Date == today {
			continue
		}
		if err := u.check(ctx, part, today); err != nil {
			slog.Warn("price check failed, keeping last price", "part", part.ID, "error", err)
		}
		if !sleep(ctx, pause) {
			return
		}
	}
}

func (u *Updater) check(ctx context.Context, part catalog.Part, today string) error {
	offer, err := shop.Fetch(ctx, part.URL)
	if err != nil {
		return err
	}
	slog.Info("price checked", "part", part.ID, "price", offer.Price, "inStock", offer.InStock)
	return u.store.Save(part.ID, store.Point{Date: today, Price: offer.Price}, offer.InStock)
}

func (u *Updater) next(now time.Time) time.Time {
	hour, minute := int(u.at.Hours()), int(u.at.Minutes())%60
	next := time.Date(now.Year(), now.Month(), now.Day(), hour, minute, 0, 0, u.zone)
	if !next.After(now) {
		next = next.AddDate(0, 0, 1)
	}
	return next
}

func sleep(ctx context.Context, d time.Duration) bool {
	select {
	case <-ctx.Done():
		return false
	case <-time.After(d):
		return true
	}
}
