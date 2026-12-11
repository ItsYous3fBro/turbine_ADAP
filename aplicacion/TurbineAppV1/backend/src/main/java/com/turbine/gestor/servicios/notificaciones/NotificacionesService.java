package com.turbine.gestor.servicios.notificaciones;

import com.turbine.gestor.comun.Reloj;
import com.turbine.gestor.dominio.*;
import com.turbine.gestor.externos.IEnvio;
import com.turbine.gestor.repositorio.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificacionesService implements IAlerta {

    private final NotificacionRepo notificaciones;
    private final UsuarioRepo usuarios;
    private final PlantillaRepo plantillas;
    private final EnvioRepo envios;
    private final IEnvio correo;
    private final Reloj reloj;

    private static final DateTimeFormatter F = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    @Override
    public void avisarUsuario(Usuario destinatario, String tipo, String mensaje, Cliente cliente, Factura factura, Incidencia incidencia) {
        Notificacion n = new Notificacion();
        n.setUsuario(destinatario);
        n.setTipo(tipo);
        n.setMensaje(mensaje);
        // Cada notificación se refiere a una sola cosa como máximo (CHECK num_nonnulls <= 1)
        if (factura != null) n.setFactura(factura);
        else if (incidencia != null) n.setIncidencia(incidencia);
        else if (cliente != null) n.setCliente(cliente);
        n.setFecha(reloj.ahora());
        n.setPrioridad(tipo.contains("APROBACION") || tipo.contains("REBOTE") ? "ALTA" : "MEDIA");
        notificaciones.save(n);
    }

    @Override
    public void avisarAdministradores(String tipo, String mensaje, Factura factura) {
        for (Usuario u : usuarios.findByRolIn(List.of(Rol.ADMINISTRADOR, Rol.SUPERADMINISTRADOR))) {
            if (u.getEstado() == EstadoCuenta.ACTIVA) avisarUsuario(u, tipo, mensaje, null, factura, null);
        }
    }

    @Override
    public Envio enviarFactura(Factura f, byte[] pdf) {
        List<Contacto> dest = destinatarios(f.getCliente(), FuncionContacto.ADMINISTRACION);
        PlantillaMensaje p = plantillas.findByTipoAndIdiomaAndActivaTrue("FACTURA", idioma(dest)).orElse(null);
        Map<String, String> v = variables(f, dest, null);
        String asunto = p == null ? "Factura " + f.getNumero() : rellenar(p.getAsunto(), v);
        String cuerpo = p == null ? "Adjuntamos la factura " + f.getNumero() : rellenar(p.getCuerpo(), v);
        return registrarEnvio(f, p, dest, TipoEnvio.FACTURA, asunto, cuerpo, pdf, f.getNumero() + ".pdf");
    }

    @Override
    public Envio enviarRecordatorio(Factura f, BigDecimal pendiente) {
        List<Contacto> dest = destinatarios(f.getCliente(), FuncionContacto.IMPAGOS);
        PlantillaMensaje p = plantillas.findByTipoAndIdiomaAndActivaTrue("RECORDATORIO", idioma(dest)).orElse(null);
        Map<String, String> v = variables(f, dest, pendiente);
        String asunto = p == null ? "Recordatorio de pago " + f.getNumero() : rellenar(p.getAsunto(), v);
        String cuerpo = p == null ? "Pendiente: " + pendiente : rellenar(p.getCuerpo(), v);
        return registrarEnvio(f, p, dest, TipoEnvio.RECORDATORIO, asunto, cuerpo, null, null);
    }

    // ------------------------------------------------------------------

    private Envio registrarEnvio(Factura f, PlantillaMensaje p, List<Contacto> dest, TipoEnvio tipo,
                                 String asunto, String cuerpo, byte[] adjunto, String nombreAdjunto) {
        Envio e = new Envio();
        e.setFactura(f);
        e.setPlantilla(p);
        e.setContacto(dest.isEmpty() ? null : dest.get(0));
        e.setFecha(reloj.ahora());
        e.setTipo(tipo);
        e.setCanal("EMAIL");
        // Los destinatarios y el contenido se guardan como texto para conservar el historial (FR6, NFR6)
        String para = dest.stream().map(Contacto::getEmail).collect(Collectors.joining(", "));
        e.setDestinatarios(para.isBlank() ? "(sin contacto)" : para);
        e.setContenidoEnviado("Asunto: " + asunto + "\n\n" + cuerpo + (nombreAdjunto == null ? "" : "\n\n[Adjunto: " + nombreAdjunto + "]"));
        try {
            if (para.isBlank()) throw new IllegalArgumentException("El cliente no tiene ningún contacto activo con correo");
            e.setIdProveedor(correo.enviarCorreo(para, asunto, cuerpo, adjunto, nombreAdjunto));
            e.setResultado("ENTREGADO");
        } catch (RuntimeException ex) {
            // CU-26: rebote o fallo de envío → se registra y se avisa al responsable
            e.setResultado("FALLIDO: " + ex.getMessage());
            avisarUsuario(f.getCliente().getResponsable(), "REBOTE_ENVIO",
                    "No se pudo enviar " + (tipo == TipoEnvio.FACTURA ? "la factura " : "el recordatorio de ") + f.getNumero()
                            + ": " + ex.getMessage(), null, f, null);
        }
        return envios.save(e);
    }

    private List<Contacto> destinatarios(Cliente c, FuncionContacto preferida) {
        List<Contacto> activos = c.getContactos().stream()
                .filter(Contacto::isActivo).filter(x -> x.getEmail() != null && !x.getEmail().isBlank()).toList();
        List<Contacto> pref = activos.stream().filter(x -> x.getFuncion() == preferida).toList();
        if (!pref.isEmpty()) return pref;
        List<Contacto> admin = activos.stream().filter(x -> x.getFuncion() == FuncionContacto.ADMINISTRACION).toList();
        return admin.isEmpty() ? activos : admin;
    }

    private String idioma(List<Contacto> dest) { return dest.isEmpty() ? "es" : dest.get(0).getIdioma(); }

    private Map<String, String> variables(Factura f, List<Contacto> dest, BigDecimal pendiente) {
        NumberFormat n = NumberFormat.getNumberInstance(new Locale("es", "ES"));
        n.setMinimumFractionDigits(2);
        Map<String, String> v = new HashMap<>();
        v.put("contacto", dest.isEmpty() ? "" : dest.get(0).getNombre());
        v.put("numero", f.getNumero());
        v.put("total", n.format(f.getTotal()));
        v.put("moneda", f.getMoneda());
        v.put("vencimiento", f.getFechaVencimiento() == null ? "-" : f.getFechaVencimiento().format(F));
        v.put("pendiente", pendiente == null ? "" : n.format(pendiente));
        return v;
    }

    private static String rellenar(String plantilla, Map<String, String> v) {
        String r = plantilla.replace("\\n", "\n");
        for (var e : v.entrySet()) r = r.replace("{" + e.getKey() + "}", e.getValue());
        return r;
    }
}
