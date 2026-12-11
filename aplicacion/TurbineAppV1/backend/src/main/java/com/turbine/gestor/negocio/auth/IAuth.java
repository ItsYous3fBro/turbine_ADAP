package com.turbine.gestor.negocio.auth;

import com.turbine.gestor.dominio.Usuario;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/** Interfaz ofrecida por Autenticación y permisos: el sistema autoriza en un único punto. */
public interface IAuth {
    Usuario iniciarSesion(String email, String contrasena, HttpServletRequest req, HttpServletResponse res);
    void cerrarSesion(HttpServletRequest req);
    Usuario usuarioActual();
    void exigirAdministrador();
}
