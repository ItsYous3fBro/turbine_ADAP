package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "contacto") @Getter @Setter
public class Contacto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "cliente_id") private Cliente cliente;
    private String nombre;
    private String email;
    private String telefono;
    @Enumerated(EnumType.STRING) private FuncionContacto funcion;
    @JdbcTypeCode(SqlTypes.CHAR) private String idioma = "es";
    private boolean activo = true;
}
