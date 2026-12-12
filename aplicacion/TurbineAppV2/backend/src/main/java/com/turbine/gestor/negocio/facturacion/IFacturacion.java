package com.turbine.gestor.negocio.facturacion;

import com.turbine.gestor.dominio.Factura;
import com.turbine.gestor.dominio.SolicitudAprobacion;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** Interfaz ofrecida por Facturación y aprobaciones (la requieren la web, Clientes, Cobros y el Planificador). */
public interface IFacturacion {
    record DatosLinea(Long conceptoId, String descripcion, BigDecimal cantidad, BigDecimal precioUnitario,
                      BigDecimal descuento, BigDecimal impuesto) {}
    record DatosFactura(Long clienteId, LocalDate fechaVencimiento, List<DatosLinea> lineas) {}
    record DatosRectificacion(String motivo, boolean anulaTotalmente, List<DatosLinea> lineas) {}
    record ResultadoProceso(Long ejecucionId, int correctas, int fallidas, String resumen) {}

    Factura crearBorrador(DatosFactura datos);                    // CU-15
    Factura actualizarBorrador(Long id, DatosFactura datos);      // CU-15
    void eliminarBorrador(Long id);
    Factura confirmar(Long id);                                   // CU-15 → CU-18 (retener) o CU-17 (emitir)
    Factura reenviar(Long id);                                    // CU-21
    SolicitudAprobacion resolver(Long solicitudId, boolean aprobar, String motivo); // CU-19
    Factura rectificar(Long id, DatosRectificacion datos);        // CU-22
    ResultadoProceso generarRecurrentes(LocalDate mes, LocalDate fechaEmision);    // CU-16
    int marcarVencidas(LocalDate hoy);
    void cerrarPeriodo(Long periodoId);                           // CU-24
    Factura declararIncobrable(Long id, String motivo);           // CU-23

    BigDecimal pendiente(Factura f);
    BigDecimal deudaCliente(Long clienteId);
    /** La llama Cobros cuando cambia lo conciliado: la factura pasa a PAGADA o vuelve a estar pendiente. */
    void actualizarEstadoDeCobro(Factura f);
}
