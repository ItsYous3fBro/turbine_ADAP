package com.turbine.gestor.comun;

import org.springframework.stereotype.Component;
import java.time.*;

/** Hora del sistema en un único punto (fechas con hora en UTC, NFR10; fechas de negocio en Europe/Madrid). */
@Component
public class Reloj {
    public static final ZoneId ZONA = ZoneId.of("Europe/Madrid");
    public OffsetDateTime ahora() { return OffsetDateTime.now(ZoneOffset.UTC); }
    public LocalDate hoy() { return LocalDate.now(ZONA); }
}
