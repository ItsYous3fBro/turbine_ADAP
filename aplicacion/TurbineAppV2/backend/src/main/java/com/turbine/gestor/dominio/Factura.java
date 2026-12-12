package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "factura") @Inheritance(strategy = InheritanceType.JOINED) @Getter @Setter
public class Factura implements Aprobable {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "cliente_id") private Cliente cliente;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "suscripcion_id") private Suscripcion suscripcion;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "serie_id") private SerieFacturacion serie;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "periodo_id") private PeriodoFacturacion periodo;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "ejecucion_proceso_id") private EjecucionProceso ejecucionProceso;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "creada_por_id") private Usuario creadaPor;
    private String numero;
    private LocalDate fechaEmision;
    private LocalDate fechaVencimiento;
    @Enumerated(EnumType.STRING) private TipoFactura tipo;
    @Enumerated(EnumType.STRING) private EstadoFactura estado;
    private String periodoServicio;
    @JdbcTypeCode(SqlTypes.CHAR) private String moneda = "EUR";
    private BigDecimal subtotal = BigDecimal.ZERO;
    private BigDecimal impuestos = BigDecimal.ZERO;
    private BigDecimal total = BigDecimal.ZERO;
    private boolean migrada;
    private boolean incobrable;
    @JdbcTypeCode(SqlTypes.JSON) private Map<String, Object> datosFiscalesEmitidos;

    /** Composición: las líneas no existen sin su factura. */
    @OneToMany(mappedBy = "factura", cascade = CascadeType.ALL, orphanRemoval = true) @OrderBy("id")
    private List<LineaFactura> lineas = new ArrayList<>();

    public void recalcularTotales() {
        BigDecimal sub = BigDecimal.ZERO, imp = BigDecimal.ZERO;
        for (LineaFactura l : lineas) { sub = sub.add(l.base()); imp = imp.add(l.cuotaImpuesto()); }
        subtotal = sub.setScale(2, java.math.RoundingMode.HALF_UP);
        impuestos = imp.setScale(2, java.math.RoundingMode.HALF_UP);
        total = subtotal.add(impuestos);
    }

    public boolean emitida() {
        return estado != EstadoFactura.BORRADOR && estado != EstadoFactura.PENDIENTE_APROBACION && estado != EstadoFactura.APROBADA;
    }

    @Override public String descripcionAprobacion() {
        return "Factura de " + cliente.getNombreComercial() + " por " + total + " " + moneda;
    }
}
