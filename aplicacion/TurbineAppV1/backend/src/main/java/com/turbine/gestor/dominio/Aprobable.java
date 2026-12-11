package com.turbine.gestor.dominio;

/** Interfaz Aprobable: toda operación que puede retenerse para aprobación (CU-18, CU-19). */
public interface Aprobable {
    Long getId();
    String descripcionAprobacion();
}
