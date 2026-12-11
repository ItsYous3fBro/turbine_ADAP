package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "ejecucion_proceso") @Getter @Setter
public class EjecucionProceso {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private String proceso;
    private OffsetDateTime inicio;
    private OffsetDateTime fin;
    private boolean completa;
    private String resultado;
}
