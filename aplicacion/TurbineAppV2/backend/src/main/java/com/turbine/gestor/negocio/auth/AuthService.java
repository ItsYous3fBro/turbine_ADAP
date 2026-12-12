package com.turbine.gestor.negocio.auth;

import com.turbine.gestor.auditoria.AuditoriaService;
import com.turbine.gestor.comun.NegocioException;
import com.turbine.gestor.comun.Reloj;
import com.turbine.gestor.dominio.*;
import com.turbine.gestor.infraestructura.ConfiguracionService;
import com.turbine.gestor.repositorio.SesionRepo;
import com.turbine.gestor.repositorio.UsuarioRepo;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService implements IAuth {

    public static final String ATRIBUTO_SESION = "TURBINE_SESION_ID";
    public static final int MINUTOS_INACTIVIDAD = 30;
    private static final int MAX_INTENTOS = 5;

    private final UsuarioRepo usuarios;
    private final SesionRepo sesiones;
    private final PasswordEncoder encoder;
    private final AuditoriaService auditoria;
    private final ConfiguracionService configuracion;
    private final Reloj reloj;
    private final HttpSessionSecurityContextRepository contextoRepo = new HttpSessionSecurityContextRepository();

    /** CU-01: los errores son genéricos para no revelar si falló el usuario o la contraseña. */
    @Override
    @Transactional(noRollbackFor = NegocioException.class)
    public Usuario iniciarSesion(String email, String contrasena, HttpServletRequest req, HttpServletResponse res) {
        NegocioException generico = new NegocioException(401, "Correo o contraseña incorrectos, o cuenta no disponible");
        Usuario u = usuarios.findByEmailIgnoreCase(email == null ? "" : email.trim()).orElse(null);
        if (u == null) throw generico;

        // Desbloqueo automático cuando ha pasado el tiempo de bloqueo
        if (u.getEstado() == EstadoCuenta.BLOQUEADA && u.getBloqueadoHasta() != null && reloj.ahora().isAfter(u.getBloqueadoHasta())) {
            u.setEstado(EstadoCuenta.ACTIVA);
            u.setIntentosFallidos(0);
            u.setBloqueadoHasta(null);
        }
        if (u.getEstado() != EstadoCuenta.ACTIVA) {
            auditoria.registrarAparte(u, "LOGIN_RECHAZADO", "usuario", u.getId(), Map.of("motivo", u.getEstado().name()));
            throw generico;
        }
        if (u.getHashContrasena() == null || !encoder.matches(contrasena == null ? "" : contrasena, u.getHashContrasena())) {
            u.setIntentosFallidos(u.getIntentosFallidos() + 1);
            if (u.getIntentosFallidos() >= MAX_INTENTOS) {
                u.setEstado(EstadoCuenta.BLOQUEADA);
                u.setBloqueadoHasta(reloj.ahora().plusMinutes(configuracion.vigente().getMinutosBloqueoAcceso()));
            }
            usuarios.save(u);
            auditoria.registrarAparte(u, "LOGIN_FALLIDO", "usuario", u.getId(), Map.of("intentos", u.getIntentosFallidos()));
            throw generico;
        }
        u.setIntentosFallidos(0);

        Sesion s = new Sesion();
        s.setUsuario(u);
        s.setCreadaEn(reloj.ahora());
        s.setUltimaActividad(reloj.ahora());
        s.setExpiraEn(reloj.ahora().plusMinutes(MINUTOS_INACTIVIDAD));
        s.setActiva(true);
        sesiones.save(s);

        HttpSession http = req.getSession(true);
        req.changeSessionId();
        http = req.getSession();
        http.setAttribute(ATRIBUTO_SESION, s.getId());
        Authentication auth = new UsernamePasswordAuthenticationToken(u.getId(), null,
                List.of(new SimpleGrantedAuthority("ROLE_" + u.getRol().name())));
        SecurityContext ctx = SecurityContextHolder.createEmptyContext();
        ctx.setAuthentication(auth);
        SecurityContextHolder.setContext(ctx);
        contextoRepo.saveContext(ctx, req, res);

        auditoria.registrar(u, "LOGIN", "usuario", u.getId());
        return u;
    }

    @Override
    @Transactional
    public void cerrarSesion(HttpServletRequest req) {
        HttpSession http = req.getSession(false);
        if (http == null) return;
        Object id = http.getAttribute(ATRIBUTO_SESION);
        if (id instanceof Long sid) sesiones.findById(sid).ifPresent(s -> s.setActiva(false));
        http.invalidate();
        SecurityContextHolder.clearContext();
    }

    @Override
    public Usuario usuarioActual() {
        Authentication a = SecurityContextHolder.getContext().getAuthentication();
        if (a == null || !(a.getPrincipal() instanceof Long id)) throw new NegocioException(401, "Sesión no iniciada");
        return usuarios.findById(id).orElseThrow(() -> new NegocioException(401, "Sesión no válida"));
    }

    @Override
    public void exigirAdministrador() {
        if (!usuarioActual().esAdministrador()) throw NegocioException.prohibido("Esta acción solo la puede hacer un administrador");
    }
}
