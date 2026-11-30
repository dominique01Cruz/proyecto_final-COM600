package bo.usfx.rapidfood.pedidos;

import bo.usfx.rapidfood.pedidos.health.HealthController;
import io.micrometer.prometheus.PrometheusMeterRegistry;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class HealthControllerTest {

    private HealthController crearController(JdbcTemplate jdbcTemplate) {
        PrometheusMeterRegistry registry = mock(PrometheusMeterRegistry.class);
        return new HealthController(registry, jdbcTemplate);
    }

    @Test
    void health_devuelve200_cuandoLaBaseResponde() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        when(jdbc.queryForObject(anyString(), eq(Integer.class))).thenReturn(1);

        var respuesta = crearController(jdbc).health();

        assertThat(respuesta.getStatusCode().value()).isEqualTo(200);
        assertThat(respuesta.getBody()).containsEntry("baseDeDatos", "ok");
    }

    @Test
    void health_devuelve503_cuandoLaBaseEstaCaida() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        when(jdbc.queryForObject(anyString(), eq(Integer.class)))
                .thenThrow(new RuntimeException("conexion rechazada"));

        var respuesta = crearController(jdbc).health();

        assertThat(respuesta.getStatusCode().value()).isEqualTo(503);
        assertThat(respuesta.getBody()).containsEntry("baseDeDatos", "no disponible");
    }
}
