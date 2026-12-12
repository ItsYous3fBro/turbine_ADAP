package com.turbine.gestor.negocio.cobros;

import com.turbine.gestor.auditoria.ILog;
import com.turbine.gestor.comun.Dinero;
import com.turbine.gestor.comun.NegocioException;
import com.turbine.gestor.comun.Reloj;
import com.turbine.gestor.dominio.*;
import com.turbine.gestor.infraestructura.ConfiguracionService;
import com.turbine.gestor.negocio.auth.IAuth;
import com.turbine.gestor.negocio.facturacion.IFacturacion;
import com.turbine.gestor.repositorio.*;
import com.turbine.gestor.servicios.notificaciones.IAlerta;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Componente Cobros y recordatorios.
 * Los cobros se aplican a las facturas mediante Conciliacion: un cobro puede repartirse entre
 * varias facturas y una factura pagarse con varios cobros (resuelve el pago parcial).
 */
@Service
@RequiredArgsConstructor
public class CobrosService implements ICobros {

    private static final Pattern NUMERO_FACTURA = Pattern.compile("[FR]\\d{4}-\\d{4}");

    private final CobroRepo cobros;
    private final ConciliacionRepo conciliaciones;
    private final FacturaRepo facturas;
    private final PausaRepo pausas;
    private final IncidenciaRepo incidencias;
    private final EjecucionRepo ejecuciones;
    private final EnvioRepo envios;
    private final IFacturacion facturacion;
    private final IAlerta alertas;
    private final ILog log;
    private final IAuth auth;
    private final ConfiguracionService configuracion;
    private final Reloj reloj;
    private final PlatformTransactionManager txManager;

    // ================================================================ CU-28 / CU-29 entrada + CU-30 vincular

    @Override
    @Transactional
    public ResultadoCobro registrarCobro(DatosCobro d, Usuario quien) {
        if (!Dinero.positivo(d.importe())) throw new NegocioException("El importe del cobro debe ser mayor que cero");
        if (d.referencia() == null || d.referencia().isBlank()) throw new NegocioException("Falta la referencia del cobro");
        // Idempotencia: el mismo aviso (origen + referencia) nunca crea un segundo cobro
        Optional<Cobro> previo = cobros.findByOrigenAndReferencia(d.origen(), d.referencia().trim());
        if (previo.isPresent()) {
            return new ResultadoCobro(previo.get(), true, "Este cobro ya estaba registrado: no se ha duplicado");
        }
        Cobro c = new Cobro();
        c.setImporte(Dinero.r(d.importe()));
        c.setFecha(d.fecha() == null ? reloj.hoy() : d.fecha());
        c.setOrigen(d.origen());
        c.setReferencia(d.referencia().trim());
        c.setEstado(EstadoCobro.NO_IDENTIFICADO);
        cobros.save(c);
        log.registrar(quien, "REGISTRAR_COBRO", "cobro", c.getId(), null,
                Map.of("importe", c.getImporte(), "origen", c.getOrigen().name(), "referencia", c.getReferencia()));
        String mensaje = vincular(c, (d.referencia() + " " + Objects.toString(d.concepto(), "")));
        return new ResultadoCobro(c, false, mensaje);
    }

    /** CU-30: identifica la factura por la referencia y aplica el cobro. */
    private String vincular(Cobro c, String texto) {
        Matcher m = NUMERO_FACTURA.matcher(texto);
        Factura f = m.find() ? facturas.findByNumero(m.group()).orElse(null) : null;
        if (f == null) {
            c.setEstado(EstadoCobro.NO_IDENTIFICADO);
            c.setMotivoDiscrepancia("No se ha encontrado la factura en la referencia");
            alertas.avisarAdministradores("COBRO_SIN_IDENTIFICAR",
                    "Cobro de " + c.getImporte() + " € (" + c.getReferencia() + ") sin factura identificable: revisar en la cola de cobros", null);
            return "Cobro registrado sin factura identificable: queda en la cola de revisión";
        }
        BigDecimal pendiente = facturacion.pendiente(f);
        if (pendiente.signum() == 0) {
            c.setEstado(EstadoCobro.EN_REVISION);
            c.setMotivoDiscrepancia("La factura " + f.getNumero() + " no tiene importe pendiente");
            alertas.avisarAdministradores("COBRO_EN_REVISION", "Cobro " + c.getReferencia() + ": " + c.getMotivoDiscrepancia(), f);
            return "La factura no tiene importe pendiente: el cobro queda en revisión";
        }
        BigDecimal aplicar = Dinero.min(c.getImporte(), pendiente);
        crearConciliacion(c, f, aplicar, null);
        facturacion.actualizarEstadoDeCobro(f);
        String msg;
        if (c.getImporte().compareTo(pendiente) > 0) {
            BigDecimal sobra = c.getImporte().subtract(aplicar);
            c.setEstado(EstadoCobro.EN_REVISION);
            c.setMotivoDiscrepancia("Sobran " + sobra + " € sin aplicar");
            msg = "Factura " + f.getNumero() + " pagada; sobran " + sobra + " € que quedan en revisión para repartir";
        } else {
            c.setEstado(EstadoCobro.VINCULADO);
            c.setMotivoDiscrepancia(null);
            BigDecimal queda = pendiente.subtract(aplicar);
            msg = queda.signum() == 0 ? "Factura " + f.getNumero() + " pagada"
                    : "Pago parcial aplicado a " + f.getNumero() + ": quedan " + queda + " € pendientes";
        }
        alertas.avisarUsuario(f.getCliente().getResponsable(), "COBRO_RECIBIDO",
                "Cobro de " + aplicar + " € aplicado a la factura " + f.getNumero() + " (" + f.getCliente().getNombreComercial() + ")",
                null, f, null);
        return msg;
    }

    // ================================================================ CU-29 · Conciliación manual

    @Override
    @Transactional
    public Conciliacion conciliar(Long cobroId, Long facturaId, BigDecimal importe) {
        auth.exigirAdministrador();
        Usuario u = auth.usuarioActual();
        Cobro c = cobros.findById(cobroId).orElseThrow(() -> NegocioException.noEncontrado("Cobro"));
        Factura f = facturas.findById(facturaId).orElseThrow(() -> NegocioException.noEncontrado("Factura"));
        if (!Dinero.positivo(importe)) throw new NegocioException("El importe a aplicar debe ser mayor que cero");
        BigDecimal disponible = c.getImporte().subtract(conciliaciones.aplicadoDeCobro(c.getId()));
        BigDecimal pendiente = facturacion.pendiente(f);
        if (importe.compareTo(disponible) > 0)
            throw new NegocioException("Solo quedan " + disponible + " € del cobro por aplicar");
        if (importe.compareTo(pendiente) > 0)
            throw new NegocioException("La factura " + f.getNumero() + " solo tiene " + pendiente + " € pendientes");
        Conciliacion k = crearConciliacion(c, f, Dinero.r(importe), u);
        facturacion.actualizarEstadoDeCobro(f);
        boolean agotado = disponible.subtract(importe).signum() == 0;
        c.setEstado(agotado ? EstadoCobro.VINCULADO : EstadoCobro.EN_REVISION);
        c.setMotivoDiscrepancia(agotado ? null : "Quedan " + disponible.subtract(importe) + " € sin aplicar");
        log.registrar(u, "CONCILIAR", "conciliacion", k.getId(), null,
                Map.of("cobro", c.getReferencia(), "factura", f.getNumero(), "importe", importe));
        return k;
    }

    @Override
    @Transactional
    public Conciliacion revertir(Long conciliacionId, String motivo) {
        auth.exigirAdministrador();
        Usuario u = auth.usuarioActual();
        if (motivo == null || motivo.isBlank()) throw new NegocioException("Indica el motivo de la reversión");
        Conciliacion k = conciliaciones.findById(conciliacionId).orElseThrow(() -> NegocioException.noEncontrado("Conciliación"));
        if (k.getEstado() == EstadoConciliacion.REVERTIDA) throw NegocioException.conflicto("La conciliación ya está revertida");
        // Revertir no borra: queda en el histórico con quién y cuándo
        k.setEstado(EstadoConciliacion.REVERTIDA);
        k.setFechaReversion(reloj.ahora());
        k.setRevertidaPor(u);
        k.setMotivoReversion(motivo);
        conciliaciones.saveAndFlush(k);
        facturacion.actualizarEstadoDeCobro(k.getFactura());
        Cobro c = k.getCobro();
        c.setEstado(EstadoCobro.EN_REVISION);
        c.setMotivoDiscrepancia("Conciliación revertida: " + motivo);
        log.registrar(u, "REVERTIR_CONCILIACION", "conciliacion", k.getId(),
                Map.of("estado", "VIGENTE"), Map.of("estado", "REVERTIDA", "motivo", motivo));
        return k;
    }

    private Conciliacion crearConciliacion(Cobro c, Factura f, BigDecimal importe, Usuario validadaPor) {
        Conciliacion k = new Conciliacion();
        k.setCobro(c);
        k.setFactura(f);
        k.setValidadaPor(validadaPor);
        k.setImporteAplicado(importe);
        k.setFecha(reloj.ahora());
        k.setEstado(EstadoConciliacion.VIGENTE);
        return conciliaciones.saveAndFlush(k);        // el disparador de la BD comprueba los importes aquí
    }

    // ================================================================ CU-27 · Recordatorios de cobro

    @Override
    public ResultadoRecordatorios enviarRecordatorios(boolean forzar) {
        TransactionTemplate tx = new TransactionTemplate(txManager);
        TransactionTemplate txNueva = new TransactionTemplate(txManager);
        txNueva.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        LocalDate hoy = reloj.hoy();

        EjecucionProceso ej = tx.execute(s -> {
            facturacion.marcarVencidas(hoy);
            EjecucionProceso e = new EjecucionProceso();
            e.setProceso("RECORDATORIOS_COBRO");
            e.setInicio(reloj.ahora());
            return ejecuciones.save(e);
        });

        Set<Long> cadencia = new HashSet<>();
        for (String x : configuracion.vigente().getCadenciaRecordatorios().split(",")) cadencia.add(Long.parseLong(x.trim()));

        List<Long> candidatas = tx.execute(s -> facturas.findByEstadoIn(EnumSet.of(EstadoFactura.VENCIDA)).stream()
                .map(Factura::getId).toList());
        int enviados = 0, fallidos = 0, pausadas = 0;
        List<String> detalle = new ArrayList<>();
        for (Long id : candidatas) {
            // Registro DENTRO de cada vuelta del loop: si el proceso falla a mitad, lo ya enviado queda anotado
            String r = txNueva.execute(s -> {
                Factura f = facturas.findById(id).orElseThrow();
                BigDecimal pend = facturacion.pendiente(f);
                if (pend.signum() == 0) return "skip";
                if (f.isIncobrable() || f.isMigrada()) return "skip";    // R4: ni incobrables ni migradas generan recordatorios
                if (pausas.existsByFacturaIdAndActivaTrue(f.getId())) return "pausa";
                long dias = ChronoUnit.DAYS.between(f.getFechaVencimiento(), hoy);
                if (!forzar && !cadencia.contains(dias)) return "skip";
                if (envios.existsByFacturaIdAndTipoAndFechaAfter(f.getId(), TipoEnvio.RECORDATORIO,
                        hoy.atStartOfDay(Reloj.ZONA).toOffsetDateTime())) return "skip";   // ya recordada hoy
                Envio e = alertas.enviarRecordatorio(f, pend);
                log.registrar(null, "RECORDATORIO", "factura", f.getId(), null, Map.of("pendiente", pend, "resultado", e.getResultado()));
                return "ENTREGADO".equals(e.getResultado()) ? "ok:" + f.getNumero() : "ko:" + f.getNumero();
            });
            if ("pausa".equals(r)) pausadas++;
            else if (r != null && r.startsWith("ok:")) { enviados++; detalle.add("Enviado " + r.substring(3)); }
            else if (r != null && r.startsWith("ko:")) { fallidos++; detalle.add("Fallido " + r.substring(3)); }
        }
        int e1 = enviados, f1 = fallidos, p1 = pausadas;
        tx.executeWithoutResult(s -> {
            EjecucionProceso e = ejecuciones.findById(ej.getId()).orElseThrow();
            e.setFin(reloj.ahora());
            e.setCompleta(f1 == 0);
            e.setResultado(e1 + " recordatorios enviados, " + f1 + " fallidos, " + p1 + " facturas con recordatorios pausados"
                    + (detalle.isEmpty() ? "" : "\n" + String.join("\n", detalle)));
        });
        return new ResultadoRecordatorios(ej.getId(), enviados, fallidos, pausadas);
    }

    // ================================================================ CU-33 · Pausar recordatorios

    @Override
    @Transactional
    public PausaRecordatorios pausar(Long facturaId, Long incidenciaId, String motivo, LocalDate revision, Usuario quien) {
        Factura f = facturas.findById(facturaId).orElseThrow(() -> NegocioException.noEncontrado("Factura"));
        if (!f.emitida()) throw NegocioException.conflicto("Solo se pueden pausar los recordatorios de una factura emitida");
        if (pausas.existsByFacturaIdAndActivaTrue(facturaId)) throw NegocioException.conflicto("La factura ya tiene una pausa activa");
        PausaRecordatorios p = new PausaRecordatorios();
        p.setFactura(f);
        if (incidenciaId != null) p.setIncidencia(incidencias.findById(incidenciaId).orElse(null));
        p.setCreadaPor(quien);
        p.setMotivo(motivo == null || motivo.isBlank() ? "Incidencia abierta" : motivo);
        p.setInicio(reloj.ahora());
        p.setFechaRevision(revision == null ? reloj.hoy().plusDays(15) : revision);
        p.setActiva(true);
        pausas.save(p);
        log.registrar(quien, "PAUSAR_RECORDATORIOS", "factura", f.getId(), null, Map.of("motivo", p.getMotivo()));
        return p;
    }

    @Override
    @Transactional
    public void reanudar(Long facturaId, Usuario quien) {
        pausas.findByFacturaIdAndActivaTrue(facturaId).ifPresent(p -> {
            p.setActiva(false);
            p.setFechaReanudacion(reloj.ahora());
            log.registrar(quien, "REANUDAR_RECORDATORIOS", "factura", facturaId);
        });
    }
}
