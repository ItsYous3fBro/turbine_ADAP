package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "cobro") @Getter @Setter
public class Cobro {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private BigDecimal importe;
    @JdbcTypeCode(SqlTypes.CHAR) private String moneda = "EUR";
    private LocalDate fecha;
    @Enumerated(EnumType.STRING) private OrigenCobro origen;
    private String referencia;
    @Enumerated(EnumType.STRING) private EstadoCobro estado;
    private String motivoDiscrepancia;
}
