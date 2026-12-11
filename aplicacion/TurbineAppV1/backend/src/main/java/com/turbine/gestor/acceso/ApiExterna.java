package com.turbine.gestor.acceso;

import com.turbine.gestor.comun.NegocioException;
import com.turbine.gestor.comun.Reloj;
import com.turbine.gestor.dominio.*;
import com.turbine.gestor.negocio.cobros.ICobros;
import com.turbine.gestor.negocio.cobros.IPagos;
import com.turbine.gestor.negocio.facturacion.IFacturacion;
import com.turbine.gestor.repositorio.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;

/**
 * Componente «API REST»: entrada para sistemas externos.
 *  - IConsultaDeuda: la consume Brain (el sistema de Turbine). Brain consume nuestra API, no al revés.
 *  - Webhook de la pasarela de pago (Stripe simulado, interfaz IPagos).
 */
@RestController
@RequiredArgsConstructor
public class ApiExterna {

    private final ICobros cobros;
    private final IFacturacion facturacion;
    private final ClienteRepo clientes;
    private final FacturaRepo facturas;
    private final CredencialApiRepo credenciales;
    private final PasswordEncoder encoder;
    private final Reloj reloj;

    // ------------------------------------------------------------ IPagos · webhook (CU-28)

    @PostMapping("/api/externos/pasarela/webhook")
    public Map<String, Object> avisoPasarela(@RequestBody IPagos.AvisoPago aviso) {
        if (aviso.idPago() == null || aviso.idPago().isBlank()) throw new NegocioException("Aviso sin identificador de pago");
        var r = cobros.registrarCobro(new ICobros.DatosCobro(aviso.importe(), reloj.hoy(), OrigenCobro.PASARELA,
                aviso.idPago(), aviso.referenciaFactura()), null);
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("recibido", true);
        m.put("duplicado", r.duplicado());
        m.put("cobroId", r.cobro().getId());
        m.put("mensaje", r.mensaje());
        return m;
    }

    // ------------------------------------------------------------ IConsultaDeuda (CU-13) · la usa Brain

    @GetMapping("/api/v1/clientes/{identificadorFiscal}/deuda")
    @Transactional
    public Map<String, Object> deuda(@RequestHeader(value = "X-API-Key", required = false) String clave,
                                     @PathVariable String identificadorFiscal) {
        autorizar(clave);
        Cliente c = clientes.findByIdentificadorFiscalIgnoreCase(identificadorFiscal)
                .orElseThrow(() -> NegocioException.noEncontrado("Cliente"));
        List<Map<String, Object>> pendientes = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;
        for (Factura f : facturas.findByClienteIdOrderByIdDesc(c.getId())) {
            BigDecimal p = facturacion.pendiente(f);
            if (p.signum() == 0) continue;
            total = total.add(p);
            pendientes.add(Map.of("numero", f.getNumero(), "pendiente", p, "vencimiento", f.getFechaVencimiento().toString(),
                    "vencida", f.getEstado() == EstadoFactura.VENCIDA));
        }
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("cliente", c.getNombreComercial());
        m.put("identificadorFiscal", c.getIdentificadorFiscal());
        m.put("estado", c.getEstado().name());
        m.put("deudaTotal", total);
        m.put("moneda", c.getMoneda());
        m.put("facturasPendientes", pendientes);
        return m;
    }

    private void autorizar(String clave) {
        if (clave == null || clave.isBlank()) throw new NegocioException(401, "Falta la cabecera X-API-Key");
        CredencialApi cred = credenciales.findByActivaTrue().stream()
                .filter(c -> encoder.matches(clave, c.getHashClave())).findFirst()
                .orElseThrow(() -> new NegocioException(401, "Credencial no válida"));
        cred.setUltimoUso(reloj.ahora());
    }
}
