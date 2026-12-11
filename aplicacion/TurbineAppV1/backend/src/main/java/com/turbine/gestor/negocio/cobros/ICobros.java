package com.turbine.gestor.negocio.cobros;

import com.turbine.gestor.dominio.*;
import java.math.BigDecimal;
import java.time.LocalDate;

/** Interfaz ofrecida por Cobros y recordatorios. */
public interface ICobros {
    record DatosCobro(BigDecimal importe, LocalDate fecha, OrigenCobro origen, String referencia, String concepto) {}
    record ResultadoCobro(Cobro cobro, boolean duplicado, String mensaje) {}
    record ResultadoRecordatorios(Long ejecucionId, int enviados, int fallidos, int omitidosPorPausa) {}

    ResultadoCobro registrarCobro(DatosCobro d, Usuario quien);                   // CU-28 / CU-29 (entrada) + CU-30
    Conciliacion conciliar(Long cobroId, Long facturaId, BigDecimal importe);       // CU-29 (manual)
    Conciliacion revertir(Long conciliacionId, String motivo);
    ResultadoRecordatorios enviarRecordatorios(boolean forzar);                     // CU-27
    PausaRecordatorios pausar(Long facturaId, Long incidenciaId, String motivo, LocalDate revision, Usuario quien); // CU-33
    void reanudar(Long facturaId, Usuario quien);
}
