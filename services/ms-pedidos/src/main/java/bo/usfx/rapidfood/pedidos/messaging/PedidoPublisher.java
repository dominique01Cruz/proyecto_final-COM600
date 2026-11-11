package bo.usfx.rapidfood.pedidos.messaging;

import bo.usfx.rapidfood.pedidos.config.RabbitConfig;
import bo.usfx.rapidfood.pedidos.entity.Pedido;
import io.micrometer.tracing.Span;
import io.micrometer.tracing.Tracer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.core.MessagePostProcessor;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

import java.util.LinkedHashMap;
import java.util.Map;

@Component
public class PedidoPublisher {

    private static final Logger log = LoggerFactory.getLogger(PedidoPublisher.class);

    private final RabbitTemplate rabbitTemplate;
    private final Tracer tracer;

    public PedidoPublisher(RabbitTemplate rabbitTemplate, Tracer tracer) {
        this.rabbitTemplate = rabbitTemplate;
        this.tracer = tracer;
    }

    private MessagePostProcessor propagarTraza() {
        return (message) -> {
            Span spanActual = tracer.currentSpan();
            if (spanActual != null) {
                String traceparent = "00-" + spanActual.context().traceId()
                        + "-" + spanActual.context().spanId() + "-01";
                message.getMessageProperties().setHeader("traceparent", traceparent);
            }
            return message;
        };
    }

    public void publicarPedidoCreado(Pedido pedido) {
        Map<String, Object> evento = new LinkedHashMap<>();
        evento.put("eventoId", "pedido:" + pedido.getId() + ":creado");
        evento.put("pedidoId", pedido.getId());
        evento.put("clienteId", pedido.getClienteId());
        evento.put("restauranteId", pedido.getRestauranteId());
        evento.put("items", pedido.getItems());
        evento.put("total", pedido.getTotal());
        evento.put("estado", "PENDIENTE");
        evento.put("createdAt", pedido.getCreatedAt().toString());
        rabbitTemplate.convertAndSend(RabbitConfig.EXCHANGE, "pedido.creado", evento,
                propagarTraza());
        log.info("evento publicado: pedido.creado pedidoId={}", pedido.getId());
    }

    public void publicarPedidoConfirmado(Pedido pedido) {
        Map<String, Object> evento = new LinkedHashMap<>();
        evento.put("eventoId", "pedido:" + pedido.getId() + ":confirmado");
        evento.put("pedidoId", pedido.getId());
        evento.put("clienteId", pedido.getClienteId());
        evento.put("restauranteId", pedido.getRestauranteId());
        evento.put("total", pedido.getTotal());
        evento.put("estado", "CONFIRMADO");
        rabbitTemplate.convertAndSend(RabbitConfig.EXCHANGE, "pedido.confirmado", evento,
                propagarTraza());
        log.info("evento publicado: pedido.confirmado pedidoId={}", pedido.getId());
    }

    public void publicarPedidoCancelado(Pedido pedido, String motivo) {
        Map<String, Object> evento = new LinkedHashMap<>();
        evento.put("eventoId", "pedido:" + pedido.getId() + ":cancelado");
        evento.put("pedidoId", pedido.getId());
        evento.put("clienteId", pedido.getClienteId());
        evento.put("motivo", motivo == null ? "pago rechazado" : motivo);
        evento.put("estado", "CANCELADO");
        rabbitTemplate.convertAndSend(RabbitConfig.EXCHANGE, "pedido.cancelado", evento,
                propagarTraza());
        log.info("evento publicado: pedido.cancelado pedidoId={}", pedido.getId());
    }
}
