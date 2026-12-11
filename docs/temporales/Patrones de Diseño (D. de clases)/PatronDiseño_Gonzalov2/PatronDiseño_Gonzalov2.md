# **Patrones de Diseño · Gestor de facturas TurbineH (v2 - Versión Final)**

**Grupo:** Ramón Llull · **Curso:** 3º B  
**Autor:** Gonzalo · **Versión:** v2 (evolución final sobre `PatronDiseño_Gonzalo.md` v1)  
**Base:** Documento de Requisitos v3, Diagrama de Componentes v1, Diagrama Entidad-Relación (v3), Casos de Uso v8 y Diagrama de Clases (Versión final fusión).

---

## **1. Descripción General y Evolución respecto a la v1**

Este documento presenta la versión final de los **patrones de diseño de software (catálogo GoF)** aplicados sobre el modelo de clases del gestor de facturas y clientes de TurbineH. Su objetivo es refinar la arquitectura orientada a objetos para resolver problemas reales de mantenibilidad, seguridad, control de estados, acciones diferidas e integración con terceros, manteniendo el bajo acoplamiento y la alta cohesión del diagrama de componentes.

### **Principales mejoras incorporadas en la v2**
Partiendo de la base establecida en la v1, esta versión final introduce las siguientes mejoras clave:
* **Incorporación del patrón `Command`:** resuelve la retención de operaciones sensibles en `SolicitudAprobacion` (principio de cuatro ojos, FR16) y la ejecución uniforme de acciones masivas (`AccionMasiva`, CU-35).
* **Segregación de interfaces en `Adapter`:** se separa `IPagos` (pasarela Stripe con `solicitarCobro` y `verificarAviso`) de `IMovimientosBancarios` (lectura de extractos CSV de Revolut), evitando métodos vacíos.
* **Máquina de estados completa en `State`:** se añade la tabla explícita de transiciones de los 10 estados de `Factura`, incluyendo `rechazar()` (CU-19) y `revertirPago()` (CU-29).
* **Ampliación de `Strategy`, `Observer`, `Factory Method` y `Template Method`:** se añaden estrategias de cálculo de cuota en `Suscripcion` (`EstrategiaCuota`), nuevos observadores transversales (`GestorRecordatorios` y `ControlBajaPendiente` para la regla R6), la creación polimórfica de facturas (`CreadorFactura`) y los ganchos de control de errores por transacción (`alFallarElemento`, `alFinalizar`) en los procesos programados.
* **Colaboración entre patrones e impacto:** se incorporan flujos reales de colaboración (CU-19 y CU-16), su relación con los *code smells* y la confirmación de impacto cero en el esquema de base de datos (ER).

El código fuente del diagrama UML asociado se encuentra en **`PatronDiseño_Gonzalov2.puml`**.

---

## **2. Resumen de Patrones Aplicados**

Se aplican **9 patrones de diseño** repartidos en las tres categorías clásicas del GoF, todos ellos respaldados por clases existentes del modelo de dominio y requisitos del proyecto:

| # | Patrón | Categoría | Clases principales implicadas | Requisitos / Reglas / CU |
|---|---|---|---|---|
| 1 | **Factory Method** | Creacional | `TokenTemporal` (`FabricaToken`) y `Factura` (`CreadorFactura`) | FR1, FR3, NFR4 · CU-02, CU-03, CU-10, CU-15, CU-16, CU-22 |
| 2 | **Adapter** | Estructural | `IPagos`, `IMovimientosBancarios`, `IEnvio`, `IIdentidad` + adaptadores | FR1, FR18, FR20, FR28, DD8 · CU-01, CU-10, CU-20, CU-28, CU-29 |
| 3 | **Facade** | Estructural | `FachadaFacturacion`, `FachadaCobros` (`Factura`, `SerieFacturacion`, `PeriodoFacturacion`, `DocumentoFactura`) | FR14, FR17, NFR7 · CU-17, CU-29, CU-30 |
| 4 | **Proxy** | Estructural | `ProxyDocumentoFactura`, `ProxyAutorizacionRBAC`, `DocumentoFactura`, `Sesion`, `CredencialAPI` | FR2, FR17, NFR4, NFR5 · CU-13, CU-14, CU-25 |
| 5 | **State** | Comportamiento | `Factura` (`EstadoDeFactura` y 10 estados concretos) y `Suscripcion` | R4, FR9, FR14, FR15 · CU-09, CU-15 a CU-30 |
| 6 | **Observer** | Comportamiento | `PublicadorEventos`, `ObservadorEventos` (4 observadores), `EventoNegocio` | R2, R3, R6, FR21, FR26, NFR8, DD4, DD6 · Transversal |
| 7 | **Command** | Comportamiento | `ComandoOperacion`, `SolicitudAprobacion`, `AccionMasiva`, `Aprobable` | FR16, P8 · CU-11, CU-12, CU-18, CU-19, CU-22, CU-35 |
| 8 | **Strategy** | Comportamiento | `Suscripcion` (`EstrategiaCuota`) y `Exportacion` (`FormatoExportacion`) | FR10, FR25, P4, NFR9 · CU-09, CU-10, CU-16, CU-39, CU-40 |
| 9 | **Template Method** | Comportamiento | `ProcesoProgramado` y 4 procesos concretos (`EjecucionProceso`) | FR13, FR19, NFR11, E2 · CU-16, CU-27, CU-36, CU-40 |

---

## **3. Detalle de los Patrones**

### **A. Patrones Creacionales**

#### **1. Factory Method — Creación de `TokenTemporal` y `Factura`**
* **Problema:** Por un lado, el sistema genera distintos tokens de un solo uso (`Invitacion` y `EnlaceRecuperacion`) con caducidades distintas (15 min en recuperación, NFR4) que deben guardarse siempre como hash (`tokenHash`). Por otro, se crean facturas desde cuatro casos de uso distintos (puntual, recurrente, prorrateo y rectificativa) repitiendo los mismos pasos de preparación (copiar datos fiscales, añadir líneas, calcular totales y dejar en borrador).
* **Solución (Roles GoF):**
  * *Creator:* `FabricaToken` y `CreadorFactura` (con método común `preparar()` y método fábrica abstracto `crearFactura()`).
  * *ConcreteCreator:* `FabricaInvitacion`, `FabricaEnlaceRecuperacion`; `CreadorFacturaPuntual`, `CreadorFacturaRecurrente`, `CreadorFacturaProrrateo`, `CreadorRectificativa`.
  * *Product:* `TokenTemporal` y `Factura` (`FacturaRectificativa`).
* **Ejemplo:** Para anular totalmente una factura (CU-22), `CreadorRectificativa.preparar()` instancia una `FacturaRectificativa` en borrador copiando las líneas de la original en negativo, sin que el consumidor necesite conocer la subclase concreta.
* **Beneficio:** Elimina código duplicado (*Duplicated Code*) y centraliza las reglas de seguridad e instanciación en un único punto.

---

### **B. Patrones Estructurales**

#### **2. Adapter — Aislamiento de proveedores externos**
* **Problema:** TurbineH depende de APIs externas que no controlamos: Stripe (cobros y webhooks JSON), Revolut (extractos bancarios en CSV), proveedor de correo (SMTP) y Microsoft Entra ID (inicio de sesión corporativo). El requisito FR28 y la decisión DD8 exigen que un fallo o cambio de proveedor no afecte al dominio.
* **Solución (Roles GoF):**
  * *Target:* `IPagos` (`solicitarCobro`, `verificarAviso`), `IMovimientosBancarios` (`leerExtracto`), `IEnvio` (`enviarCorreo`), `IIdentidad` (`autenticar`).
  * *Adapter:* `AdaptadorStripe`, `AdaptadorExtractoRevolut`, `AdaptadorCorreo`, `AdaptadorMicrosoft`.
  * *Adaptee (externos):* `StripeWebhookAPI`, `FormatoCSVRevolut`, `ServidorCorreoSMTP`, `MicrosoftEntraID`.
* **Decisión de diseño:** Se segrega la interfaz `IPagos` del diagrama de componentes en `IPagos` (pasarela activa) e `IMovimientosBancarios` (lectura pasiva de extractos CSV) para no obligar a Revolut a implementar métodos de cobro vacíos.
* **Beneficio:** Desacopla el núcleo de negocio de librerías de terceros y permite sustituir adaptadores por simuladores en pruebas.

#### **3. Facade — Orquestación de emisión de facturas y cobros**
* **Problema:** Emitir una factura (CU-17) exige coordinar múltiples clases en orden estricto dentro de una transacción ACID (NFR7): validar datos fiscales en `Cliente`, comprobar `PeriodoFacturacion` abierto, verificar ausencia de `SolicitudAprobacion` pendiente, obtener número sin huecos de `SerieFacturacion`, congelar datos fiscales y generar el PDF firmado en `DocumentoFactura`.
* **Solución (Roles GoF):**
  * *Facade:* `FachadaFacturacion` (expone `emitirFactura()`, `rectificarFactura()`, `cerrarPeriodo()`) y `FachadaCobros` (expone `registrarYConciliar()`, `revertirConciliacion()`).
* **Beneficio:** Oculta la complejidad interna a la interfaz web y al planificador, garantizando que ninguna operación económica se ejecute saltándose un paso legal o transaccional.

#### **4. Proxy (de protección) — Control de acceso RBAC y enlaces temporales**
* **Problema:** El requisito FR2 exige autorizar cada recurso en un único punto (web y API) según el rol y la cartera asignada o delegada, y el NFR4 obliga a proteger el acceso a `DocumentoFactura` mediante sesión activa o enlaces temporales de máximo 15 minutos.
* **Solución (Roles GoF):**
  * *Subject:* `IAccesoDocumento`.
  * *Proxy:* `ProxyDocumentoFactura` y `ProxyAutorizacionRBAC`.
  * *RealSubject:* `DocumentoFactura`.
* **Beneficio:** Separa limpiamente la lógica de autorización (`Sesion`, `Rol`, `Delegacion`, `CredencialAPI`) de la lógica de almacenamiento y descarga de archivos.

---

### **C. Patrones de Comportamiento**

#### **5. State — Ciclo de vida de `Factura` y `Suscripcion`**
* **Problema:** `Factura` maneja 10 estados (regla R4) con reglas estrictas de transición e inmutabilidad tras la emisión (FR15). Gestionarlo con condicionales `if/switch` repetidos en varios servicios genera el *code smell* **Switch Statements**.
* **Solución (Roles GoF):**
  * *Context:* `Factura` (atributo `estadoActual : EstadoDeFactura`) y `Suscripcion` (`estadoActual : EstadoDeSuscripcion`).
  * *State:* `EstadoDeFactura` (abstracta; por defecto rechaza toda operación lanzando excepción) y `EstadoDeSuscripcion`.
  * *ConcreteState:* los 10 estados de factura (`EstadoBorrador` … `EstadoAnulada`) y los 4 de suscripción (`EstadoProgramada`, `EstadoActiva`, `EstadoPausada`, `EstadoCancelada`).
* **Tabla de transiciones de `Factura`:**

| Estado (clase) | Operaciones que redefine | Pasa a |
|---|---|---|
| `EstadoBorrador` | `modificar` · `retener` (CU-18) · `emitir` (CU-17) | Borrador · Pendiente aprobación · Emitida |
| `EstadoPendienteAprobacion` | `aprobar` · `rechazar` (CU-19) | Aprobada · Borrador |
| `EstadoAprobada` | `emitir` (CU-17) | Emitida |
| `EstadoEmitida` | `marcarEnviada` (CU-20) · `marcarNoNotificada` (CU-26) | Enviada · No notificada |
| `EstadoEnviada` | `marcarVencida` (CU-27) · `registrarPago` (CU-30) · `rectificar` · `anular` (CU-22) | Vencida · Pagada · Rectificada · Anulada |
| `EstadoNoNotificada` | `marcarEnviada` (CU-21) · `marcarVencida` · `registrarPago` | Enviada · Vencida · Pagada |
| `EstadoVencida` | `registrarPago` · `rectificar` · `anular` · `admiteRecordatorios() = true` | Pagada · Rectificada · Anulada |
| `EstadoPagada` | `revertirPago` (CU-29) · `rectificar` · `anular` | Vencida / Enviada · Rectificada · Anulada |
| `EstadoRectificada` | `registrarPago` (importe corregido) | Pagada |
| `EstadoAnulada` | Ninguna (estado final) | — |

* **Nota de diseño:** Los estados no tienen atributos (son compartibles) y el enumerado `EstadoFactura` se mantiene intacto para persistencia en base de datos. Un pago parcial no cambia el estado hasta que `importePendiente() = 0`.

#### **6. Observer — Eventos de negocio, auditoría y notificaciones**
* **Problema:** Tres reglas transversales afectan a casi todos los casos de uso: **R2** (notificar al responsable/delegado/administradores), **R3** (auditoría inmutable en `RegistroAuditoria`, FR26) y **R6** (avisar cuando la deuda de un cliente en baja pendiente llega a 0). Invocar esto manualmente en cada servicio provoca **Shotgun Surgery**.
* **Solución (Roles GoF):**
  * *Subject:* `PublicadorEventos`.
  * *Observer:* `ObservadorEventos` (`interesadoEn(tipo)`, `actualizar(evento)`).
  * *ConcreteObserver:* `RegistradorAuditoria` (R3), `NotificadorInterno` (R2), `GestorRecordatorios` (cierra pausas y detiene recordatorios al pagarse una factura) y `ControlBajaPendiente` (R6).
  * *Datos:* `EventoNegocio` y el enumerado `TipoEvento`.
* **Beneficio:** Materializa las decisiones DD4 y DD6 del diagrama de componentes; el dominio no depende de Auditoría ni de Notificaciones.

#### **7. Command — Operaciones retenidas y acciones masivas**
* **Problema:** Una operación sensible (importe atípico, descuento alto, rectificación, excepción comercial o cambio de nivel) no puede ejecutarse hasta que otro administrador la apruebe (principio de cuatro ojos, FR16). Además, las acciones masivas (CU-35) deben aplicar la misma operación y validaciones a un conjunto de resultados.
* **Solución (Roles GoF):**
  * *Command:* `ComandoOperacion` (`ejecutar()`, `descripcion()`, `importe()`).
  * *ConcreteCommand:* `ComandoEmitirFactura`, `ComandoEmitirRectificativa`, `ComandoAplicarExcepcion`, `ComandoCambiarNivel`, `ComandoReenviarFactura`.
  * *Invoker:* `SolicitudAprobacion` (operación diferida) y `AccionMasiva` (CU-35).
  * *Receiver:* las clases que implementan `Aprobable` (`Factura`, `FacturaRectificativa`, `ExcepcionComercial`, `PropuestaCambioNivel`).
* **Beneficio:** Desacopla quién solicita la operación de quién la aprueba y ejecuta, unificando la bandeja de aprobación y las acciones masivas.

#### **8. Strategy — Cálculo de cuota y formatos de exportación**
* **Problema:** La cuota de una `Suscripcion` se calcula de tres maneras: mensual completa (CU-16), prorrateada por días solo en altas a mitad de mes (CU-10, P4) y con excepción comercial aprobada (FR10). Del mismo modo, `Exportacion` genera informes en `CSV`, `PDF` o paquete `ZIP` para la gestoría (FR25).
* **Solución (Roles GoF):**
  * *Context:* `Suscripcion` (método unificado `importeDelPeriodo(desde, hasta)`) y `Exportacion` (`generar(datos)`).
  * *Strategy:* `EstrategiaCuota` y `FormatoExportacion`.
  * *ConcreteStrategy:* `CuotaMensualCompleta`, `CuotaProrrateada`, `CuotaConExcepcion` (que envuelve otra estrategia para combinar prorrateo + descuento); `ExportacionCSV`, `ExportacionPDF`, `ExportacionPaqueteZIP`.
* **Beneficio:** Aísla las fórmulas financieras (aplicando el redondeo al céntimo en un único punto, NFR9) y permite añadir nuevos formatos de exportación sin tocar `Exportacion`.

#### **9. Template Method — Ejecución de procesos programados**
* **Problema:** El Planificador ejecuta cuatro procesos periódicos: facturación recurrente (CU-16), recordatorios (CU-27), vencimientos programados (CU-36) e informes programados (CU-40). Todos repiten el mismo esqueleto: iniciar `EjecucionProceso`, seleccionar elementos, procesar cada uno en su propia transacción para que un fallo aislado no detenga el lote (E2) y cerrar el registro.
* **Solución (Roles GoF):**
  * *AbstractClass:* `ProcesoProgramado` con el método plantilla `ejecutar()`, pasos abstractos `seleccionarElementos()` y `procesarElemento()`, y ganchos `alFallarElemento()` y `alFinalizar()`.
  * *ConcreteClass:* `FacturacionRecurrente`, `EnvioRecordatorios`, `AplicacionVencimientos`, `EnvioInformesProgramados`.
* **Beneficio:** Elimina código duplicado (*Duplicated Code*) y garantiza un comportamiento uniforme y recuperable ante fallos (NFR11).

---

## **4. Cómo colaboran los patrones en casos de uso reales**

Los patrones trabajan encadenados en el flujo habitual de TurbineH:

1. **CU-19 · Aprobar una factura retenida (`Command` + `State` + `Observer`):**
   * El administrador aprueba en `SolicitudAprobacion.aprobar()`, que valida los cuatro ojos y publica `APROBACION_RESUELTA` (*Observer*).
   * Se ejecuta `ComandoEmitirFactura.ejecutar()` (*Command*), que invoca `Factura.emitir()`.
   * `Factura` delega en `EstadoAprobada.emitir()` (*State*), que solicita número a `SerieFacturacion` y transiciona a `EstadoEmitida`.
   * Se publica `FACTURA_EMITIDA`: `RegistradorAuditoria` lo registra y `NotificadorInterno` avisa al solicitante.

2. **CU-16 · Facturación recurrente mensual (`Template Method` + `Factory Method` + `Strategy` + `State`):**
   * `FacturacionRecurrente.ejecutar()` (*Template Method*) abre `EjecucionProceso` y recorre las suscripciones activas.
   * Para cada una, `CreadorFacturaRecurrente` (*Factory Method*) crea la factura pidiendo el importe a `Suscripcion.importeDelPeriodo()`, que aplica `CuotaConExcepcion` sobre `CuotaMensualCompleta` (*Strategy*).
   * La emisión se valida a través de `EstadoBorrador.emitir()` (*State*); si falla un cliente, `alFallarElemento()` lo anota sin detener el resto del lote.

---

## **5. Decisiones de diseño, patrones descartados e impacto**

* **Matiz sobre `Singleton` y `Configuracion`:** En la v1 se descartó hacer `Configuracion` un Singleton porque es una entidad **versionada** (`vigenteDesde`, FR27). En esta v2 se mantiene ese criterio: `Configuracion` sigue siendo una entidad normal con histórico en base de datos, y si se requiere acceso único centralizado a la versión vigente en memoria, el patrón Singleton se aplica únicamente al servicio técnico **`ProveedorConfiguracion`** (gestionado por el contenedor de dependencias), nunca a la entidad de dominio.
* **Patrones descartados:** *Mediator* (redundante con *Observer* y DD6), *Iterator* (cubierto por colecciones estándar) y *Abstract Factory* (basta *Factory Method* al no haber múltiples familias de productos acoplados).
* **Impacto en el Diagrama Entidad-Relación (ER):** **Ninguna tabla nueva.** Los estados se persisten en `factura.estado`, los observadores escriben en `notificacion` y `registro_auditoria`, los comandos se reconstruyen desde `solicitud_aprobacion`, y las estrategias/procesos son comportamiento puro.
* **Eliminación de *Code Smells*:** *Switch Statements* → `State`; *Shotgun Surgery* → `Observer`; *Duplicated Code* → `Template Method` y `Factory Method`.

---

## **6. Matriz de Trazabilidad**

| Patrón | Requisitos y Reglas | Casos de Uso | Decisión de Componentes |
|---|---|---|---|
| **Factory Method** | FR1, FR3, NFR4 | CU-02, CU-03, CU-10, CU-15, CU-16, CU-22 | — |
| **Adapter** | FR1, FR18, FR20, FR28 | CU-01, CU-10, CU-20, CU-28, CU-29 | DD8 |
| **Facade** | FR14, FR17, NFR7 | CU-17, CU-29, CU-30 | IFacturacion / IPagos |
| **Proxy** | FR2, FR17, NFR4, NFR5 | CU-13, CU-14, CU-25 | Control de acceso único |
| **State** | R4, FR9, FR14, FR15 | CU-09, CU-15 a CU-30 | — |
| **Observer** | R2, R3, R6, FR21, FR26, NFR8 | Transversal (todos) | DD4, DD6 |
| **Command** | FR16, P8 | CU-11, CU-12, CU-18, CU-19, CU-22, CU-35 | — |
| **Strategy** | FR10, FR25, P4, NFR9 | CU-09, CU-10, CU-16, CU-39, CU-40 | — |
| **Template Method** | FR13, FR19, NFR11, E2 | CU-16, CU-27, CU-36, CU-40 | Planificador |