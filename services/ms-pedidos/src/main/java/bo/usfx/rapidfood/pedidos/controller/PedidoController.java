package bo.usfx.rapidfood.pedidos.controller;

import bo.usfx.rapidfood.pedidos.entity.Pedido;
import bo.usfx.rapidfood.pedidos.exception.AccesoDenegadoException;
import bo.usfx.rapidfood.pedidos.exception.EstadoInvalidoException;
import bo.usfx.rapidfood.pedidos.service.CambiarEstadoRequest;
import bo.usfx.rapidfood.pedidos.service.CrearPedidoRequest;
import bo.usfx.rapidfood.pedidos.service.PedidoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1/pedidos")
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Crea un pedido (saga: valida cliente gRPC, valida stock gRPC, publica pedido.creado)")
    @SecurityRequirement(name = "bearerAuth")
    public Pedido crear(@Valid @RequestBody CrearPedidoRequest body) {
        Long clienteId = body.clienteId() != null ? body.clienteId() : usuarioActual();
        CrearPedidoRequest req = new CrearPedidoRequest(
                clienteId, body.restauranteId(), body.items(), body.total());
        return pedidoService.crearPedido(req);
    }

    @GetMapping
    @Operation(summary = "Lista pedidos con paginacion y filtros")
    @SecurityRequirement(name = "bearerAuth")
    public Page<Pedido> listar(
            @RequestParam(defaultValue = "1") int pagina,
            @RequestParam(defaultValue = "10") int limite,
            @RequestParam(required = false) String estado,
            @RequestParam(required = false) Long clienteId) {
        return pedidoService.listar(pagina, limite, estado, clienteId);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtiene un pedido por id")
    @SecurityRequirement(name = "bearerAuth")
    public Pedido obtener(@PathVariable Long id) {
        return pedidoService.obtener(id);
    }

    @PatchMapping("/{id}/estado")
    @Operation(summary = "Cambia el estado de un pedido (restaurante/admin)")
    @SecurityRequirement(name = "bearerAuth")
    public Pedido cambiarEstado(@PathVariable Long id,
                                @Valid @RequestBody CambiarEstadoRequest body) {
        exigirRoles("restaurante", "admin");
        Pedido.Estado nuevo;
        try {
            nuevo = Pedido.Estado.valueOf(body.estado().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new EstadoInvalidoException("Estado desconocido: " + body.estado());
        }
        return pedidoService.cambiarEstado(id, nuevo);
    }

    @PatchMapping("/{id}/cancelar")
    @Operation(summary = "Cancela un pedido (duenio o admin)")
    @SecurityRequirement(name = "bearerAuth")
    public Pedido cancelar(@PathVariable Long id) {
        Long clienteId = usuarioActual();
        String rol = rolActual();
        return pedidoService.cancelar(id, clienteId, rol);
    }

    private void exigirRoles(String... roles) {
        String actual = rolActual();
        for (String rol : roles) {
            if (rol.equalsIgnoreCase(actual)) {
                return;
            }
        }
        throw new AccesoDenegadoException("Rol insuficiente para esta operacion");
    }

    private String rolActual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new AccesoDenegadoException("Sin usuario autenticado");
        }
        for (GrantedAuthority a : auth.getAuthorities()) {
            return a.getAuthority().replace("ROLE_", "").toLowerCase();
        }
        return "cliente";
    }

    private Long usuarioActual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getPrincipal() == null) {
            throw new AccesoDenegadoException("Sin usuario autenticado");
        }
        try {
            return Long.parseLong(String.valueOf(auth.getPrincipal()));
        } catch (NumberFormatException e) {
            throw new AccesoDenegadoException("Token sin subject valido");
        }
    }
}
