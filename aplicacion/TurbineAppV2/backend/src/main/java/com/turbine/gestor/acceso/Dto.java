package com.turbine.gestor.acceso;

import com.turbine.gestor.dominio.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;

/** Objetos que devuelve la API a la interfaz web (sin exponer las entidades). */
public final class Dto {
    private Dto() {}

    public record Ref(Long id, String nombre) {
        static Ref de(Usuario u) { return u == null ? null : new Ref(u.getId(), u.getNombre()); }
        static Ref de(Cliente c) { return c == null ? null : new Ref(c.getId(), c.getNombreComercial()); }
    }

    public record UsuarioDto(Long id, String nombre, String email, String rol, String estado) {
        static UsuarioDto de(Usuario u) { return new UsuarioDto(u.getId(), u.getNombre(), u.getEmail(), u.getRol().name(), u.getEstado().name()); }
    }

    public record ContactoDto(Long id, String nombre, String email, String telefono, String funcion, String idioma, boolean activo) {
        static ContactoDto de(Contacto c) {
            return new ContactoDto(c.getId(), c.getNombre(), c.getEmail(), c.getTelefono(), c.getFuncion().name(), c.getIdioma(), c.isActivo());
        }
    }

    public record SuscripcionDto(Long id, Long nivelId, String nivel, BigDecimal cuota, LocalDate fechaInicio, LocalDate fechaFin,
                                 String estado, String motivoPausa) {
        static SuscripcionDto de(Suscripcion s) {
            return new SuscripcionDto(s.getId(), s.getNivelTarifa().getId(), s.getNivelTarifa().getNombre(), s.getNivelTarifa().getCuotaMensual(),
                    s.getFechaInicio(), s.getFechaFin(), s.getEstado().name(), s.getMotivoPausa());
        }
    }

    public record ClienteResumen(Long id, String nombreComercial, String identificadorFiscal, String estado, Ref responsable,
                                 String nivel, BigDecimal deuda) {}

    public record ClienteDetalle(Long id, String nombreComercial, String razonSocial, String identificadorFiscal, String domicilio,
                                 String pais, String moneda, String representanteLegal, BigDecimal facturacionAnual, LocalDate fechaAlta,
                                 String estado, Ref responsable, boolean datosFiscalesCompletos, BigDecimal deuda,
                                 List<ContactoDto> contactos, List<SuscripcionDto> suscripciones,
                                 List<FacturaResumen> facturas, List<IncidenciaDto> incidencias, List<AuditoriaDto> historial) {}

    public record FacturaResumen(Long id, String numero, Ref cliente, String tipo, String estado, LocalDate fechaEmision,
                                 LocalDate fechaVencimiento, BigDecimal total, BigDecimal pendiente, boolean rectificativa,
                                 boolean recordatoriosPausados, String periodoServicio, boolean incobrable, boolean migrada) {}

    public record LineaDto(Long id, Long conceptoId, String descripcion, BigDecimal cantidad, BigDecimal precioUnitario,
                           BigDecimal descuento, BigDecimal impuesto, BigDecimal base) {
        static LineaDto de(LineaFactura l) {
            return new LineaDto(l.getId(), l.getConcepto() == null ? null : l.getConcepto().getId(), l.getDescripcion(), l.getCantidad(),
                    l.getPrecioUnitario(), l.getDescuento(), l.getImpuesto(), l.base());
        }
    }

    public record ConciliacionDto(Long id, Long cobroId, String cobroReferencia, String origen, Long facturaId, String facturaNumero,
                                  BigDecimal importeAplicado, OffsetDateTime fecha, String estado, Ref validadaPor,
                                  Ref revertidaPor, OffsetDateTime fechaReversion, String motivoReversion) {
        static ConciliacionDto de(Conciliacion k) {
            return new ConciliacionDto(k.getId(), k.getCobro().getId(), k.getCobro().getReferencia(), k.getCobro().getOrigen().name(),
                    k.getFactura().getId(), k.getFactura().getNumero(), k.getImporteAplicado(), k.getFecha(), k.getEstado().name(),
                    Ref.de(k.getValidadaPor()), Ref.de(k.getRevertidaPor()), k.getFechaReversion(), k.getMotivoReversion());
        }
    }

    public record EnvioDto(Long id, Long facturaId, String facturaNumero, String cliente, OffsetDateTime fecha, String tipo,
                           String canal, String destinatarios, String contenido, String idProveedor, String resultado) {
        static EnvioDto de(Envio e) {
            return new EnvioDto(e.getId(), e.getFactura() == null ? null : e.getFactura().getId(),
                    e.getFactura() == null ? null : e.getFactura().getNumero(),
                    e.getFactura() == null ? null : e.getFactura().getCliente().getNombreComercial(),
                    e.getFecha(), e.getTipo().name(), e.getCanal(), e.getDestinatarios(), e.getContenidoEnviado(),
                    e.getIdProveedor(), e.getResultado());
        }
    }

    public record SolicitudDto(Long id, Long facturaId, String facturaDescripcion, BigDecimal total, Ref cliente, Ref creadaPor,
                               Ref resueltaPor, String motivo, String estado, OffsetDateTime fechaSolicitud,
                               OffsetDateTime fechaResolucion, String motivoDecision, boolean rectificativa) {
        static SolicitudDto de(SolicitudAprobacion s) {
            Factura f = s.getFactura();
            return new SolicitudDto(s.getId(), f.getId(), f.descripcionAprobacion(), f.getTotal(), Ref.de(f.getCliente()),
                    Ref.de(s.getCreadaPor()), Ref.de(s.getResueltaPor()), s.getMotivo(), s.getEstado().name(),
                    s.getFechaSolicitud(), s.getFechaResolucion(), s.getMotivoDecision(), f instanceof FacturaRectificativa);
        }
    }

    public record PausaDto(Long id, String motivo, OffsetDateTime inicio, LocalDate fechaRevision, Long incidenciaId) {
        static PausaDto de(PausaRecordatorios p) {
            return p == null ? null : new PausaDto(p.getId(), p.getMotivo(), p.getInicio(), p.getFechaRevision(),
                    p.getIncidencia() == null ? null : p.getIncidencia().getId());
        }
    }

    public record AuditoriaDto(Long id, OffsetDateTime fecha, Ref usuario, String accion, String entidad, Long entidadId,
                               Map<String, Object> valorAnterior, Map<String, Object> valorNuevo) {
        static AuditoriaDto de(RegistroAuditoria r) {
            return new AuditoriaDto(r.getId(), r.getFecha(), Ref.de(r.getUsuario()), r.getAccion(), r.getEntidad(), r.getEntidadId(),
                    r.getValorAnterior(), r.getValorNuevo());
        }
    }

    public record FacturaDetalle(Long id, String numero, String serie, Ref cliente, String tipo, String estado,
                                 LocalDate fechaEmision, LocalDate fechaVencimiento, String periodoServicio, String moneda,
                                 BigDecimal subtotal, BigDecimal impuestos, BigDecimal total, BigDecimal pendiente,
                                 BigDecimal aplicado, Ref creadaPor, Map<String, Object> datosFiscalesEmitidos,
                                 List<LineaDto> lineas, List<ConciliacionDto> conciliaciones, List<EnvioDto> envios,
                                 List<SolicitudDto> solicitudes, List<FacturaResumen> rectificativas,
                                 FacturaResumen original, String motivoRectificacion, Boolean anulaTotalmente,
                                 PausaDto pausa, String huellaPdf, boolean pdfDisponible, List<AuditoriaDto> historial,
                                 boolean incobrable, boolean migrada, List<ContactoDto> destinatarios) {}

    public record CobroDto(Long id, BigDecimal importe, String moneda, LocalDate fecha, String origen, String referencia,
                           String estado, String motivoDiscrepancia, BigDecimal aplicado, BigDecimal disponible,
                           List<ConciliacionDto> conciliaciones) {}

    public record ComentarioDto(Long id, Ref autor, String texto, OffsetDateTime fecha, boolean privado) {
        static ComentarioDto de(Comentario c) { return new ComentarioDto(c.getId(), Ref.de(c.getAutor()), c.getTexto(), c.getFecha(), c.isPrivado()); }
    }

    public record IncidenciaDto(Long id, Ref cliente, Long facturaId, String facturaNumero, Ref responsable, String descripcion,
                                String prioridad, String estado, OffsetDateTime fechaApertura, OffsetDateTime fechaCierre,
                                List<ComentarioDto> comentarios) {
        static IncidenciaDto de(Incidencia i) {
            return new IncidenciaDto(i.getId(), Ref.de(i.getCliente()), i.getFactura() == null ? null : i.getFactura().getId(),
                    i.getFactura() == null ? null : i.getFactura().getNumero(), Ref.de(i.getResponsable()), i.getDescripcion(),
                    i.getPrioridad().name(), i.getEstado().name(), i.getFechaApertura(), i.getFechaCierre(),
                    i.getComentarios().stream().map(ComentarioDto::de).toList());
        }
    }

    public record NotificacionDto(Long id, String tipo, String mensaje, String prioridad, OffsetDateTime fecha, boolean leida,
                                  boolean atendida, Long facturaId, Long clienteId, Long incidenciaId) {
        static NotificacionDto de(Notificacion n) {
            return new NotificacionDto(n.getId(), n.getTipo(), n.getMensaje(), n.getPrioridad(), n.getFecha(), n.isLeida(), n.isAtendida(),
                    n.getFactura() == null ? null : n.getFactura().getId(),
                    n.getCliente() == null ? null : n.getCliente().getId(),
                    n.getIncidencia() == null ? null : n.getIncidencia().getId());
        }
    }

    public record EjecucionDto(Long id, String proceso, OffsetDateTime inicio, OffsetDateTime fin, boolean completa, String resultado) {
        static EjecucionDto de(EjecucionProceso e) {
            return new EjecucionDto(e.getId(), e.getProceso(), e.getInicio(), e.getFin(), e.isCompleta(), e.getResultado());
        }
    }

    public record PeriodoDto(Long id, LocalDate fechaInicio, LocalDate fechaFin, String estado, OffsetDateTime cerradoEn, Ref cerradoPor) {
        static PeriodoDto de(PeriodoFacturacion p) {
            return new PeriodoDto(p.getId(), p.getFechaInicio(), p.getFechaFin(), p.getEstado().name(), p.getCerradoEn(), Ref.de(p.getCerradoPor()));
        }
    }
}
