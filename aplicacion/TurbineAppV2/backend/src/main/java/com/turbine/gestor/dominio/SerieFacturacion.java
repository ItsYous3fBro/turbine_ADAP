package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "serie_facturacion") @Getter @Setter
public class SerieFacturacion {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private String codigo;
    private String formato;
    private int ultimoNumero;
    private boolean activa;

    /** Numeración correlativa y sin huecos (FR14): se llama dentro de la transacción con la serie bloqueada. */
    public String siguienteNumero(int anio) {
        ultimoNumero++;
        return formato.replace("{AAAA}", String.valueOf(anio))
                      .replace("{NNNN}", String.format("%04d", ultimoNumero));
    }
}
