package com.turbine.gestor.repositorio;

import com.turbine.gestor.dominio.*;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

public interface SuscripcionRepo extends JpaRepository<Suscripcion, Long> {
    List<Suscripcion> findByEstado(EstadoSuscripcion estado);
    List<Suscripcion> findByClienteIdOrderByFechaInicioDesc(Long clienteId);
    Optional<Suscripcion> findFirstByClienteIdAndEstadoNot(Long clienteId, EstadoSuscripcion estado);
}
