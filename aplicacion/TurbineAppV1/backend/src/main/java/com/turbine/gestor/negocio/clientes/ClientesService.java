package com.turbine.gestor.negocio.clientes;

import com.turbine.gestor.auditoria.ILog;
import com.turbine.gestor.comun.NegocioException;
import com.turbine.gestor.comun.Reloj;
import com.turbine.gestor.dominio.*;
import com.turbine.gestor.negocio.auth.IAuth;
import com.turbine.gestor.negocio.cobros.ICobros;
import com.turbine.gestor.negocio.facturacion.FacturacionService;
import com.turbine.gestor.negocio.facturacion.IFacturacion;
import com.turbine.gestor.repositorio.*;
import com.turbine.gestor.servicios.notificaciones.IAlerta;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ClientesService implements IClientes {

    private final ClienteRepo clientes;
    private final ContactoRepo contactos;
    private final UsuarioRepo usuarios;
    private final SuscripcionRepo suscripciones;
    private final NivelTarifaRepo niveles;
    private final IncidenciaRepo incidencias;
    private final FacturaRepo facturas;
    private final IFacturacion facturacion;     // Clientes requiere IFacturacion (deuda antes de la baja)
    private final ICobros cobros;
    private final IAlerta alertas;
    private final ILog log;
    private final IAuth auth;
    private final Reloj reloj;

    @Override
    public List<Cliente> listar() {
        Usuario u = auth.usuarioActual();
        return u.esAdministrador() ? clientes.findAllByOrderByNombreComercialAsc()
                : clientes.findByResponsableIdOrderByNombreComercialAsc(u.getId());
    }

    @Override
    public Cliente obtener(Long id) {
        Cliente c = clientes.findById(id).orElseThrow(() -> NegocioException.noEncontrado("Cliente"));
        FacturacionService.comprobarAcceso(auth.usuarioActual(), c);
        return c;
    }

    @Override
    @Transactional
    public Cliente crear(DatosCliente d) {
        Usuario u = auth.usuarioActual();
        if (d.nombreComercial() == null || d.nombreComercial().isBlank()) throw new NegocioException("El nombre comercial es obligatorio");
        String nif = vacioANull(d.identificadorFiscal());
        if (nif != null && clientes.existsByIdentificadorFiscalIgnoreCase(nif))
            throw NegocioException.conflicto("Ya existe un cliente con el identificador fiscal " + nif);
        Cliente c = new Cliente();
        copiar(c, d);
        c.setResponsable(d.responsableId() != null && u.esAdministrador()
                ? usuarios.findById(d.responsableId()).orElseThrow(() -> NegocioException.noEncontrado("Responsable")) : u);
        c.setFechaAlta(reloj.hoy());
        c.setEstado(c.datosFiscalesCompletos() ? EstadoCliente.ACTIVO : EstadoCliente.INCOMPLETO);
        clientes.save(c);
        log.registrar(u, "ALTA_CLIENTE", "cliente", c.getId(), null, Map.of("nombre", c.getNombreComercial(), "estado", c.getEstado().name()));
        return c;
    }

    @Override
    @Transactional
    public Cliente actualizar(Long id, DatosCliente d) {
        Usuario u = auth.usuarioActual();
        Cliente c = obtener(id);
        Map<String, Object> antes = foto(c);
        String nif = vacioANull(d.identificadorFiscal());
        if (nif != null && !nif.equalsIgnoreCase(Objects.toString(c.getIdentificadorFiscal(), ""))
                && clientes.existsByIdentificadorFiscalIgnoreCase(nif))
            throw NegocioException.conflicto("Ya existe un cliente con el identificador fiscal " + nif);
        copiar(c, d);
        if (d.responsableId() != null && u.esAdministrador())
            c.setResponsable(usuarios.findById(d.responsableId()).orElseThrow(() -> NegocioException.noEncontrado("Responsable")));
        if (c.getEstado() == EstadoCliente.INCOMPLETO && c.datosFiscalesCompletos()) c.setEstado(EstadoCliente.ACTIVO);
        if (c.getEstado() == EstadoCliente.ACTIVO && !c.datosFiscalesCompletos()) c.setEstado(EstadoCliente.INCOMPLETO);
        log.registrar(u, "MODIFICAR_CLIENTE", "cliente", c.getId(), antes, foto(c));
        return c;
    }

    @Override
    @Transactional
    public Contacto anadirContacto(Long clienteId, DatosContacto d) {
        Cliente c = obtener(clienteId);
        if (d.nombre() == null || d.nombre().isBlank() || d.email() == null || !d.email().contains("@"))
            throw new NegocioException("El contacto necesita nombre y un correo válido");
        Contacto k = new Contacto();
        k.setCliente(c);
        k.setNombre(d.nombre().trim());
        k.setEmail(d.email().trim());
        k.setTelefono(vacioANull(d.telefono()));
        k.setFuncion(d.funcion() == null ? FuncionContacto.ADMINISTRACION : d.funcion());
        k.setIdioma(d.idioma() == null ? "es" : d.idioma());
        k.setActivo(d.activo() == null || d.activo());
        c.getContactos().add(k);
        contactos.save(k);
        log.registrar(auth.usuarioActual(), "ALTA_CONTACTO", "cliente", c.getId(), null, Map.of("contacto", k.getEmail()));
        return k;
    }

    @Override
    @Transactional
    public void quitarContacto(Long clienteId, Long contactoId) {
        Cliente c = obtener(clienteId);
        Contacto k = c.getContactos().stream().filter(x -> x.getId().equals(contactoId)).findFirst()
                .orElseThrow(() -> NegocioException.noEncontrado("Contacto"));
        k.setActivo(false);   // no se borra: los envíos antiguos lo referencian
        log.registrar(auth.usuarioActual(), "BAJA_CONTACTO", "cliente", c.getId(), null, Map.of("contacto", k.getEmail()));
    }

    /** CU-07d: con deuda pendiente la baja queda como BAJA_PENDIENTE y siguen los recordatorios. */
    @Override
    @Transactional
    public Cliente darDeBaja(Long id) {
        Usuario u = auth.usuarioActual();
        Cliente c = obtener(id);
        if (c.getEstado() == EstadoCliente.DADO_DE_BAJA) throw NegocioException.conflicto("El cliente ya está dado de baja");
        EstadoCliente antes = c.getEstado();
        BigDecimal deuda = facturacion.deudaCliente(c.getId());
        suscripciones.findFirstByClienteIdAndEstadoNot(c.getId(), EstadoSuscripcion.CANCELADA).ifPresent(s -> {
            s.setEstado(EstadoSuscripcion.CANCELADA);
            s.setFechaFin(reloj.hoy());
        });
        if (deuda.signum() > 0) {
            c.setEstado(EstadoCliente.BAJA_PENDIENTE);
            alertas.avisarUsuario(c.getResponsable(), "BAJA_PENDIENTE",
                    c.getNombreComercial() + " queda en baja pendiente: debe " + deuda + " €", c, null, null);
        } else {
            c.setEstado(EstadoCliente.DADO_DE_BAJA);
        }
        // Borrado lógico: no se pierden datos ni facturas
        log.registrar(u, "BAJA_CLIENTE", "cliente", c.getId(), Map.of("estado", antes.name()),
                Map.of("estado", c.getEstado().name(), "deuda", deuda));
        return c;
    }

    @Override
    @Transactional
    public Cliente reactivar(Long id) {
        Cliente c = obtener(id);
        if (c.getEstado() != EstadoCliente.DADO_DE_BAJA && c.getEstado() != EstadoCliente.BAJA_PENDIENTE)
            throw NegocioException.conflicto("El cliente no está de baja");
        EstadoCliente antes = c.getEstado();
        c.setEstado(c.datosFiscalesCompletos() ? EstadoCliente.ACTIVO : EstadoCliente.INCOMPLETO);
        log.registrar(auth.usuarioActual(), "REACTIVAR_CLIENTE", "cliente", c.getId(),
                Map.of("estado", antes.name()), Map.of("estado", c.getEstado().name()));
        return c;
    }

    @Override
    @Transactional
    public Suscripcion contratar(Long clienteId, Long nivelId, LocalDate inicio) {
        Cliente c = obtener(clienteId);
        if (c.getEstado() == EstadoCliente.DADO_DE_BAJA) throw new NegocioException("El cliente está dado de baja");
        NivelTarifa n = niveles.findById(nivelId).orElseThrow(() -> NegocioException.noEncontrado("Nivel de tarifa"));
        Optional<Suscripcion> actual = suscripciones.findFirstByClienteIdAndEstadoNot(c.getId(), EstadoSuscripcion.CANCELADA);
        if (actual.isPresent()) {        // cambio de nivel: se cancela la anterior y se guarda el histórico
            actual.get().setEstado(EstadoSuscripcion.CANCELADA);
            actual.get().setFechaFin(reloj.hoy());
            suscripciones.saveAndFlush(actual.get());
        }
        Suscripcion s = new Suscripcion();
        s.setCliente(c);
        s.setNivelTarifa(n);
        s.setFechaInicio(inicio == null ? reloj.hoy() : inicio);
        s.setEstado(s.getFechaInicio().isAfter(reloj.hoy()) ? EstadoSuscripcion.PROGRAMADA : EstadoSuscripcion.ACTIVA);
        suscripciones.save(s);
        log.registrar(auth.usuarioActual(), "CONTRATAR_SUSCRIPCION", "cliente", c.getId(), null, Map.of("nivel", n.getNombre()));
        return s;
    }

    @Override
    @Transactional
    public Suscripcion cambiarEstadoSuscripcion(Long suscripcionId, EstadoSuscripcion estado, String motivo) {
        Suscripcion s = suscripciones.findById(suscripcionId).orElseThrow(() -> NegocioException.noEncontrado("Suscripción"));
        obtener(s.getCliente().getId());
        if (s.getEstado() == EstadoSuscripcion.CANCELADA) throw NegocioException.conflicto("La suscripción ya está cancelada");
        EstadoSuscripcion antes = s.getEstado();
        s.setEstado(estado);
        if (estado == EstadoSuscripcion.PAUSADA) s.setMotivoPausa(motivo);
        if (estado == EstadoSuscripcion.ACTIVA) { s.setMotivoPausa(null); s.setFechaReactivacion(reloj.hoy()); }
        if (estado == EstadoSuscripcion.CANCELADA) s.setFechaFin(reloj.hoy());
        log.registrar(auth.usuarioActual(), "SUSCRIPCION_" + estado.name(), "suscripcion", s.getId(),
                Map.of("estado", antes.name()), Map.of("estado", estado.name()));
        return s;
    }

    // ================================================================ CU-32 · Incidencias (+ CU-33)

    @Override
    @Transactional
    public Incidencia abrirIncidencia(DatosIncidencia d) {
        Usuario u = auth.usuarioActual();
        Cliente c = obtener(d.clienteId());
        if (d.descripcion() == null || d.descripcion().isBlank()) throw new NegocioException("Describe la incidencia");
        Incidencia i = new Incidencia();
        i.setCliente(c);
        if (d.facturaId() != null) {
            Factura f = facturas.findById(d.facturaId()).orElseThrow(() -> NegocioException.noEncontrado("Factura"));
            if (!f.getCliente().getId().equals(c.getId())) throw new NegocioException("La factura no es de este cliente");
            i.setFactura(f);
        }
        i.setResponsable(c.getResponsable());
        i.setDescripcion(d.descripcion().trim());
        i.setPrioridad(d.prioridad() == null ? Prioridad.MEDIA : d.prioridad());
        i.setEstado(EstadoIncidencia.ABIERTA);
        i.setFechaApertura(reloj.ahora());
        incidencias.save(i);
        log.registrar(u, "ABRIR_INCIDENCIA", "incidencia", i.getId(), null, Map.of("cliente", c.getNombreComercial()));
        if (d.pausarRecordatorios()) {                     // «extend» CU-33: solo si afecta al cobro
            if (i.getFactura() == null) throw new NegocioException("Para pausar recordatorios la incidencia debe ir asociada a una factura");
            cobros.pausar(i.getFactura().getId(), i.getId(), "Incidencia #" + i.getId() + ": " + i.getDescripcion(), d.fechaRevision(), u);
        }
        if (!c.getResponsable().getId().equals(u.getId()))
            alertas.avisarUsuario(c.getResponsable(), "INCIDENCIA", "Nueva incidencia de " + c.getNombreComercial(), null, null, i);
        return i;
    }

    @Override
    @Transactional
    public Incidencia comentar(Long incidenciaId, String texto, boolean privado) {
        Usuario u = auth.usuarioActual();
        Incidencia i = incidencias.findById(incidenciaId).orElseThrow(() -> NegocioException.noEncontrado("Incidencia"));
        obtener(i.getCliente().getId());
        if (texto == null || texto.isBlank()) throw new NegocioException("El comentario está vacío");
        Comentario k = new Comentario();
        k.setIncidencia(i);
        k.setAutor(u);
        k.setTexto(texto.trim());
        k.setFecha(reloj.ahora());
        k.setPrivado(privado);
        i.getComentarios().add(k);
        return i;
    }

    @Override
    @Transactional
    public Incidencia cerrarIncidencia(Long incidenciaId) {
        Usuario u = auth.usuarioActual();
        Incidencia i = incidencias.findById(incidenciaId).orElseThrow(() -> NegocioException.noEncontrado("Incidencia"));
        obtener(i.getCliente().getId());
        if (i.getEstado() == EstadoIncidencia.CERRADA) throw NegocioException.conflicto("La incidencia ya está cerrada");
        i.setEstado(EstadoIncidencia.CERRADA);
        i.setFechaCierre(reloj.ahora());
        if (i.getFactura() != null) cobros.reanudar(i.getFactura().getId(), u);   // se reanudan los recordatorios
        log.registrar(u, "CERRAR_INCIDENCIA", "incidencia", i.getId());
        return i;
    }

    // ------------------------------------------------------------------

    private void copiar(Cliente c, DatosCliente d) {
        if (d.nombreComercial() != null && !d.nombreComercial().isBlank()) c.setNombreComercial(d.nombreComercial().trim());
        c.setRazonSocial(vacioANull(d.razonSocial()));
        c.setIdentificadorFiscal(vacioANull(d.identificadorFiscal()) == null ? null : d.identificadorFiscal().trim().toUpperCase());
        c.setDomicilio(vacioANull(d.domicilio()));
        c.setPais(vacioANull(d.pais()) == null ? null : d.pais().trim().toUpperCase());
        c.setRepresentanteLegal(vacioANull(d.representanteLegal()));
        c.setFacturacionAnual(d.facturacionAnual());
    }

    private static Map<String, Object> foto(Cliente c) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("nombreComercial", c.getNombreComercial());
        m.put("razonSocial", c.getRazonSocial());
        m.put("identificadorFiscal", c.getIdentificadorFiscal());
        m.put("domicilio", c.getDomicilio());
        m.put("estado", c.getEstado() == null ? null : c.getEstado().name());
        return m;
    }

    private static String vacioANull(String s) { return s == null || s.isBlank() ? null : s.trim(); }
}
