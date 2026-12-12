package com.turbine.gestor.externos;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import java.util.UUID;

/**
 * Proveedor de correo SIMULADO para la demo: no envía nada fuera; deja el mensaje en el log.
 * Lo enviado queda guardado en la tabla envio y se ve en la pantalla «Correo enviado».
 * Para usar un proveedor real bastaría con otra implementación de IEnvio.
 */
@Slf4j
@Component
public class CorreoSimulado implements IEnvio {
    @Override
    public String enviarCorreo(String destinatarios, String asunto, String cuerpo, byte[] adjuntoPdf, String nombreAdjunto) {
        if (destinatarios == null || destinatarios.isBlank()) {
            throw new IllegalArgumentException("Sin destinatarios");
        }
        if (destinatarios.contains("rebote")) {          // permite enseñar un rebote en la demo (CU-26)
            throw new IllegalStateException("Dirección rechazada por el servidor de destino");
        }
        String id = "SIM-" + UUID.randomUUID().toString().substring(0, 8);
        log.info("[correo simulado {}] Para: {} | Asunto: {} | Adjunto: {}", id, destinatarios, asunto,
                nombreAdjunto == null ? "-" : nombreAdjunto);
        return id;
    }
}
