package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "incidencia") @Getter @Setter
public class Incidencia {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "cliente_id") private Cliente cliente;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "factura_id") private Factura factura;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "responsable_id") private Usuario responsable;
    private String descripcion;
    @Enumerated(EnumType.STRING) private Prioridad prioridad;
    @Enumerated(EnumType.STRING) private EstadoIncidencia estado;
    private OffsetDateTime fechaApertura;
    private OffsetDateTime fechaCierre;
    @OneToMany(mappedBy = "incidencia", cascade = CascadeType.ALL, orphanRemoval = true) @OrderBy("fecha")
    private List<Comentario> comentarios = new ArrayList<>();
}
