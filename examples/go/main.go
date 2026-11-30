// A standard-library-only CLI. It does not start a server or read host data.
package main

import (
	"encoding/json"
	"fmt"
)

type Summary struct {
	Quantity int64 `json:"quantity"`
	UnitPriceCents int64 `json:"unitPriceCents"`
	TotalCents int64 `json:"totalCents"`
}

func summarize(quantity, unitPriceCents int64) (Summary, error) {
	if quantity < 1 || quantity > 10000 {
		return Summary{}, fmt.Errorf("quantity must be 1..10000")
	}
	if unitPriceCents < 0 || unitPriceCents > 1000000 {
		return Summary{}, fmt.Errorf("unit price must be 0..1000000 cents")
	}
	return Summary{quantity, unitPriceCents, quantity * unitPriceCents}, nil
}

func main() {
	order, err := summarize(2, 1250)
	if err != nil { panic(err) }
	encoded, err := json.Marshal(order)
	if err != nil { panic(err) }
	fmt.Println(string(encoded))
}
