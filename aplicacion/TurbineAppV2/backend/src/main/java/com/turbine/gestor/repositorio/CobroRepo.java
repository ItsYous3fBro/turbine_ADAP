package com.turbine.gestor.repositorio;

import com.turbine.gestor.dominio.*;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

public interface CobroRepo extends JpaRepository<Cobro, Long> {
    Optional<Cobro> findByOrigenAndReferencia(OrigenCobro origen, String referencia);
    List<Cobro> findAllByOrderByFechaDescIdDesc();
    List<Cobro> findByEstadoInOrderByFechaAsc(Collection<EstadoCobro> estados);
}
