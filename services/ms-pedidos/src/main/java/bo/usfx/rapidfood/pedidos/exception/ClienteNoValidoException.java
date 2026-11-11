package bo.usfx.rapidfood.pedidos.exception;

public class ClienteNoValidoException extends RuntimeException {
    public ClienteNoValidoException(String mensaje) {
        super(mensaje);
    }
}
