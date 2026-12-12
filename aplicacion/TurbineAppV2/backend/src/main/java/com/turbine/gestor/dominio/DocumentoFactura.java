package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "documento_factura") @Getter @Setter
public class DocumentoFactura {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @OneToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "factura_id") private Factura factura;
    private String rutaLocal;
    private String rutaNube;
    @JdbcTypeCode(SqlTypes.CHAR) private String huella;
    private boolean firmado;
    private OffsetDateTime creadoEn;
}
