package com.turbine.gestor.negocio.informes;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.List;

/** Interfaz ofrecida por Dashboard e informes (requiere ICobros para el estado de cobro). */
public interface IInformes {
    record Mes(String mes, BigDecimal facturado, BigDecimal cobrado) {}
    record Deudor(Long clienteId, String cliente, BigDecimal deuda, int facturasVencidas) {}
    record Dashboard(String mes, BigDecimal facturado, BigDecimal cobrado, BigDecimal pendiente, BigDecimal vencido,
                     int facturasEmitidas, BigDecimal objetivo, Integer cumplimiento, List<Mes> evolucion,
                     List<Deudor> deudores, int aprobacionesPendientes, int cobrosEnRevision) {}
    Dashboard dashboard(YearMonth mes);   // CU-37
}
