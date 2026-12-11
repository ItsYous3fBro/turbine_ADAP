package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "comentario") @Getter @Setter
public class Comentario {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "incidencia_id") private Incidencia incidencia;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "autor_id") private Usuario autor;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "autorizado_id") private Usuario autorizado;
    private String texto;
    private OffsetDateTime fecha;
    private boolean privado;
}
