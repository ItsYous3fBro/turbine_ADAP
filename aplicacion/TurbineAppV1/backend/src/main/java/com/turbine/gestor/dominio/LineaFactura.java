package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "linea_factura") @Getter @Setter
public class LineaFactura {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "factura_id") private Factura factura;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "concepto_id") private Concepto concepto;
    private String descripcion;
    private BigDecimal cantidad;
    private BigDecimal precioUnitario;
    private BigDecimal descuento = BigDecimal.ZERO;
    private BigDecimal impuesto = new BigDecimal("21");

    public BigDecimal base() {
        BigDecimal bruto = cantidad.multiply(precioUnitario);
        BigDecimal dto = bruto.multiply(descuento).divide(new BigDecimal("100"));
        return bruto.subtract(dto).setScale(2, java.math.RoundingMode.HALF_UP);
    }
    public BigDecimal cuotaImpuesto() {
        return base().multiply(impuesto).divide(new BigDecimal("100")).setScale(2, java.math.RoundingMode.HALF_UP);
    }
}
