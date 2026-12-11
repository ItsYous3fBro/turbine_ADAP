package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "usuario") @Getter @Setter
public class Usuario {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private String nombre;
    private String email;
    private String hashContrasena;
    private String cuentaMicrosoft;
    @Enumerated(EnumType.STRING) private Rol rol;
    @Enumerated(EnumType.STRING) private EstadoCuenta estado;
    private int intentosFallidos;
    private OffsetDateTime bloqueadoHasta;

    public boolean esAdministrador() { return rol == Rol.ADMINISTRADOR || rol == Rol.SUPERADMINISTRADOR; }
}
