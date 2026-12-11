package com.turbine.gestor.repositorio;

import com.turbine.gestor.dominio.*;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

public interface ClienteRepo extends JpaRepository<Cliente, Long> {
    List<Cliente> findAllByOrderByNombreComercialAsc();
    List<Cliente> findByResponsableIdOrderByNombreComercialAsc(Long responsableId);
    Optional<Cliente> findByIdentificadorFiscalIgnoreCase(String nif);
    boolean existsByIdentificadorFiscalIgnoreCase(String nif);
}
