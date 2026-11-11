package bo.usfx.rapidfood.pedidos.service;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record ItemPedidoRequest(
        @NotBlank(message = "producto es obligatorio")
        String producto,
        @Positive(message = "cantidad debe ser positiva")
        int cantidad,
        @NotNull(message = "precioUnitario es obligatorio")
        @Positive(message = "precioUnitario debe ser positivo")
        BigDecimal precioUnitario
) {
}
