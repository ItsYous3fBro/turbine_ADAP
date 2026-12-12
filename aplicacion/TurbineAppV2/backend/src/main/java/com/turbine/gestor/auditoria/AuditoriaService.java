package com.turbine.gestor.auditoria;

import com.turbine.gestor.comun.Reloj;
import com.turbine.gestor.dominio.RegistroAuditoria;
import com.turbine.gestor.dominio.Usuario;
import com.turbine.gestor.repositorio.AuditoriaRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuditoriaService implements ILog {
    private final AuditoriaRepo repo;
    private final Reloj reloj;

    @Override
    @Transactional(propagation = Propagation.REQUIRED)
    public void registrar(Usuario usuario, String accion, String entidad, Long entidadId,
                          Map<String, Object> anterior, Map<String, Object> nuevo) {
        RegistroAuditoria r = new RegistroAuditoria();
        r.setUsuario(usuario);
        r.setFecha(reloj.ahora());
        r.setAccion(accion);
        r.setEntidad(entidad);
        r.setEntidadId(entidadId == null ? 0L : entidadId);
        r.setValorAnterior(anterior);
        r.setValorNuevo(nuevo);
        repo.save(r);
    }

    /** Las acciones fallidas también se registran, en su propia transacción. */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void registrarAparte(Usuario usuario, String accion, String entidad, Long entidadId, Map<String, Object> datos) {
        registrar(usuario, accion, entidad, entidadId, null, datos);
    }
}
