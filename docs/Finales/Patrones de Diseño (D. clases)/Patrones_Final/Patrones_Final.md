# Patrones de diseño · Gestor de facturas Turbine · Versión final

**Grupo:** Ramón Llull · 3.º B · **Entrega 3:** documento de patrones de diseño y nuevo diagrama de clases
**Versión:** final (Patrones_Yousef_v2, la versión de Miguel y PatronDiseño_Gonzalo v2)
**Base:** diagrama de clases final, diagrama de componentes, diagrama Entidad-Relación y casos de uso v8

---

## 1. Resumen

La guía pide un mínimo de 4 patrones integrados en el diagrama de clases y justificados. Aplicamos **10**:

- 5 de comportamiento (los vistos en la sesión 3.3);
- 3 estructurales;
- 2 creacionales.

Cada patrón resuelve un problema que ya existía en el diseño de la entrega 2 o en el código de la demo, y se engancha a clases que ya teníamos.

| # | Patrón | Tipo | Problema que resuelve | Dónde se aplica | Casos de uso |
|---|---|---|---|---|---|
| 1 | **State** | Comportamiento | Factura (10 estados, R4) y suscripción (4 estados) cambian de comportamiento según su estado | `EstadoDeFactura` y `EstadoDeSuscripcion` con sus estados concretos | CU-07, CU-09, CU-10, CU-15 a CU-30, CU-36 |
| 2 | **Observer** | Comportamiento | Avisos, auditoría y reglas transversales (R2, R3, R6) repetidos en cada caso de uso | `PublicadorEventos`, `ObservadorEventos` y 5 observadores | R2, R3, R6 · todos |
| 3 | **Command** | Comportamiento | Operaciones sensibles retenidas hasta su aprobación; acciones masivas | `ComandoOperacion` (7 comandos), `SolicitudAprobacion` y `AccionMasiva` | CU-11, CU-12, CU-18, CU-19, CU-22, CU-35 |
| 4 | **Strategy** | Comportamiento | Varias formas de calcular la cuota; varios formatos de exportación | `EstrategiaCuota` (3) y `FormatoExportacion` (3) | CU-09, CU-10, CU-16, CU-39, CU-40 |
| 5 | **Template Method** | Comportamiento | Procesos del Planificador e importaciones CSV con el mismo esqueleto | `ProcesoProgramado` (4 procesos) e `ImportadorCSV` (2 importadores) | CU-08, CU-16, CU-27, CU-36, CU-40 |
| 6 | **Adapter** | Estructural | APIs externas que no controlamos (Stripe, bancos, correo, Microsoft) | 4 interfaces y 5 adaptadores | CU-01, CU-10, CU-20, CU-28, CU-29 |
| 7 | **Factory Method** | Creacional | Cuatro formas de crear una factura y dos tipos de token | `CreadorFactura` (4) y `FabricaToken` (2) | CU-02, CU-03, CU-10, CU-15, CU-16, CU-22 |
| 8 | **Singleton** | Creacional | Todos los componentes deben leer la misma configuración vigente | `ProveedorConfiguracion` | CU-42 y todos los que usan umbrales y plazos |
| 9 | **Facade** | Estructural | Emitir y cobrar exige coordinar muchas clases en una sola transacción | `FachadaFacturacion` y `FachadaCobros` | CU-17, CU-22, CU-24, CU-29, CU-30 |
| 10 | **Proxy** | Estructural | El PDF de la factura solo se entrega con sesión, permiso o enlace vigente | `ProxyDocumentoFactura`, `IAccesoDocumento` y `ControlAccesoRBAC` | CU-13, CU-14, CU-25 |

**Criterios de selección.** Un patrón entra solo si cumple las cuatro condiciones:

1. Resuelve un problema real de nuestro modelo.
2. Se apoya en clases que ya existen en el diagrama de la entrega 2.
3. Es coherente con los diagramas de componentes, de secuencia y Entidad-Relación.
4. Elimina un *code smell* de la demo (sesión 4.1) o materializa una decisión del diagrama de componentes.

**Convención de los diagramas.**

- Naranja: clase nueva del patrón.
- Azul: clase del modelo de la entrega 2.
- Gris («ref»): clase definida en otro diagrama.
- El estereotipo («Context», «State», «Facade»…) indica el rol de la clase con los nombres del GoF.

---

## 2. Qué aporta la fusión

Se parte de Patrones_Yousef_v3, que tenía la estructura más completa (8 patrones, roles, máquina de estados, secuencias y trazabilidad). A esa base se incorporan las aportaciones de Miguel y de Gonzalo que la mejoran.

### 2.1 Incorporado de la versión de Miguel

| Aportación | Por qué mejora el diseño | Patrón |
|---|---|---|
| `ResolutorEstadoFactura` | Resuelve el «cómo»: al cargar una factura, convierte el enumerado guardado en la base de datos en el objeto estado | State |
| Regla: la original solo pasa a *rectificada* o *anulada* cuando su rectificativa se emite | Evita dejar una factura anulada sin documento que lo respalde (CU-22) | State, Command |
| Observador de correo interno (`NotificadorCorreoInterno`) | Separa el aviso en la bandeja del aviso por correo; el correo sale por `IEnvio` (DD6) | Observer |
| Acción masiva con confirmación y resultado por elemento (`ResultadoAccionMasiva`) | CU-35 exige confirmar antes de ejecutar y un resumen con los motivos de cada fallo | Command |
| Comando de priorizar incidencias (`ComandoPriorizarIncidencia`) | Las acciones masivas también se aplican a incidencias, no solo a facturas | Command |
| **Importación CSV** como segundo Template Method (`ImportadorCSV`) | Clientes e histórico de facturas siguen el mismo flujo: mapeo, previsualización y confirmación (CU-08) | Template Method |
| Adaptador para extractos de otros bancos (`AdaptadorExtractoBancario`) | El sistema no queda atado a Revolut | Adapter |
| Repositorio de versiones de configuración (`RepositorioConfiguracion`) | Separa el acceso único (Singleton) del almacenamiento versionado (FR27) | Singleton |
| Control de duplicados al crear la factura recurrente | Una suscripción no se factura dos veces en el mismo periodo (CU-16) | Factory Method |

### 2.2 Incorporado de la versión de Gonzalo

| Aportación | Por qué mejora el diseño | Patrón |
|---|---|---|
| **Facade** (`FachadaFacturacion`, `FachadaCobros`) | Concentra en una transacción los pasos de emitir y de cobrar (NFR7). En clases, son las interfaces `IFacturacion` e `ICobros` del diagrama de componentes | Facade (nuevo) |
| **Proxy de protección** sobre el PDF de la factura | Comprueba sesión, permisos o enlace temporal antes de entregar el documento (FR17, NFR4, NFR5) | Proxy (nuevo) |
| State también en `Suscripcion` (4 estados) | La suscripción tiene sus propias transiciones (activar, pausar, reactivar, cancelar); solo una activa se factura | State |
| Fábrica de tokens (`FabricaToken`) | Invitación y enlace de recuperación comparten la creación segura (solo se guarda el hash) y cambian la caducidad | Factory Method |
| Exportación en paquete ZIP para la gestoría | Cubre el envío periódico de FR25 (CU-40) con una estrategia más | Strategy |
| Requisitos concretos en la trazabilidad (FR1, FR2, FR17, FR25, FR26, NFR4, NFR5, NFR7, NFR11…) | La matriz final enlaza cada patrón con más requisitos | Todos |

### 2.3 Lo que no se incorpora y por qué

| Propuesta | Decisión | Motivo |
|---|---|---|
| Enumerado `EventoFactura` con una única operación de transición (Miguel) | No se incorpora | Con una operación por transición (`emitir`, `aprobar`…), el diagrama muestra qué admite cada estado; con un evento genérico eso queda oculto en el código |
| Clases de servicio (`ServicioCobros`, `ServicioEnvios`) como clientes de los patrones (Miguel) | Sustituidas por las fachadas | Las fachadas son esos servicios con un rol GoF claro y enlazados a las interfaces de componentes |
| Una sola interfaz `IPagos.normalizar()` para Stripe y bancos (Miguel) | Se mantiene la separación en `IPagos` e `IMovimientosBancarios` | La pasarela cobra y verifica avisos; el extracto solo se lee. Coinciden Yousef y Gonzalo (segregación de interfaces) |
| `ProxyAutorizacionRBAC` como proxy (Gonzalo) | Se mantiene, con el nombre `ControlAccesoRBAC` | No comparte interfaz con un objeto real, así que no es un Proxy del GoF. Es el servicio de autorización que usa el proxy (y el resto de componentes, R1) |
| Interfaz `IEstadoSuscripcion` (Gonzalo) | Pasa a ser la clase abstracta `EstadoDeSuscripcion` | Mismo esquema que `EstadoDeFactura`: por defecto rechaza la operación y cada estado redefine solo sus transiciones |

### 2.4 Equivalencia de nombres

Para que cada uno reconozca su versión en el documento final:

| Versión de Miguel | Versión de Gonzalo | Nombre final |
|---|---|---|
| `EstadoFacturaOperativo`, `FacturaBorrador`… | `EstadoDeFactura`, `EstadoBorrador`… | `EstadoDeFactura`, `EstadoBorrador`… |
| — | `IEstadoSuscripcion` | `EstadoDeSuscripcion` |
| `PublicadorAlertas`, `ObservadorAlerta`, `EventoAlerta` | `PublicadorEventos`, `ObservadorEventos`, `EventoNegocio` | `PublicadorEventos`, `ObservadorEventos`, `EventoNegocio` |
| `ObservadorBandeja`, `ObservadorCorreoInterno` | `NotificadorInterno` | `NotificadorInterno`, `NotificadorCorreoInterno` |
| `ComandoAccion`, `ReenviarFacturaCommand`, `PriorizarIncidenciaCommand` | `ComandoOperacion`… | `ComandoOperacion`, `ComandoReenviarFactura`, `ComandoPriorizarIncidencia` |
| `EjecutorAccionMasiva` + `AccionMasivaPreparada` | `AccionMasiva` | `AccionMasiva` (con `confirmar()`) |
| `FormateadorInforme`, `FormateadorCSV`, `FormateadorPDF` | `FormatoExportacion`… | `FormatoExportacion`, `ExportacionCSV`, `ExportacionPDF`, `ExportacionPaqueteZIP` |
| `AdaptadorRevolut`, `PasarelaStripe` | `AdaptadorExtractoRevolut`, `StripeWebhookAPI` | `AdaptadorExtractoRevolut`, `StripeWebhookAPI` |
| `CreadorFacturaRectificativa` | `CreadorRectificativa` | `CreadorRectificativa` |
| `GestorConfiguracion` | `ProveedorConfiguracion` | `ProveedorConfiguracion` |
| — | `ControladorWeb` | componente `WebApi` (capa de acceso) |

---

## 3. State · estados de la factura y de la suscripción

**Tipo:** comportamiento. **Intención:** permitir que un objeto altere su comportamiento cuando cambia su estado interno, de modo que parezca que cambia de clase.

**Problema.** La factura pasa por 10 estados (R4):

- camino principal: *borrador → pendiente de aprobación → aprobada → emitida → enviada / no notificada → vencida → pagada*;
- estados finales: *rectificada* y *anulada*.

Qué se puede hacer depende del estado:

- un borrador se modifica;
- una factura emitida nunca se modifica (FR15);
- solo las vencidas reciben recordatorios;
- una anulada no admite cobros.

Sin el patrón, cada operación necesita un `switch` sobre el estado, repetido en varios servicios (*code smell* **Switch Statements**). Con la suscripción pasa lo mismo: *programada → activa ⇄ pausada → cancelada*, y solo una activa se factura.

**Solución.**

| Rol | Factura | Suscripción |
|---|---|---|
| Context | `Factura` (`estadoActual : EstadoDeFactura`) | `Suscripcion` (`estadoActual : EstadoDeSuscripcion`) |
| State | `EstadoDeFactura` (abstracta) | `EstadoDeSuscripcion` (abstracta) |
| ConcreteState | `EstadoBorrador`, `EstadoPendienteAprobacion`, `EstadoAprobada`, `EstadoEmitida`, `EstadoEnviada`, `EstadoNoNotificada`, `EstadoVencida`, `EstadoPagada`, `EstadoRectificada`, `EstadoAnulada` | `EstadoProgramada`, `EstadoActiva`, `EstadoPausada`, `EstadoCancelada` |

**Cómo se aplica.**

- **Delegación.** `Factura` pasa cada operación a su estado: `emitir(numero)` llama a `estadoActual.emitir(this)`.
- **Clase abstracta.** Implementa todas las operaciones lanzando «operación no permitida en el estado X».
- **Estados concretos.** Cada uno redefine solo sus transiciones y llama a `cambiarEstado(nuevo)`.
- **Persistencia.** El enumerado `EstadoFactura` se sigue guardando en la base de datos. Al cargar la factura, `ResolutorEstadoFactura.resolver(estado)` devuelve el objeto estado correspondiente.
- **Una instancia por estado.** Los estados no tienen atributos, así que basta una de cada uno, compartida por todas las facturas.

**Transiciones de la factura** (diagrama *Patron_1b_MaquinaEstados*):

| Estado (clase) | Operaciones que redefine | Pasa a |
|---|---|---|
| `EstadoBorrador` | `modificar` · `retener` (CU-18) · `emitir` (CU-17) | Borrador · Pendiente de aprobación · Emitida |
| `EstadoPendienteAprobacion` | `aprobar` · `rechazar` (CU-19) | Aprobada · Borrador |
| `EstadoAprobada` | `emitir` (CU-17) | Emitida |
| `EstadoEmitida` | `marcarEnviada` (CU-20) · `marcarNoNotificada` (CU-26) | Enviada · No notificada |
| `EstadoEnviada` | `marcarVencida` (CU-27) · `registrarPago` (CU-30) · `rectificar` · `anular` (CU-22) | Vencida · Pagada · Rectificada · Anulada |
| `EstadoNoNotificada` | `marcarEnviada` (reenvío con éxito, CU-21) · `marcarVencida` · `registrarPago` | Enviada · Vencida · Pagada |
| `EstadoVencida` | `registrarPago` · `rectificar` · `anular`; `admiteRecordatorios()` devuelve `true` | Pagada · Rectificada · Anulada |
| `EstadoPagada` | `revertirPago` (CU-29 1b) · `rectificar` · `anular` | Vencida o Enviada (según la fecha) · Rectificada · Anulada |
| `EstadoRectificada` | `registrarPago` del importe corregido | Pagada |
| `EstadoAnulada` | ninguna (estado final) | — |

Reglas que acompañan a la tabla:

- `registrarPago` solo cambia de estado si se cubre el total (`importePendiente() = 0`). Un pago parcial deja la factura donde estaba (CU-30).
- `rectificar` y `anular` sobre la original se aplican cuando su rectificativa se emite (CU-22, desde `ComandoEmitirRectificativa`).
- *Incobrable* y *migrada* son marcas, no estados.

**Transiciones de la suscripción** (diagrama *Patron_1c_StateSuscripcion*):

| Estado (clase) | Operaciones que redefine | Pasa a |
|---|---|---|
| `EstadoProgramada` | `activar` (CU-10) · `cancelar` | Activa · Cancelada |
| `EstadoActiva` | `pausar` (CU-09) · `cancelar` (baja, CU-07); `admiteFacturacion()` devuelve `true` | Pausada · Cancelada |
| `EstadoPausada` | `reactivar` (CU-09, CU-36) · `cancelar` | Activa · Cancelada |
| `EstadoCancelada` | ninguna (estado final) | — |

**Ejemplo.** Un administrador intenta modificar la factura F-2026-0042, ya enviada.

1. `Factura.modificar()` llama a `EstadoEnviada.modificar()`.
2. `EstadoEnviada` no redefine esa operación, así que se ejecuta la heredada.
3. La heredada lanza «operación no permitida en el estado ENVIADA».

FR15 se cumple sin ningún `if`.

**Justificación.** R4 es literalmente una máquina de estados, el caso típico del patrón según el material de clase. Las transiciones ilegales dejan de ser posibles por construcción.

**Consecuencias.**

- \+ Desaparecen los condicionales y cada regla queda en su estado.
- \+ FR15 se cumple por diseño.
- − Hay más clases (14), aunque muy pequeñas.

**Coherencia.**

- Base de datos: sin cambios; `factura.estado` y `suscripcion.estado` siguen siendo `VARCHAR` con `CHECK`.
- CU-16 usa `admiteFacturacion()` al seleccionar las suscripciones.

---

## 4. Observer · eventos de negocio

**Tipo:** comportamiento. **Intención:** definir una dependencia uno a muchos, de modo que, cuando un objeto cambia de estado, todos sus dependientes sean notificados automáticamente.

**Problema.** Tres reglas transversales afectan a casi todos los casos de uso:

- **R2:** notificar al responsable, al delegado o a los administradores.
- **R3:** auditar toda acción económica, de clientes o de permisos (FR26).
- **R6:** avisar cuando la deuda de un cliente en baja pendiente llega a 0.

Llamar a mano a «notificar» y «auditar» en cada caso de uso es el *code smell* **Shotgun Surgery**, y la demo lo tiene: `alertas.avisar…()` y `log.registrar()` aparecen en cada operación.

**Solución.**

| Rol | Clase |
|---|---|
| Subject | `PublicadorEventos` (`suscribir`, `desuscribir`, `publicar`) |
| Observer | `ObservadorEventos` (`interesadoEn(tipo)`, `actualizar(evento)`) |
| ConcreteObserver | `NotificadorInterno` (R2, aviso en la bandeja), `NotificadorCorreoInterno` (R2, aviso por correo a través de `IEnvio`), `RegistradorAuditoria` (R3), `GestorRecordatorios` (cierra pausas y detiene recordatorios al pagarse una factura), `ControlBajaPendiente` (R6) |
| Datos | `EventoNegocio` y el enumerado `TipoEvento` (vista 4) |

**Cómo se aplica.**

- `Factura`, `Cobro`, `Incidencia` y las fachadas publican un evento (`FACTURA_EMITIDA`, `COBRO_REGISTRADO`…) sin saber quién lo escucha.
- Cada observador interesado en ese tipo de evento hace su trabajo.
- Añadir un aviso nuevo es añadir un observador.

**Ejemplo.** Un cliente en baja pendiente paga su última factura.

1. Se publica `COBRO_REGISTRADO`.
2. `RegistradorAuditoria` lo anota.
3. `GestorRecordatorios` cierra la pausa de recordatorios.
4. `ControlBajaPendiente` ve que la deuda es 0 y publica el aviso.
5. `NotificadorInterno` y `NotificadorCorreoInterno` lo hacen llegar a los administradores.

Nada de esto aparece en el código de CU-30.

**Justificación.** Materializa dos decisiones del diagrama de componentes:

- **DD4:** la auditoría es transversal y observa el dominio.
- **DD6:** Notificaciones es el único punto de salida de los avisos.

El dominio no depende de Auditoría ni de Notificaciones (inversión de dependencias).

**Consecuencias.**

- \+ Bajo acoplamiento y fácil de ampliar.
- − El orden de los observadores no está garantizado.
- − La auditoría se ejecuta dentro de la misma transacción para que también quede registrado un fallo (E2).

---

## 5. Command · operaciones retenidas y acciones masivas

**Tipo:** comportamiento. **Intención:** encapsular una solicitud como un objeto, para poder almacenarla, ejecutarla de forma diferida o deshacerla.

**Problema.**

- Una operación sensible no puede ejecutarse hasta que **otro** administrador la apruebe (CU-18, CU-19, FR16). Son operaciones sensibles una factura atípica, un descuento alto, una rectificación, una excepción comercial o un cambio de nivel.
- Las acciones masivas (CU-35) aplican la misma operación a muchos elementos con las mismas comprobaciones que la individual (P8).

**Solución.**

| Rol | Clase |
|---|---|
| Command | `ComandoOperacion` (`ejecutar()`, `descripcion()`, `importe()`) |
| ConcreteCommand | `ComandoEmitirFactura`, `ComandoEmitirRectificativa`, `ComandoAplicarExcepcion`, `ComandoCambiarNivel`, `ComandoReenviarFactura`, `ComandoExportarFactura`, `ComandoPriorizarIncidencia` |
| Invoker | `SolicitudAprobacion` (operación retenida) y `AccionMasiva` (CU-35, devuelve `ResultadoAccionMasiva`) |
| Receiver | `Factura`, `FacturaRectificativa`, `ExcepcionComercial`, `PropuestaCambioNivel` (las que implementan `Aprobable`) e `Incidencia` |

**Cómo se aplica.**

- **Retener.** La operación retenida se guarda como comando en una `SolicitudAprobacion`.
- **Aprobar.** `aprobar(aprobador)` comprueba los cuatro ojos y llama a `comando.ejecutar()`.
- **Rechazar.** `rechazar()` descarta el comando sin efectos.
- **Emitir.** Los comandos que emiten no repiten la lógica: delegan en `FachadaFacturacion` (§11).
- **Acción masiva.** `AccionMasiva` reúne un comando por elemento y exige `confirmar(actor)`. Después ejecuta los comandos uno a uno; si uno falla, anota el motivo y sigue con el resto.

**Ejemplo.** Ana crea una factura de 12 000 €, por encima del umbral.

1. CU-18 la retiene y guarda `ComandoEmitirFactura` en una solicitud.
2. Luis la aprueba en CU-19 y se ejecuta el comando.
3. Si Ana intentara aprobarla, `aprobar` lo impediría (cuatro ojos).

Lo recorre *Secuencia_Patrones_CU19*.

**Justificación.** La «acción diferida» es una aplicación del patrón citada en clase. Completa `Aprobable`: `Aprobable` dice *qué* se aprueba y el comando dice *qué se hará* al aprobarlo.

**Consecuencias.**

- \+ El mismo mecanismo sirve para la bandeja de aprobación y para las acciones masivas.
- − El comando no se guarda en la base de datos: se reconstruye desde el arco de `solicitud_aprobacion`, así que el ER no cambia.

---

## 6. Strategy · cálculo de la cuota y formato de exportación

**Tipo:** comportamiento. **Intención:** definir una familia de algoritmos, encapsular cada uno y hacerlos intercambiables.

**Problema.** La cuota se calcula de tres formas:

- mes completo (CU-16);
- prorrateo por días, **solo** en un alta a mitad de mes (CU-10, P4);
- con una excepción comercial aprobada (FR10), que se combina con cualquiera de las dos anteriores.

En la entrega 2 había dos métodos sueltos y la excepción se aplicaba fuera. Las exportaciones tienen el mismo problema: CSV o PDF (CU-39) y un paquete ZIP para la gestoría (FR25, CU-40).

**Solución.**

| Rol | Clase |
|---|---|
| Context | `Suscripcion` (`importeDelPeriodo(desde, hasta)` sustituye a los dos métodos) · `Exportacion` (`generar(datos) : Archivo`) |
| Strategy | `EstrategiaCuota` · `FormatoExportacion` |
| ConcreteStrategy | `CuotaMensualCompleta`, `CuotaProrrateada`, `CuotaConExcepcion` · `ExportacionCSV`, `ExportacionPDF`, `ExportacionPaqueteZIP` |

**Cómo se aplica.**

- `importeDelPeriodo()` elige la estrategia y delega en ella.
- `CuotaConExcepcion` envuelve otra estrategia (la base) y aplica el ajuste.
- `Exportacion` no sabe cómo se genera cada formato.

**Ejemplo.** Un cliente del nivel Pro (149 €/mes) tiene una excepción del 10 %.

- En CU-16: 149 € − 10 % = **134,10 €**.
- Con un alta el 16/11 (CU-10): 149 € × 15/30 = 74,50 €; con la excepción, **67,05 €**.

El redondeo al céntimo se hace una sola vez, en la estrategia (NFR9).

**Consecuencias.**

- \+ Cada regla de cálculo se prueba por separado.
- \+ Un formato nuevo es una clase nueva.
- − La elección de estrategia queda en un único punto (`importeDelPeriodo`).

---

## 7. Template Method · procesos programados e importación CSV

**Tipo:** comportamiento. **Intención:** definir el esqueleto de un algoritmo y dejar que las subclases redefinan ciertos pasos.

**Problema 1: procesos del Planificador.** Facturación recurrente (CU-16), recordatorios (CU-27), vencimientos (CU-36) e informes programados (CU-40) siguen todos el mismo esqueleto:

1. Registrar el inicio de la ejecución.
2. Seleccionar los elementos.
3. Procesar cada uno **en su propia transacción**, de modo que un fallo no detenga al resto (E2, NFR11).
4. Registrar el fin.

En la demo el bucle está copiado (*code smell* **Duplicated Code**).

**Problema 2: importación CSV** (CU-08). Clientes e histórico de facturas siguen el mismo flujo:

1. Proponer el mapeo de columnas.
2. Previsualizar las filas válidas y las erróneas, incluidos los duplicados por identificador fiscal (FR7).
3. Confirmar y guardar solo las válidas.
4. Registrar la importación con su informe de errores.

**Solución.**

| Rol | Procesos | Importación |
|---|---|---|
| AbstractClass | `ProcesoProgramado`: plantilla `ejecutar()`; pasos `seleccionarElementos()` y `procesarElemento()`; ganchos `alFallarElemento()` y `alFinalizar()` | `ImportadorCSV`: plantillas `previsualizar()` y `confirmar()`; pasos `columnasEsperadas()`, `validarFila()` y `guardarFila()` |
| ConcreteClass | `FacturacionRecurrente`, `EnvioRecordatorios`, `AplicacionVencimientos`, `EnvioInformesProgramados` | `ImportadorClientesCSV`, `ImportadorHistoricoFacturasCSV` |

**Ejemplo.**

- **Facturación del día 1.** `FacturacionRecurrente.ejecutar()` recorre las suscripciones con `admiteFacturacion()`. Si un cliente tiene los datos fiscales incompletos, `alFallarElemento()` lo anota y el bucle sigue. Al final, `alFinalizar()` marca el periodo como incompleto (*Secuencia_Patrones_CU16*).
- **Histórico de facturas.** El importador marca las facturas como *migradas*: conservan su número y no generan cobros ni recordatorios (CU-08 1a, FR8).

**Consecuencias.**

- \+ Un proceso o un importador nuevo solo implementa sus pasos.
- \+ El comportamiento ante fallos es uniforme.
- − La herencia ata las subclases a la clase base. Es aceptable porque todas son variantes del mismo proceso.

---

## 8. Adapter · sistemas externos

**Tipo:** estructural. **Intención:** convertir la interfaz de una clase en otra que espera el cliente.

**Problema.** El sistema depende de APIs que no controlamos:

- Stripe: cobros y avisos firmados;
- extractos de Revolut y de otros bancos (CSV);
- correo SMTP;
- Microsoft Entra ID.

DD8 y FR28 exigen que un cambio de proveedor no afecte al dominio.

**Solución.**

| Rol | Clase |
|---|---|
| Target | `IPagos` (`solicitarCobro`, `verificarAviso`), `IMovimientosBancarios` (`leerExtracto`), `IEnvio` (`enviarCorreo`), `IIdentidad` (`autenticar`) |
| Adapter | `AdaptadorStripe`, `AdaptadorExtractoRevolut`, `AdaptadorExtractoBancario`, `AdaptadorCorreo`, `AdaptadorMicrosoft` |
| Adaptee (externos) | `StripeWebhookAPI`, `FormatoCSVRevolut`, `FormatoExtractoBancario`, `ServidorCorreoSMTP`, `MicrosoftEntraID` |

**Cómo se aplica.**

- `AdaptadorStripe.solicitarCobro()` crea el cobro en la pasarela (CU-10, paso 4).
- `verificarAviso()` comprueba la firma y traduce el aviso a nuestro `AvisoPago` (CU-28).
- Los adaptadores de extractos convierten cada fila en un `MovimientoBancario` (CU-29).

**Dos interfaces de pagos.** La interfaz `IPagos` del diagrama de componentes se separa en clases en `IPagos` e `IMovimientosBancarios` (segregación de interfaces). Un extracto bancario no cobra ni verifica avisos; con una sola interfaz, sus adaptadores tendrían métodos vacíos.

**Ejemplo.** Si Stripe cambia el formato de sus avisos, solo cambia `AdaptadorStripe`.

**Consecuencias.**

- \+ El dominio no depende de ningún proveedor.
- \+ En las pruebas se usan dobles; la demo ya lo hace con `CorreoSimulado`.
- − Hay una clase más por sistema externo.

---

## 9. Factory Method · creación de facturas y de tokens

**Tipo:** creacional. **Intención:** definir una interfaz para crear un objeto y dejar que las subclases decidan qué clase instanciar.

**Problema 1: facturas.** Se crean desde cuatro casos de uso: puntual (CU-15), recurrente (CU-16), prorrateo (CU-10) y rectificativa (CU-22). Todas siguen los mismos pasos (copiar datos fiscales, añadir líneas, calcular totales y dejar en borrador). Cambian el tipo, la clase y el origen de las líneas.

**Problema 2: tokens.** La invitación (CU-03) y el enlace de recuperación (CU-02, caduca a los 15 min, NFR4) se crean igual: token aleatorio, guardado solo como hash. Solo cambian la clase y la caducidad.

**Solución.**

| Rol | Facturas | Tokens |
|---|---|---|
| Creator | `CreadorFactura`: `preparar()` y método fábrica `crearFactura()` | `FabricaToken`: `emitir()` y método fábrica `crearToken()` |
| ConcreteCreator | `CreadorFacturaPuntual`, `CreadorFacturaRecurrente`, `CreadorFacturaProrrateo`, `CreadorRectificativa` | `FabricaInvitacion`, `FabricaEnlaceRecuperacion` |
| Product | `Factura` · ConcreteProduct: `FacturaRectificativa` | `TokenTemporal` · ConcreteProduct: `Invitacion`, `EnlaceRecuperacion` |

**Cómo se aplica.**

- El recurrente y el de prorrateo piden el importe a la `EstrategiaCuota` (§6).
- El recurrente comprueba que la suscripción admite facturación y que el periodo no está ya facturado.
- `FabricaToken.emitir()` guarda solo `tokenHash` y devuelve el token en claro para el correo.

**Ejemplo.** Para anular totalmente una factura (CU-22), `CreadorRectificativa.preparar(datos)` devuelve una `FacturaRectificativa` en borrador con las líneas en negativo. Quien la pide trabaja con una `Factura`.

**Consecuencias.**

- \+ La preparación se escribe una vez y aprovecha las herencias de la entrega 2 (`FacturaRectificativa → Factura`, `TokenTemporal`).
- − Hay jerarquías paralelas a las de los productos.

---

## 10. Singleton · configuración vigente

**Tipo:** creacional. **Intención:** garantizar una única instancia con un punto de acceso global.

**Problema.** Plazos, umbrales, impuestos y cadencias se leen en muchos casos de uso. La configuración está versionada (`vigenteDesde`, FR27): sin un punto único, dos componentes podrían usar versiones distintas a la vez.

**Solución.**

- `ProveedorConfiguracion` tiene constructor privado y `getInstancia()`, y guarda la `Configuracion` vigente.
- Lee las versiones de `RepositorioConfiguracion`.
- Al guardar una versión nueva en CU-42, se llama a `recargar()`. Guardarla exige superadministrador, se audita (R3) y nunca sobrescribe la anterior.

**Ejemplo.** CU-18 lee `getInstancia().vigente().umbralImporteAtipico`. Si se cambia el umbral en CU-42, la siguiente factura ya usa el valor nuevo.

**Matiz.** El Singleton se aplica al servicio, nunca a la entidad `Configuracion`, que sigue siendo versionada. En Spring no se programa a mano: el contenedor crea los servicios con ámbito *singleton* (en la demo, `ConfiguracionService`).

---

## 11. Facade · emisión de facturas y cobros

**Tipo:** estructural. **Intención:** proporcionar una interfaz unificada para un conjunto de interfaces de un subsistema.

**Problema.** Emitir una factura (CU-17) exige coordinar en orden estricto y en **una sola transacción** (NFR7):

1. Validar los datos fiscales del `Cliente`.
2. Comprobar que el `PeriodoFacturacion` está abierto.
3. Pedir el número sin huecos a `SerieFacturacion` (FR14).
4. Emitir la `Factura` (que valida su estado, §3).
5. Generar y firmar el `DocumentoFactura` (FR17).
6. Solicitar el envío (CU-20).

Conciliar un cobro (CU-29, CU-30) también toca `Cobro`, `Conciliacion` y `Factura` a la vez. Si la WebApi, los comandos y los procesos coordinaran esto cada uno por su cuenta, sería fácil saltarse un paso.

**Solución.**

| Rol | Clase |
|---|---|
| Facade | `FachadaFacturacion` (`emitirFactura`, `rectificarFactura`, `cerrarPeriodo`) — realiza `IFacturacion` · `FachadaCobros` (`registrarYConciliar`, `revertirConciliacion`) — realiza `ICobros` |
| Subsistema | `Cliente`, `PeriodoFacturacion`, `SerieFacturacion`, `Factura`, `DocumentoFactura`, `Envio`, `Cobro`, `Conciliacion` |

**Cómo se aplica.**

- La fachada solo **coordina**: cada regla sigue en su clase (estado, serie, periodo).
- Si un paso falla, se deshace toda la transacción y la serie no pierde el número.
- La usan la WebApi, los comandos de §5 y los procesos de §7.

**Ejemplo.** Ver *Secuencia_Patrones_CU19*: `ComandoEmitirFactura` → `FachadaFacturacion.emitirFactura()` → `SerieFacturacion.siguienteNumero()` → `Factura.emitir(numero)` → `EstadoAprobada.emitir()`.

**Justificación.** En el diagrama de componentes, Facturación y Cobros ofrecen `IFacturacion` e `ICobros`. Las fachadas son las clases que realizan esas interfaces, así que el patrón conecta el diagrama de componentes con el de clases.

**Consecuencias.**

- \+ Un solo punto transaccional por operación económica.
- \+ Los clientes no conocen el subsistema.
- − Riesgo de «clase dios» si se le añade lógica. Por eso la regla es que la fachada solo coordina.

---

## 12. Proxy · acceso protegido al PDF de la factura

**Tipo:** estructural. **Intención:** proporcionar un sustituto de otro objeto para controlar el acceso a él.

**Problema.** El PDF firmado de una factura contiene datos fiscales. Solo debe entregarse en dos casos:

- a un usuario con **sesión activa** (30 min, NFR5) y **permiso** sobre ese cliente (FR2, R1);
- con un **enlace temporal** que no haya caducado (15 min, NFR4, CU-25).

Si `DocumentoFactura` hiciera estas comprobaciones, mezclaría almacenamiento y seguridad.

**Solución.**

| Rol | Clase |
|---|---|
| Subject | `IAccesoDocumento` (`descargar() : Archivo`) |
| Proxy | `ProxyDocumentoFactura` (guarda la sesión o el token) |
| RealSubject | `DocumentoFactura` |
| Servicio que usa el proxy | `ControlAccesoRBAC` (`puedeAcceder(usuario, cliente)`, `verificarCredencialAPI(clave)`) |

**Cómo se aplica.**

- Quien descarga recibe un `IAccesoDocumento` y no sabe si es el proxy o el documento real.
- El proxy comprueba la sesión y los permisos (o la caducidad del enlace) y solo entonces delega.
- Si la comprobación falla, deniega sin revelar datos (E1).
- `ControlAccesoRBAC` es el punto único de autorización (rol, cartera asignada o delegada, clave de la API para CU-13 y CU-14). No es un proxy porque no comparte interfaz con un objeto real.

**Ejemplo.** Un usuario estándar abre el PDF de un cliente que no tiene asignado. El proxy consulta `ControlAccesoRBAC`, recibe `false` y deniega; `DocumentoFactura` ni siquiera se toca.

**Consecuencias.**

- \+ La seguridad queda separada del almacenamiento.
- \+ La misma regla se aplica en la web y en los enlaces.
- − Hay una indirección más en cada descarga.

---

## 13. Cómo colaboran los patrones

**CU-19 · aprobar una factura retenida** (*Secuencia_Patrones_CU19*). Encadena **Command + Facade + State + Observer**.

1. `SolicitudAprobacion.aprobar()` comprueba los cuatro ojos y publica `APROBACION_RESUELTA` (Observer).
2. Ejecuta `ComandoEmitirFactura` (Command), que llama a `FachadaFacturacion.emitirFactura()` (Facade).
3. La fachada valida, pide el número a la serie y llama a `Factura.emitir(numero)`.
4. La factura delega en `EstadoAprobada.emitir()` (State), que pasa a `EstadoEmitida`.
5. La fachada genera el PDF y publica `FACTURA_EMITIDA`: auditoría y notificación (Observer).

**CU-16 · facturación recurrente** (*Secuencia_Patrones_CU16*). Encadena **Template Method + Factory Method + Strategy + Facade + State**.

1. `FacturacionRecurrente.ejecutar()` (Template Method) selecciona las suscripciones con `admiteFacturacion()` (State).
2. `CreadorFacturaRecurrente` (Factory Method) prepara la factura y pide el importe a `CuotaConExcepcion` sobre `CuotaMensualCompleta` (Strategy): 134,10 €.
3. La emisión pasa por `FachadaFacturacion` y por el estado de la factura.
4. Si un cliente falla, `alFallarElemento()` lo anota y el bucle sigue.

---

## 14. Cambios en el diagrama de clases

**Elementos nuevos: 82**, en naranja. Son clases, interfaces, el enumerado `TipoEvento` y 5 clases externas de los adaptadores.

**Clases del modelo de la entrega 2 que cambian:**

| Clase | Cambio | Patrón |
|---|---|---|
| `Factura` | `estadoActual : EstadoDeFactura`; operaciones que delegan en el estado: `retener`, `aprobar`, `rechazar`, `revertirPago`, `rectificar`, `anular`, `modificar` | State |
| `Suscripcion` | `estadoActual : EstadoDeSuscripcion` y `admiteFacturacion()` · `importeDelPeriodo(desde, hasta)` sustituye a `calcularCuotaMensual()` y `calcularProrrateo()` | State · Strategy |
| `SolicitudAprobacion` | Guarda un `ComandoOperacion` y lo ejecuta al aprobar; la relación con `Aprobable` pasa a leerse «sobre» | Command |
| `Exportacion` | `generar(datos : List<FilaInforme>) : Archivo` delega en un `FormatoExportacion` | Strategy |
| `DocumentoFactura` | Implementa `IAccesoDocumento`; `descargar()` devuelve `Archivo` | Proxy |
| Vista 4 | Enumerado nuevo `TipoEvento` | Observer |

**Diagramas:**

| Diagrama | Qué muestra |
|---|---|
| `DiagramaClases_1_UsuariosControl`, `_2_Clientes`, `_3_Facturacion`, `_4_Enumerados` | Vistas de la entrega 2 con los cambios anteriores y, en gris, las clases de los patrones a las que se enganchan |
| `DiagramaClases_5_VistaPatrones` | **Vista nueva:** mapa de los 10 patrones (solo el rol principal) y las clases del modelo a las que se enganchan |
| `Patron_1_State`, `Patron_1b_MaquinaEstados`, `Patron_1c_StateSuscripcion` | State: clases de la factura, máquina de estados y suscripción |
| `Patron_2_Observer` … `Patron_8_Singleton` | Un diagrama por patrón con roles y notas |
| `Patron_5b_TemplateMethod_Importacion` | Segunda aplicación de Template Method (CU-08) |
| `Patron_9_Facade`, `Patron_10_Proxy` | Patrones estructurales nuevos de la fusión |
| `Secuencia_Patrones_CU19`, `Secuencia_Patrones_CU16` | Colaboración entre patrones (§13) |
| `DiagramaClases_Patrones_Anexo_Completo` (PNG y SVG) | Todo junto, solo para consulta (el SVG se abre con el navegador y se amplía) |

### Diccionario de clases nuevas

| Patrón | Clase | Rol | Qué hace |
|---|---|---|---|
| State | `EstadoDeFactura`, `EstadoDeSuscripcion` | State | Definen todas las operaciones; por defecto las rechazan |
| State | `EstadoBorrador` … `EstadoAnulada` (10) · `EstadoProgramada` … `EstadoCancelada` (4) | ConcreteState | Cada uno admite solo sus transiciones (§3) |
| State | `ResolutorEstadoFactura` | Auxiliar | Convierte el enumerado guardado en el objeto estado |
| Observer | `PublicadorEventos` · `ObservadorEventos` | Subject · Observer | Reparte cada evento entre los interesados |
| Observer | `EventoNegocio`, `TipoEvento` | Datos | Qué pasó, sobre qué, quién y cuándo |
| Observer | `NotificadorInterno`, `NotificadorCorreoInterno`, `RegistradorAuditoria`, `GestorRecordatorios`, `ControlBajaPendiente` | ConcreteObserver | R2 (bandeja y correo), R3, recordatorios y R6 |
| Command | `ComandoOperacion` | Command | `ejecutar()`, `descripcion()`, `importe()` |
| Command | 7 comandos `Comando…` | ConcreteCommand | Una operación lista para ejecutarse |
| Command | `AccionMasiva` · `ResultadoAccionMasiva` | Invoker · datos | Confirma, ejecuta por elemento y resume (CU-35) |
| Strategy | `EstrategiaCuota` y 3 cuotas · `FormatoExportacion` y 3 formatos | Strategy / ConcreteStrategy | Cálculo de la cuota y generación del archivo |
| Template Method | `ProcesoProgramado` y 4 procesos · `ImportadorCSV` y 2 importadores | AbstractClass / ConcreteClass | Esqueletos comunes del Planificador y de la importación |
| Template Method | `PrevisualizacionCSV` | Datos | Filas válidas y errores antes de confirmar |
| Adapter | `IPagos`, `IMovimientosBancarios`, `IEnvio`, `IIdentidad` | Target | Lo que el sistema espera de cada servicio externo |
| Adapter | 5 adaptadores · 5 clases externas | Adapter · Adaptee | Traducen entre nuestra interfaz y la del proveedor |
| Factory Method | `CreadorFactura` y 4 creadores · `FabricaToken` y 2 fábricas | Creator / ConcreteCreator | Deciden qué factura o token se crea |
| Singleton | `ProveedorConfiguracion` · `RepositorioConfiguracion` | Singleton · repositorio | Acceso único a la versión vigente y a su histórico |
| Facade | `FachadaFacturacion`, `FachadaCobros` | Facade | Coordinan emisión y cobros en una transacción |
| Proxy | `IAccesoDocumento` · `ProxyDocumentoFactura` · `ControlAccesoRBAC` | Subject · Proxy · servicio | Acceso protegido al PDF y autorización única |

## 15. Impacto en el resto del diseño

- **Diagrama Entidad-Relación: ninguna tabla nueva.**
  - Los estados siguen en `factura.estado` y `suscripcion.estado`.
  - Los observadores escriben en `notificacion` y `registro_auditoria`.
  - Los comandos se reconstruyen desde `solicitud_aprobacion`.
  - Los importadores registran en `importacion`; los tokens siguen en `token_temporal`.
  - Estrategias, procesos, fachadas y proxy son comportamiento, no datos.
- **Diagrama de componentes: sin cambios.**
  - Observer materializa DD4 y DD6; Adapter, DD8.
  - Las fachadas realizan `IFacturacion` e `ICobros`; el proxy protege lo que ofrece `IDocumentos`.
  - La interfaz `IPagos` del componente se detalla en dos interfaces de clase.
- **Diagramas de secuencia de la entrega 2:** siguen siendo válidos.
  - CU-17 pasa por la fachada y el estado.
  - CU-27 es `EnvioRecordatorios`.
- **Casos de uso v8:** no cambian.

### Trazabilidad

| Patrón | Casos de uso | Requisitos y reglas | Decisión de componentes |
|---|---|---|---|
| State | CU-07, CU-09, CU-10, CU-15 a CU-30, CU-36 | R4, FR9, FR14, FR15 | — |
| Observer | Todos los que auditan o avisan | R2, R3, R6, FR21, FR26, NFR8 | DD4, DD6 |
| Command | CU-11, CU-12, CU-18, CU-19, CU-22, CU-35 | FR16, P8 | — |
| Strategy | CU-09, CU-10, CU-16, CU-39, CU-40 | FR10, FR25, P4, NFR9 | — |
| Template Method | CU-08, CU-16, CU-27, CU-36, CU-40 | FR7, FR8, FR13, FR19, NFR11, E2 | Planificador (DD7) |
| Adapter | CU-01, CU-10, CU-20, CU-28, CU-29 | FR1, FR18, FR20, FR28 | DD8 |
| Factory Method | CU-02, CU-03, CU-10, CU-15, CU-16, CU-22 | FR1, FR3, NFR4 | — |
| Singleton | CU-42 y los que usan parámetros | FR27 | — |
| Facade | CU-17, CU-22, CU-24, CU-29, CU-30 | FR14, FR17, NFR7 | `IFacturacion`, `ICobros` |
| Proxy | CU-13, CU-14, CU-25 | R1, FR2, FR17, NFR4, NFR5 | `IDocumentos`, `IAuth` |

## 16. Relación con la demo y con la refactorización

| *Code smell* en la demo | Dónde | Patrón que lo elimina |
|---|---|---|
| Switch Statements | Comprobaciones del estado de la factura repetidas en los servicios | State |
| Shotgun Surgery | Llamadas a avisar y auditar en cada operación | Observer |
| Duplicated Code | Bucle de proceso copiado en facturación recurrente y recordatorios | Template Method |
| Duplicated Code | Preparación de la factura repetida en tres métodos | Factory Method |
| Condicionales para emitir tras aprobar | `confirmar()` vuelve a decidir si emite | Command |

Si queda tiempo, refactorizaremos la demo con estos patrones como parte del extra opcional.

## 17. Patrones que se valoraron y no se usan

- **Mediator:** Notificaciones ya centraliza la comunicación (DD6); con Observer basta.
- **Iterator:** los recorridos usan colecciones estándar de Java.
- **Decorator:** `CuotaConExcepcion` ya envuelve otra estrategia; otro patrón complicaría el diagrama.
- **Abstract Factory:** no hay familias de productos relacionados; con Factory Method basta.
