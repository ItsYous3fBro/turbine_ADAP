package com.turbine.gestor.negocio.cobros;

/**
 * Interfaz IPagos (componente externo Stripe / banco). En la demo la pasarela está SIMULADA:
 * la web llama al webhook /api/externos/pasarela/webhook igual que lo haría Stripe.
 */
public interface IPagos {
    record AvisoPago(String idPago, java.math.BigDecimal importe, String moneda, String referenciaFactura) {}
}
