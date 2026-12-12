package com.turbine.gestor.repositorio;

import com.turbine.gestor.dominio.*;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

public interface SerieRepo extends JpaRepository<SerieFacturacion, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from SerieFacturacion s where s.codigo = :codigo")
    Optional<SerieFacturacion> bloquearPorCodigo(@Param("codigo") String codigo);
}
