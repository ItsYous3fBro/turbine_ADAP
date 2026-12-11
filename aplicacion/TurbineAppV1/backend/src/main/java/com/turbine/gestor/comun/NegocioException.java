package com.turbine.gestor.comun;

/** Error de regla de negocio: se devuelve al usuario con un mensaje claro (HTTP 400/403/404/409). */
public class NegocioException extends RuntimeException {
    private final int status;
    public NegocioException(String mensaje) { this(400, mensaje); }
    public NegocioException(int status, String mensaje) { super(mensaje); this.status = status; }
    public int getStatus() { return status; }

    public static NegocioException noEncontrado(String que) { return new NegocioException(404, que + " no encontrado"); }
    public static NegocioException prohibido(String mensaje) { return new NegocioException(403, mensaje); }
    public static NegocioException conflicto(String mensaje) { return new NegocioException(409, mensaje); }
}
