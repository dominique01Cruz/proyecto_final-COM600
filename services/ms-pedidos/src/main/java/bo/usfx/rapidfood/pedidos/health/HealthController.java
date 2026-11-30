package bo.usfx.rapidfood.pedidos.health;

import io.micrometer.prometheus.PrometheusMeterRegistry;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class HealthController {

    private final PrometheusMeterRegistry prometheusRegistry;
    private final JdbcTemplate jdbcTemplate;

    public HealthController(PrometheusMeterRegistry prometheusRegistry, JdbcTemplate jdbcTemplate) {
        this.prometheusRegistry = prometheusRegistry;
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        try {
            jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            return ResponseEntity.ok(Map.of(
                    "status", "ok",
                    "servicio", "ms-pedidos",
                    "baseDeDatos", "ok"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                    "status", "error",
                    "servicio", "ms-pedidos",
                    "baseDeDatos", "no disponible"));
        }
    }

    @GetMapping("/metrics")
    public ResponseEntity<String> metrics() {
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("text/plain;version=0.0.4;charset=utf-8"))
                .body(prometheusRegistry.scrape());
    }
}
