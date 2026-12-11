package com.turbine.gestor.negocio.clientes;

import com.turbine.gestor.dominio.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** Interfaz ofrecida por Clientes y suscripciones (la requieren la web y la API). */
public interface IClientes {
    record DatosCliente(String nombreComercial, String razonSocial, String identificadorFiscal, String domicilio,
                        String pais, String representanteLegal, BigDecimal facturacionAnual, Long responsableId) {}
    record DatosContacto(String nombre, String email, String telefono, FuncionContacto funcion, String idioma, Boolean activo) {}
    record DatosIncidencia(Long clienteId, Long facturaId, String descripcion, Prioridad prioridad,
                           boolean pausarRecordatorios, LocalDate fechaRevision) {}

    List<Cliente> listar();
    Cliente obtener(Long id);
    Cliente crear(DatosCliente d);                     // CU-07a
    Cliente actualizar(Long id, DatosCliente d);       // CU-07b
    Contacto anadirContacto(Long clienteId, DatosContacto d);
    void quitarContacto(Long clienteId, Long contactoId);
    Cliente darDeBaja(Long id);                        // CU-07d
    Cliente reactivar(Long id);                        // CU-07c
    Suscripcion contratar(Long clienteId, Long nivelId, LocalDate inicio);   // CU-09
    Suscripcion cambiarEstadoSuscripcion(Long suscripcionId, EstadoSuscripcion estado, String motivo);
    Incidencia abrirIncidencia(DatosIncidencia d);     // CU-32 (+ CU-33)
    Incidencia comentar(Long incidenciaId, String texto, boolean privado);
    Incidencia cerrarIncidencia(Long incidenciaId);
}
