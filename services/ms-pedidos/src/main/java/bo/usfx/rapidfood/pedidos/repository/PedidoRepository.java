package bo.usfx.rapidfood.pedidos.repository;

import bo.usfx.rapidfood.pedidos.entity.Pedido;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    Page<Pedido> findByClienteId(Long clienteId, Pageable pageable);

    Page<Pedido> findByEstado(Pedido.Estado estado, Pageable pageable);

    boolean existsByIdAndClienteId(Long id, Long clienteId);
}
