package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "envio") @Getter @Setter
public class Envio {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "factura_id") private Factura factura;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "plantilla_id") private PlantillaMensaje plantilla;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "contacto_id") private Contacto contacto;
    private OffsetDateTime fecha;
    @Enumerated(EnumType.STRING) private TipoEnvio tipo;
    private String canal;
    private String destinatarios;
    private String contenidoEnviado;
    private String idProveedor;
    private int reintentos;
    private String resultado;
}
