package learn;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class LearningApplication {
    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(LearningApplication.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        try (var context = app.run(args)) { /* CLI completes, then closes its own context. */ }
    }
    @Bean
    CommandLineRunner showTotal(OrderService service) {
        return args -> System.out.println("Synthetic order total: " + service.totalCents(2, 1250) + " cents");
    }
}
