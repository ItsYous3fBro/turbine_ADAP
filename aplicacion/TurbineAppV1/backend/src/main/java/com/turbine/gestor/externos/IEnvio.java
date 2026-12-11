package com.turbine.gestor.externos;

/** Interfaz ofrecida por el proveedor de correo (componente externo). */
public interface IEnvio {
    /** Envía un correo y devuelve el identificador del proveedor. */
    String enviarCorreo(String destinatarios, String asunto, String cuerpo, byte[] adjuntoPdf, String nombreAdjunto);
}
