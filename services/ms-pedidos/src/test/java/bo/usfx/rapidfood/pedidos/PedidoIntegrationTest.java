package bo.usfx.rapidfood.pedidos;

import bo.usfx.rapidfood.pedidos.entity.Pedido;
import bo.usfx.rapidfood.pedidos.repository.PedidoRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties = {
        "spring.rabbitmq.listener.simple.auto-startup=false",
        "management.tracing.sampling.probability=0",
        "jwt.enabled=false",
        "management.otlp.tracing.endpoint=http://localhost:4317",
        "grpc.clientes.host=localhost",
        "grpc.clientes.port=1",
        "grpc.restaurantes.host=localhost",
        "grpc.restaurantes.port=1"
})
@Testcontainers
class PedidoIntegrationTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16.3-alpine")
            .withDatabaseName("rapidfood")
            .withUsername("rapidfood")
            .withPassword("rapidfood_dev_pwd");

    @Autowired
    private PedidoRepository pedidoRepository;

    @Test
    void guardaYRecuperaPedido_conJsonb() {
        Pedido pedido = new Pedido();
        pedido.setClienteId(1L);
        pedido.setRestauranteId("507f1f77bcf86cd799439011");
        pedido.setItems("[{\"producto\":\"Pizza\",\"cantidad\":2,\"precioUnitario\":30.0}]");
        pedido.setTotal(new BigDecimal("60.00"));
        pedido.setEstado(Pedido.Estado.PENDIENTE);

        Pedido guardado = pedidoRepository.save(pedido);
        assertThat(guardado.getId()).isNotNull();

        Optional<Pedido> recuperado = pedidoRepository.findById(guardado.getId());
        assertThat(recuperado).isPresent();
        assertThat(recuperado.get().getItems()).contains("Pizza");
        assertThat(recuperado.get().getEstado()).isEqualTo(Pedido.Estado.PENDIENTE);
    }

    @Test
    void listaPorEstado_conPaginacion() {
        for (int i = 0; i < 3; i++) {
            Pedido pedido = new Pedido();
            pedido.setClienteId(2L);
            pedido.setRestauranteId("507f1f77bcf86cd799439011");
            pedido.setItems("[]");
            pedido.setTotal(new BigDecimal("10.00"));
            pedido.setEstado(Pedido.Estado.CONFIRMADO);
            pedidoRepository.save(pedido);
        }
        Page<Pedido> pagina = pedidoRepository.findByEstado(
                Pedido.Estado.CONFIRMADO, PageRequest.of(0, 2));
        assertThat(pagina.getTotalElements()).isGreaterThanOrEqualTo(3);
        assertThat(pagina.getContent()).hasSize(2);
    }

    @Test
    void actualizaEstadoDelPedido() {
        Pedido pedido = new Pedido();
        pedido.setClienteId(3L);
        pedido.setRestauranteId("507f1f77bcf86cd799439011");
        pedido.setItems("[]");
        pedido.setTotal(new BigDecimal("15.50"));
        pedido.setEstado(Pedido.Estado.PENDIENTE);
        Pedido guardado = pedidoRepository.save(pedido);

        guardado.setEstado(Pedido.Estado.CONFIRMADO);
        pedidoRepository.save(guardado);

        Pedido actualizado = pedidoRepository.findById(guardado.getId()).orElseThrow();
        assertThat(actualizado.getEstado()).isEqualTo(Pedido.Estado.CONFIRMADO);
        assertThat(actualizado.getUpdatedAt()).isNotNull();
    }
}
