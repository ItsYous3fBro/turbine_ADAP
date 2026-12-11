package com.turbine.gestor.dominio;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name = "plantilla_mensaje") @Getter @Setter
public class PlantillaMensaje {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private String tipo;
    @JdbcTypeCode(SqlTypes.CHAR) private String idioma;
    private String asunto;
    private String cuerpo;
    private boolean activa;
}
