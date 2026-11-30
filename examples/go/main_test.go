package main

import (
	"encoding/json"
	"testing"
)

func TestTotals(t *testing.T) {
	for _, tc := range []struct{ quantity, price, expected int64 }{{2,1250,2500},{1,0,0},{10000,1000000,10000000000}} {
		got, err := summarize(tc.quantity, tc.price)
		if err != nil || got.TotalCents != tc.expected { t.Fatalf("summary = %+v, %v", got, err) }
	}
}

func TestRejectInvalidOrders(t *testing.T) {
	for _, tc := range [][2]int64{{0,1250},{-1,1250},{10001,1},{1,-1},{1,1000001}} {
		if _, err := summarize(tc[0],tc[1]); err == nil { t.Fatalf("accepted invalid order: %v",tc) }
	}
}

func TestJSONContract(t *testing.T) {
	order, _ := summarize(2,1250)
	data, err := json.Marshal(order)
	if err != nil { t.Fatal(err) }
	if string(data) != `{"quantity":2,"unitPriceCents":1250,"totalCents":2500}` { t.Fatalf("unexpected JSON: %s",data) }
}
