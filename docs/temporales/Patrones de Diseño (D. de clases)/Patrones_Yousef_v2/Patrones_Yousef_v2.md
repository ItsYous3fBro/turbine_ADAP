# Patrones de diseño · Gestor de facturas Turbine

**Grupo:** Ramón Llull · 3.º B · **Entrega 2:** documento de patrones de diseño y nuevo diagrama de clases
**Versión:** Patrones_Yousef_v2 (versión final de Yousef, previa a la fusión con las de Miguel y Gonzalo; fusión antes del 13/12)
**Base:** diagrama de clases final, diagrama de componentes, diagrama Entidad-Relación y casos de uso v8

**Cambios respecto a v1:** máquina de estados de la factura y tabla de transiciones (State); `rechazar` y `revertirPago` en los estados; `IPagos` separada en `IPagos` + `IMovimientosBancarios` y `solicitarCobro` para CU-10 (Adapter); CU-16 ya no usa prorrateo (Strategy); `TipoEvento` en la vista de enumerados; ejemplo resuelto en cada patrón; sección nueva sobre cómo colaboran los patrones con dos diagramas de secuencia; diccionario de clases nuevas y matriz de trazabilidad.

---

## 1. Resumen

La guía pide un mínimo de 4 patrones integrados en el diagrama de clases y justificados. Proponemos **8**: los 5 de comportamiento vistos en clase (sesión 3.3) que encajan con nuestro sistema, uno estructural y dos creacionales. Cada patrón resuelve un problema que ya existía en el diseño de la entrega 2 (o en el código de la demo) y se engancha a clases que ya teníamos.

| # | Patrón | Tipo | Problema que resuelve en nuestro sistema | Dónde se aplica | Casos de uso |
|---|---|---|---|---|---|
| 1 | **State** | Comportamiento | La factura cambia de comportamiento según su estado (10 estados, R4) | `Factura` + `EstadoDeFactura` y 10 estados concretos | CU-15 a CU-30 |
| 2 | **Observer** | Comportamiento | Avisos, auditoría y reglas transversales (R2, R3, R6) repetidos en cada caso de uso | `PublicadorEventos`, `ObservadorEventos` y 4 observadores | R2, R3, R6 · todos |
| 3 | **Command** | Comportamiento | Una operación sensible se retiene y se ejecuta más tarde, al aprobarla; acciones masivas | `SolicitudAprobacion` y `AccionMasiva` (invocadores) + `ComandoOperacion` | CU-11, CU-12, CU-18, CU-19, CU-22, CU-35 |
| 4 | **Strategy** | Comportamiento | La cuota se calcula de formas distintas (completa, prorrateada, con excepción); exportación CSV o PDF | `Suscripcion` + `EstrategiaCuota`; `Exportacion` + `FormatoExportacion` | CU-09, CU-10, CU-16, CU-39 |
| 5 | **Template Method** | Comportamiento | Los procesos automáticos repiten el mismo esqueleto (iniciar, recorrer, registrar) | `ProcesoProgramado` y 4 procesos concretos | CU-16, CU-27, CU-36, CU-40 |
| 6 | **Adapter** | Estructural | Stripe, el extracto de Revolut, el correo y Microsoft tienen APIs que no controlamos | `IPagos`, `IMovimientosBancarios`, `IEnvio`, `IIdentidad` + 4 adaptadores | CU-01, CU-10, CU-20, CU-28, CU-29 |
| 7 | **Factory Method** | Creacional | Hay cuatro formas de crear una factura (puntual, recurrente, prorrateo, rectificativa) | `CreadorFactura` y 4 creadores concretos | CU-10, CU-15, CU-16, CU-22 |
| 8 | **Singleton** | Creacional | Todos los componentes deben leer la misma configuración vigente | `ProveedorConfiguracion` | CU-42 y todos los que usan umbrales y plazos |

**Criterios de selección.** Un patrón entra solo si cumple las cuatro condiciones:

1. Resuelve un problema real de nuestro modelo, no uno inventado para usar el patrón.
2. Se apoya en clases que ya existen en el diagrama de la entrega 2.
3. Es coherente con el diagrama de componentes, los diagramas de secuencia y el diagrama Entidad-Relación.
4. Elimina un *code smell* que se ve en el código de la demo (sesión 4.1 de refactorización).

**Convención de los diagramas.**

- **Naranja:** clase nueva del patrón.
- **Azul:** clase del modelo de la entrega 2.
- **Gris** («ref»): clase definida en otro diagrama.
- El estereotipo («Context», «State», «Observer»…) indica el rol de la clase con los nombres del GoF.

---

## 2. State · estados de la factura

**Tipo:** comportamiento. **Intención (material de clase):** permitir que un objeto altere su comportamiento cuando cambia su estado interno, de modo que parezca que cambia de clase.

**Problema.** La factura pasa por 10 estados según la regla R4:

- Camino principal: *borrador → pendiente de aprobación → aprobada → emitida → enviada / no notificada → vencida → pagada*.
- Estados finales adicionales: *rectificada* y *anulada*.

Qué se puede hacer con la factura depende del estado:

- Un borrador se modifica y se borra.
- Una factura emitida nunca se modifica (FR15).
- Solo las vencidas reciben recordatorios.
- Una anulada no admite cobros.

Sin patrón, cada operación de `Factura` (`emitir`, `registrarPago`, `marcarVencida`, `rectificar`…) necesita un `if`/`switch` sobre el estado. Esos mismos condicionales se repiten en varios servicios: es el *code smell* **Switch Statements**.

**Solución.**

| Rol del patrón | Clase |
|---|---|
| Context | `Factura` (atributo nuevo `estadoActual : EstadoDeFactura`) |
| State | `EstadoDeFactura` (clase abstracta) |
| ConcreteState | `EstadoBorrador`, `EstadoPendienteAprobacion`, `EstadoAprobada`, `EstadoEmitida`, `EstadoEnviada`, `EstadoNoNotificada`, `EstadoVencida`, `EstadoPagada`, `EstadoRectificada`, `EstadoAnulada` |

**Cómo se aplica.**

- `Factura` delega cada operación en su estado: `emitir()` llama a `estadoActual.emitir(this)`.
- La clase abstracta implementa todas las operaciones lanzando «operación no permitida en el estado X».
- Cada estado concreto redefine **solo** las transiciones que admite y llama a `factura.cambiarEstado(nuevo)`.
- Los estados **no tienen atributos**, así que basta una instancia de cada uno, compartida por todas las facturas.
- El enumerado `EstadoFactura` se mantiene, porque es lo que se guarda en la base de datos. `estadoActual` se reconstruye a partir de él al cargar la factura.

**Tabla de transiciones** (diagrama *Patron_1b_MaquinaEstados*):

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

`registrarPago` solo cambia de estado cuando el pago cubre el total (`importePendiente() = 0`). Un pago parcial deja la factura en el estado en el que estaba (CU-30, decisión 3 de los casos de uso v8). `revertirPago` existe porque la conciliación puede deshacer un cobro mal asignado (CU-29 1b). Si se deshace, la factura vuelve a *vencida* si ya pasó la fecha de vencimiento, o a *enviada* si no.

**Ejemplo.** Supongamos que un administrador intenta modificar la factura F-2026-0042, ya enviada. `Factura.modificar()` llama a `EstadoEnviada.modificar()`. Esa clase no redefine la operación, así que se ejecuta la de `EstadoDeFactura`, que lanza «operación no permitida en el estado ENVIADA». La regla FR15 se cumple sin escribir ningún `if`.

**Justificación.** La regla R4 es literalmente una máquina de estados, el caso de uso típico del patrón según el material de clase. Las transiciones ilegales dejan de ser posibles por construcción, porque no hay que acordarse de comprobarlas en cada servicio. Además, añadir un estado nuevo no obliga a tocar los condicionales de todo el sistema.

**Consecuencias.**

- \+ Elimina los condicionales y concentra cada regla en su estado.
- \+ Cumple FR15 por diseño: `EstadoEmitida` y los siguientes no redefinen `modificar`.
- − Hay más clases (10), aunque muy pequeñas.

**Coherencia.**

- Diagrama de clases: vista 3 (`Factura`) y diagramas *Patron_1_State* y *Patron_1b_MaquinaEstados*.
- Base de datos: sin cambios. La columna `factura.estado` sigue siendo un `VARCHAR` con `CHECK`.
- Diagramas de secuencia:
  - CU-17 *emitir* pasa por `EstadoBorrador.emitir()` o `EstadoAprobada.emitir()`.
  - CU-27 *recordatorios* usa *enviada → vencida* y `admiteRecordatorios()`.
- *Incobrable* no es un estado: es una marca (`incobrable : Boolean`) sobre una factura vencida, como en la entrega 2.

---

## 3. Observer · eventos de negocio

**Tipo:** comportamiento. **Intención:** definir una dependencia uno a muchos, de modo que cuando un objeto cambia de estado todos sus dependientes son notificados automáticamente.

**Problema.** Tres reglas transversales afectan a casi todos los casos de uso:

- **R2:** notificar al responsable, al delegado o a los administradores.
- **R3:** auditar toda acción económica, de clientes o de permisos.
- **R6:** cuando la deuda de un cliente en baja pendiente llega a cero, avisar de que puede completarse la baja.

Si cada caso de uso llama a mano a «notificar» y «auditar», el mismo código aparece en decenas de sitios. Un cambio en la forma de avisar obliga entonces a tocarlos todos: es el *code smell* **Shotgun Surgery**. En la demo pasa exactamente esto: los servicios llaman a `alertas.avisar…()` y `log.registrar()` en cada operación.

**Solución.**

| Rol del patrón | Clase |
|---|---|
| Subject | `PublicadorEventos` (lista de observadores, `suscribir`, `publicar`) |
| Observer | `ObservadorEventos` (interfaz: `interesadoEn(tipo)`, `actualizar(evento)`) |
| ConcreteObserver | `NotificadorInterno` (R2, crea `Notificacion`), `RegistradorAuditoria` (R3, crea `RegistroAuditoria`), `GestorRecordatorios` (cierra la pausa y detiene los recordatorios cuando la factura se paga), `ControlBajaPendiente` (R6) |
| Datos del evento | `EventoNegocio` (tipo, entidad, id, usuario, fecha, valor anterior y nuevo) y el enumerado `TipoEvento` (vista 4) |

**Cómo se aplica.**

- `Factura`, `Cobro` o `Incidencia` no saben quién está interesado en sus cambios. Al cambiar, publican un evento (`FACTURA_EMITIDA`, `COBRO_REGISTRADO`, `FACTURA_PAGADA`…).
- El publicador avisa a los observadores suscritos que se declaran interesados en ese tipo de evento, y cada uno hace su trabajo.
- Añadir un aviso nuevo consiste en añadir un observador, sin tocar `Factura` ni los casos de uso. Por ejemplo, un correo a la gestoría al cerrar un periodo.

**Ejemplo.** Un cliente en baja pendiente paga su última factura.

1. `Cobro` publica `COBRO_REGISTRADO`.
2. `RegistradorAuditoria` lo anota (R3).
3. `GestorRecordatorios` cierra la pausa de recordatorios de esa factura.
4. `ControlBajaPendiente` comprueba que la deuda del cliente es 0 y publica el aviso de que la baja puede completarse (R6).
5. `NotificadorInterno` entrega ese aviso a los administradores (R2).

Ninguna de estas reglas aparece en el código de CU-30.

**Justificación.** Coincide con dos decisiones del diagrama de componentes:

- **DD4:** la auditoría es un aspecto transversal que observa la lógica de dominio.
- **DD6:** Notificaciones es el único punto de salida de avisos.

El material de clase cita los sistemas de notificación como uso típico del patrón y destaca la inversión de dependencias, que es justo lo que queremos: el dominio no depende de Notificaciones ni de Auditoría.

**Consecuencias.**

- \+ Bajo acoplamiento y reglas transversales en un solo lugar.
- \+ Es fácil de ampliar.
- − El orden de los observadores no está garantizado. La auditoría debe ejecutarse dentro de la misma transacción para que una operación fallida también quede registrada (E2).

**Coherencia.**

- Componentes: el paquete Negocio requiere `IAlerta` e `ILog`; con el patrón, esas interfaces las implementan observadores.
- Base de datos: sin tablas nuevas. Los observadores escriben en `notificacion` y `registro_auditoria`, que ya existían, y el evento no se persiste.

---

## 4. Command · operaciones retenidas y acciones masivas

**Tipo:** comportamiento. **Intención:** encapsular una solicitud como un objeto, para poder almacenarla, realizar acciones diferidas o deshacerlas.

**Problema.** Una operación sensible **no puede ejecutarse** hasta que otro administrador la apruebe (CU-18, CU-19, FR16). Son operaciones sensibles una factura con importe atípico o descuento alto, una rectificación, una excepción comercial o un cambio de nivel. Hay que guardar *qué* se quería hacer para ejecutarlo más tarde.

Además, la búsqueda (CU-34) permite aplicar una misma acción a muchos resultados (CU-35). Cada elemento debe pasar las mismas comprobaciones que la acción individual (P8).

**Solución.**

| Rol del patrón | Clase |
|---|---|
| Command | `ComandoOperacion` (interfaz: `ejecutar()`, `descripcion()`, `importe()`) |
| ConcreteCommand | `ComandoEmitirFactura`, `ComandoEmitirRectificativa`, `ComandoAplicarExcepcion`, `ComandoCambiarNivel`, `ComandoReenviarFactura`, `ComandoExportarFactura` |
| Invoker | `SolicitudAprobacion` (operación retenida) y `AccionMasiva` (CU-35) |
| Receiver | `Factura`, `FacturaRectificativa`, `ExcepcionComercial`, `PropuestaCambioNivel` (las clases que ya implementaban `Aprobable`) |

**Cómo se aplica.**

- **Retener.** Cuando una operación cumple la condición de retención, no se ejecuta. Se crea el comando correspondiente y se guarda en una `SolicitudAprobacion`.
- **Aprobar.** `SolicitudAprobacion.aprobar(aprobador)` comprueba los cuatro ojos (el aprobador no puede ser quien la solicitó, FR16) y llama a `comando.ejecutar()`.
- **Rechazar.** Al rechazar, el comando se descarta sin efectos y el objeto vuelve a su estado anterior (por ejemplo, `EstadoPendienteAprobacion.rechazar()` → Borrador).
- **Acción masiva (CU-35).** `AccionMasiva` recibe un comando por cada elemento seleccionado, los ejecuta uno a uno y devuelve el resumen por elemento.

**Ejemplo.** Ana crea una factura de 12 000 €, por encima del umbral de importe atípico.

1. CU-18 la retiene: la factura pasa a *pendiente de aprobación*, y se crea `ComandoEmitirFactura(f)` dentro de una `SolicitudAprobacion`.
2. Luis la aprueba en CU-19: `aprobar(Luis)` → `ComandoEmitirFactura.ejecutar()` → `Factura.emitir()`.
3. Si Ana intentara aprobar su propia solicitud, `aprobar` lo rechazaría (cuatro ojos).

El diagrama *Secuencia_Patrones_CU19* recorre este caso.

**Justificación.** La «acción diferida» es una de las aplicaciones del patrón que da el material de clase, y es exactamente lo que hace la bandeja de aprobación. Además, completa la interfaz `Aprobable` de la entrega 2:

- `Aprobable` dice *qué* objetos se pueden aprobar.
- El comando dice *qué se hará* con ellos cuando se aprueben.

La bandeja trata igual una factura, una excepción o un cambio de nivel, porque solo conoce `ComandoOperacion`.

**Consecuencias.**

- \+ Separa quién pide la operación de quién la ejecuta.
- \+ Usa el mismo mecanismo para aprobaciones y acciones masivas.
- − El comando no se guarda en la base de datos. Se reconstruye a partir del arco de `solicitud_aprobacion` (factura, excepción o propuesta), así que el diagrama Entidad-Relación no cambia.

---

## 5. Strategy · cálculo de la cuota y formato de exportación

**Tipo:** comportamiento. **Intención:** definir una familia de algoritmos, encapsular cada uno y hacerlos intercambiables.

**Problema.** El importe de una suscripción en un periodo se calcula de tres formas:

- **Cuota mensual completa del nivel:** facturación recurrente (CU-16).
- **Cuota prorrateada por días:** **solo** cuando hay un alta a mitad de mes (CU-10, P4). La facturación recurrente siempre factura meses completos.
- **Cuota con una excepción comercial aprobada** (FR10), que puede combinarse con cualquiera de las anteriores.

En la entrega 2, `Suscripcion` tenía dos métodos separados (`calcularCuotaMensual()` y `calcularProrrateo()`) y la excepción se aplicaba fuera. Eso obliga a decidir con condicionales en cada sitio que factura. Lo mismo ocurre con las exportaciones (CU-39): CSV en UTF-8 o PDF.

**Solución.**

| Rol del patrón | Clase |
|---|---|
| Context | `Suscripcion` (nuevo método `importeDelPeriodo(desde, hasta)`, que sustituye a los dos anteriores) · `Exportacion` (`generar(datos : List<FilaInforme>) : Archivo`) |
| Strategy | `EstrategiaCuota` · `FormatoExportacion` |
| ConcreteStrategy | `CuotaMensualCompleta`, `CuotaProrrateada`, `CuotaConExcepcion` · `ExportacionCSV`, `ExportacionPDF` |

**Cómo se aplica.**

- `Suscripcion.importeDelPeriodo()` elige la estrategia según el periodo (completo o parcial) y según si hay una excepción vigente, y delega el cálculo.
- `CuotaConExcepcion` envuelve otra estrategia: calcula con ella y aplica el descuento o ajuste. Así un alta a mitad de mes con descuento combina prorrateo y excepción sin un condicional nuevo.
- `Exportacion` recibe el formato elegido por el usuario y no sabe cómo se genera cada archivo.

**Ejemplo.**

- **Cuota mensual con excepción.** Un cliente del nivel Pro (149 €/mes) tiene aprobada una excepción del 10 %. En CU-16, `importeDelPeriodo(1/12, 31/12)` usa `CuotaConExcepcion(base = CuotaMensualCompleta)`: 149 € − 10 % = **134,10 €**.
- **Alta a mitad de mes.** Si ese mismo cliente se hubiera dado de alta el 16/11 (CU-10), la base sería `CuotaProrrateada`: 149 € × 15/30 = 74,50 €, y con la excepción quedaría en **67,05 €**.

El redondeo al céntimo se hace una sola vez, en la estrategia (NFR9).

**Justificación.** El material de clase cita «controladores de pago» y la eliminación de condicionales largos como usos típicos del patrón. Las reglas de tarifas son de las que más cambian (revisión anual, CU-12), así que conviene aislarlas.

**Consecuencias.**

- \+ Cada regla de cálculo se prueba por separado.
- \+ Un formato o una forma de cobrar nueva es una clase nueva.
- − Hay que elegir la estrategia correcta en un único punto (`importeDelPeriodo`).

---

## 6. Template Method · procesos automáticos

**Tipo:** comportamiento. **Intención:** definir el esqueleto de un algoritmo en una operación y dejar que las subclases redefinan ciertos pasos.

**Problema.** El Planificador (actor *Temporizador*) lanza cuatro procesos:

- Facturación recurrente (CU-16).
- Recordatorios (CU-27).
- Vencimientos programados (CU-36).
- Informes programados (CU-40).

Todos hacen lo mismo:

1. Registrar el inicio de la ejecución.
2. Seleccionar los elementos.
3. Procesar cada elemento **en su propia transacción**, de modo que el fallo de uno no detenga a los demás (E2).
4. Registrar el fin como completa o incompleta.

Solo cambia *qué* se selecciona y *qué* se hace con cada elemento. En la demo este esqueleto está copiado en dos servicios: es el *code smell* **Duplicated Code**.

**Solución.**

| Rol del patrón | Clase |
|---|---|
| AbstractClass | `ProcesoProgramado` (método plantilla `ejecutar()`, pasos abstractos `seleccionarElementos()` y `procesarElemento()`, ganchos `alFallarElemento()` y `alFinalizar()`) |
| ConcreteClass | `FacturacionRecurrente`, `EnvioRecordatorios`, `AplicacionVencimientos`, `EnvioInformesProgramados` |

**Cómo se aplica.**

- `ejecutar()` no se redefine. Garantiza el orden de los pasos y el registro en `EjecucionProceso`.
- Cada proceso implementa sus dos pasos y, si lo necesita, un gancho.
- Por ejemplo, `FacturacionRecurrente.alFinalizar()` marca el periodo como *incompleto* si alguna suscripción ha fallado (CU-16, 4a).

**Ejemplo.** El 1 de diciembre el Planificador lanza `FacturacionRecurrente.ejecutar()`.

1. `seleccionarElementos()` devuelve las suscripciones activas.
2. Por cada una, `procesarElemento()` crea y emite su factura.
3. Si un cliente tiene los datos fiscales incompletos, `alFallarElemento()` anota el error y el bucle sigue.
4. Al final, `alFinalizar()` marca el periodo como incompleto.

El diagrama *Secuencia_Patrones_CU16* recorre este caso.

**Justificación.** Es la definición del patrón aplicada a una situación real. Gracias a él, el registro dentro de cada vuelta del bucle (decisión clave del diagrama de secuencia de CU-27) queda garantizado en todos los procesos, no solo en uno.

**Consecuencias.**

- \+ Un proceso nuevo solo implementa dos métodos.
- \+ El comportamiento ante fallos es uniforme.
- − La herencia ata los procesos a la clase base. Es aceptable, porque todos son procesos del Planificador.

---

## 7. Adapter · sistemas externos

**Tipo:** estructural. **Intención (GoF):** convertir la interfaz de una clase en otra que espera el cliente, para que trabajen juntas clases con interfaces incompatibles.

**Problema.** El sistema depende de servicios cuyas APIs no controlamos:

- Stripe: cobros y avisos firmados en JSON.
- Los extractos de Revolut: CSV con su propio formato.
- El proveedor de correo: SMTP.
- Microsoft: inicio de sesión corporativo.

Si el negocio usara esas APIs directamente, cualquier cambio del proveedor obligaría a tocar los casos de uso.

**Solución.**

| Rol del patrón | Clase |
|---|---|
| Target | `IPagos` (`solicitarCobro`, `verificarAviso`), `IMovimientosBancarios` (`leerExtracto`), `IEnvio` (`enviarCorreo`), `IIdentidad` (`autenticar`) |
| Adapter | `AdaptadorStripe`, `AdaptadorExtractoRevolut`, `AdaptadorCorreo`, `AdaptadorMicrosoft` |
| Adaptee | `StripeWebhookAPI`, `FormatoCSVRevolut`, `ServidorCorreoSMTP`, `MicrosoftEntraID` (externos) |

**Cómo se aplica.**

- `AdaptadorStripe.solicitarCobro()` crea el cobro en la pasarela (`createPaymentIntent`); lo usa el alta de CU-10, paso 4.
- `AdaptadorStripe.verificarAviso()` comprueba la firma del aviso y lo traduce a nuestro `AvisoPago` (id, importe, moneda, referencia). Con eso, CU-28 incluye CU-30 sin saber nada de Stripe.
- `AdaptadorExtractoRevolut.leerExtracto()` convierte cada fila del CSV en un `MovimientoBancario` para CU-29.

**Por qué dos interfaces de pagos.** En el diagrama de componentes, `IPagos` agrupa la pasarela (Stripe) y el banco (Revolut). Al bajar a clases separamos esa interfaz en `IPagos` e `IMovimientosBancarios` (segregación de interfaces). El extracto bancario no puede solicitar cobros ni verificar avisos, y obligar a su adaptador a implementarlos le dejaría métodos vacíos. El componente sigue ofreciendo lo mismo; solo se detalla en dos interfaces.

**Ejemplo.** Si Stripe cambia el formato de sus avisos, solo cambia `AdaptadorStripe.verificarAviso()`. CU-28 y CU-30 siguen recibiendo el mismo `AvisoPago`.

**Justificación.** Lleva al diagrama de clases la decisión **DD8** del diagrama de componentes: «los sistemas externos quedan tras interfaces; si un proveedor falla o se sustituye, solo se ve afectado un componente». En la demo ya se usa así: el correo es `CorreoSimulado`, una implementación de `IEnvio` que se cambiaría por el adaptador real sin tocar el resto.

**Consecuencias.**

- \+ El dominio no depende de ningún proveedor.
- \+ Los adaptadores se pueden sustituir por dobles en las pruebas.
- − Hay una clase más por sistema externo.

---

## 8. Factory Method · creación de facturas

**Tipo:** creacional. **Intención (GoF):** definir una interfaz para crear un objeto y dejar que las subclases decidan qué clase instanciar.

**Problema.** Se crean facturas desde cuatro casos de uso:

- Puntual (CU-15).
- Recurrente (CU-16).
- Prorrateo (CU-10).
- Rectificativa (CU-22).

Todas siguen los mismos pasos: copiar los datos fiscales del cliente, añadir líneas, calcular totales y dejarla en *borrador*. Lo que cambia es el tipo, la clase (`Factura` o `FacturaRectificativa`) y de dónde salen las líneas. En la demo esa preparación está repetida en tres métodos.

**Solución.**

| Rol del patrón | Clase |
|---|---|
| Creator | `CreadorFactura` (método `preparar()` y método fábrica `crearFactura()`) |
| ConcreteCreator | `CreadorFacturaPuntual`, `CreadorFacturaRecurrente`, `CreadorFacturaProrrateo`, `CreadorRectificativa` |
| Product | `Factura` · ConcreteProduct: `FacturaRectificativa` |

**Cómo se aplica.**

- `preparar()` es común a todos los creadores.
- Cada creador implementa `crearFactura()` (qué clase y tipo) y `crearLineas()` (de dónde salen las líneas):
  - El recurrente y el de prorrateo piden el importe a la `EstrategiaCuota` (patrón Strategy, §5).
  - El de rectificativas copia las líneas de la original en negativo para una anulación total.
- La factura resultante sigue siempre el mismo camino: CU-18 si hay que retenerla y CU-17 para emitirla.

**Ejemplo.** Para anular totalmente una factura (CU-22), `CreadorRectificativa.preparar(datos)` (con la factura original en `datos`) devuelve una `FacturaRectificativa` en borrador. Sus líneas son las de la original en negativo y su motivo es el indicado. Quien la pide trabaja con una `Factura` y no sabe qué subclase recibió.

**Justificación.** Aprovecha la herencia `FacturaRectificativa → Factura` de la entrega 2: el cliente del creador trabaja con `Factura` y no necesita saber qué subclase se instancia. Encaja con el diagrama de casos de uso, donde CU-10, CU-15, CU-16 y CU-22 incluyen todos CU-17.

**Consecuencias.**

- \+ La preparación se escribe una sola vez.
- \+ Una forma nueva de facturar es un creador nuevo.
- − Hay una jerarquía paralela a la de las facturas.

---

## 9. Singleton · configuración vigente

**Tipo:** creacional. **Intención (GoF):** garantizar que una clase tiene una sola instancia y proporcionar un punto de acceso global a ella.

**Problema.** Plazos de pago, umbrales de aprobación, impuestos permitidos y cadencia de recordatorios se leen en muchos casos de uso. La configuración está versionada (`vigenteDesde`, CU-42). Si cada componente la buscara por su cuenta, dos partes del sistema podrían usar versiones distintas a la vez.

**Solución.**

- `ProveedorConfiguracion` (constructor privado, `getInstancia()`) guarda la `Configuracion` vigente.
- `recargar()` se llama al guardar una nueva configuración en CU-42.
- La configuración anterior se conserva en la base de datos para no alterar el histórico.

**Ejemplo.** CU-18 pregunta `ProveedorConfiguracion.getInstancia().vigente().umbralImporteAtipico`. Si un administrador cambia el umbral en CU-42, la siguiente factura ya usa el nuevo valor en todo el sistema.

**Justificación y matiz.** Es el único punto de acceso a la configuración, como pide la regla de que todos los componentes usen los mismos parámetros.

En la implementación con Spring no se programa el Singleton a mano: el contenedor crea los servicios con ámbito *singleton*, que es el mismo patrón (en la demo, `ConfiguracionService`). Lo dejamos indicado para no confundirlo con una variable global.

---

## 10. Cómo colaboran los patrones

Los patrones no actúan por separado: en un caso de uso real se encadenan. Dos diagramas de secuencia lo muestran.

**CU-19 · aprobar una factura retenida** (*Secuencia_Patrones_CU19*). Encadena **Command + State + Observer**.

1. El administrador aprueba y `SolicitudAprobacion.aprobar()` comprueba los cuatro ojos.
2. Se publica `APROBACION_RESUELTA` (Observer).
3. Se ejecuta `ComandoEmitirFactura` (Command), que llama a `Factura.emitir()`. La factura delega en `EstadoAprobada.emitir()` (State).
4. `EstadoAprobada.emitir()` pide el número a `SerieFacturacion` y cambia el estado a `EstadoEmitida`.
5. Se publica `FACTURA_EMITIDA`: `RegistradorAuditoria` lo audita y `NotificadorInterno` avisa al solicitante.

**CU-16 · facturación recurrente** (*Secuencia_Patrones_CU16*). Encadena **Template Method + Factory Method + Strategy + State**.

1. `FacturacionRecurrente.ejecutar()` (Template Method) recorre las suscripciones.
2. Para cada una, `CreadorFacturaRecurrente` prepara la factura (Factory Method) y pide el importe a `Suscripcion.importeDelPeriodo()`, que usa `CuotaConExcepcion` sobre `CuotaMensualCompleta` (Strategy): 149 € − 10 % = 134,10 €.
3. La factura se emite a través de su estado (State).
4. Si una emisión falla, `alFallarElemento()` lo anota y el bucle sigue.
5. Al final, `alFinalizar()` cierra la ejecución.

## 11. Cambios en el diagrama de clases

**Elementos nuevos:** 57, en naranja en los diagramas. Son clases, interfaces, el enumerado `TipoEvento` y 4 clases externas de los adaptadores.

**Clases del modelo de la entrega 2 que cambian:**

| Clase | Cambio | Patrón |
|---|---|---|
| `Factura` | Atributo `estadoActual : EstadoDeFactura`. Operaciones nuevas que delegan en el estado: `retener`, `aprobar`, `rechazar`, `revertirPago`, `rectificar`, `anular`, `modificar` | State |
| `SolicitudAprobacion` | Guarda un `ComandoOperacion` y lo ejecuta al aprobar; la relación con `Aprobable` pasa a leerse «sobre» | Command |
| `Suscripcion` | `importeDelPeriodo(desde, hasta)` sustituye a `calcularCuotaMensual()` y `calcularProrrateo()` | Strategy |
| `Exportacion` | `generar(datos : List<FilaInforme>) : Archivo` delega en un `FormatoExportacion` | Strategy |
| Vista 4 (enumerados) | Nuevo enumerado `TipoEvento` | Observer |

**Diagramas** (mismo criterio de vistas que en la entrega 2):

| Diagrama | Qué muestra |
|---|---|
| `DiagramaClases_1_UsuariosControl`, `_2_Clientes`, `_3_Facturacion`, `_4_Enumerados` | Las vistas de detalle de la entrega 2 con los cambios de la tabla anterior y, en gris, las clases de los patrones a las que se enganchan |
| `DiagramaClases_5_VistaPatrones` | **Vista nueva:** mapa de los 8 patrones (solo el rol principal) y las clases del modelo a las que se enganchan |
| `Patron_1_State` … `Patron_8_Singleton` | Un diagrama por patrón con todas sus clases, sus roles y notas que explican el funcionamiento |
| `Patron_1b_MaquinaEstados` | Máquina de estados de la factura; cada estado indica su clase `EstadoXxx` |
| `Secuencia_Patrones_CU19`, `Secuencia_Patrones_CU16` | Colaboración de los patrones en dos casos de uso (§10) |
| `DiagramaClases_Patrones_Anexo_Completo` (PNG y SVG) | Todo junto, solo para consulta (se lee mejor el SVG con zoom, abriéndolo en el navegador) |

La vista general de la entrega 2 no cambia: muestra el modelo de dominio, y los patrones tienen su propia vista (5).

### Diccionario de clases nuevas

| Patrón | Clase | Rol | Qué hace |
|---|---|---|---|
| State | `EstadoDeFactura` | State | Define todas las operaciones; por defecto las rechaza |
| State | `EstadoBorrador` … `EstadoAnulada` (10) | ConcreteState | Cada una admite solo sus transiciones (tabla de §2) |
| Observer | `PublicadorEventos` | Subject | Mantiene los observadores y reparte cada evento |
| Observer | `ObservadorEventos` | Observer | Interfaz `interesadoEn(tipo)` + `actualizar(evento)` |
| Observer | `EventoNegocio`, `TipoEvento` | Datos | Qué pasó, sobre qué entidad, quién y cuándo |
| Observer | `NotificadorInterno` | ConcreteObserver | Crea notificaciones (R2) |
| Observer | `RegistradorAuditoria` | ConcreteObserver | Crea registros de auditoría (R3) |
| Observer | `GestorRecordatorios` | ConcreteObserver | Detiene recordatorios y cierra pausas al pagarse una factura |
| Observer | `ControlBajaPendiente` | ConcreteObserver | Avisa cuando la deuda de una baja pendiente llega a 0 (R6) |
| Command | `ComandoOperacion` | Command | Interfaz `ejecutar()`, `descripcion()`, `importe()` |
| Command | `ComandoEmitirFactura`, `ComandoEmitirRectificativa`, `ComandoAplicarExcepcion`, `ComandoCambiarNivel`, `ComandoReenviarFactura`, `ComandoExportarFactura` | ConcreteCommand | Una operación concreta lista para ejecutarse |
| Command | `AccionMasiva` | Invoker | Ejecuta un comando por elemento y resume el resultado (CU-35) |
| Strategy | `EstrategiaCuota` | Strategy | `calcular(suscripcion, desde, hasta)` |
| Strategy | `CuotaMensualCompleta`, `CuotaProrrateada`, `CuotaConExcepcion` | ConcreteStrategy | Mes completo · días del periodo (CU-10) · ajuste sobre otra estrategia |
| Strategy | `FormatoExportacion`, `ExportacionCSV`, `ExportacionPDF` | Strategy / ConcreteStrategy | Generan el archivo de la exportación |
| Template Method | `ProcesoProgramado` | AbstractClass | Esqueleto común de los procesos del Planificador |
| Template Method | `FacturacionRecurrente`, `EnvioRecordatorios`, `AplicacionVencimientos`, `EnvioInformesProgramados` | ConcreteClass | Pasos concretos de CU-16, CU-27, CU-36 y CU-40 |
| Adapter | `IPagos`, `IMovimientosBancarios`, `IEnvio`, `IIdentidad` | Target | Lo que el sistema espera de cada servicio externo |
| Adapter | `AdaptadorStripe`, `AdaptadorExtractoRevolut`, `AdaptadorCorreo`, `AdaptadorMicrosoft` | Adapter | Traducen entre nuestra interfaz y la del proveedor |
| Adapter | `StripeWebhookAPI`, `FormatoCSVRevolut`, `ServidorCorreoSMTP`, `MicrosoftEntraID` | Adaptee (externo) | APIs que no controlamos |
| Factory Method | `CreadorFactura` | Creator | `preparar()` común y `crearFactura()` abstracto |
| Factory Method | `CreadorFacturaPuntual`, `CreadorFacturaRecurrente`, `CreadorFacturaProrrateo`, `CreadorRectificativa` | ConcreteCreator | Deciden la clase, el tipo y las líneas |
| Singleton | `ProveedorConfiguracion` | Singleton | Punto único de acceso a la configuración vigente |

## 12. Impacto en el resto del diseño

- **Diagrama Entidad-Relación:** **ninguna tabla nueva**.
  - Los estados se siguen guardando en `factura.estado`.
  - Los observadores escriben en `notificacion` y `registro_auditoria`.
  - Los comandos se reconstruyen desde el arco de `solicitud_aprobacion`.
  - Las estrategias y los procesos son comportamiento, no datos.
- **Diagrama de componentes:** sin cambios en los componentes. Observer y Adapter detallan dentro de las clases lo que el diagrama ya decía (DD4, DD6, DD8). La única precisión es que la interfaz `IPagos` del componente se implementa con dos interfaces de clase, `IPagos` e `IMovimientosBancarios` (§7).
- **Diagramas de secuencia de la entrega 2:** siguen siendo válidos.
  - CU-17 (emitir) pasa por `EstadoBorrador.emitir()`.
  - CU-27 (recordatorios) es `EnvioRecordatorios`, una subclase de `ProcesoProgramado`.
- **Casos de uso v8:** no cambian. Los patrones son una decisión de diseño, no de requisitos.

### Trazabilidad

| Patrón | Casos de uso | Requisitos y reglas | Decisión de componentes |
|---|---|---|---|
| State | CU-15 a CU-30 | R4, FR14, FR15 | — |
| Observer | Todos los que auditan o avisan | R2, R3, R6 | DD4, DD6 |
| Command | CU-11, CU-12, CU-18, CU-19, CU-22, CU-35 | FR16, P8 | — |
| Strategy | CU-09, CU-10, CU-16, CU-39 | FR10, P4, NFR9 | — |
| Template Method | CU-16, CU-27, CU-36, CU-40 | E2 | — |
| Adapter | CU-01, CU-10, CU-20, CU-28, CU-29 | — | DD8 |
| Factory Method | CU-10, CU-15, CU-16, CU-22 | — | — |
| Singleton | CU-42 y los que usan parámetros | — | — |

## 13. Relación con la demo y con la refactorización

La demo de la entrega 2 se programó sin estos patrones. Cada patrón elimina un *code smell* concreto de su código (catálogo de la sesión 4.1):

| *Code smell* en la demo | Dónde | Patrón que lo elimina |
|---|---|---|
| Switch Statements | Comprobaciones del estado de la factura repetidas en los servicios | State |
| Shotgun Surgery | Llamadas a avisar y auditar en cada operación | Observer |
| Duplicated Code | Bucle de proceso copiado en facturación recurrente y recordatorios | Template Method |
| Duplicated Code | Preparación de la factura repetida en tres métodos | Factory Method |
| Condicionales para emitir tras aprobar | `confirmar()` vuelve a decidir si emite | Command |

Si queda tiempo, se puede refactorizar la demo aplicando estos patrones como parte del extra opcional.

## 14. Patrones que se valoraron y no se usan

- **Mediator:** Notificaciones ya centraliza la comunicación (DD6); con Observer basta.
- **Iterator:** los recorridos son colecciones estándar de Java; no aporta nada al diseño.
- **Decorator:** se pensó para la cuota con excepción. `CuotaConExcepcion` ya envuelve otra estrategia, y añadir otro patrón complicaría el diagrama.
- **Abstract Factory:** solo hay una familia de productos (facturas); con Factory Method basta.


