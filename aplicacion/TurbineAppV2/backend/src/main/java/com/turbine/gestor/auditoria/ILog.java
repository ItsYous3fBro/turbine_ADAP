package com.turbine.gestor.auditoria;

import com.turbine.gestor.dominio.Usuario;
import java.util.Map;

/** Interfaz ofrecida por el componente Auditoría (diagrama de componentes). */
public interface ILog {
    void registrar(Usuario usuario, String accion, String entidad, Long entidadId,
                   Map<String, Object> valorAnterior, Map<String, Object> valorNuevo);

    default void registrar(Usuario usuario, String accion, String entidad, Long entidadId) {
        registrar(usuario, accion, entidad, entidadId, null, null);
    }
}
