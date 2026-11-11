package bo.usfx.rapidfood.pedidos;

import bo.usfx.rapidfood.grpc.ClienteRequest;
import bo.usfx.rapidfood.grpc.ClienteResponse;
import bo.usfx.rapidfood.grpc.ClienteServiceGrpc;
import bo.usfx.rapidfood.grpc.StockResponse;
import bo.usfx.rapidfood.grpc.StockServiceGrpc;
import bo.usfx.rapidfood.pedidos.entity.Pedido;
import bo.usfx.rapidfood.pedidos.exception.ClienteNoValidoException;
import bo.usfx.rapidfood.pedidos.exception.EstadoInvalidoException;
import bo.usfx.rapidfood.pedidos.exception.PedidoNoEncontradoException;
import bo.usfx.rapidfood.pedidos.exception.StockInsuficienteException;
import bo.usfx.rapidfood.pedidos.messaging.PedidoPublisher;
import bo.usfx.rapidfood.pedidos.metrics.PedidoMetrics;
import bo.usfx.rapidfood.pedidos.repository.PedidoRepository;
import bo.usfx.rapidfood.pedidos.service.CrearPedidoRequest;
import bo.usfx.rapidfood.pedidos.service.ItemPedidoRequest;
import bo.usfx.rapidfood.pedidos.service.PedidoService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PedidoServiceTest {

    @Mock
    private PedidoRepository pedidoRepository;

    @Mock
    private ClienteServiceGrpc.ClienteServiceBlockingStub clienteStub;

    @Mock
    private StockServiceGrpc.StockServiceBlockingStub stockStub;

    @Mock
    private PedidoPublisher pedidoPublisher;

    @Mock
    private JdbcTemplate jdbcTemplate;

    private PedidoService pedidoService;

    @BeforeEach
    void setUp() {
        PedidoMetrics metrics = new PedidoMetrics(new io.micrometer.core.instrument.simple.SimpleMeterRegistry());
        pedidoService = new PedidoService(
                pedidoRepository, clienteStub, stockStub, pedidoPublisher, metrics,
                jdbcTemplate, new com.fasterxml.jackson.databind.ObjectMapper());
        lenient().when(clienteStub.withDeadlineAfter(org.mockito.ArgumentMatchers.anyLong(),
                org.mockito.ArgumentMatchers.any(java.util.concurrent.TimeUnit.class)))
                .thenReturn(clienteStub);
        lenient().when(stockStub.withDeadlineAfter(org.mockito.ArgumentMatchers.anyLong(),
                org.mockito.ArgumentMatchers.any(java.util.concurrent.TimeUnit.class)))
                .thenReturn(stockStub);
    }

    private CrearPedidoRequest pedidoValido() {
        return new CrearPedidoRequest(
                1L, "507f1f77bcf86cd799439011",
                List.of(new ItemPedidoRequest("Pizza", 2, new BigDecimal("30.00"))),
                new BigDecimal("60.00"));
    }

    @Test
    void creaPedido_cuandoClienteYStockValidos() {
        when(clienteStub.validarCliente(any(ClienteRequest.class)))
                .thenReturn(ClienteResponse.newBuilder()
                        .setValido(true).setClienteId(1L).setRol("cliente").build());
        when(stockStub.validarStock(any()))
                .thenReturn(StockResponse.newBuilder().setDisponible(true).build());
        when(pedidoRepository.save(any(Pedido.class))).thenAnswer(i -> {
            Pedido p = i.getArgument(0);
            p.setId(10L);
            return p;
        });

        Pedido pedido = pedidoService.crearPedido(pedidoValido());

        verify(pedidoPublisher).publicarPedidoCreado(any(Pedido.class));
        org.assertj.core.api.Assertions.assertThat(pedido.getId()).isEqualTo(10L);
        org.assertj.core.api.Assertions.assertThat(pedido.getEstado()).isEqualTo(Pedido.Estado.PENDIENTE);
    }

    @Test
    void lanzaClienteNoValido_cuandoGrpcRespondeValidoFalse() {
        when(clienteStub.validarCliente(any(ClienteRequest.class)))
                .thenReturn(ClienteResponse.newBuilder()
                        .setValido(false).setMensaje("cliente no encontrado").build());

        assertThatThrownBy(() -> pedidoService.crearPedido(pedidoValido()))
                .isInstanceOf(ClienteNoValidoException.class);
        verify(pedidoRepository, never()).save(any());
    }

    @Test
    void lanzaStockInsuficiente_cuandoGrpcRespondeSinStock() {
        when(clienteStub.validarCliente(any(ClienteRequest.class)))
                .thenReturn(ClienteResponse.newBuilder().setValido(true).build());
        when(stockStub.validarStock(any()))
                .thenReturn(StockResponse.newBuilder()
                        .setDisponible(false).setMensaje("stock insuficiente").build());

        assertThatThrownBy(() -> pedidoService.crearPedido(pedidoValido()))
                .isInstanceOf(StockInsuficienteException.class);
        verify(pedidoRepository, never()).save(any());
    }

    @Test
    void lanzaPedidoNoEncontrado_cuandoNoExiste() {
        when(pedidoRepository.findById(99L)).thenReturn(java.util.Optional.empty());

        assertThatThrownBy(() -> pedidoService.obtener(99L))
                .isInstanceOf(PedidoNoEncontradoException.class);
    }

    @Test
    void cambiarEstado_rechazaTransicionInvalida() {
        Pedido pedido = new Pedido();
        pedido.setId(1L);
        pedido.setEstado(Pedido.Estado.PENDIENTE);
        when(pedidoRepository.findById(1L)).thenReturn(java.util.Optional.of(pedido));

        assertThatThrownBy(() -> pedidoService.cambiarEstado(1L, Pedido.Estado.ENTREGADO))
                .isInstanceOf(EstadoInvalidoException.class);
    }

    @Test
    void yaProcesado_devuelveTrue_cuandoClaveExiste() {
        when(jdbcTemplate.queryForObject(any(String.class), any(Class.class), any(Object[].class)))
                .thenReturn(1);

        org.assertj.core.api.Assertions.assertThat(pedidoService.yaProcesado("pago:1")).isTrue();
    }
}
