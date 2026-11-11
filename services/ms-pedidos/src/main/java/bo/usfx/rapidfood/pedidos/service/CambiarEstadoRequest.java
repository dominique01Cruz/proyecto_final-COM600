package bo.usfx.rapidfood.pedidos.service;

import jakarta.validation.constraints.NotBlank;

public record CambiarEstadoRequest(
        @NotBlank(message = "estado es obligatorio")
        String estado
) {
}
