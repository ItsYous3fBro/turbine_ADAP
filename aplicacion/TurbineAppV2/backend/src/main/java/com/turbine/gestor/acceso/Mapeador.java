package com.turbine.gestor.acceso;

import com.turbine.gestor.acceso.Dto.*;
import com.turbine.gestor.dominio.*;
import com.turbine.gestor.negocio.facturacion.FacturacionService;
import com.turbine.gestor.repositorio.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

/** Convierte entidades del dominio en los DTO de la API. */
@Component
@RequiredArgsConstructor
public class Mapeador {
    private final FacturacionService facturacion;
    private final PausaRepo pausas;
    private final ConciliacionRepo conciliaciones;
    private final EnvioRepo envios;
    private final SolicitudRepo solicitudes;
    private final RectificativaRepo rectificativas;
    private final DocumentoRepo documentos;
    private final AuditoriaRepo auditoria;
    private final SuscripcionRepo suscripciones;
    private final FacturaRepo facturas;
    private final IncidenciaRepo incidencias;

    public FacturaResumen resumen(Factura f) {
        return new FacturaResumen(f.getId(), f.getNumero(), Ref.de(f.getCliente()), f.getTipo().name(), f.getEstado().name(),
                f.getFechaEmision(), f.getFechaVencimiento(), f.getTotal(), facturacion.pendiente(f),
                f instanceof FacturaRectificativa, pausas.existsByFacturaIdAndActivaTrue(f.getId()), f.getPeriodoServicio(),
                f.isIncobrable(), f.isMigrada());
    }

    public FacturaDetalle detalle(Factura f) {
        FacturaRectificativa r = f instanceof FacturaRectificativa x ? x : null;
        DocumentoFactura doc = documentos.findByFacturaId(f.getId()).orElse(null);
        List<AuditoriaDto> historial = auditoria.findByEntidadAndEntidadIdOrderByFechaAsc("factura", f.getId())
                .stream().map(AuditoriaDto::de).toList();
        return new FacturaDetalle(f.getId(), f.getNumero(), f.getSerie() == null ? null : f.getSerie().getCodigo(),
                Ref.de(f.getCliente()), f.getTipo().name(), f.getEstado().name(), f.getFechaEmision(), f.getFechaVencimiento(),
                f.getPeriodoServicio(), f.getMoneda(), f.getSubtotal(), f.getImpuestos(), f.getTotal(), facturacion.pendiente(f),
                conciliaciones.aplicadoAFactura(f.getId()), Ref.de(f.getCreadaPor()), f.getDatosFiscalesEmitidos(),
                f.getLineas().stream().map(LineaDto::de).toList(),
                conciliaciones.findByFacturaIdOrderByFechaAsc(f.getId()).stream().map(ConciliacionDto::de).toList(),
                envios.findByFacturaIdOrderByFechaDesc(f.getId()).stream().map(EnvioDto::de).toList(),
                solicitudes.findByFacturaIdOrderByFechaSolicitudDesc(f.getId()).stream().map(SolicitudDto::de).toList(),
                rectificativas.findByFacturaOriginalId(f.getId()).stream().map(x -> resumen((Factura) x)).toList(),
                r == null ? null : resumen(r.getFacturaOriginal()), r == null ? null : r.getMotivo(),
                r == null ? null : r.isAnulaTotalmente(),
                PausaDto.de(pausas.findByFacturaIdAndActivaTrue(f.getId()).orElse(null)),
                doc == null ? null : doc.getHuella(), doc != null, historial, f.isIncobrable(), f.isMigrada(),
                f.getCliente().getContactos().stream().filter(Contacto::isActivo).map(ContactoDto::de).toList());
    }

    public ClienteResumen resumen(Cliente c) {
        String nivel = suscripciones.findFirstByClienteIdAndEstadoNot(c.getId(), EstadoSuscripcion.CANCELADA)
                .map(s -> s.getNivelTarifa().getNombre()).orElse(null);
        return new ClienteResumen(c.getId(), c.getNombreComercial(), c.getIdentificadorFiscal(), c.getEstado().name(),
                Ref.de(c.getResponsable()), nivel, facturacion.deudaCliente(c.getId()));
    }

    public ClienteDetalle detalle(Cliente c) {
        return new ClienteDetalle(c.getId(), c.getNombreComercial(), c.getRazonSocial(), c.getIdentificadorFiscal(), c.getDomicilio(),
                c.getPais(), c.getMoneda(), c.getRepresentanteLegal(), c.getFacturacionAnual(), c.getFechaAlta(), c.getEstado().name(),
                Ref.de(c.getResponsable()), c.datosFiscalesCompletos(), facturacion.deudaCliente(c.getId()),
                c.getContactos().stream().map(ContactoDto::de).toList(),
                suscripciones.findByClienteIdOrderByFechaInicioDesc(c.getId()).stream().map(SuscripcionDto::de).toList(),
                facturas.findByClienteIdOrderByIdDesc(c.getId()).stream().map(this::resumen).toList(),
                incidencias.findByClienteIdOrderByFechaAperturaDesc(c.getId()).stream().map(IncidenciaDto::de).toList(),
                auditoria.findByEntidadAndEntidadIdOrderByFechaAsc("cliente", c.getId()).stream().map(AuditoriaDto::de).toList());
    }

    public CobroDto cobro(Cobro c) {
        BigDecimal aplicado = conciliaciones.aplicadoDeCobro(c.getId());
        return new CobroDto(c.getId(), c.getImporte(), c.getMoneda(), c.getFecha(), c.getOrigen().name(), c.getReferencia(),
                c.getEstado().name(), c.getMotivoDiscrepancia(), aplicado, c.getImporte().subtract(aplicado),
                conciliaciones.findByCobroIdOrderByFechaAsc(c.getId()).stream()
                        .sorted(Comparator.comparing(Conciliacion::getFecha)).map(ConciliacionDto::de).toList());
    }
}
