# Patrones de diseño · Gestor de facturas Turbine

**Grupo:** Ramón Llull · 3.º B · **Entrega 3:** documento de patrones de diseño y nuevo diagrama de clases
**Versión temporal:** Patrones_Yousef_v1 
**Base:** diagrama de clases final y casos de uso v8

---

## 1. Resumen

La guía pide un mínimo de 4 patrones integrados en el diagrama de clases y justificados. Proponemos **8**: los 5 de comportamiento vistos en clase que encajan con nuestro sistema, uno estructural y dos creacionales. Cada patrón resuelve un problema concreto que ya existe en el diseño de la entrega 2 (o en el código de la demo) y se engancha a clases que ya teníamos.

| # | Patrón | Tipo | Problema que resuelve en nuestro sistema | Dónde se aplica | Casos de uso |
|---|---|---|---|---|---|
| 1 | **State** | Comportamiento | La factura cambia de comportamiento según su estado (10 estados, R4) | `Factura` + `EstadoDeFactura` y 10 estados concretos | CU-15 a CU-30 |
| 2 | **Observer** | Comportamiento | Avisos, auditoría y reglas transversales (R2, R3, R6) repetidos en cada caso de uso | `PublicadorEventos`, `ObservadorEventos` y 4 observadores | R2, R3, R6 · todos |
| 3 | **Command** | Comportamiento | Una operación sensible se retiene y se ejecuta más tarde, al aprobarla; acciones masivas | `SolicitudAprobacion` (invocador) + `ComandoOperacion` | CU-11, CU-12, CU-18, CU-19, CU-22, CU-35 |
| 4 | **Strategy** | Comportamiento | La cuota se calcula de formas distintas (completa, prorrateada, con excepción); exportación CSV o PDF | `Suscripcion` + `EstrategiaCuota`; `Exportacion` + `FormatoExportacion` | CU-09, CU-10, CU-16, CU-39 |
| 5 | **Template Method** | Comportamiento | Los procesos automáticos repiten el mismo esqueleto (iniciar, recorrer, registrar) | `ProcesoProgramado` y 4 procesos concretos | CU-16, CU-27, CU-36, CU-40 |
| 6 | **Adapter** | Estructural | Stripe, el extracto de Revolut, el correo y Microsoft tienen APIs que no controlamos | `IPagos`, `IEnvio`, `IIdentidad` + 4 adaptadores | CU-01, CU-20, CU-28, CU-29 |
| 7 | **Factory Method** | Creacional | Hay cuatro formas de crear una factura (puntual, recurrente, prorrateo, rectificativa) | `CreadorFactura` y 4 creadores concretos | CU-10, CU-15, CU-16, CU-22 |
| 8 | **Singleton** | Creacional | Todos los componentes deben leer la misma configuración vigente | `ProveedorConfiguracion` | CU-42 y todos los que usan umbrales y plazos |

**Criterios de selección.** Un patrón entra solo si (1) resuelve un problema real de nuestro modelo, no uno inventado para usar el patrón; (2) se apoya en clases que ya existen en el diagrama de la entrega 2; (3) es coherente con el diagrama de componentes, los diagramas de secuencia y el diagrama Entidad-Relación; y (4) elimina un *code smell* que se ve en el código de la demo (sesión 4.1 de refactorización).

---

## 2. State · estados de la factura

**Tipo:** comportamiento. **Intención (material de clase):** permitir que un objeto altere su comportamiento cuando cambia su estado interno, de modo que parezca que cambia de clase.

**Problema.** La factura pasa por 10 estados (regla R4: *borrador → pendiente de aprobación → aprobada → emitida → enviada / no notificada → vencida → pagada*, más *rectificada* y *anulada*). Qué se puede hacer con ella depende del estado: un borrador se modifica y se borra; una factura emitida nunca se modifica (FR15); solo las vencidas reciben recordatorios; una anulada no admite cobros. Sin patrón, cada operación de `Factura` (`emitir`, `registrarPago`, `marcarVencida`, `rectificar`…) necesita un `if`/`switch` sobre el estado, y esos mismos condicionales se repiten en varios servicios (*code smell* **Switch Statements**).

**Solución.**

| Rol del patrón | Clase |
|---|---|
| Context | `Factura` (atributo nuevo `estadoActual : EstadoDeFactura`) |
| State | `EstadoDeFactura` (clase abstracta) |
| ConcreteState | `EstadoBorrador`, `EstadoPendienteAprobacion`, `EstadoAprobada`, `EstadoEmitida`, `EstadoEnviada`, `EstadoNoNotificada`, `EstadoVencida`, `EstadoPagada`, `EstadoRectificada`, `EstadoAnulada` |

**Cómo se aplica.** `Factura` delega cada operación en su estado: `emitir()` llama a `estadoActual.emitir(this)`. La clase abstracta implementa todas las operaciones lanzando «operación no permitida en el estado X»; cada estado concreto redefine **solo** las transiciones que admite y cambia el estado de la factura (`EstadoBorrador.emitir()` → `EstadoEmitida`; `EstadoVencida.registrarPago()` → `EstadoPagada` si se cubre el total). El enumerado `EstadoFactura` se mantiene, porque es lo que se guarda en la base de datos; `estadoActual` se reconstruye a partir de él al cargar la factura.

**Justificación.** La regla R4 es literalmente una máquina de estados, el caso de uso típico del patrón según el material de clase. Las transiciones ilegales dejan de ser posibles por construcción (no hay que acordarse de comprobarlas en cada servicio), y añadir un estado nuevo no obliga a tocar los condicionales de todo el sistema.

**Consecuencias.** + Elimina los condicionales y concentra cada regla en su estado. + Cumple FR15 por diseño (`EstadoEmitida` no redefine `modificar`). − Más clases (10), aunque muy pequeñas.

**Coherencia.** Diagrama de clases: vista 3 (`Factura`) y diagrama *Patron_1_State*. Base de datos: sin cambios (la columna `factura.estado` sigue siendo un `VARCHAR` con `CHECK`). Secuencia: CU-17 *emitir* y CU-27 *recordatorios* usan las transiciones *emitida → enviada / no notificada* y *enviada → vencida*.

---

## 3. Observer · eventos de negocio

**Tipo:** comportamiento. **Intención:** definir una dependencia uno a muchos, de modo que cuando un objeto cambia de estado todos sus dependientes son notificados automáticamente.

**Problema.** Tres reglas transversales afectan a casi todos los casos de uso: **R2** (notificar al responsable, al delegado o a los administradores), **R3** (auditar toda acción económica, de clientes o de permisos) y **R6** (cuando la deuda de un cliente en baja pendiente llega a cero, avisar de que puede completarse la baja). Si cada caso de uso llama a mano a «notificar» y «auditar», el mismo código aparece en decenas de sitios y un cambio en la forma de avisar obliga a tocarlos todos (*code smell* **Shotgun Surgery**). En la demo pasa exactamente esto: los servicios llaman a `alertas.avisar…()` y `log.registrar()` en cada operación.

**Solución.**

| Rol del patrón | Clase |
|---|---|
| Subject | `PublicadorEventos` (lista de observadores, `suscribir`, `publicar`) |
| Observer | `ObservadorEventos` (interfaz: `interesadoEn(tipo)`, `actualizar(evento)`) |
| ConcreteObserver | `NotificadorInterno` (R2, crea `Notificacion`), `RegistradorAuditoria` (R3, crea `RegistroAuditoria`), `GestorRecordatorios` (cierra la pausa y detiene los recordatorios cuando la factura se paga), `ControlBajaPendiente` (R6) |
| Datos del evento | `EventoNegocio` (tipo, entidad, id, usuario, fecha, valor anterior y nuevo) y el enumerado `TipoEvento` |

**Cómo se aplica.** `Factura`, `Cobro` o `Incidencia` no saben quién está interesado: al cambiar publican un evento (`FACTURA_EMITIDA`, `COBRO_REGISTRADO`, `FACTURA_PAGADA`…). El publicador avisa a los observadores suscritos que se declaran interesados en ese tipo, y cada uno hace su trabajo. Añadir un aviso nuevo (por ejemplo, un correo a la gestoría al cerrar un periodo) consiste en añadir un observador, sin tocar `Factura` ni los casos de uso.

**Justificación.** Coincide con dos decisiones del diagrama de componentes: **DD4** (la auditoría es un aspecto transversal que observa la lógica de dominio) y **DD6** (Notificaciones es el único punto de salida de avisos). El material de clase cita los sistemas de notificación como uso típico del patrón y destaca la inversión de dependencias, que es justo lo que queremos: el dominio no depende de Notificaciones ni de Auditoría.

**Consecuencias.** + Bajo acoplamiento y reglas transversales en un solo lugar. + Fácil de ampliar. − El orden de los observadores no está garantizado; la auditoría debe ejecutarse dentro de la misma transacción para que una operación fallida también quede registrada (E2).

**Coherencia.** Componentes: el paquete Negocio requiere `IAlerta` e `ILog`; con el patrón, esas interfaces las implementan observadores. Base de datos: sin tablas nuevas (los observadores escriben en `notificacion` y `registro_auditoria`, que ya existían).

---

## 4. Command · operaciones retenidas y acciones masivas

**Tipo:** comportamiento. **Intención:** encapsular una solicitud como un objeto, para poder almacenarla, realizar acciones diferidas o deshacerlas.

**Problema.** Una operación sensible (factura con importe atípico o descuento alto, rectificación, excepción comercial, cambio de nivel) **no puede ejecutarse** hasta que otro administrador la apruebe (CU-18, CU-19, FR16). Hay que guardar *qué* se quería hacer para ejecutarlo más tarde. Además, la búsqueda (CU-34) permite aplicar una misma acción a muchos resultados (CU-35), y cada elemento debe pasar las mismas comprobaciones que la acción individual (P8).

**Solución.**

| Rol del patrón | Clase |
|---|---|
| Command | `ComandoOperacion` (interfaz: `ejecutar()`, `descripcion()`, `importe()`) |
| ConcreteCommand | `ComandoEmitirFactura`, `ComandoEmitirRectificativa`, `ComandoAplicarExcepcion`, `ComandoCambiarNivel`, `ComandoReenviarFactura`, `ComandoExportarFactura` |
| Invoker | `SolicitudAprobacion` (operación retenida) y `AccionMasiva` (CU-35) |
| Receiver | `Factura`, `FacturaRectificativa`, `ExcepcionComercial`, `PropuestaCambioNivel` (las clases que ya implementaban `Aprobable`) |

**Cómo se aplica.** Cuando una operación cumple la condición de retención, en lugar de ejecutarse se crea el comando correspondiente y se guarda en una `SolicitudAprobacion`. Al aprobar, `SolicitudAprobacion.aprobar()` comprueba los cuatro ojos y llama a `comando.ejecutar()`; al rechazar, el comando se descarta sin efectos. En CU-35, `AccionMasiva` recibe un comando por cada elemento seleccionado, los ejecuta uno a uno y devuelve el resumen por elemento.

**Justificación.** La «acción diferida» es una de las aplicaciones del patrón que da el material de clase, y es exactamente lo que hace la bandeja de aprobación. Completa la interfaz `Aprobable` de la entrega 2: `Aprobable` dice *qué* objetos se pueden aprobar; el comando dice *qué se hará* con ellos cuando se aprueben. La bandeja trata igual una factura, una excepción o un cambio de nivel, porque solo conoce `ComandoOperacion`.

**Consecuencias.** + Separa quién pide la operación de quién la ejecuta. + Mismo mecanismo para aprobaciones y acciones masivas. − El comando no se guarda en la base de datos: se reconstruye a partir del arco de `solicitud_aprobacion` (factura, excepción o propuesta), así que el diagrama Entidad-Relación no cambia.

---

## 5. Strategy · cálculo de la cuota y formato de exportación

**Tipo:** comportamiento. **Intención:** definir una familia de algoritmos, encapsular cada uno y hacerlos intercambiables.

**Problema.** El importe de una suscripción en un periodo se calcula de varias formas: la cuota mensual completa del nivel (CU-16), la cuota prorrateada por días cuando hay un alta o una baja a mitad de mes (CU-10, P4) y la cuota con una excepción comercial aprobada (FR10). En la entrega 2, `Suscripcion` tenía dos métodos separados (`calcularCuotaMensual()` y `calcularProrrateo()`) y la excepción se aplicaba fuera, lo que obliga a decidir con condicionales en cada sitio que factura. Lo mismo ocurre con las exportaciones (CU-39): CSV en UTF-8 o PDF.

**Solución.**

| Rol del patrón | Clase |
|---|---|
| Context | `Suscripcion` (nuevo método `importeDelPeriodo(desde, hasta)`, que sustituye a los dos anteriores) · `Exportacion` |
| Strategy | `EstrategiaCuota` · `FormatoExportacion` |
| ConcreteStrategy | `CuotaMensualCompleta`, `CuotaProrrateada`, `CuotaConExcepcion` · `ExportacionCSV`, `ExportacionPDF` |

**Cómo se aplica.** `Suscripcion.importeDelPeriodo()` elige la estrategia según el periodo (completo o parcial) y si hay una excepción vigente, y delega el cálculo. `CuotaConExcepcion` envuelve otra estrategia: calcula con ella y aplica el descuento o ajuste. Así una alta a mitad de mes con descuento combina prorrateo y excepción sin un condicional nuevo. `Exportacion` recibe el formato elegido por el usuario y no sabe cómo se genera cada archivo.

**Justificación.** El material de clase cita «controladores de pago» y la eliminación de condicionales largos como usos típicos. Las reglas de tarifas son de las que más cambian (revisión anual, CU-12), así que conviene aislarlas.

**Consecuencias.** + Cada regla de cálculo se prueba por separado (redondeo al céntimo, NFR9). + Un formato o una forma de cobrar nueva es una clase nueva. − Hay que elegir la estrategia correcta en un único punto (`importeDelPeriodo`).

---

## 6. Template Method · procesos automáticos

**Tipo:** comportamiento. **Intención:** definir el esqueleto de un algoritmo en una operación y dejar que las subclases redefinan ciertos pasos.

**Problema.** El Planificador (actor *Temporizador*) lanza cuatro procesos: facturación recurrente (CU-16), recordatorios (CU-27), vencimientos programados (CU-36) e informes programados (CU-40). Todos hacen lo mismo: registrar el inicio de la ejecución, seleccionar los elementos, procesar cada uno **en su propia transacción** de modo que el fallo de uno no detenga a los demás (E2), y registrar el fin como completa o incompleta. Solo cambia *qué* se selecciona y *qué* se hace con cada elemento. En la demo este esqueleto está copiado en dos servicios (*code smell* **Duplicated Code**).

**Solución.**

| Rol del patrón | Clase |
|---|---|
| AbstractClass | `ProcesoProgramado` (método plantilla `ejecutar()`, pasos abstractos `seleccionarElementos()` y `procesarElemento()`, ganchos `alFallarElemento()` y `alFinalizar()`) |
| ConcreteClass | `FacturacionRecurrente`, `EnvioRecordatorios`, `AplicacionVencimientos`, `EnvioInformesProgramados` |

**Cómo se aplica.** `ejecutar()` no se redefine y garantiza el orden de los pasos y el registro en `EjecucionProceso`. Cada proceso implementa sus dos pasos y, si lo necesita, un gancho: `FacturacionRecurrente.alFinalizar()` marca el periodo como *incompleto* si alguna suscripción ha fallado (CU-16, 4a).

**Justificación.** Es la definición del patrón aplicada a una situación real: el registro dentro de cada vuelta del bucle (decisión clave del diagrama de secuencia de CU-27) queda garantizado en todos los procesos, no solo en uno.

**Consecuencias.** + Un proceso nuevo solo implementa dos métodos. + El comportamiento ante fallos es uniforme. − La herencia ata los procesos a la clase base (aceptable: todos son procesos del Planificador).

---

## 7. Adapter · sistemas externos

**Tipo:** estructural. **Intención (GoF):** convertir la interfaz de una clase en otra que espera el cliente, para que trabajen juntas clases con interfaces incompatibles.

**Problema.** El sistema depende de servicios cuyas APIs no controlamos: Stripe (avisos firmados en JSON), los extractos de Revolut (CSV con su propio formato), el proveedor de correo (SMTP) y Microsoft (inicio de sesión corporativo). Si el negocio usara esas APIs directamente, cualquier cambio del proveedor obligaría a tocar los casos de uso.

**Solución.**

| Rol del patrón | Clase |
|---|---|
| Target | `IPagos`, `IEnvio`, `IIdentidad` (las interfaces del diagrama de componentes) |
| Adapter | `AdaptadorStripe`, `AdaptadorExtractoRevolut`, `AdaptadorCorreo`, `AdaptadorMicrosoft` |
| Adaptee | `StripeWebhookAPI`, `FormatoCSVRevolut`, `ServidorCorreoSMTP`, `MicrosoftEntraID` (externos) |

**Cómo se aplica.** `AdaptadorStripe.verificarAviso()` comprueba la firma del aviso y lo traduce a nuestro `AvisoPago` (id, importe, moneda, referencia); con eso CU-28 incluye CU-30 sin saber nada de Stripe. `AdaptadorExtractoRevolut.leerExtracto()` convierte cada fila del CSV en un `MovimientoBancario` para CU-29.

**Justificación.** Lleva al diagrama de clases la decisión **DD8** del diagrama de componentes («los sistemas externos quedan tras interfaces; si un proveedor falla o se sustituye, solo se ve afectado un componente»). En la demo ya se usa así: el correo es `CorreoSimulado`, una implementación de `IEnvio` que se cambiaría por el adaptador real sin tocar el resto.

---

## 8. Factory Method · creación de facturas

**Tipo:** creacional. **Intención (GoF):** definir una interfaz para crear un objeto y dejar que las subclases decidan qué clase instanciar.

**Problema.** Se crean facturas desde cuatro casos de uso: puntual (CU-15), recurrente (CU-16), prorrateo (CU-10) y rectificativa (CU-22). Todas siguen los mismos pasos (copiar los datos fiscales del cliente, añadir líneas, calcular totales y dejarla en *borrador*), pero cambian el tipo, la clase (`Factura` o `FacturaRectificativa`) y de dónde salen las líneas. En la demo esa preparación está repetida en tres métodos.

**Solución.**

| Rol del patrón | Clase |
|---|---|
| Creator | `CreadorFactura` (método `preparar()` y método fábrica `crearFactura()`) |
| ConcreteCreator | `CreadorFacturaPuntual`, `CreadorFacturaRecurrente`, `CreadorFacturaProrrateo`, `CreadorRectificativa` |
| Product | `Factura` · ConcreteProduct: `FacturaRectificativa` |

**Cómo se aplica.** `preparar()` es común. Cada creador implementa `crearFactura()` (qué clase y tipo) y `crearLineas()` (de dónde salen las líneas): el recurrente y el de prorrateo piden el importe a la `EstrategiaCuota` (patrón 5); el de rectificativas copia las líneas de la original en negativo para una anulación total. La factura resultante sigue siempre el mismo camino: CU-18 si hay que retenerla y CU-17 para emitirla.

**Justificación.** Aprovecha la herencia `FacturaRectificativa → Factura` de la entrega 2: el cliente del creador trabaja con `Factura` y no necesita saber qué subclase se instancia. Encaja con el diagrama de casos de uso, donde CU-10, CU-15, CU-16 y CU-22 incluyen todos CU-17.

---

## 9. Singleton · configuración vigente

**Tipo:** creacional. **Intención (GoF):** garantizar que una clase tiene una sola instancia y proporcionar un punto de acceso global a ella.

**Problema.** Plazos de pago, umbrales de aprobación, impuestos permitidos y cadencia de recordatorios se leen en muchos casos de uso. La configuración está versionada (`vigenteDesde`, CU-42): si cada componente la buscara por su cuenta, dos partes del sistema podrían usar versiones distintas a la vez.

**Solución.** `ProveedorConfiguracion` (constructor privado, `getInstancia()`) guarda la `Configuracion` vigente; `recargar()` se llama al guardar una nueva en CU-42, y la anterior se conserva en la base de datos para no alterar el histórico.

**Justificación y matiz.** Es el único punto de acceso a la configuración, como pide la regla de que todos los componentes usen los mismos parámetros. En la implementación con Spring no se programa el Singleton a mano: el contenedor crea los servicios con ámbito *singleton*, que es el mismo patrón (en la demo, `ConfiguracionService`). Lo dejamos indicado para no confundirlo con una variable global.

---

## 10. Cambios en el diagrama de clases

**Clases nuevas:** 56 elementos (clases, interfaces, un enumerado y 4 clases externas de los adaptadores), en naranja en los diagramas.

**Clases del modelo de la entrega 2 que cambian:**

| Clase | Cambio | Patrón |
|---|---|---|
| `Factura` | Atributo `estadoActual : EstadoDeFactura`; sus operaciones delegan en el estado | State |
| `SolicitudAprobacion` | Guarda un `ComandoOperacion` y lo ejecuta al aprobar; la relación con `Aprobable` pasa a leerse «sobre» | Command |
| `Suscripcion` | `importeDelPeriodo(desde, hasta)` sustituye a `calcularCuotaMensual()` y `calcularProrrateo()` | Strategy |
| `Exportacion` | `generar(datos)` delega en un `FormatoExportacion` | Strategy |

**Diagramas** (mismo criterio de vistas que en la entrega 2):

| Diagrama | Qué muestra |
|---|---|
| `DiagramaClases_1_UsuariosControl`, `_2_Clientes`, `_3_Facturacion`, `_4_Enumerados` | Las vistas de detalle de la entrega 2 con los cambios de la tabla anterior y, en gris, las clases de los patrones a las que se enganchan |
| `DiagramaClases_5_VistaPatrones` | **Vista nueva:** mapa de los 8 patrones (solo el rol principal) y las clases del modelo a las que se enganchan |
| `Patron_1_State` … `Patron_8_Singleton` | Un diagrama por patrón con todas sus clases, sus roles («Context», «State», «Observer»…) y notas que explican el funcionamiento |
| `DiagramaClases_Patrones_Anexo_Completo` (PNG y SVG) | Todo junto, solo para consulta (se lee mejor el SVG, con zoom) |

La vista general de la entrega 2 no cambia: muestra el modelo de dominio; los patrones tienen su propia vista (5).

## 11. Impacto en el resto del diseño

- **Diagrama Entidad-Relación:** **ninguna tabla nueva.** Los estados se siguen guardando en `factura.estado`; los observadores escriben en `notificacion` y `registro_auditoria`; los comandos se reconstruyen desde el arco de `solicitud_aprobacion`; las estrategias y los procesos son comportamiento, no datos.
- **Diagrama de componentes:** sin cambios. Observer y Adapter detallan dentro de las clases lo que el diagrama ya decía (DD4, DD6, DD8).
- **Diagramas de secuencia:** siguen siendo válidos. CU-17 (emitir) pasa por `EstadoBorrador.emitir()`; CU-27 (recordatorios) es `EnvioRecordatorios`, una subclase de `ProcesoProgramado`.

## 12. Relación con la demo y con la refactorización

La demo de la entrega 2 se programó sin estos patrones. Cada patrón elimina un *code smell* concreto de su código (catálogo de la sesión 4.1):

| *Code smell* en la demo | Dónde | Patrón que lo elimina |
|---|---|---|
| Switch Statements | Comprobaciones del estado de la factura repetidas en los servicios | State |
| Shotgun Surgery | Llamadas a avisar y auditar en cada operación | Observer |
| Duplicated Code | Bucle de proceso copiado en facturación recurrente y recordatorios | Template Method |
| Duplicated Code | Preparación de la factura repetida en tres métodos | Factory Method |
| Condicionales para emitir tras aprobar | `confirmar()` vuelve a decidir si emite | Command |

Si queda tiempo, se puede refactorizar la demo aplicando estos patrones como parte del extra opcional.

## 13. Patrones que se valoraron y no se usan

- **Mediator:** Notificaciones ya centraliza la comunicación (DD6); con Observer basta.
- **Iterator:** los recorridos son colecciones estándar de Java; no aporta nada al diseño.
- **Decorator:** se pensó para la cuota con excepción, pero `CuotaConExcepcion` ya envuelve otra estrategia y añadir otro patrón complicaría el diagrama.
