package com.turbine.gestor.negocio.auth;

import com.turbine.gestor.comun.Reloj;
import com.turbine.gestor.repositorio.SesionRepo;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/** Comprueba en cada petición que la sesión (tabla sesion) sigue activa y renueva su caducidad (NFR5). */
@Component
@RequiredArgsConstructor
public class SesionFilter extends OncePerRequestFilter {
    private final SesionRepo sesiones;
    private final Reloj reloj;

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        HttpSession http = req.getSession(false);
        if (http != null && http.getAttribute(AuthService.ATRIBUTO_SESION) instanceof Long sid) {
            var s = sesiones.findById(sid).orElse(null);
            if (s == null || !s.isActiva() || reloj.ahora().isAfter(s.getExpiraEn())) {
                if (s != null && s.isActiva()) { s.setActiva(false); sesiones.save(s); }
                http.invalidate();
                SecurityContextHolder.clearContext();
            } else if (reloj.ahora().isAfter(s.getUltimaActividad().plusSeconds(30))) {
                s.setUltimaActividad(reloj.ahora());
                s.setExpiraEn(reloj.ahora().plusMinutes(AuthService.MINUTOS_INACTIVIDAD));
                sesiones.save(s);
            }
        }
        chain.doFilter(req, res);
    }
}
