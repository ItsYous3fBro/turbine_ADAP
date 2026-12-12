package com.turbine.gestor.negocio.facturacion;

import com.turbine.gestor.auditoria.ILog;
import com.turbine.gestor.comun.Dinero;
import com.turbine.gestor.comun.NegocioException;
import com.turbine.gestor.comun.Reloj;
import com.turbine.gestor.dominio.*;
import com.turbine.gestor.infraestructura.ConfiguracionService;
import com.turbine.gestor.negocio.auth.IAuth;
import com.turbine.gestor.repositorio.*;
import com.turbine.gestor.servicios.documentos.IDocumentos;
import com.turbine.gestor.servicios.notificaciones.IAlerta;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.*;

/**
 * Componente Facturación y aprobaciones.
 * Cadena de una factura: CU-15/16/22 crean → CU-18 retiene si hace falta → CU-17 emite → CU-20 envía.
 */
@Service
@RequiredArgsConstructor
public class FacturacionService implements IFacturacion {

    private static final org.slf4j.Logger logger = org.slf4j.LoggerFactory.getLogger(FacturacionService.class);

    static final Set<EstadoFactura> COBRABLES = EnumSet.of(EstadoFactura.EMITIDA, EstadoFactura.ENVIADA,
            EstadoFactura.NO_NOTIFICADA, EstadoFactura.VENCIDA, EstadoFactura.RECTIFICADA);

    private final FacturaRepo facturas;
    private final RectificativaRepo rectificativas;
    private final ClienteRepo clientes;
    private final ConceptoRepo conceptos;
    private final SerieRepo series;
    private final PeriodoRepo periodos;
    private final SolicitudRepo solicitudes;
    private final SuscripcionRepo suscripciones;
    private final EjecucionRepo ejecuciones;
    private final ConciliacionRepo conciliaciones;
    private final IDocumentos documentos;
    private final IAlerta alertas;
    private final ILog log;
    private final IAuth auth;
    private final ConfiguracionService configuracion;
    private final Reloj reloj;
    private final PlatformTransactionManager txManager;

    // ================================================================ CU-15 · Crear factura puntual

    @Override
    @Transactional
    public Factura crearBorrador(DatosFactura d) {
        Usuario u = auth.usuarioActual();
        Cliente c = clientes.findById(d.clienteId()).orElseThrow(() -> NegocioException.noEncontrado("Cliente"));
        comprobarAcceso(u, c);
        if (c.getEstado() == EstadoCliente.DADO_DE_BAJA) throw new NegocioException("El cliente está dado de baja");
        Factura f = new Factura();
        f.setCliente(c);
        f.setCreadaPor(u);
        f.setTipo(TipoFactura.PUNTUAL);
        f.setEstado(EstadoFactura.BORRADOR);
        f.setMoneda(c.getMoneda());
        f.setFechaVencimiento(d.fechaVencimiento());
        ponerLineas(f, d.lineas());
        facturas.save(f);
        log.registrar(u, "CREAR_BORRADOR", "factura", f.getId(), null, Map.of("total", f.getTotal()));
        return f;
    }

    @Override
    @Transactional
    public Factura actualizarBorrador(Long id, DatosFactura d) {
        Usuario u = auth.usuarioActual();
        Factura f = obtener(id);
        comprobarAcceso(u, f.getCliente());
        if (f.getEstado() != EstadoFactura.BORRADOR) throw NegocioException.conflicto("Solo se puede modificar una factura en borrador");
        if (d.clienteId() != null && !d.clienteId().equals(f.getCliente().getId())) {
            f.setCliente(clientes.findById(d.clienteId()).orElseThrow(() -> NegocioException.noEncontrado("Cliente")));
        }
        f.setFechaVencimiento(d.fechaVencimiento());
        ponerLineas(f, d.lineas());
        return f;
    }

    @Override
    @Transactional
    public void eliminarBorrador(Long id) {
        Factura f = obtener(id);
        comprobarAcceso(auth.usuarioActual(), f.getCliente());
        if (f.getEstado() != EstadoFactura.BORRADOR) throw NegocioException.conflicto("Solo se puede eliminar un borrador");
        facturas.delete(f);
    }

    /** CU-15 paso final: si la operación es sensible se retiene (CU-18); si no, se emite (CU-17). */
    @Override
    @Transactional
    public Factura confirmar(Long id) {
        Usuario u = auth.usuarioActual();
        Factura f = obtener(id);
        comprobarAcceso(u, f.getCliente());
        if (f.getEstado() == EstadoFactura.APROBADA) {
            return emitir(f, reloj.hoy(), u);                // retomar una factura ya aprobada (15b)
        }
        if (f.getEstado() != EstadoFactura.BORRADOR) throw NegocioException.conflicto("La factura no está en borrador");
        validarParaEmitir(f);
        String motivo = motivoRetencion(f);
        if (motivo != null) return retener(f, u, motivo);
        return emitir(f, reloj.hoy(), u);
    }

    // ================================================================ CU-18 / CU-19 · Aprobaciones

    private String motivoRetencion(Factura f) {
        Configuracion cfg = configuracion.vigente();
        if (f instanceof FacturaRectificativa) {
            return f.getTotal().abs().compareTo(cfg.getUmbralRectificacion()) >= 0
                    ? "Rectificación de " + f.getTotal().abs() + " € (umbral " + cfg.getUmbralRectificacion() + " €)" : null;
        }
        if (f.getTotal().compareTo(cfg.getUmbralImporteAtipico()) >= 0)
            return "Importe atípico: " + f.getTotal() + " € (umbral " + cfg.getUmbralImporteAtipico() + " €)";
        for (LineaFactura l : f.getLineas())
            if (l.getDescuento().compareTo(cfg.getUmbralDescuento()) > 0)
                return "Descuento del " + l.getDescuento() + " % (umbral " + cfg.getUmbralDescuento() + " %)";
        return null;
    }

    private Factura retener(Factura f, Usuario u, String motivo) {
        SolicitudAprobacion s = new SolicitudAprobacion();
        s.setFactura(f);
        s.setCreadaPor(u);
        s.setMotivo(motivo);
        s.setEstado(EstadoSolicitud.PENDIENTE);
        s.setFechaSolicitud(reloj.ahora());
        solicitudes.save(s);
        f.setEstado(EstadoFactura.PENDIENTE_APROBACION);
        alertas.avisarAdministradores("APROBACION_PENDIENTE",
                "Pendiente de aprobar: " + f.descripcionAprobacion() + ". Motivo: " + motivo, f);
        log.registrar(u, "RETENER_PARA_APROBACION", "factura", f.getId(), null, Map.of("motivo", motivo));
        return f;
    }

    @Override
    @Transactional
    public SolicitudAprobacion resolver(Long solicitudId, boolean aprobar, String motivo) {
        Usuario u = auth.usuarioActual();
        if (!u.esAdministrador()) throw NegocioException.prohibido("Solo un administrador puede resolver aprobaciones");
        SolicitudAprobacion s = solicitudes.findById(solicitudId).orElseThrow(() -> NegocioException.noEncontrado("Solicitud"));
        if (s.getEstado() != EstadoSolicitud.PENDIENTE) throw NegocioException.conflicto("La solicitud ya está resuelta");
        if (s.getCreadaPor().getId().equals(u.getId()))
            throw NegocioException.prohibido("Principio de los cuatro ojos: no puedes resolver una operación que has creado tú");
        if (!aprobar && (motivo == null || motivo.isBlank())) throw new NegocioException("Indica el motivo del rechazo");
        s.setEstado(aprobar ? EstadoSolicitud.APROBADA : EstadoSolicitud.RECHAZADA);
        s.setResueltaPor(u);
        s.setFechaResolucion(reloj.ahora());
        s.setMotivoDecision(motivo);
        Factura f = s.getFactura();
        f.setEstado(aprobar ? EstadoFactura.APROBADA : EstadoFactura.BORRADOR);
        if (f.getCreadaPor() != null) {
            alertas.avisarUsuario(f.getCreadaPor(), aprobar ? "APROBACION_ACEPTADA" : "APROBACION_RECHAZADA",
                    (aprobar ? "Aprobada: " : "Rechazada: ") + f.descripcionAprobacion()
                            + (aprobar ? ". Ya puedes emitirla." : ". Motivo: " + motivo), null, f, null);
        }
        log.registrar(u, aprobar ? "APROBAR" : "RECHAZAR", "solicitud_aprobacion", s.getId(), null,
                Map.of("factura", f.getId(), "motivo", motivo == null ? "" : motivo));
        return s;
    }

    // ================================================================ CU-17 · Emitir factura (+ CU-20 enviar)

    private void validarParaEmitir(Factura f) {
        List<String> errores = new ArrayList<>();
        Cliente c = f.getCliente();
        if (c.getEstado() == EstadoCliente.DADO_DE_BAJA) errores.add("el cliente está dado de baja");
        if (!c.datosFiscalesCompletos()) errores.add("faltan datos fiscales del cliente (razón social, NIF, domicilio y país)");
        if (f.getLineas().isEmpty()) errores.add("la factura no tiene líneas");
        if (!(f instanceof FacturaRectificativa) && !Dinero.positivo(f.getTotal())) errores.add("el total debe ser mayor que cero");
        if (!errores.isEmpty()) throw new NegocioException("No se puede emitir: " + String.join("; ", errores));
    }

    /** El número se asigna DESPUÉS de validar, para no consumir números de la serie con facturas rechazadas. */
    Factura emitir(Factura f, LocalDate fecha, Usuario u) {
        validarParaEmitir(f);
        PeriodoFacturacion p = f.getPeriodo() != null ? f.getPeriodo() : periodoAbierto(fecha);
        if (p.getEstado() == EstadoPeriodo.CERRADO) throw NegocioException.conflicto("El periodo de facturación está cerrado");

        boolean rect = f instanceof FacturaRectificativa;
        SerieFacturacion serie = series.bloquearPorCodigo(rect ? "R" : "F")
                .orElseThrow(() -> new IllegalStateException("No existe la serie de facturación"));
        f.setSerie(serie);
        f.setNumero(serie.siguienteNumero(fecha.getYear()));
        f.setPeriodo(p);
        f.setFechaEmision(fecha);
        if (f.getFechaVencimiento() == null || f.getFechaVencimiento().isBefore(fecha)) {
            f.setFechaVencimiento(rect ? fecha : fecha.plusDays(configuracion.vigente().getPlazoPagoDias()));
        }
        Cliente c = f.getCliente();
        Map<String, Object> fiscales = new LinkedHashMap<>();        // datos congelados en la emisión
        fiscales.put("razonSocial", c.getRazonSocial());
        fiscales.put("identificadorFiscal", c.getIdentificadorFiscal());
        fiscales.put("domicilio", c.getDomicilio());
        fiscales.put("pais", c.getPais());
        f.setDatosFiscalesEmitidos(fiscales);
        f.setEstado(EstadoFactura.EMITIDA);
        facturas.saveAndFlush(f);

        DocumentoFactura doc = documentos.generarYConservar(f);
        log.registrar(u, "EMITIR", "factura", f.getId(), null,
                Map.of("numero", f.getNumero(), "total", f.getTotal(), "huellaPdf", doc.getHuella()));

        if (rect) {
            FacturaRectificativa r = (FacturaRectificativa) f;
            Factura original = r.getFacturaOriginal();
            EstadoFactura antes = original.getEstado();
            original.setEstado(r.isAnulaTotalmente() ? EstadoFactura.ANULADA : EstadoFactura.RECTIFICADA);
            log.registrar(u, r.isAnulaTotalmente() ? "ANULAR" : "RECTIFICAR", "factura", original.getId(),
                    Map.of("estado", antes.name()), Map.of("estado", original.getEstado().name(), "rectificativa", f.getNumero()));
        }

        enviarFactura(f, doc);                                         // «include» CU-20
        return f;
    }

    private void enviarFactura(Factura f, DocumentoFactura doc) {
        Envio e = alertas.enviarFactura(f, documentos.obtenerPdf(f.getId()));
        boolean ok = "ENTREGADO".equals(e.getResultado());
        if (f.getEstado() == EstadoFactura.EMITIDA || f.getEstado() == EstadoFactura.NO_NOTIFICADA) {
            f.setEstado(ok ? EstadoFactura.ENVIADA : EstadoFactura.NO_NOTIFICADA);
        }
    }

    @Override
    @Transactional
    public Factura reenviar(Long id) {
        Usuario u = auth.usuarioActual();
        Factura f = obtener(id);
        comprobarAcceso(u, f.getCliente());
        if (!f.emitida()) throw NegocioException.conflicto("Solo se puede reenviar una factura emitida");
        enviarFactura(f, null);
        log.registrar(u, "REENVIAR", "factura", f.getId());
        return f;
    }

    private PeriodoFacturacion periodoAbierto(LocalDate fecha) {
        LocalDate inicio = fecha.withDayOfMonth(1);
        return periodos.findByFechaInicio(inicio).orElseGet(() -> {
            PeriodoFacturacion p = new PeriodoFacturacion();
            p.setFechaInicio(inicio);
            p.setFechaFin(inicio.plusMonths(1).minusDays(1));
            p.setEstado(EstadoPeriodo.ABIERTO);
            return periodos.save(p);
        });
    }

    // ================================================================ CU-22 · Rectificar o anular

    @Override
    @Transactional
    public Factura rectificar(Long id, DatosRectificacion d) {
        Usuario u = auth.usuarioActual();
        if (!u.esAdministrador()) throw NegocioException.prohibido("Solo un administrador puede rectificar o anular facturas");
        Factura original = obtener(id);
        if (!original.emitida() || original instanceof FacturaRectificativa
                || original.getEstado() == EstadoFactura.ANULADA)
            throw NegocioException.conflicto("Solo se puede rectificar una factura emitida y no anulada");
        if (d.motivo() == null || d.motivo().isBlank()) throw new NegocioException("Indica el motivo de la rectificación");

        FacturaRectificativa r = new FacturaRectificativa();
        r.setFacturaOriginal(original);
        r.setMotivo(d.motivo());
        r.setAnulaTotalmente(d.anulaTotalmente());
        r.setCliente(original.getCliente());
        r.setSuscripcion(original.getSuscripcion());
        r.setCreadaPor(u);
        r.setTipo(original.getTipo() == TipoFactura.RECURRENTE ? TipoFactura.PUNTUAL : original.getTipo());
        r.setEstado(EstadoFactura.BORRADOR);
        r.setMoneda(original.getMoneda());
        if (d.anulaTotalmente()) {
            for (LineaFactura l : original.getLineas()) {      // misma factura con importes en negativo
                LineaFactura n = new LineaFactura();
                n.setFactura(r);
                n.setConcepto(l.getConcepto());
                n.setDescripcion("Anulación: " + l.getDescripcion());
                n.setCantidad(l.getCantidad());
                n.setPrecioUnitario(l.getPrecioUnitario().negate());
                n.setDescuento(l.getDescuento());
                n.setImpuesto(l.getImpuesto());
                r.getLineas().add(n);
            }
            r.recalcularTotales();
        } else {
            if (d.lineas() == null || d.lineas().isEmpty()) throw new NegocioException("Indica las líneas de la corrección");
            ponerLineas(r, d.lineas());
        }
        facturas.save(r);
        log.registrar(u, "CREAR_RECTIFICATIVA", "factura", r.getId(), null, Map.of("original", original.getNumero()));
        String motivo = motivoRetencion(r);
        if (motivo != null) return retener(r, u, motivo);              // CU-18 extiende a CU-22
        return emitir(r, reloj.hoy(), u);
    }

    // ================================================================ CU-16 · Facturas recurrentes

    @Override
    public ResultadoProceso generarRecurrentes(LocalDate mes, LocalDate fechaEmision) {
        LocalDate inicio = mes.withDayOfMonth(1);
        TransactionTemplate tx = new TransactionTemplate(txManager);
        TransactionTemplate txNueva = new TransactionTemplate(txManager);
        txNueva.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);

        EjecucionProceso ej = tx.execute(s -> {
            PeriodoFacturacion p = periodoAbierto(inicio);
            if (p.getEstado() == EstadoPeriodo.CERRADO) throw NegocioException.conflicto("El periodo " + inicio + " está cerrado");
            EjecucionProceso e = new EjecucionProceso();
            e.setProceso("FACTURACION_RECURRENTE " + inicio);
            e.setInicio(reloj.ahora());
            return ejecuciones.save(e);
        });

        List<Long> ids = tx.execute(s -> suscripciones.findByEstado(EstadoSuscripcion.ACTIVA).stream()
                .filter(x -> !x.getFechaInicio().isAfter(inicio.plusMonths(1).minusDays(1)))
                .map(Suscripcion::getId).toList());

        int ok = 0, fallos = 0, yaFacturadas = 0;
        List<String> detalle = new ArrayList<>();
        for (Long sid : ids) {
            try {
                // Cada suscripción en su propia transacción: si una falla, su borrador se deshace y se sigue con las demás
                String r = txNueva.execute(s -> facturarSuscripcion(sid, inicio, fechaEmision, ej.getId()));
                if (r == null) yaFacturadas++; else { ok++; detalle.add(r); }
            } catch (RuntimeException ex) {
                fallos++;
                detalle.add("ERROR suscripción " + sid + ": " + ex.getMessage());
                logger.warn("Fallo al facturar la suscripción {}: {}", sid, ex.getMessage());
            }
        }
        int fOk = ok, fFallos = fallos, fYa = yaFacturadas;
        String resumen = fOk + " emitidas, " + fFallos + " con error, " + fYa + " ya facturadas antes";
        tx.executeWithoutResult(s -> {
            EjecucionProceso e = ejecuciones.findById(ej.getId()).orElseThrow();
            e.setFin(reloj.ahora());
            e.setCompleta(fFallos == 0);
            e.setResultado(resumen + (detalle.isEmpty() ? "" : "\n" + String.join("\n", detalle)));
            PeriodoFacturacion p = periodos.findByFechaInicio(inicio).orElseThrow();
            if (fFallos > 0 && p.getEstado() == EstadoPeriodo.ABIERTO) p.setEstado(EstadoPeriodo.INCOMPLETO);
            if (fFallos == 0 && p.getEstado() == EstadoPeriodo.INCOMPLETO) p.setEstado(EstadoPeriodo.ABIERTO);
            this.log.registrar(null, "PROCESO_RECURRENTES", "ejecucion_proceso", e.getId(), null, Map.of("resumen", resumen));
        });
        return new ResultadoProceso(ej.getId(), ok, fallos, resumen);
    }

    private String facturarSuscripcion(Long suscripcionId, LocalDate inicio, LocalDate fechaEmision, Long ejecucionId) {
        Suscripcion s = suscripciones.findById(suscripcionId).orElseThrow();
        PeriodoFacturacion p = periodos.findByFechaInicio(inicio).orElseThrow();
        if (facturas.existsBySuscripcionIdAndPeriodoId(s.getId(), p.getId())) return null;   // sin duplicados
        Cliente c = s.getCliente();
        if (c.getEstado() != EstadoCliente.ACTIVO && c.getEstado() != EstadoCliente.BAJA_PENDIENTE)
            throw new NegocioException("el cliente " + c.getNombreComercial() + " no está activo");

        Factura f = new Factura();
        f.setCliente(c);
        f.setSuscripcion(s);
        f.setPeriodo(p);
        f.setEjecucionProceso(ejecuciones.getReferenceById(ejecucionId));
        f.setTipo(TipoFactura.RECURRENTE);
        f.setEstado(EstadoFactura.BORRADOR);
        f.setMoneda(c.getMoneda());
        String mes = inicio.getMonth().getDisplayName(TextStyle.FULL, new Locale("es", "ES")) + " " + inicio.getYear();
        f.setPeriodoServicio(mes);
        LineaFactura l = new LineaFactura();
        l.setFactura(f);
        l.setConcepto(conceptos.findAll().stream().filter(x -> x.getNombre().startsWith("Cuota mensual")).findFirst().orElse(null));
        l.setDescripcion("Cuota mensual · nivel " + s.getNivelTarifa().getNombre() + " · " + mes);
        l.setCantidad(BigDecimal.ONE);
        l.setPrecioUnitario(s.getNivelTarifa().getCuotaMensual());
        l.setDescuento(BigDecimal.ZERO);
        l.setImpuesto(new BigDecimal("21"));
        f.getLineas().add(l);
        f.recalcularTotales();
        facturas.save(f);
        LocalDate fecha = fechaEmision != null ? fechaEmision : (reloj.hoy().isBefore(inicio) ? inicio : reloj.hoy());
        emitir(f, fecha, null);                                          // «include» CU-17
        return f.getNumero() + " · " + c.getNombreComercial() + " · " + f.getTotal() + " €";
    }

    // ================================================================ Vencimientos y periodos

    @Override
    @Transactional
    public int marcarVencidas(LocalDate hoy) {
        int n = 0;
        for (Factura f : facturas.vencidasSinActualizar(
                EnumSet.of(EstadoFactura.EMITIDA, EstadoFactura.ENVIADA, EstadoFactura.NO_NOTIFICADA), hoy)) {
            if (f instanceof FacturaRectificativa || !Dinero.positivo(pendiente(f))) continue;
            f.setEstado(EstadoFactura.VENCIDA);
            log.registrar(null, "VENCER", "factura", f.getId());
            n++;
        }
        return n;
    }

    @Override
    @Transactional
    public void cerrarPeriodo(Long periodoId) {
        auth.exigirAdministrador();
        PeriodoFacturacion p = periodos.findById(periodoId).orElseThrow(() -> NegocioException.noEncontrado("Periodo"));
        if (p.getEstado() == EstadoPeriodo.CERRADO) throw NegocioException.conflicto("El periodo ya está cerrado");
        if (p.getEstado() == EstadoPeriodo.INCOMPLETO)
            throw NegocioException.conflicto("La facturación recurrente del periodo está incompleta: vuelve a ejecutarla antes de cerrar");
        Usuario u = auth.usuarioActual();
        p.setEstado(EstadoPeriodo.CERRADO);
        p.setCerradoEn(reloj.ahora());
        p.setCerradoPor(u);
        log.registrar(u, "CERRAR_PERIODO", "periodo_facturacion", p.getId());
    }

    /** CU-23: marca administrativa sobre una factura vencida; deja de generar recordatorios y de contar como deuda (R6). */
    @Override
    @Transactional
    public Factura declararIncobrable(Long id, String motivo) {
        Usuario u = auth.usuarioActual();
        if (!u.esAdministrador()) throw NegocioException.prohibido("Solo un administrador puede declarar una factura incobrable");
        if (motivo == null || motivo.isBlank()) throw new NegocioException("Indica el motivo (las gestiones de cobro realizadas)");
        Factura f = obtener(id);
        if (f.isIncobrable()) throw NegocioException.conflicto("La factura ya está declarada incobrable");
        if (f.getEstado() != EstadoFactura.VENCIDA || pendiente(f).signum() == 0)
            throw NegocioException.conflicto("Solo se puede declarar incobrable una factura vencida y no pagada (CU-23, 2a)");
        BigDecimal pend = pendiente(f);
        f.setIncobrable(true);
        log.registrar(u, "DECLARAR_INCOBRABLE", "factura", f.getId(), Map.of("incobrable", false),
                Map.of("incobrable", true, "motivo", motivo, "pendiente", pend));
        Cliente c = f.getCliente();
        if (c.getEstado() == EstadoCliente.BAJA_PENDIENTE && deudaCliente(c.getId()).signum() == 0)   // R6
            alertas.avisarUsuario(c.getResponsable(), "BAJA_COMPLETABLE",
                    c.getNombreComercial() + " ya no tiene deuda pendiente: puedes completar su baja", c, null, null);
        return f;
    }

    // ================================================================ Importes

    /** Lo que se puede exigir de una factura: su total más las rectificativas emitidas sobre ella. */
    public BigDecimal exigible(Factura f) {
        BigDecimal t = f.getTotal();
        for (FacturaRectificativa r : rectificativas.findByFacturaOriginalId(f.getId()))
            if (r.emitida()) t = t.add(r.getTotal());
        return t.max(BigDecimal.ZERO);
    }

    @Override
    public BigDecimal pendiente(Factura f) {
        if (!f.emitida() || f instanceof FacturaRectificativa || f.getEstado() == EstadoFactura.ANULADA) return BigDecimal.ZERO;
        return exigible(f).subtract(conciliaciones.aplicadoAFactura(f.getId())).max(BigDecimal.ZERO);
    }

    @Override
    public BigDecimal deudaCliente(Long clienteId) {
        return facturas.findByClienteIdOrderByIdDesc(clienteId).stream()
                .filter(f -> !f.isIncobrable())          // CU-23: lo incobrable no cuenta como deuda (R6)
                .map(this::pendiente).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    @Override
    @Transactional
    public void actualizarEstadoDeCobro(Factura f) {
        BigDecimal pend = pendiente(f);
        if (f.getEstado() == EstadoFactura.PAGADA) {
            BigDecimal aplicado = conciliaciones.aplicadoAFactura(f.getId());
            if (aplicado.compareTo(exigible(f)) < 0) {                   // se revirtió un cobro
                f.setEstado(f.getFechaVencimiento() != null && f.getFechaVencimiento().isBefore(reloj.hoy())
                        ? EstadoFactura.VENCIDA : EstadoFactura.ENVIADA);
            }
        } else if (COBRABLES.contains(f.getEstado()) && pend.signum() == 0) {
            f.setEstado(EstadoFactura.PAGADA);
        }
    }

    // ================================================================ Utilidades

    public Factura obtener(Long id) {
        return facturas.findById(id).orElseThrow(() -> NegocioException.noEncontrado("Factura"));
    }

    /** Un usuario estándar solo trabaja con los clientes de los que es responsable. */
    public static void comprobarAcceso(Usuario u, Cliente c) {
        if (u != null && !u.esAdministrador() && !c.getResponsable().getId().equals(u.getId()))
            throw NegocioException.prohibido("No eres el responsable de este cliente");
    }

    private void ponerLineas(Factura f, List<DatosLinea> lineas) {
        f.getLineas().clear();
        if (lineas != null) {
            for (DatosLinea d : lineas) {
                if (d.descripcion() == null || d.descripcion().isBlank()) throw new NegocioException("Cada línea necesita una descripción");
                if (d.cantidad() == null || d.cantidad().signum() <= 0) throw new NegocioException("La cantidad debe ser mayor que cero");
                if (d.precioUnitario() == null) throw new NegocioException("Falta el precio de una línea");
                LineaFactura l = new LineaFactura();
                l.setFactura(f);
                if (d.conceptoId() != null) l.setConcepto(conceptos.findById(d.conceptoId()).orElse(null));
                l.setDescripcion(d.descripcion().trim());
                l.setCantidad(d.cantidad());
                l.setPrecioUnitario(Dinero.r(d.precioUnitario()));
                l.setDescuento(d.descuento() == null ? BigDecimal.ZERO : d.descuento());
                l.setImpuesto(d.impuesto() == null ? new BigDecimal("21") : d.impuesto());
                if (l.getDescuento().signum() < 0 || l.getDescuento().compareTo(new BigDecimal("100")) > 0)
                    throw new NegocioException("El descuento debe estar entre 0 y 100");
                f.getLineas().add(l);
            }
        }
        f.recalcularTotales();
    }
}
