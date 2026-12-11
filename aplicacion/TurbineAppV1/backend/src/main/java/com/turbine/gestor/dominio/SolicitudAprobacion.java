package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

/** Bandeja única de aprobación. En la base de datos, la interfaz Aprobable es un arco exclusivo. */
@Entity @Table(name = "solicitud_aprobacion") @Getter @Setter
public class SolicitudAprobacion {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "factura_id") private Factura factura;
    @Column(name = "excepcion_comercial_id") private Long excepcionComercialId;
    @Column(name = "propuesta_cambio_nivel_id") private Long propuestaCambioNivelId;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "creada_por_id") private Usuario creadaPor;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "asignada_a_id") private Usuario asignadaA;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "resuelta_por_id") private Usuario resueltaPor;
    private String motivo;
    @Enumerated(EnumType.STRING) private EstadoSolicitud estado;
    private OffsetDateTime fechaSolicitud;
    private OffsetDateTime fechaResolucion;
    private String motivoDecision;

    public Aprobable objeto() { return factura; }
}
