package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

/** Registro inalterable: la base de datos impide UPDATE y DELETE. */
@Entity @org.hibernate.annotations.Immutable @Table(name = "registro_auditoria") @Getter @Setter
public class RegistroAuditoria {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "usuario_id") private Usuario usuario;
    private OffsetDateTime fecha;
    private String accion;
    private String entidad;
    private Long entidadId;
    @JdbcTypeCode(SqlTypes.JSON) private Map<String, Object> valorAnterior;
    @JdbcTypeCode(SqlTypes.JSON) private Map<String, Object> valorNuevo;
}
