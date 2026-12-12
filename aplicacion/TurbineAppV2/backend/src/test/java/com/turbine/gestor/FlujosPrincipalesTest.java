package com.turbine.gestor;

import com.turbine.gestor.comun.NegocioException;
import com.turbine.gestor.dominio.*;
import com.turbine.gestor.negocio.auth.IAuth;
import com.turbine.gestor.negocio.clientes.IClientes;
import com.turbine.gestor.negocio.cobros.ICobros;
import com.turbine.gestor.negocio.facturacion.IFacturacion;
import com.turbine.gestor.negocio.facturacion.IFacturacion.DatosFactura;
import com.turbine.gestor.negocio.facturacion.IFacturacion.DatosLinea;
import com.turbine.gestor.repositorio.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.transaction.PlatformTransactionManager;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.*;

/**
 * Pruebas de los flujos que se enseñan en la demo, contra una base de datos PostgreSQL real
 * con el esquema del ER (Flyway). Cada prueba comprueba una regla de negocio de los casos de uso.
 */
@SpringBootTest(properties = {"turbine.demo.datos-de-ejemplo=false", "spring.flyway.clean-disabled=false",
        "turbine.documentos.carpeta=target/documentos-test"})
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class FlujosPrincipalesTest {

    @Autowired IFacturacion facturacion;
    @Autowired ICobros cobros;
    @Autowired IClientes clientes;
    @Autowired IAuth auth;
    @Autowired UsuarioRepo usuarios;
    @Autowired FacturaRepo facturas;
    @Autowired ConciliacionRepo conciliaciones;
    @Autowired EnvioRepo envios;
    @Autowired PlatformTransactionManager tx;
    @Autowired SolicitudRepo solicitudes;

    /** Cada ejecución empieza con la base de datos de pruebas vacía y el esquema del ER recién creado. */
    @org.springframework.boot.test.context.TestConfiguration
    static class BaseDeDatosLimpia {
        @org.springframework.context.annotation.Bean
        org.springframework.boot.autoconfigure.flyway.FlywayMigrationStrategy limpiarYMigrar() {
            return f -> { f.clean(); f.migrate(); };
        }
    }

    @AfterEach
    void salir() { SecurityContextHolder.clearContext(); }

    private void como(String email) {
        Usuario u = usuarios.findByEmailIgnoreCase(email).orElseThrow();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(u.getId(), null, List.of()));
    }

    private Factura crear(long clienteId, String precio) {
        return facturacion.crearBorrador(new DatosFactura(clienteId, null,
                List.of(new DatosLinea(null, "Servicio", BigDecimal.ONE, new BigDecimal(precio), BigDecimal.ZERO, new BigDecimal("21")))));
    }

    private <T> T enTx(java.util.function.Supplier<T> s) { return new TransactionTemplate(tx).execute(x -> s.get()); }

    @Test @Order(1)
    void cu17_emitirAsignaNumeroCorrelativoGeneraPdfYEnvia() {
        como("laura@turbine.local");
        Factura f = facturacion.confirmar(crear(1, "100.00").getId());
        assertThat(f.getNumero()).isEqualTo("F" + LocalDate.now().getYear() + "-0001");
        assertThat(f.getTotal()).isEqualByComparingTo("121.00");
        assertThat(f.getEstado()).isEqualTo(EstadoFactura.ENVIADA);
        assertThat(envios.findByFacturaIdOrderByFechaDesc(f.getId())).hasSize(1);
        Factura g = facturacion.confirmar(crear(1, "50.00").getId());
        assertThat(g.getNumero()).isEqualTo("F" + LocalDate.now().getYear() + "-0002");
    }

    @Test @Order(2)
    void cu17_datosInvalidosNoConsumenNumero() {
        como("carlos@turbine.local");
        Factura f = crear(4, "100.00");             // Café Central: cliente INCOMPLETO, sin datos fiscales
        assertThatThrownBy(() -> facturacion.confirmar(f.getId()))
                .isInstanceOf(NegocioException.class).hasMessageContaining("datos fiscales");
        como("laura@turbine.local");
        Factura g = facturacion.confirmar(crear(1, "10.00").getId());
        assertThat(g.getNumero()).endsWith("-0003");  // no hay hueco en la numeración
    }

    @Test @Order(3)
    void cu18_cu19_importeAtipicoSeRetieneYSeAplicanLosCuatroOjos() {
        como("admin@turbine.local");
        Factura f = facturacion.confirmar(crear(2, "6000.00").getId());
        assertThat(f.getEstado()).isEqualTo(EstadoFactura.PENDIENTE_APROBACION);
        Long solicitud = solicitudes.findByEstadoOrderByFechaSolicitudAsc(EstadoSolicitud.PENDIENTE).get(0).getId();
        // Marta no puede aprobar lo que ha creado ella
        assertThatThrownBy(() -> facturacion.resolver(solicitud, true, null))
                .isInstanceOf(NegocioException.class).hasMessageContaining("cuatro ojos");
        // Laura no es administradora
        como("laura@turbine.local");
        assertThatThrownBy(() -> facturacion.resolver(solicitud, true, null)).isInstanceOf(NegocioException.class);
        como("super@turbine.local");
        facturacion.resolver(solicitud, true, "Cliente grande, de acuerdo");
        como("admin@turbine.local");
        Factura emitida = facturacion.confirmar(f.getId());
        assertThat(emitida.getEstado()).isEqualTo(EstadoFactura.ENVIADA);
        assertThat(emitida.getNumero()).isNotNull();
    }

    @Test @Order(4)
    void cu28_cu30_pagoParcialEIdempotenciaDeLaPasarela() {
        como("laura@turbine.local");
        Factura f = facturacion.confirmar(crear(1, "1000.00").getId());     // total 1210
        var r1 = cobros.registrarCobro(new ICobros.DatosCobro(new BigDecimal("700"), null, OrigenCobro.PASARELA, "pi_1", f.getNumero()), null);
        var r2 = cobros.registrarCobro(new ICobros.DatosCobro(new BigDecimal("700"), null, OrigenCobro.PASARELA, "pi_1", f.getNumero()), null);
        assertThat(r1.duplicado()).isFalse();
        assertThat(r2.duplicado()).isTrue();                                   // el aviso repetido no crea otro cobro
        Factura tras = enTx(() -> facturas.findById(f.getId()).orElseThrow());
        assertThat(enTx(() -> facturacion.pendiente(facturas.findById(f.getId()).orElseThrow()))).isEqualByComparingTo("510.00");
        assertThat(tras.getEstado()).isEqualTo(EstadoFactura.ENVIADA);       // sigue pendiente: pago parcial
        cobros.registrarCobro(new ICobros.DatosCobro(new BigDecimal("510"), null, OrigenCobro.TRANSFERENCIA, "TRF-9", f.getNumero()), null);
        assertThat(enTx(() -> facturas.findById(f.getId()).orElseThrow().getEstado())).isEqualTo(EstadoFactura.PAGADA);
    }

    @Test @Order(5)
    void cu29_laBaseDeDatosImpideAplicarMasDeLoCobrado() {
        como("admin@turbine.local");
        Factura f = facturacion.confirmar(crear(3, "100.00").getId());     // 121
        var c = cobros.registrarCobro(new ICobros.DatosCobro(new BigDecimal("50"), null, OrigenCobro.TRANSFERENCIA, "TRF-SR", "sin referencia"), null);
        assertThat(c.cobro().getEstado()).isEqualTo(EstadoCobro.NO_IDENTIFICADO);
        assertThatThrownBy(() -> cobros.conciliar(c.cobro().getId(), f.getId(), new BigDecimal("80"))).isInstanceOf(NegocioException.class);
        var k = cobros.conciliar(c.cobro().getId(), f.getId(), new BigDecimal("50"));
        // Aunque la aplicación se saltara la comprobación, el disparador del ER lo impide
        assertThatThrownBy(() -> enTx(() -> {
            Conciliacion extra = new Conciliacion();
            extra.setCobro(k.getCobro()); extra.setFactura(k.getFactura());
            extra.setImporteAplicado(new BigDecimal("1")); extra.setEstado(EstadoConciliacion.VIGENTE);
            extra.setFecha(java.time.OffsetDateTime.now());
            return conciliaciones.saveAndFlush(extra);
        })).isInstanceOf(DataIntegrityViolationException.class).hasMessageContaining("supera el importe del cobro");
        // Revertir no borra
        cobros.revertir(k.getId(), "Error de imputación");
        assertThat(conciliaciones.findById(k.getId()).orElseThrow().getEstado()).isEqualTo(EstadoConciliacion.REVERTIDA);
    }

    @Test @Order(6)
    void cu22_anulacionTotalConRectificativa() {
        como("laura@turbine.local");
        Factura f = facturacion.confirmar(crear(2, "200.00").getId());
        como("admin@turbine.local");
        Factura r = facturacion.rectificar(f.getId(), new IFacturacion.DatosRectificacion("Servicio no prestado", true, null));
        assertThat(r).isInstanceOf(FacturaRectificativa.class);
        assertThat(r.getNumero()).startsWith("R");
        assertThat(r.getTotal()).isEqualByComparingTo("-242.00");
        Factura original = enTx(() -> facturas.findById(f.getId()).orElseThrow());
        assertThat(original.getEstado()).isEqualTo(EstadoFactura.ANULADA);
        assertThat(enTx(() -> facturacion.pendiente(facturas.findById(f.getId()).orElseThrow()))).isEqualByComparingTo("0");
    }

    @Test @Order(7)
    void cu16_recurrentesSinDuplicados() {
        var r1 = facturacion.generarRecurrentes(LocalDate.now(), null);
        var r2 = facturacion.generarRecurrentes(LocalDate.now(), null);
        assertThat(r1.correctas()).isEqualTo(3);
        assertThat(r2.correctas()).isZero();
        assertThat(r2.resumen()).contains("3 ya facturadas");
    }

    @Test @Order(8)
    void cu07_bajaConDeudaQuedaPendiente() {
        como("laura@turbine.local");
        Cliente c = clientes.darDeBaja(1L);       // Talleres Sol tiene facturas sin pagar
        assertThat(c.getEstado()).isEqualTo(EstadoCliente.BAJA_PENDIENTE);
    }

    @Test @Order(9)
    void cu01_cincoFallosBloqueanLaCuenta() {
        for (int i = 0; i < 5; i++) {
            assertThatThrownBy(() -> auth.iniciarSesion("carlos@turbine.local", "mal", new MockHttpServletRequest(), new MockHttpServletResponse()))
                    .isInstanceOf(NegocioException.class);
        }
        assertThat(usuarios.findByEmailIgnoreCase("carlos@turbine.local").orElseThrow().getEstado()).isEqualTo(EstadoCuenta.BLOQUEADA);
        // Aunque ahora acierte, el mensaje sigue siendo genérico
        assertThatThrownBy(() -> auth.iniciarSesion("carlos@turbine.local", "turbine123", new MockHttpServletRequest(), new MockHttpServletResponse()))
                .hasMessageContaining("incorrectos");
    }

    @Test @Order(10)
    void cu23_incobrableSoloSobreVencidasYDejaDeContarComoDeuda() {
        como("laura@turbine.local");
        Factura f = facturacion.confirmar(crear(2, "100.00").getId());
        Factura noVencida = facturacion.confirmar(crear(2, "50.00").getId());
        // la factura vence (lo haría el proceso diario de CU-27)
        enTx(() -> { Factura x = facturas.findById(f.getId()).orElseThrow(); x.setEstado(EstadoFactura.VENCIDA); return x; });
        assertThatThrownBy(() -> facturacion.declararIncobrable(f.getId(), "Concurso de acreedores"))
                .isInstanceOf(NegocioException.class).hasMessageContaining("administrador");
        como("admin@turbine.local");
        assertThatThrownBy(() -> facturacion.declararIncobrable(noVencida.getId(), "x"))
                .isInstanceOf(NegocioException.class).hasMessageContaining("vencida");
        assertThatThrownBy(() -> facturacion.declararIncobrable(f.getId(), " "))
                .isInstanceOf(NegocioException.class).hasMessageContaining("motivo");
        java.math.BigDecimal antes = enTx(() -> facturacion.deudaCliente(2L));
        facturacion.declararIncobrable(f.getId(), "Concurso de acreedores; tres recordatorios sin respuesta");
        assertThat(enTx(() -> facturas.findById(f.getId()).orElseThrow().isIncobrable())).isTrue();
        assertThat(enTx(() -> facturacion.deudaCliente(2L))).isEqualByComparingTo(antes.subtract(new BigDecimal("121.00")));
        // R4: una incobrable no recibe recordatorios
        cobros.enviarRecordatorios(true);
        assertThat(enTx(() -> envios.findByFacturaIdOrderByFechaDesc(f.getId()).stream()
                .filter(e -> e.getTipo() == TipoEnvio.RECORDATORIO).count())).isZero();
        assertThatThrownBy(() -> facturacion.declararIncobrable(f.getId(), "otra vez"))
                .isInstanceOf(NegocioException.class).hasMessageContaining("ya está");
    }
}
