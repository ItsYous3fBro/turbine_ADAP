package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "pausa_recordatorios") @Getter @Setter
public class PausaRecordatorios {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "factura_id") private Factura factura;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "incidencia_id") private Incidencia incidencia;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "creada_por_id") private Usuario creadaPor;
    private String motivo;
    private OffsetDateTime inicio;
    private LocalDate fechaRevision;
    private OffsetDateTime fechaReanudacion;
    private boolean activa;
}
