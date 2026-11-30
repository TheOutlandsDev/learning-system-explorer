package learn;

import org.springframework.stereotype.Service;

/** Spring creates this object and supplies it to the CLI. No DB or HTTP code. */
@Service
public class OrderService {
    public long totalCents(int quantity, long unitPriceCents) {
        if (quantity < 1 || quantity > 10_000) throw new IllegalArgumentException("Quantity must be 1..10000");
        if (unitPriceCents < 0 || unitPriceCents > 1_000_000) throw new IllegalArgumentException("Unit price must be 0..1000000 cents");
        return quantity * unitPriceCents;
    }
}
