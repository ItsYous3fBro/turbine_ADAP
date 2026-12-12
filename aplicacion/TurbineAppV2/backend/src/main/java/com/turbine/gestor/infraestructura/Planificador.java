package com.turbine.gestor.infraestructura;

import com.turbine.gestor.comun.Reloj;
import com.turbine.gestor.negocio.cobros.ICobros;
import com.turbine.gestor.negocio.facturacion.IFacturacion;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;

/**
 * Componente Planificador (actor «Temporizador» de los casos de uso): está en infraestructura
 * pero depende del negocio, porque es quien arranca los procesos programados.
 */
@Slf4j
@Configuration
@EnableScheduling
@RequiredArgsConstructor
public class Planificador {
    private final IFacturacion facturacion;
    private final ICobros cobros;
    private final Reloj reloj;

    /** CU-16: el día 1 de cada mes a las 06:00; si falla, se reintenta cada día a las 06:30 (recupera periodos incompletos). */
    @Scheduled(cron = "0 0 6 1 * *", zone = "Europe/Madrid")
    public void facturacionRecurrente() {
        log.info("Planificador: facturación recurrente → {}", facturacion.generarRecurrentes(reloj.hoy(), null).resumen());
    }

    @Scheduled(cron = "0 30 6 * * *", zone = "Europe/Madrid")
    public void recuperarRecurrentes() {
        if (reloj.hoy().getDayOfMonth() != 1) facturacion.generarRecurrentes(reloj.hoy(), null);
    }

    /** CU-27 y vencimientos: cada día a las 08:00. */
    @Scheduled(cron = "0 0 8 * * *", zone = "Europe/Madrid")
    public void recordatorios() {
        var r = cobros.enviarRecordatorios(false);
        log.info("Planificador: {} recordatorios enviados", r.enviados());
    }
}
