package com.turbine.gestor.servicios.notificaciones;

import com.turbine.gestor.dominio.*;
import java.math.BigDecimal;

/** Interfaz ofrecida por Notificaciones: único punto de salida de avisos (internos y al cliente). */
public interface IAlerta {
    void avisarUsuario(Usuario destinatario, String tipo, String mensaje, Cliente cliente, Factura factura, Incidencia incidencia);
    void avisarAdministradores(String tipo, String mensaje, Factura factura);
    /** CU-20: envía la factura emitida al cliente. Devuelve el envío registrado (con su resultado). */
    Envio enviarFactura(Factura factura, byte[] pdf);
    /** CU-27: envía un recordatorio de cobro. */
    Envio enviarRecordatorio(Factura factura, BigDecimal pendiente);
}
