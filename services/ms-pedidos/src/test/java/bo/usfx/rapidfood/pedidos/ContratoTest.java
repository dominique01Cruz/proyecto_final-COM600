package bo.usfx.rapidfood.pedidos;

import bo.usfx.rapidfood.grpc.ClienteServiceGrpc;
import bo.usfx.rapidfood.grpc.StockServiceGrpc;
import org.junit.jupiter.api.Test;
import org.yaml.snakeyaml.Yaml;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Prueba de contrato entre servicios (Practica 7, requisito 2.7).
 *
 * 1) Contrato gRPC: los .proto compartidos y versionados en src/main/proto
 *    declaran exactamente los metodos que ms-pedidos (consumidor) invoca en
 *    ms-clientes (ClienteService.ValidarCliente) y ms-restaurantes
 *    (StockService.ValidarStock). Si un proveedor cambia su .proto, este
 *    test falla al compilar o al verificar los descriptores.
 *
 * 2) Contrato REST: el openapi.yaml versionado declara los recursos que el
 *    gateway y el frontend consumen de ms-pedidos.
 */
class ContratoTest {

    @Test
    void contratoGrpc_declaraLosServiciosQueConsumeMsPedidos() {
        var cliente = ClienteServiceGrpc.getServiceDescriptor();
        assertThat(cliente.getName()).isEqualTo("rapidfood.ClienteService");
        assertThat(cliente.getMethods())
                .anyMatch(m -> m.getBareMethodName().equals("ValidarCliente"));

        var stock = StockServiceGrpc.getServiceDescriptor();
        assertThat(stock.getName()).isEqualTo("rapidfood.StockService");
        assertThat(stock.getMethods())
                .anyMatch(m -> m.getBareMethodName().equals("ValidarStock"));
    }

    @SuppressWarnings("unchecked")
    @Test
    void contratoRest_declaraLosRecursosDelPedido() throws Exception {
        Yaml yaml = new Yaml();
        InputStream in = Files.newInputStream(Path.of("openapi.yaml"));
        Map<String, Object> doc = yaml.load(in);
        in.close();

        Map<String, Object> paths = (Map<String, Object>) doc.get("paths");
        assertThat(paths)
                .containsKeys("/v1/pedidos", "/v1/pedidos/{id}",
                        "/v1/pedidos/{id}/estado", "/v1/pedidos/{id}/cancelar");

        Map<String, Object> pedidos = (Map<String, Object>) paths.get("/v1/pedidos");
        assertThat(pedidos).containsKeys("post", "get");

        Map<String, Object> cancelar =
                (Map<String, Object>) paths.get("/v1/pedidos/{id}/cancelar");
        assertThat(cancelar).containsKey("patch");
    }

    @SuppressWarnings("unchecked")
    @Test
    void contratoRest_declaraCodigosDeEstadoEsperados() throws Exception {
        Yaml yaml = new Yaml();
        InputStream in = Files.newInputStream(Path.of("openapi.yaml"));
        Map<String, Object> doc = yaml.load(in);
        in.close();

        Map<String, Object> paths = (Map<String, Object>) doc.get("paths");
        Map<String, Object> crear = (Map<String, Object>) paths.get("/v1/pedidos");
        Map<String, Object> post = (Map<String, Object>) crear.get("post");
        Map<String, Object> respuestas = (Map<String, Object>) post.get("responses");
        assertThat(respuestas).containsKeys("201", "400", "401", "409", "503");
    }
}
