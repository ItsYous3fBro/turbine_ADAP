package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "credencial_api") @Getter @Setter
public class CredencialApi {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private String sistema;
    private String hashClave;
    private boolean activa;
    private OffsetDateTime ultimoUso;
}
