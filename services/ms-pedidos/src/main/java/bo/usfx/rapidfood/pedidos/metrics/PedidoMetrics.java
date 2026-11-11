package bo.usfx.rapidfood.pedidos.metrics;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class PedidoMetrics {

    private static final String SERVICE = "ms-pedidos";

    private final MeterRegistry registry;
    private final Counter pedidosCreados;
    private final Counter pedidosConfirmados;
    private final Timer confirmacionTimer;
    private final Map<Long, Instant> inicioConfirmacion = new ConcurrentHashMap<>();

    public PedidoMetrics(MeterRegistry registry) {
        this.registry = registry;
        this.pedidosCreados = Counter.builder("pedidos.creados")
                .description("Total de pedidos creados")
                .register(registry);
        this.pedidosConfirmados = Counter.builder("pedidos.confirmados")
                .description("Total de pedidos confirmados (pago aprobado)")
                .register(registry);
        this.confirmacionTimer = Timer.builder("pedidos.confirmacion")
                .description("Tiempo desde la creacion hasta la confirmacion del pedido")
                .register(registry);
    }

    public void pedidoCreado() {
        pedidosCreados.increment();
    }

    public void pedidoConfirmado() {
        pedidosConfirmados.increment();
    }

    public void iniciarConfirmacion(Long pedidoId) {
        inicioConfirmacion.put(pedidoId, Instant.now());
    }

    public void finConfirmacion(Long pedidoId) {
        Instant inicio = inicioConfirmacion.remove(pedidoId);
        if (inicio != null) {
            confirmacionTimer.record(Duration.between(inicio, Instant.now()));
        }
    }

    public HandlerInterceptor httpMetricsInterceptor() {
        return new HandlerInterceptor() {
            @Override
            public boolean preHandle(HttpServletRequest request, HttpServletResponse response,
                                     Object handler) {
                request.setAttribute("metrics.inicio", System.nanoTime());
                return true;
            }

            @Override
            public void afterCompletion(HttpServletRequest request, HttpServletResponse response,
                                        Object handler, Exception ex) {
                long nanos = System.nanoTime() - (long) request.getAttribute("metrics.inicio");
                String metodo = request.getMethod();
                String ruta = request.getRequestURI();
                String estado = String.valueOf(response.getStatus());
                registry.counter("http.requests", "method", metodo, "route", ruta,
                        "status", estado, "service", SERVICE).increment();
                registry.timer("http.request.duration", "method", metodo, "route", ruta,
                        "status", estado, "service", SERVICE)
                        .record(Duration.ofNanos(nanos));
            }
        };
    }
}
