package com.turbine.gestor.acceso;

import com.turbine.gestor.acceso.Dto.*;
import com.turbine.gestor.comun.NegocioException;
import com.turbine.gestor.dominio.*;
import com.turbine.gestor.negocio.auth.IAuth;
import com.turbine.gestor.negocio.clientes.IClientes;
import com.turbine.gestor.negocio.cobros.ICobros;
import com.turbine.gestor.negocio.facturacion.FacturacionService;
import com.turbine.gestor.negocio.facturacion.IFacturacion;
import com.turbine.gestor.negocio.informes.IInformes;
import com.turbine.gestor.repositorio.*;
import com.turbine.gestor.servicios.documentos.IDocumentos;
import com.turbine.gestor.infraestructura.ConfiguracionService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;

/**
 * Componente «Interfaz web» (capa de acceso): solo canaliza peticiones hacia el negocio,
 * siempre a través de sus interfaces (IAuth, IClientes, IFacturacion, ICobros, IInformes). No tiene lógica de negocio.
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class WebApi {

    private final IAuth auth;
    private final IClientes clientes;
    private final IFacturacion facturacion;
    private final ICobros cobros;
    private final IInformes informes;
    private final IDocumentos documentos;
    private final FacturacionService facturacionConsultas;
    private final Mapeador map;
    private final ConfiguracionService configuracion;
    // repositorios solo para consultas de lectura
    private final FacturaRepo facturas;
    private final CobroRepo cobrosRepo;
    private final ConciliacionRepo conciliaciones;
    private final SolicitudRepo solicitudes;
    private final IncidenciaRepo incidencias;
    private final EnvioRepo envios;
    private final NotificacionRepo notificaciones;
    private final AuditoriaRepo auditoria;
    private final EjecucionRepo ejecuciones;
    private final PeriodoRepo periodos;
    private final NivelTarifaRepo niveles;
    private final ConceptoRepo conceptos;
    private final UsuarioRepo usuarios;

    // ============================================================ Sesión (IAuth)

    public record Login(String email, String contrasena) {}

    @PostMapping("/auth/login")
    public UsuarioDto login(@RequestBody Login l, HttpServletRequest req, HttpServletResponse res) {
        return UsuarioDto.de(auth.iniciarSesion(l.email(), l.contrasena(), req, res));
    }

    @PostMapping("/auth/logout")
    public void logout(HttpServletRequest req) { auth.cerrarSesion(req); }

    @GetMapping("/auth/yo")
    public UsuarioDto yo() { return UsuarioDto.de(auth.usuarioActual()); }

    // ============================================================ Catálogos

    @GetMapping("/catalogos")
    public Map<String, Object> catalogos() {
        Configuracion c = configuracion.vigente();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("niveles", niveles.findAllByOrderByFacturacionMinimaAsc().stream()
                .map(n -> Map.of("id", n.getId(), "nombre", n.getNombre(), "cuotaMensual", n.getCuotaMensual())).toList());
        m.put("conceptos", conceptos.findAllByOrderByNombreAsc().stream()
                .map(x -> Map.of("id", x.getId(), "nombre", x.getNombre(), "precioBase", x.getPrecioBase(), "impuesto", x.getImpuesto())).toList());
        m.put("usuarios", usuarios.findAll().stream().map(UsuarioDto::de).toList());
        m.put("umbralImporteAtipico", c.getUmbralImporteAtipico());
        m.put("umbralDescuento", c.getUmbralDescuento());
        m.put("umbralRectificacion", c.getUmbralRectificacion());
        m.put("plazoPagoDias", c.getPlazoPagoDias());
        m.put("impuestos", Arrays.stream(c.getImpuestosPermitidos().split(",")).map(String::trim).toList());
        return m;
    }

    // ============================================================ Clientes (IClientes)

    @GetMapping("/clientes")
    @Transactional(readOnly = true)
    public List<ClienteResumen> listarClientes() { return clientes.listar().stream().map(map::resumen).toList(); }

    @GetMapping("/clientes/{id}")
    @Transactional(readOnly = true)
    public ClienteDetalle cliente(@PathVariable Long id) { return map.detalle(clientes.obtener(id)); }

    @PostMapping("/clientes")
    public ClienteDetalle crearCliente(@RequestBody IClientes.DatosCliente d) { return map.detalle(clientes.crear(d)); }

    @PutMapping("/clientes/{id}")
    public ClienteDetalle actualizarCliente(@PathVariable Long id, @RequestBody IClientes.DatosCliente d) {
        return map.detalle(clientes.actualizar(id, d));
    }

    @PostMapping("/clientes/{id}/contactos")
    public ContactoDto anadirContacto(@PathVariable Long id, @RequestBody IClientes.DatosContacto d) {
        return ContactoDto.de(clientes.anadirContacto(id, d));
    }

    @DeleteMapping("/clientes/{id}/contactos/{contactoId}")
    public void quitarContacto(@PathVariable Long id, @PathVariable Long contactoId) { clientes.quitarContacto(id, contactoId); }

    @PostMapping("/clientes/{id}/baja")
    public ClienteDetalle baja(@PathVariable Long id) { return map.detalle(clientes.darDeBaja(id)); }

    @PostMapping("/clientes/{id}/reactivar")
    public ClienteDetalle reactivar(@PathVariable Long id) { return map.detalle(clientes.reactivar(id)); }

    public record Contratar(Long nivelId, LocalDate fechaInicio) {}

    @PostMapping("/clientes/{id}/suscripciones")
    public SuscripcionDto contratar(@PathVariable Long id, @RequestBody Contratar c) {
        return SuscripcionDto.de(clientes.contratar(id, c.nivelId(), c.fechaInicio()));
    }

    public record CambioEstado(EstadoSuscripcion estado, String motivo) {}

    @PostMapping("/suscripciones/{id}/estado")
    public SuscripcionDto estadoSuscripcion(@PathVariable Long id, @RequestBody CambioEstado c) {
        return SuscripcionDto.de(clientes.cambiarEstadoSuscripcion(id, c.estado(), c.motivo()));
    }

    // ============================================================ Facturas (IFacturacion)

    @GetMapping("/facturas")
    @Transactional(readOnly = true)
    public List<FacturaResumen> listarFacturas(@RequestParam(required = false) String estado,
                                               @RequestParam(required = false) Long clienteId,
                                               @RequestParam(required = false) String q) {
        Usuario u = auth.usuarioActual();
        List<Factura> lista = u.esAdministrador() ? facturas.findAllByOrderByIdDesc()
                : facturas.findByClienteResponsableIdOrderByIdDesc(u.getId());
        String texto = q == null ? "" : q.trim().toLowerCase();
        return lista.stream()
                .filter(f -> estado == null || estado.isBlank() || f.getEstado().name().equals(estado))
                .filter(f -> clienteId == null || f.getCliente().getId().equals(clienteId))
                .filter(f -> texto.isEmpty() || Objects.toString(f.getNumero(), "").toLowerCase().contains(texto)
                        || f.getCliente().getNombreComercial().toLowerCase().contains(texto))
                .map(map::resumen).toList();
    }

    @GetMapping("/facturas/{id}")
    @Transactional(readOnly = true)
    public FacturaDetalle factura(@PathVariable Long id) {
        Factura f = facturacionConsultas.obtener(id);
        FacturacionService.comprobarAcceso(auth.usuarioActual(), f.getCliente());
        return map.detalle(f);
    }

    @PostMapping("/facturas")
    public FacturaDetalle crearFactura(@RequestBody IFacturacion.DatosFactura d) { return map.detalle(facturacion.crearBorrador(d)); }

    @PutMapping("/facturas/{id}")
    public FacturaDetalle actualizarFactura(@PathVariable Long id, @RequestBody IFacturacion.DatosFactura d) {
        return map.detalle(facturacion.actualizarBorrador(id, d));
    }

    @DeleteMapping("/facturas/{id}")
    public void eliminarFactura(@PathVariable Long id) { facturacion.eliminarBorrador(id); }

    @PostMapping("/facturas/{id}/confirmar")
    public FacturaDetalle confirmar(@PathVariable Long id) { return map.detalle(facturacion.confirmar(id)); }

    @PostMapping("/facturas/{id}/reenviar")
    public FacturaDetalle reenviar(@PathVariable Long id) { return map.detalle(facturacion.reenviar(id)); }

    @PostMapping("/facturas/{id}/rectificar")
    public FacturaDetalle rectificar(@PathVariable Long id, @RequestBody IFacturacion.DatosRectificacion d) {
        return map.detalle(facturacion.rectificar(id, d));
    }

    @GetMapping("/facturas/{id}/pdf")
    @Transactional(readOnly = true)
    public ResponseEntity<byte[]> pdf(@PathVariable Long id) {
        Factura f = facturacionConsultas.obtener(id);
        FacturacionService.comprobarAcceso(auth.usuarioActual(), f.getCliente());
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + f.getNumero() + ".pdf\"")
                .body(documentos.obtenerPdf(id));
    }

    public record Motivo(String motivo) {}

    @PostMapping("/facturas/{id}/incobrable")
    public FacturaDetalle incobrable(@PathVariable Long id, @RequestBody Motivo m) {
        return map.detalle(facturacion.declararIncobrable(id, m.motivo()));
    }

    public record Pausa(String motivo, LocalDate fechaRevision) {}

    @PostMapping("/facturas/{id}/pausa")
    public FacturaDetalle pausar(@PathVariable Long id, @RequestBody Pausa p) {
        Factura f = facturacionConsultas.obtener(id);
        FacturacionService.comprobarAcceso(auth.usuarioActual(), f.getCliente());
        cobros.pausar(id, null, p.motivo(), p.fechaRevision(), auth.usuarioActual());
        return map.detalle(f);
    }

    @DeleteMapping("/facturas/{id}/pausa")
    public FacturaDetalle reanudar(@PathVariable Long id) {
        Factura f = facturacionConsultas.obtener(id);
        FacturacionService.comprobarAcceso(auth.usuarioActual(), f.getCliente());
        cobros.reanudar(id, auth.usuarioActual());
        return map.detalle(f);
    }

    // ============================================================ Aprobaciones (CU-18 / CU-19)

    @GetMapping("/aprobaciones")
    @Transactional(readOnly = true)
    public Map<String, Object> aprobaciones() {
        return Map.of(
                "pendientes", solicitudes.findByEstadoOrderByFechaSolicitudAsc(EstadoSolicitud.PENDIENTE).stream().map(SolicitudDto::de).toList(),
                "recientes", solicitudes.findTop50ByOrderByFechaSolicitudDesc().stream()
                        .filter(s -> s.getEstado() != EstadoSolicitud.PENDIENTE).map(SolicitudDto::de).toList());
    }

    public record Resolucion(boolean aprobar, String motivo) {}

    @PostMapping("/aprobaciones/{id}/resolver")
    public SolicitudDto resolver(@PathVariable Long id, @RequestBody Resolucion r) {
        return SolicitudDto.de(facturacion.resolver(id, r.aprobar(), r.motivo()));
    }

    // ============================================================ Cobros (ICobros)

    @GetMapping("/cobros")
    @Transactional(readOnly = true)
    public List<CobroDto> listarCobros() {
        auth.exigirAdministrador();
        return cobrosRepo.findAllByOrderByFechaDescIdDesc().stream().map(map::cobro).toList();
    }

    @PostMapping("/cobros")
    public Map<String, Object> registrarCobro(@RequestBody ICobros.DatosCobro d) {
        auth.exigirAdministrador();
        if (d.origen() == OrigenCobro.PASARELA) throw new NegocioException("Los cobros de la pasarela llegan solos por el webhook");
        var r = cobros.registrarCobro(d, auth.usuarioActual());
        return Map.of("cobro", map.cobro(r.cobro()), "duplicado", r.duplicado(), "mensaje", r.mensaje());
    }

    public record Conciliar(Long facturaId, BigDecimal importe) {}

    @PostMapping("/cobros/{id}/conciliar")
    public CobroDto conciliar(@PathVariable Long id, @RequestBody Conciliar c) {
        cobros.conciliar(id, c.facturaId(), c.importe());
        return map.cobro(cobrosRepo.findById(id).orElseThrow());
    }

    @PostMapping("/conciliaciones/{id}/revertir")
    public ConciliacionDto revertir(@PathVariable Long id, @RequestBody Motivo m) {
        return ConciliacionDto.de(cobros.revertir(id, m.motivo()));
    }

    // ============================================================ Incidencias (CU-32)

    @GetMapping("/incidencias")
    @Transactional(readOnly = true)
    public List<IncidenciaDto> listarIncidencias() {
        Usuario u = auth.usuarioActual();
        return incidencias.findAllByOrderByFechaAperturaDesc().stream()
                .filter(i -> u.esAdministrador() || i.getCliente().getResponsable().getId().equals(u.getId()))
                .map(IncidenciaDto::de).toList();
    }

    @PostMapping("/incidencias")
    public IncidenciaDto abrirIncidencia(@RequestBody IClientes.DatosIncidencia d) { return IncidenciaDto.de(clientes.abrirIncidencia(d)); }

    public record NuevoComentario(String texto, boolean privado) {}

    @PostMapping("/incidencias/{id}/comentarios")
    public IncidenciaDto comentar(@PathVariable Long id, @RequestBody NuevoComentario c) {
        return IncidenciaDto.de(clientes.comentar(id, c.texto(), c.privado()));
    }

    @PostMapping("/incidencias/{id}/cerrar")
    public IncidenciaDto cerrarIncidencia(@PathVariable Long id) { return IncidenciaDto.de(clientes.cerrarIncidencia(id)); }

    // ============================================================ Procesos (Planificador, a mano para la demo)

    @GetMapping("/procesos")
    @Transactional(readOnly = true)
    public Map<String, Object> procesos() {
        auth.exigirAdministrador();
        return Map.of("ejecuciones", ejecuciones.findTop30ByOrderByInicioDesc().stream().map(EjecucionDto::de).toList(),
                "periodos", periodos.findAllByOrderByFechaInicioDesc().stream().map(PeriodoDto::de).toList());
    }

    public record Mes(String mes) {}

    @PostMapping("/procesos/recurrentes")
    public IFacturacion.ResultadoProceso recurrentes(@RequestBody Mes m) {
        auth.exigirAdministrador();
        return facturacion.generarRecurrentes(YearMonth.parse(m.mes()).atDay(1), null);
    }

    @PostMapping("/procesos/recordatorios")
    public ICobros.ResultadoRecordatorios recordatorios() {
        auth.exigirAdministrador();
        return cobros.enviarRecordatorios(true);
    }

    @PostMapping("/periodos/{id}/cerrar")
    public void cerrarPeriodo(@PathVariable Long id) { facturacion.cerrarPeriodo(id); }

    // ============================================================ Informes (IInformes) y consultas

    @GetMapping("/informes/dashboard")
    public IInformes.Dashboard dashboard(@RequestParam(required = false) String mes) {
        return informes.dashboard(mes == null || mes.isBlank() ? YearMonth.now() : YearMonth.parse(mes));
    }

    @GetMapping("/envios")
    @Transactional(readOnly = true)
    public List<EnvioDto> listarEnvios() {
        Usuario u = auth.usuarioActual();
        return envios.findTop100ByOrderByFechaDesc().stream()
                .filter(e -> u.esAdministrador() || (e.getFactura() != null
                        && e.getFactura().getCliente().getResponsable().getId().equals(u.getId())))
                .map(EnvioDto::de).toList();
    }

    @GetMapping("/notificaciones")
    @Transactional(readOnly = true)
    public Map<String, Object> listarNotificaciones() {
        Usuario u = auth.usuarioActual();
        return Map.of("noLeidas", notificaciones.countByUsuarioIdAndLeidaFalse(u.getId()),
                "lista", notificaciones.findTop50ByUsuarioIdOrderByFechaDesc(u.getId()).stream().map(NotificacionDto::de).toList());
    }

    @PostMapping("/notificaciones/leidas")
    @Transactional
    public void marcarLeidas() {
        Usuario u = auth.usuarioActual();
        notificaciones.findTop50ByUsuarioIdOrderByFechaDesc(u.getId()).forEach(n -> n.setLeida(true));
    }

    @PostMapping("/notificaciones/{id}/leida")
    @Transactional
    public void marcarLeida(@PathVariable Long id) {
        Usuario u = auth.usuarioActual();
        notificaciones.findById(id).filter(n -> n.getUsuario().getId().equals(u.getId())).ifPresent(n -> n.setLeida(true));
    }

    @PostMapping("/notificaciones/{id}/atendida")
    @Transactional
    public void marcarAtendida(@PathVariable Long id) {
        Usuario u = auth.usuarioActual();
        notificaciones.findById(id).filter(n -> n.getUsuario().getId().equals(u.getId()))
                .ifPresent(n -> { n.setLeida(true); n.setAtendida(true); });
    }

    @GetMapping("/auditoria")
    @Transactional(readOnly = true)
    public List<AuditoriaDto> listarAuditoria() {
        auth.exigirAdministrador();
        return auditoria.findTop200ByOrderByFechaDesc().stream().map(AuditoriaDto::de).toList();
    }
}
