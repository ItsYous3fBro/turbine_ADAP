package com.turbine.gestor.repositorio;

import com.turbine.gestor.dominio.*;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

public interface AuditoriaRepo extends JpaRepository<RegistroAuditoria, Long> {
    List<RegistroAuditoria> findTop200ByOrderByFechaDesc();
    List<RegistroAuditoria> findByEntidadAndEntidadIdOrderByFechaAsc(String entidad, Long entidadId);
}
