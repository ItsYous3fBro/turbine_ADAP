package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

/** Aplicación de una parte o de todo un cobro a una factura (resuelve el pago parcial). */
@Entity @Table(name = "conciliacion") @Getter @Setter
public class Conciliacion {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "cobro_id") private Cobro cobro;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "factura_id") private Factura factura;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "validada_por_id") private Usuario validadaPor;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "revertida_por_id") private Usuario revertidaPor;
    private BigDecimal importeAplicado;
    private OffsetDateTime fecha;
    @Enumerated(EnumType.STRING) private EstadoConciliacion estado;
    private OffsetDateTime fechaReversion;
    private String motivoReversion;
}
