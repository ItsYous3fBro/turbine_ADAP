package com.turbine.gestor.repositorio;

import com.turbine.gestor.dominio.*;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

public interface ConciliacionRepo extends JpaRepository<Conciliacion, Long> {
    List<Conciliacion> findByFacturaIdOrderByFechaAsc(Long facturaId);
    List<Conciliacion> findByCobroIdOrderByFechaAsc(Long cobroId);
    @Query("select coalesce(sum(c.importeAplicado), 0) from Conciliacion c where c.factura.id = :id and c.estado = 'VIGENTE'")
    BigDecimal aplicadoAFactura(@Param("id") Long facturaId);
    @Query("select coalesce(sum(c.importeAplicado), 0) from Conciliacion c where c.cobro.id = :id and c.estado = 'VIGENTE'")
    BigDecimal aplicadoDeCobro(@Param("id") Long cobroId);
    /** Cobrado en un periodo: lo aplicado (vigente) de los cobros con fecha en ese periodo. */
    @Query("select coalesce(sum(c.importeAplicado), 0) from Conciliacion c where c.estado = 'VIGENTE' and c.cobro.fecha >= :desde and c.cobro.fecha < :hasta")
    BigDecimal cobradoEntre(@Param("desde") LocalDate desde, @Param("hasta") LocalDate hasta);
}
