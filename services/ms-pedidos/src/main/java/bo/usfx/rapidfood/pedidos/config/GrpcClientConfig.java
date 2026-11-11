package bo.usfx.rapidfood.pedidos.config;

import bo.usfx.rapidfood.grpc.ClienteServiceGrpc;
import bo.usfx.rapidfood.grpc.StockServiceGrpc;
import io.grpc.ManagedChannel;
import io.grpc.ManagedChannelBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GrpcClientConfig {

    @Value("${grpc.clientes.host}")
    private String clientesHost;

    @Value("${grpc.clientes.port}")
    private int clientesPort;

    @Value("${grpc.restaurantes.host}")
    private String restaurantesHost;

    @Value("${grpc.restaurantes.port}")
    private int restaurantesPort;

    @Bean(destroyMethod = "shutdown")
    public ManagedChannel clientesChannel() {
        return ManagedChannelBuilder.forAddress(clientesHost, clientesPort)
                .usePlaintext()
                .build();
    }

    @Bean(destroyMethod = "shutdown")
    public ManagedChannel restaurantesChannel() {
        return ManagedChannelBuilder.forAddress(restaurantesHost, restaurantesPort)
                .usePlaintext()
                .build();
    }

    @Bean
    public ClienteServiceGrpc.ClienteServiceBlockingStub clienteServiceBlockingStub(
            ManagedChannel clientesChannel) {
        return ClienteServiceGrpc.newBlockingStub(clientesChannel);
    }

    @Bean
    public StockServiceGrpc.StockServiceBlockingStub stockServiceBlockingStub(
            ManagedChannel restaurantesChannel) {
        return StockServiceGrpc.newBlockingStub(restaurantesChannel);
    }
}
