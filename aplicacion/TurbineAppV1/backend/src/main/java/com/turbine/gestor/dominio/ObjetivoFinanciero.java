package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "objetivo_financiero") @Getter @Setter
public class ObjetivoFinanciero {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "definido_por_id") private Usuario definidoPor;
    private String tipo;
    private BigDecimal importe;
    @JdbcTypeCode(SqlTypes.CHAR) private String moneda = "EUR";
    private LocalDate vigenteDesde;
}
