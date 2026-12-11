package com.turbine.gestor.negocio.informes;

import com.turbine.gestor.comun.Reloj;
import com.turbine.gestor.dominio.*;
import com.turbine.gestor.negocio.auth.IAuth;
import com.turbine.gestor.negocio.facturacion.IFacturacion;
import com.turbine.gestor.repositorio.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.*;
import java.util.*;

@Service
@RequiredArgsConstructor
public class InformesService implements IInformes {

    private final FacturaRepo facturas;
    private final ConciliacionRepo conciliaciones;
    private final ObjetivoRepo objetivos;
    private final SolicitudRepo solicitudes;
    private final CobroRepo cobros;
    private final IFacturacion facturacion;
    private final IAuth auth;

    /** CU-37: solo administradores; no modifica ningún dato. Sin datos, los indicadores salen a cero. */
    @Override
    @Transactional(readOnly = true)
    public Dashboard dashboard(YearMonth mes) {
        auth.exigirAdministrador();
        List<Factura> todas = facturas.findAll();
        BigDecimal facturado = facturadoEn(todas, mes);
        BigDecimal cobrado = cobradoEn(mes);
        BigDecimal pendiente = BigDecimal.ZERO, vencido = BigDecimal.ZERO;
        Map<Long, Deudor> deudores = new HashMap<>();
        for (Factura f : todas) {
            BigDecimal p = facturacion.pendiente(f);
            if (p.signum() == 0) continue;
            pendiente = pendiente.add(p);
            boolean venc = f.getEstado() == EstadoFactura.VENCIDA;
            if (venc) vencido = vencido.add(p);
            Cliente c = f.getCliente();
            Deudor d = deudores.getOrDefault(c.getId(), new Deudor(c.getId(), c.getNombreComercial(), BigDecimal.ZERO, 0));
            deudores.put(c.getId(), new Deudor(c.getId(), c.getNombreComercial(), d.deuda().add(p), d.facturasVencidas() + (venc ? 1 : 0)));
        }
        int emitidas = (int) todas.stream().filter(f -> f.getFechaEmision() != null && YearMonth.from(f.getFechaEmision()).equals(mes)
                && !(f instanceof FacturaRectificativa)).count();
        BigDecimal objetivo = objetivos.findFirstByTipoAndVigenteDesdeLessThanEqualOrderByVigenteDesdeDesc(
                "FACTURACION_MENSUAL", mes.atEndOfMonth()).map(ObjetivoFinanciero::getImporte).orElse(null);
        Integer cumplimiento = objetivo == null || objetivo.signum() == 0 ? null
                : facturado.multiply(new BigDecimal(100)).divide(objetivo, 0, RoundingMode.HALF_UP).intValue();
        List<Mes> evolucion = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth m = mes.minusMonths(i);
            evolucion.add(new Mes(m.toString(), facturadoEn(todas, m), cobradoEn(m)));
        }
        List<Deudor> top = deudores.values().stream().sorted(Comparator.comparing(Deudor::deuda).reversed()).limit(5).toList();
        int aprob = solicitudes.findByEstadoOrderByFechaSolicitudAsc(EstadoSolicitud.PENDIENTE).size();
        int revision = cobros.findByEstadoInOrderByFechaAsc(List.of(EstadoCobro.EN_REVISION, EstadoCobro.NO_IDENTIFICADO)).size();
        return new Dashboard(mes.toString(), facturado, cobrado, pendiente, vencido, emitidas, objetivo, cumplimiento,
                evolucion, top, aprob, revision);
    }

    private BigDecimal facturadoEn(List<Factura> todas, YearMonth m) {
        return todas.stream().filter(f -> f.getFechaEmision() != null && YearMonth.from(f.getFechaEmision()).equals(m))
                .map(Factura::getTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal cobradoEn(YearMonth m) {
        return conciliaciones.cobradoEntre(m.atDay(1), m.plusMonths(1).atDay(1));
    }
}
