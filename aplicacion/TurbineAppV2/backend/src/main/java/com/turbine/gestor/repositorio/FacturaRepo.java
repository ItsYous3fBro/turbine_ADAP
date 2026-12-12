package com.turbine.gestor.repositorio;

import com.turbine.gestor.dominio.*;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

public interface FacturaRepo extends JpaRepository<Factura, Long> {
    List<Factura> findAllByOrderByIdDesc();
    List<Factura> findByClienteIdOrderByIdDesc(Long clienteId);
    List<Factura> findByClienteResponsableIdOrderByIdDesc(Long responsableId);
    List<Factura> findByEstadoIn(Collection<EstadoFactura> estados);
    Optional<Factura> findByNumero(String numero);
    boolean existsBySuscripcionIdAndPeriodoId(Long suscripcionId, Long periodoId);
    @Query("select f from Factura f where f.estado in :estados and f.fechaVencimiento < :hoy")
    List<Factura> vencidasSinActualizar(@Param("estados") Collection<EstadoFactura> estados, @Param("hoy") LocalDate hoy);
}
