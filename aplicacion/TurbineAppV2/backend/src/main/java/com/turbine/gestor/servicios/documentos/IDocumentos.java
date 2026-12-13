package com.turbine.gestor.servicios.documentos;

import com.turbine.gestor.dominio.DocumentoFactura;
import com.turbine.gestor.dominio.Factura;

/** Interfaz ofrecida por el componente Documentos y firma. */
public interface IDocumentos {
    /** Genera el PDF de la factura emitida, calcula su huella y lo conserva tal y como se emitió. */
    DocumentoFactura generarYConservar(Factura factura);
    /** Devuelve el PDF conservado (exactamente el emitido). */
    byte[] obtenerPdf(Long facturaId);
}
