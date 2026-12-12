package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "cliente") @Getter @Setter
public class Cliente {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "responsable_id") private Usuario responsable;
    private String nombreComercial;
    private String razonSocial;
    private String identificadorFiscal;
    private String domicilio;
    @JdbcTypeCode(SqlTypes.CHAR) private String pais;
    @JdbcTypeCode(SqlTypes.CHAR) private String moneda = "EUR";
    private String representanteLegal;
    private BigDecimal facturacionAnual;
    private LocalDate fechaAlta;
    @Enumerated(EnumType.STRING) private EstadoCliente estado;
    @OneToMany(mappedBy = "cliente", cascade = CascadeType.ALL, orphanRemoval = true) @OrderBy("id")
    private List<Contacto> contactos = new ArrayList<>();

    /** Datos fiscales mínimos para poder emitir (CU-07 / CU-17). */
    public boolean datosFiscalesCompletos() {
        return notBlank(razonSocial) && notBlank(identificadorFiscal) && notBlank(domicilio) && notBlank(pais);
    }
    private static boolean notBlank(String s) { return s != null && !s.isBlank(); }
}
