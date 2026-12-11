package com.turbine.gestor.repositorio;

import com.turbine.gestor.dominio.*;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

public interface EnvioRepo extends JpaRepository<Envio, Long> {
    List<Envio> findTop100ByOrderByFechaDesc();
    List<Envio> findByFacturaIdOrderByFechaDesc(Long facturaId);
    boolean existsByFacturaIdAndTipoAndFechaAfter(Long facturaId, TipoEnvio tipo, OffsetDateTime desde);
}
