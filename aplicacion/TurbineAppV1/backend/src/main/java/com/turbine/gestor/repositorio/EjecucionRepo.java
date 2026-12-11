package com.turbine.gestor.repositorio;

import com.turbine.gestor.dominio.*;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

public interface EjecucionRepo extends JpaRepository<EjecucionProceso, Long> {
    List<EjecucionProceso> findTop30ByOrderByInicioDesc();
}
