package com.turbine.gestor.infraestructura;

import com.turbine.gestor.comun.Reloj;
import com.turbine.gestor.dominio.*;
import com.turbine.gestor.negocio.cobros.ICobros;
import com.turbine.gestor.negocio.facturacion.IFacturacion;
import com.turbine.gestor.repositorio.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.transaction.PlatformTransactionManager;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;

/**
 * Carga un histórico de ejemplo la primera vez que arranca la aplicación (base de datos sin facturas):
 * dos meses de facturación recurrente, cobros (uno parcial), una factura vencida y una incidencia
 * con los recordatorios pausados. Así la demo empieza con datos y el dashboard no sale vacío.
 * Usa los mismos servicios que la aplicación, así que todo pasa por las mismas reglas.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DatosDemo implements ApplicationRunner {

    private final IFacturacion facturacion;
    private final ICobros cobros;
    private final FacturaRepo facturas;
    private final ClienteRepo clientes;
    private final UsuarioRepo usuarios;
    private final IncidenciaRepo incidencias;
    private final PeriodoRepo periodos;
    private final Reloj reloj;
    private final PlatformTransactionManager tx;

    @Value("${turbine.demo.datos-de-ejemplo:true}")
    private boolean activo;

    @Override
    public void run(ApplicationArguments args) {
        if (!activo || facturas.count() > 0) return;
        log.info("Cargando datos de ejemplo para la demo…");
        YearMonth actual = YearMonth.from(reloj.hoy());
        YearMonth m2 = actual.minusMonths(1), m1 = actual.minusMonths(2);

        // Dos meses de facturación recurrente (3 suscripciones activas → 6 facturas)
        facturacion.generarRecurrentes(m1.atDay(1), m1.atDay(1));
        facturacion.generarRecurrentes(m2.atDay(1), m2.atDay(1));

        new TransactionTemplate(tx).executeWithoutResult(s -> cargarCobrosEIncidencias(m1, m2));
        log.info("Datos de ejemplo cargados.");
    }

    private void cargarCobrosEIncidencias(YearMonth m1, YearMonth m2) {
        // Mes m1: todo cobrado por transferencia
        int n = 1;
        for (Factura f : facturas.findAllByOrderByIdDesc()) {
            if (f.getFechaEmision().getMonth() != m1.getMonth()) continue;
            cobros.registrarCobro(new ICobros.DatosCobro(f.getTotal(), m1.atDay(10), OrigenCobro.TRANSFERENCIA,
                    "TRF-" + m1 + "-" + (n++), "Pago factura " + f.getNumero()), null);
        }
        // Mes m2: Distribuciones Mar paga entero; Logística Norte paga solo una parte (pago parcial);
        // Talleres Sol no paga (quedará vencida y recibirá recordatorios).
        for (Factura f : facturas.findAllByOrderByIdDesc()) {
            if (f.getFechaEmision().getMonth() != m2.getMonth()) continue;
            String cliente = f.getCliente().getNombreComercial();
            if (cliente.startsWith("Distribuciones")) {
                cobros.registrarCobro(new ICobros.DatosCobro(f.getTotal(), m2.atDay(12), OrigenCobro.PASARELA,
                        "pi_demo_" + f.getNumero(), f.getNumero()), null);
            } else if (cliente.startsWith("Logística")) {
                cobros.registrarCobro(new ICobros.DatosCobro(new BigDecimal("300.00"), m2.atDay(15), OrigenCobro.REVOLUT,
                        "REV-" + m2 + "-01", "Pago a cuenta " + f.getNumero()), null);
                // Incidencia: el cliente dice que la cuota no le corresponde → se pausan los recordatorios
                Usuario carlos = usuarios.findByEmailIgnoreCase("carlos@turbine.local").orElseThrow();
                Incidencia i = new Incidencia();
                i.setCliente(f.getCliente());
                i.setFactura(f);
                i.setResponsable(carlos);
                i.setDescripcion("El cliente indica que la diferencia de la cuota no le corresponde; revisar contrato");
                i.setPrioridad(Prioridad.MEDIA);
                i.setEstado(EstadoIncidencia.ABIERTA);
                i.setFechaApertura(reloj.ahora());
                Long incId = incidencias.save(i).getId();
                cobros.pausar(f.getId(), incId, "Incidencia #" + incId + ": cuota en revisión", reloj.hoy().plusDays(10), carlos);
            }
        }
        // Un cobro sin factura identificable, para la cola de revisión manual
        cobros.registrarCobro(new ICobros.DatosCobro(new BigDecimal("120.00"), reloj.hoy().minusDays(2), OrigenCobro.TRANSFERENCIA,
                "TRF-SIN-REF-001", "Ingreso sin concepto"), null);

        // El mes m1 queda cerrado (CU-24)
        periodos.findByFechaInicio(m1.atDay(1)).ifPresent(p -> {
            p.setEstado(EstadoPeriodo.CERRADO);
            p.setCerradoEn(reloj.ahora());
            p.setCerradoPor(usuarios.findByEmailIgnoreCase("admin@turbine.local").orElse(null));
        });
        facturacion.marcarVencidas(reloj.hoy());
    }
}
