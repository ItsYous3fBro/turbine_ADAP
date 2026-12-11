package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

/** Configuración versionada: la vigente es la de vigente_desde más reciente. */
@Entity @Table(name = "configuracion") @Getter @Setter
public class Configuracion {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private OffsetDateTime vigenteDesde;
    private int plazoPagoDias;
    private String cadenciaRecordatorios;
    private LocalDate fechaRevisionAnual;
    private BigDecimal umbralDescuento;
    private BigDecimal umbralImporteAtipico;
    private BigDecimal umbralRectificacion;
    private int minutosBloqueoAcceso;
    private int retencionExportacionesDias;
    private String impuestosPermitidos;
    private String correoGestoria;
}
