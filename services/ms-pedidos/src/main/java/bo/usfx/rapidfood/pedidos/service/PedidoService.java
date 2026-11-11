package bo.usfx.rapidfood.pedidos.service;

import bo.usfx.rapidfood.grpc.ClienteRequest;
import bo.usfx.rapidfood.grpc.ClienteResponse;
import bo.usfx.rapidfood.grpc.ClienteServiceGrpc;
import bo.usfx.rapidfood.grpc.ItemStock;
import bo.usfx.rapidfood.grpc.StockRequest;
import bo.usfx.rapidfood.grpc.StockResponse;
import bo.usfx.rapidfood.grpc.StockServiceGrpc;
import bo.usfx.rapidfood.pedidos.entity.Pedido;
import bo.usfx.rapidfood.pedidos.exception.ClienteNoValidoException;
import bo.usfx.rapidfood.pedidos.exception.EstadoInvalidoException;
import bo.usfx.rapidfood.pedidos.exception.PedidoNoEncontradoException;
import bo.usfx.rapidfood.pedidos.exception.ServicioNoDisponibleException;
import bo.usfx.rapidfood.pedidos.exception.StockInsuficienteException;
import bo.usfx.rapidfood.pedidos.messaging.PedidoPublisher;
import bo.usfx.rapidfood.pedidos.metrics.PedidoMetrics;
import bo.usfx.rapidfood.pedidos.repository.PedidoRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Service
public class PedidoService {

    private static final Logger log = LoggerFactory.getLogger(PedidoService.class);

    private final PedidoRepository pedidoRepository;
    private final ClienteServiceGrpc.ClienteServiceBlockingStub clienteStub;
    private final StockServiceGrpc.StockServiceBlockingStub stockStub;
    private final PedidoPublisher pedidoPublisher;
    private final PedidoMetrics pedidoMetrics;
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    @Value("${grpc.deadline-ms:500}")
    private long deadlineMs;

    public PedidoService(PedidoRepository pedidoRepository,
                         ClienteServiceGrpc.ClienteServiceBlockingStub clienteStub,
                         StockServiceGrpc.StockServiceBlockingStub stockStub,
                         PedidoPublisher pedidoPublisher,
                         PedidoMetrics pedidoMetrics,
                         JdbcTemplate jdbcTemplate,
                         ObjectMapper objectMapper) {
        this.pedidoRepository = pedidoRepository;
        this.clienteStub = clienteStub;
        this.stockStub = stockStub;
        this.pedidoPublisher = pedidoPublisher;
        this.pedidoMetrics = pedidoMetrics;
        this.jdbcTemplate = jdbcTemplate;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public Pedido crearPedido(CrearPedidoRequest req) {
        ClienteResponse cliente = validarClienteConResiliencia(req.clienteId());
        if (!cliente.getValido()) {
            throw new ClienteNoValidoException("Cliente invalido: " + cliente.getMensaje());
        }

        StockResponse stock = validarStockConResiliencia(req);
        if (!stock.getDisponible()) {
            throw new StockInsuficienteException("Stock insuficiente: " + stock.getMensaje());
        }

        Pedido pedido = new Pedido();
        pedido.setClienteId(req.clienteId());
        pedido.setRestauranteId(req.restauranteId());
        pedido.setItems(serializarItems(req.items()));
        pedido.setTotal(req.total());
        pedido.setEstado(Pedido.Estado.PENDIENTE);
        Pedido guardado = pedidoRepository.save(pedido);

        pedidoMetrics.pedidoCreado();
        pedidoMetrics.iniciarConfirmacion(guardado.getId());
        pedidoPublisher.publicarPedidoCreado(guardado);
        log.info("pedido creado id={} clienteId={}", guardado.getId(), guardado.getClienteId());
        return guardado;
    }

    @CircuitBreaker(name = "validarCliente", fallbackMethod = "fallbackValidarCliente")
    @Retry(name = "validarCliente")
    public ClienteResponse validarClienteConResiliencia(Long clienteId) {
        return clienteStub.withDeadlineAfter(deadlineMs, TimeUnit.MILLISECONDS)
                .validarCliente(ClienteRequest.newBuilder().setClienteId(clienteId).build());
    }

    public ClienteResponse fallbackValidarCliente(Long clienteId, Throwable t) {
        log.warn("circuito abierto en validarCliente clienteId={}", clienteId);
        throw new ServicioNoDisponibleException("ms-clientes no disponible, intente mas tarde");
    }

    @CircuitBreaker(name = "validarStock", fallbackMethod = "fallbackValidarStock")
    @Retry(name = "validarStock")
    public StockResponse validarStockConResiliencia(CrearPedidoRequest req) {
        StockRequest.Builder builder = StockRequest.newBuilder()
                .setRestauranteId(req.restauranteId());
        for (ItemPedidoRequest item : req.items()) {
            builder.addItems(ItemStock.newBuilder()
                    .setProducto(item.producto())
                    .setCantidad(item.cantidad())
                    .build());
        }
        return stockStub.withDeadlineAfter(deadlineMs, TimeUnit.MILLISECONDS)
                .validarStock(builder.build());
    }

    public StockResponse fallbackValidarStock(CrearPedidoRequest req, Throwable t) {
        log.warn("circuito abierto en validarStock restauranteId={}", req.restauranteId());
        throw new ServicioNoDisponibleException("ms-restaurantes no disponible, intente mas tarde");
    }

    @Transactional
    public Pedido aplicarResultadoPago(Long pedidoId, boolean aprobado, String motivo) {
        Pedido pedido = pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new PedidoNoEncontradoException(pedidoId));
        if (aprobado) {
            pedido.setEstado(Pedido.Estado.CONFIRMADO);
            Pedido actualizado = pedidoRepository.save(pedido);
            pedidoPublisher.publicarPedidoConfirmado(actualizado);
            return actualizado;
        }
        pedido.setEstado(Pedido.Estado.CANCELADO);
        Pedido actualizado = pedidoRepository.save(pedido);
        pedidoPublisher.publicarPedidoCancelado(actualizado, motivo);
        return actualizado;
    }

    @Transactional
    public Pedido cambiarEstado(Long id, Pedido.Estado nuevo) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new PedidoNoEncontradoException(id));
        boolean transicionValida = switch (pedido.getEstado()) {
            case CONFIRMADO -> nuevo == Pedido.Estado.EN_PREPARACION;
            case EN_PREPARACION -> nuevo == Pedido.Estado.ENTREGADO;
            default -> false;
        };
        if (!transicionValida) {
            throw new EstadoInvalidoException(
                    "Transicion invalida: " + pedido.getEstado() + " -> " + nuevo);
        }
        pedido.setEstado(nuevo);
        return pedidoRepository.save(pedido);
    }

    @Transactional
    public Pedido cancelar(Long id, Long clienteId, String rol) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new PedidoNoEncontradoException(id));
        boolean esDuenio = pedido.getClienteId().equals(clienteId);
        if (!"admin".equalsIgnoreCase(rol) && !esDuenio) {
            throw new bo.usfx.rapidfood.pedidos.exception.AccesoDenegadoException(
                    "Solo el duenio del pedido o un admin puede cancelarlo");
        }
        if (pedido.getEstado() == Pedido.Estado.ENTREGADO
                || pedido.getEstado() == Pedido.Estado.CANCELADO) {
            throw new EstadoInvalidoException("Pedido no cancelable en estado " + pedido.getEstado());
        }
        pedido.setEstado(Pedido.Estado.CANCELADO);
        Pedido actualizado = pedidoRepository.save(pedido);
        pedidoPublisher.publicarPedidoCancelado(actualizado, "cancelado por el usuario");
        return actualizado;
    }

    public Page<Pedido> listar(int pagina, int limite, String estado, Long clienteId) {
        int pg = Math.max(0, pagina - 1);
        int lm = Math.min(100, Math.max(1, limite));
        Pageable pageable = PageRequest.of(pg, lm, Sort.by(Sort.Direction.DESC, "id"));
        if (clienteId != null) {
            return pedidoRepository.findByClienteId(clienteId, pageable);
        }
        if (estado != null && !estado.isBlank()) {
            try {
                Pedido.Estado e = Pedido.Estado.valueOf(estado.toUpperCase());
                return pedidoRepository.findByEstado(e, pageable);
            } catch (IllegalArgumentException ex) {
                throw new EstadoInvalidoException("Estado desconocido: " + estado);
            }
        }
        return pedidoRepository.findAll(pageable);
    }

    public Pedido obtener(Long id) {
        return pedidoRepository.findById(id)
                .orElseThrow(() -> new PedidoNoEncontradoException(id));
    }

    public boolean yaProcesado(String clave) {
        Integer n = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM idempotency_keys WHERE clave = ?", Integer.class, clave);
        return n != null && n > 0;
    }

    public void marcarProcesado(String clave) {
        jdbcTemplate.update(
                "INSERT INTO idempotency_keys (clave) VALUES (?) ON CONFLICT (clave) DO NOTHING",
                clave);
    }

    private String serializarItems(List<ItemPedidoRequest> items) {
        try {
            return objectMapper.writeValueAsString(items);
        } catch (Exception e) {
            throw new IllegalStateException("No se pudo serializar items del pedido", e);
        }
    }

    @SuppressWarnings("unchecked")
    public List<Map<String, Object>> deserializarItems(String items) {
        try {
            return objectMapper.readValue(items, List.class);
        } catch (Exception e) {
            throw new IllegalStateException("No se pudo deserializar items del pedido", e);
        }
    }
}
