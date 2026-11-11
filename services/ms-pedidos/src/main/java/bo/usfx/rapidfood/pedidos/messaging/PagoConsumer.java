package bo.usfx.rapidfood.pedidos.messaging;

import bo.usfx.rapidfood.pedidos.entity.Pedido;
import bo.usfx.rapidfood.pedidos.exception.PedidoNoEncontradoException;
import bo.usfx.rapidfood.pedidos.metrics.PedidoMetrics;
import bo.usfx.rapidfood.pedidos.service.PedidoService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class PagoConsumer {

    private static final Logger log = LoggerFactory.getLogger(PagoConsumer.class);

    private final PedidoService pedidoService;
    private final PedidoMetrics metrics;
    private final ObjectMapper objectMapper;

    public PagoConsumer(PedidoService pedidoService, PedidoMetrics metrics,
                        ObjectMapper objectMapper) {
        this.pedidoService = pedidoService;
        this.metrics = metrics;
        this.objectMapper = objectMapper;
    }

    @RabbitListener(queues = "${rabbitmq.queues.pedidos-pagos:pedidos.pagos}")
    public void onPagoEvento(Message mensaje) {
        String routingKey = mensaje.getMessageProperties().getReceivedRoutingKey();
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> evento = objectMapper.readValue(mensaje.getBody(), Map.class);
            Long pedidoId = ((Number) evento.get("pedidoId")).longValue();
            String claveIdempotencia = "pago:" + pedidoId;
            if (pedidoService.yaProcesado(claveIdempotencia)) {
                log.info("evento duplicado descartado: {}", routingKey);
                return;
            }
            pedidoService.marcarProcesado(claveIdempotencia);
            boolean aprobado = "pago.aprobado".equals(routingKey);
            String motivo = String.valueOf(evento.getOrDefault("motivo", "pago rechazado"));
            Pedido pedido = pedidoService.aplicarResultadoPago(pedidoId, aprobado, motivo);
            if (aprobado) {
                metrics.pedidoConfirmado();
                metrics.finConfirmacion(pedidoId);
            }
            log.info("evento procesado: {} pedidoId={} aprobado={}", routingKey, pedidoId, aprobado);
        } catch (PedidoNoEncontradoException e) {
            throw new AmqpRejectAndDontRequeueException("pedido inexistente para evento de pago", e);
        } catch (Exception e) {
            throw new AmqpRejectAndDontRequeueException("evento de pago no procesable", e);
        }
    }
}
