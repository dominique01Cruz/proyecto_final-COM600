package bo.usfx.rapidfood.pedidos.service;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.util.List;

public record CrearPedidoRequest(
        Long clienteId,
        @NotBlank(message = "restauranteId es obligatorio")
        String restauranteId,
        @NotEmpty(message = "items no puede estar vacio")
        List<@Valid ItemPedidoRequest> items,
        @NotNull(message = "total es obligatorio")
        @Positive(message = "total debe ser positivo")
        BigDecimal total
) {
}
