package learn;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
class OrderServiceTest {
    @Autowired OrderService service;
    @Test void wiresServiceAndCalculatesTotal() {
        assertNotNull(service);
        assertEquals(2500L, service.totalCents(2, 1250));
        assertEquals(10_000_000_000L, service.totalCents(10_000, 1_000_000));
    }
    @Test void rejectsInvalidOrders() {
        assertThrows(IllegalArgumentException.class, () -> service.totalCents(0, 1250));
        assertThrows(IllegalArgumentException.class, () -> service.totalCents(1, -1));
        assertThrows(IllegalArgumentException.class, () -> service.totalCents(10_001, 1));
        assertThrows(IllegalArgumentException.class, () -> service.totalCents(1, 1_000_001));
    }
}
