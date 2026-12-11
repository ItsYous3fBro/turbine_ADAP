package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

/** Herencia: una rectificativa es una factura más (tabla por subclase) que además apunta a la original. */
@Entity @Table(name = "factura_rectificativa") @PrimaryKeyJoinColumn(name = "factura_id") @Getter @Setter
public class FacturaRectificativa extends Factura {
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "factura_original_id") private Factura facturaOriginal;
    private String motivo;
    private boolean anulaTotalmente;
}
