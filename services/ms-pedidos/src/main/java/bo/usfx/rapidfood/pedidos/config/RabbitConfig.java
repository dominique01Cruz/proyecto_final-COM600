package bo.usfx.rapidfood.pedidos.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitConfig {

    public static final String EXCHANGE = "rapidfood.events";
    public static final String DLX = "rapidfood.dlx";

    @Bean
    public TopicExchange rapidfoodExchange() {
        return new TopicExchange(EXCHANGE, true, false);
    }

    @Bean
    public TopicExchange rapidfoodDlx() {
        return new TopicExchange(DLX, true, false);
    }

    @Bean
    public Queue pedidosPagosQueue(
            @Value("${rabbitmq.queues.pedidos-pagos:pedidos.pagos}") String nombre) {
        return QueueBuilder.durable(nombre)
                .deadLetterExchange(DLX)
                .deadLetterRoutingKey("pedidos.dlq")
                .build();
    }

    @Bean
    public Queue pedidosDlqQueue(
            @Value("${rabbitmq.queues.pedidos-dlq:pedidos.dlq}") String nombre) {
        return QueueBuilder.durable(nombre).build();
    }

    @Bean
    public Binding bindingPagoAprobado(Queue pedidosPagosQueue, TopicExchange rapidfoodExchange) {
        return BindingBuilder.bind(pedidosPagosQueue).to(rapidfoodExchange).with("pago.aprobado");
    }

    @Bean
    public Binding bindingPagoRechazado(Queue pedidosPagosQueue, TopicExchange rapidfoodExchange) {
        return BindingBuilder.bind(pedidosPagosQueue).to(rapidfoodExchange).with("pago.rechazado");
    }

    @Bean
    public Binding bindingPedidosDlq(Queue pedidosDlqQueue, TopicExchange rapidfoodDlx) {
        return BindingBuilder.bind(pedidosDlqQueue).to(rapidfoodDlx).with("pedidos.dlq");
    }

    @Bean
    public Jackson2JsonMessageConverter jackson2JsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory,
                                         Jackson2JsonMessageConverter converter) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(converter);
        return template;
    }
}
