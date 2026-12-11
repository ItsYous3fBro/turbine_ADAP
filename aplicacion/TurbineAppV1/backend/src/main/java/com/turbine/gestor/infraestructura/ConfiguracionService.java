package com.turbine.gestor.infraestructura;

import com.turbine.gestor.comun.Reloj;
import com.turbine.gestor.dominio.Configuracion;
import com.turbine.gestor.repositorio.ConfiguracionRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/** Lee la configuración vigente (la de vigente_desde más reciente). */
@Service
@RequiredArgsConstructor
public class ConfiguracionService {
    private final ConfiguracionRepo repo;
    private final Reloj reloj;

    public Configuracion vigente() {
        return repo.findFirstByVigenteDesdeLessThanEqualOrderByVigenteDesdeDesc(reloj.ahora())
                .orElseThrow(() -> new IllegalStateException("No hay configuración vigente"));
    }
}
