package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "nivel_tarifa") @Getter @Setter
public class NivelTarifa {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private String nombre;
    private BigDecimal facturacionMinima;
    private BigDecimal facturacionMaxima;
    private BigDecimal cuotaMensual;
    private LocalDate vigenteDesde;
    private LocalDate vigenteHasta;
}
