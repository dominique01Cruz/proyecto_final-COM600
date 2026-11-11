package bo.usfx.rapidfood.pedidos.config;

import bo.usfx.rapidfood.pedidos.metrics.PedidoMetrics;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final PedidoMetrics pedidoMetrics;

    public WebConfig(PedidoMetrics pedidoMetrics) {
        this.pedidoMetrics = pedidoMetrics;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(pedidoMetrics.httpMetricsInterceptor());
    }
}
