// Package store keeps prices and their history in a JSON file.
package store

import (
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"maps"
	"os"
	"path/filepath"
	"slices"
	"sync"
)

type Point struct {
	Date  string  `json:"date"`
	Price float64 `json:"price"`
}

type Record struct {
	InStock bool    `json:"inStock"`
	History []Point `json:"history"`
}

func (r Record) Latest() Point {
	if len(r.History) == 0 {
		return Point{}
	}
	return r.History[len(r.History)-1]
}

type Store struct {
	mu      sync.RWMutex
	file    string
	records map[string]Record
}

func Open(file string) (*Store, error) {
	s := &Store{file: file, records: map[string]Record{}}
	data, err := os.ReadFile(file)
	if errors.Is(err, fs.ErrNotExist) {
		return s, nil
	}
	if err != nil {
		return nil, err
	}
	if err := json.Unmarshal(data, &s.records); err != nil {
		return nil, fmt.Errorf("read %s: %w", file, err)
	}
	return s, nil
}

func (s *Store) Seed(id string, point Point) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, known := s.records[id]; !known {
		s.records[id] = Record{InStock: true, History: []Point{point}}
	}
}

func (s *Store) Get(id string) Record {
	s.mu.RLock()
	defer s.mu.RUnlock()
	record := s.records[id]
	record.History = slices.Clone(record.History)
	return record
}

func (s *Store) Save(id string, point Point, inStock bool) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	history := slices.Clone(s.records[id].History)
	if last := len(history) - 1; last >= 0 && history[last].Date == point.Date {
		history[last] = point
	} else {
		history = append(history, point)
	}

	records := maps.Clone(s.records)
	records[id] = Record{InStock: inStock, History: history}
	if err := write(s.file, records); err != nil {
		return err
	}
	s.records = records
	return nil
}

func write(file string, records map[string]Record) error {
	data, err := json.Marshal(records)
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(file), 0o755); err != nil {
		return err
	}
	// Rename so a crash never leaves half a file
	temp := file + ".tmp"
	if err := os.WriteFile(temp, data, 0o644); err != nil {
		return err
	}
	return os.Rename(temp, file)
}
