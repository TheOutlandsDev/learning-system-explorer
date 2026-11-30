/** Plain Java test runner: throws on failure without requiring JUnit downloads. */
public class OrderSummaryTest {
    private static void equal(long expected, long actual) {
        if (expected != actual) throw new AssertionError("Expected " + expected + ", got " + actual);
    }
    private static void rejects(int quantity, long price) {
        try { new OrderSummary(quantity, price); }
        catch (IllegalArgumentException expected) { return; }
        throw new AssertionError("Expected invalid order to be rejected");
    }
    public static void main(String[] args) {
        equal(2500, new OrderSummary(2, 1250).totalCents());
        equal(0, new OrderSummary(1, 0).totalCents());
        equal(10_000_000_000L, new OrderSummary(10_000, 1_000_000).totalCents());
        rejects(0, 1250); rejects(-1, 1250); rejects(10_001, 1);
        rejects(1, -1); rejects(1, 1_000_001);
        System.out.println("PASS: Java totals, bounds and invalid inputs (8 assertions)");
    }
}
