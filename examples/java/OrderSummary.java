/** Java 21 learning example. Values are synthetic; no I/O except stdout. */
public record OrderSummary(int quantity, long unitPriceCents) {
    public OrderSummary {
        if (quantity < 1 || quantity > 10_000) throw new IllegalArgumentException("Quantity must be 1..10000");
        if (unitPriceCents < 0 || unitPriceCents > 1_000_000) throw new IllegalArgumentException("Unit price must be 0..1000000 cents");
    }
    public long totalCents() { return quantity * unitPriceCents; }
    public static void main(String[] args) {
        var order = new OrderSummary(2, 1250);
        System.out.printf("{\"quantity\":%d,\"unitPriceCents\":%d,\"totalCents\":%d}%n", order.quantity(), order.unitPriceCents(), order.totalCents());
    }
}
