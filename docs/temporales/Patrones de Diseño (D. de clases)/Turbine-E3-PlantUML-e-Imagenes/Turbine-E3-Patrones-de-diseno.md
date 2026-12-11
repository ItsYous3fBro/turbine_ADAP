# Patrones de diseño de TurbineH

**Entrega 3 · Apartado 3 · Gestor de facturas TurbineH**  
**Grupo Ramón Llull · 3.º B**

Este documento describe los ocho patrones incorporados al diagrama de clases de la Entrega 2. Para cada patrón se explica qué problema resuelve, cómo se aplica a los casos de uso y qué clases, operaciones o relaciones añade al UML. Las comprobaciones de cada apartado describen el comportamiento esperado del diseño.

## 1. Resumen y trazabilidad

| Patrón | Tipo | Aplicación en TurbineH | Casos de uso principales |
|---|---|---|---|
| State | Comportamiento | Transiciones del ciclo de vida de una factura | CU-17 a CU-20, CU-22, CU-26, CU-27, CU-29 y CU-30 |
| Observer | Comportamiento | Avisos internos de cobros y rebotes de correo | CU-26, CU-30, CU-31 y CU-42 |
| Command | Comportamiento | Reenvío y cambio de prioridad en acciones masivas | CU-21, CU-32 y CU-35 |
| Strategy | Comportamiento | Exportación de informes en CSV y PDF | CU-39 y CU-40 |
| Template Method | Comportamiento | Importación de clientes y facturas históricas en CSV | CU-08 |
| Adapter | Estructural | Entrada de cobros de Stripe, Revolut y extractos bancarios | CU-28, CU-29 y CU-30 |
| Factory Method | Creación | Preparación de distintos tipos de borradores de factura | CU-10, CU-15, CU-16 y CU-22 |
| Singleton | Creación | Acceso a la configuración vigente mediante un gestor por proceso | CU-42 |

## 2. Patrones aplicados

### 2.1. State · Ciclo de vida de la factura

**Problema y aplicación.** Las operaciones permitidas dependen del estado actual. Un borrador puede quedar pendiente de aprobación, mientras que una factura vencida solo puede pasar a pagada si una conciliación validada cubre su saldo. State concentra las reglas de transición en clases específicas y permite que `Factura` delegue esa decisión. Las comprobaciones de emisión, conciliación y auditoría se mantienen en el flujo de negocio. Requisitos FR14, FR15, FR16, FR18, FR19 y FR20. Regla R4.

**Cambios en el UML**

- `Factura` incorpora `resolverEstado : ResolutorEstadoFactura` y `aplicarEvento(evento, estadoPrevio)` como operación privada. `ResolutorEstadoFactura` selecciona el comportamiento según el valor de `EstadoFactura` guardado en la factura.
- Se añade `EstadoFacturaOperativo`, con `siguiente(evento, factura, estadoPrevio)`, y diez realizaciones, una por estado desde `FacturaBorrador` hasta `FacturaAnulada`. Entre ellas están `FacturaPendienteAprobacion`, `FacturaVencida` y `FacturaPagada`.
- Se conserva el enumerado `EstadoFactura` y se añade `EventoFactura`. `VENCER`, `SALDAR` y `REABRIR_POR_REVERSION` son hechos que provocan transiciones. `migrada` e `incobrable` siguen siendo marcas de `Factura`.

**Comprobación de diseño.** Rechazar una factura pendiente de aprobación la devuelve a borrador. Una factura vencida conserva ese estado tras un pago parcial y pasa a pagada al cubrirse el saldo. Si se revierte esa conciliación y vuelve a haber saldo, se recupera el estado anterior.

[PlantUML](PlantUML/Patron_1_State.puml) · [Imagen](Imagenes/Patron_1_State.png)

### 2.2. Observer · Avisos internos de cobros y rebotes

**Problema y aplicación.** Un cobro confirmado o un rebote puede requerir una tarea en la bandeja del usuario y, según la configuración, un aviso por correo interno. Observer permite que cada canal reaccione al mismo hecho. Los destinatarios se resuelven según R2. Por ejemplo, un aviso de cartera se dirige al responsable vigente del cliente o al delegado activo. Requisitos FR18, FR20 y FR21.

**Cambios en el UML**

- `ServicioCobros` y `ServicioEnvios` publican mediante `IAlerta`. `PublicadorAlertas` realiza esa interfaz y mantiene de cero a muchos suscriptores de tipo `ObservadorAlerta`, a los que llama con `actualizar(evento)`.
- Se añade `EventoAlerta`, asociado a uno o más usuarios destinatarios y, cuando procede, a una `Factura`. `ObservadorBandeja` crea la `Notificacion`, que incorpora `idEvento` opcional para identificar su evento de origen.
- `ObservadorCorreoInterno` obtiene la versión vigente de `GestorConfiguracion`, consulta `Configuracion.canalesNotificacion(tipo)` y usa `IEnvio` si el canal de correo está habilitado.

**Comprobación de diseño.** Si rebota el envío de una factura y hay una delegación activa, el delegado recibe la tarea. Procesar de nuevo el mismo rebote debe conservar una sola tarea para ese evento y destinatario.

[PlantUML](PlantUML/Patron_2_Observer.puml) · [Imagen](Imagenes/Patron_2_Observer.png)

### 2.3. Command · Acciones masivas

**Problema y aplicación.** Reenviar facturas y cambiar la prioridad de incidencias tienen reglas diferentes, pero ambas acciones requieren preparar la selección, confirmar, comprobar permisos por elemento y contar los resultados. Command encapsula cada acción y permite que un mismo ejecutor coordine esos pasos. Requisito FR23.

**Cambios en el UML**

- Se añaden `EjecutorAccionMasiva`, `AccionMasivaPreparada`, `ComandoAccion` y `ResultadoAccionMasiva`. La selección preparada pertenece a un usuario y compone uno o más comandos. El ejecutor prepara la selección y la procesa mediante `ejecutarConfirmada()`.
- `ReenviarFacturaCommand` y `PriorizarIncidenciaCommand` realizan `ComandoAccion`. El primero referencia la factura seleccionada y delega en `ServicioEnvios.reenviarFactura()`. El segundo referencia la incidencia y utiliza `Incidencia.cambiarPrioridad()`.
- `ResultadoAccionMasiva` registra el número de operaciones procesadas y fallidas, con sus motivos. El diseño prevé revalidar el permiso y el estado de cada elemento al ejecutarlo y continuar con los demás si alguno falla.

**Comprobación de diseño.** Si se confirman tres reenvíos y una factura deja de estar autorizada antes de la ejecución, el resultado debe registrar dos éxitos y un fallo. Cada reenvío válido registra un nuevo `Envio` asociado a su factura existente.

[PlantUML](PlantUML/Patron_3_Command.puml) · [Imagen](Imagenes/Patron_3_Command.png)

### 2.4. Strategy · Exportación de informes

**Problema y aplicación.** CSV y PDF comparten los filtros, el control de permisos y los datos de partida. Cambia la forma de escribir el archivo. Strategy permite elegir el formateador correspondiente al formato solicitado. Requisitos FR2, FR8 y FR25.

**Cambios en el UML**

- Se añaden `ServicioInformes`, la interfaz `FormateadorInforme` y las estrategias concretas `FormateadorCSV` y `FormateadorPDF`. Ambas realizan `formatear(datos)`.
- `Exportacion.generar()` pasa a recibir `datos` y un `formateador`. Delega la escritura en la estrategia seleccionada por `ServicioInformes`, que trabaja con los registros que el solicitante puede consultar.
- `ProgramacionInforme` depende de `ServicioInformes` para reutilizar la exportación con los permisos vigentes de quien programó el informe.

**Comprobación de diseño.** Para el mismo usuario, los mismos datos y los mismos filtros, ambos formatos deben incluir los mismos registros. Al regenerar un informe o ejecutarlo de forma programada se aplican los permisos vigentes.

[PlantUML](PlantUML/Patron_4_Strategy.puml) · [Imagen](Imagenes/Patron_4_Strategy.png)

### 2.5. Template Method · Importación CSV

**Problema y aplicación.** Importar clientes e importar el histórico de facturas exige mapear las columnas, previsualizar las filas, confirmar y generar un resultado. Cuando cambia el tipo de importación, cambian las columnas, las validaciones y la entidad que se guarda. Template Method comparte el flujo y deja estos pasos variables en las subclases. Requisitos FR4, FR7 y FR8.

**Cambios en el UML**

- Se añade `ImportadorCSV` como clase abstracta. Define `proponerMapeo()` y fija `previsualizar()` y `confirmar()`. Las subclases concretan `columnasEsperadas()`, `validarFila()` y `guardarFila()`.
- `ImportadorClientesCSV` hereda de `ImportadorCSV` y trabaja con `Cliente`. `ImportadorHistoricoFacturasCSV` aplica la misma estructura a `Factura` y conserva el número original al registrar el histórico como migrado.
- `PrevisualizacionCSV` conserva el mapeo, las filas válidas y los errores antes de confirmar. `ImportadorCSV` utiliza la clase existente `Importacion` para registrar el resultado definitivo.

**Comprobación de diseño.** Un CSV con un cliente válido y otro con NIF duplicado debe mostrar ambos resultados y guardar solo el primero tras confirmar. Las facturas históricas se conservan marcadas como migradas para excluirlas del flujo de cobro y recordatorios.

[PlantUML](PlantUML/Patron_5_TemplateMethod.puml) · [Imagen](Imagenes/Patron_5_TemplateMethod.png)

### 2.6. Adapter · Integración de cobros

**Problema y aplicación.** Stripe comunica cobros por avisos y Revolut y el banco los proporcionan mediante extractos. Adapter traduce cada entrada a una representación común. Así, el servicio de cobros puede reutilizar la lógica de registro y conciliación. Requisitos FR20, FR28 y NFR7.

**Cambios en el UML**

- `ServicioCobros` depende de `IPagos`, cuya operación `normalizar(entrada)` devuelve una lista de `MovimientoCobro`.
- `AdaptadorStripe`, `AdaptadorRevolut` y `AdaptadorExtractoBancario` realizan `IPagos` y dependen, respectivamente, de `PasarelaStripe`, `FormatoRevolut` y `FormatoExtractoBancario`.
- `MovimientoCobro` contiene origen, clave, referencia de factura si existe, importe, moneda y fecha. `Cobro` incorpora `claveOrigen` para identificar el movimiento dentro de su origen. `ServicioCobros` registra `Cobro` y utiliza `Conciliacion` para aplicarlo a `Factura`.

**Comprobación de diseño.** Reimportar una clave ya registrada para el mismo origen debe conservar un solo cobro. Una referencia dudosa o un importe que no coincide en la conciliación automática debe pasar a revisión. Si se valida un pago parcial, la factura conserva el saldo pendiente.

[PlantUML](PlantUML/Patron_6_Adapter.puml) · [Imagen](Imagenes/Patron_6_Adapter.png)

### 2.7. Factory Method · Creación de borradores de factura

**Problema y aplicación.** Una factura puntual, una recurrente, una de prorrateo y una rectificativa pueden prepararse como borrador, pero sus datos de partida y su construcción difieren. Factory Method comparte la preparación y permite que cada creador concreto elija cómo construir el borrador. La aprobación, numeración, firma y emisión corresponden a sus flujos posteriores. Requisitos FR12, FR13, FR15 y FR17.

**Cambios en el UML**

- Se añade `CreadorFactura`, clase abstracta que expone `preparar(datos)` y define `crearFactura(datos)` como método de creación que implementan sus subclases.
- `CreadorFacturaPuntual`, `CreadorFacturaRecurrente` y `CreadorFacturaProrrateo` crean objetos `Factura` con su `TipoFactura` correspondiente. Los dos últimos dependen de `Suscripcion` para obtener los datos de cuota o de prorrateo.
- `CreadorFacturaRectificativa` crea una `FacturaRectificativa`. Se conserva su herencia de `Factura` y su asociación con la factura original.

**Comprobación de diseño.** Preparar una rectificativa devuelve un borrador vinculado a la original. El número, la firma y el almacenamiento se resuelven en CU-17 cuando la rectificativa supera los controles de emisión.

[PlantUML](PlantUML/Patron_7_FactoryMethod.puml) · [Imagen](Imagenes/Patron_7_FactoryMethod.png)

### 2.8. Singleton · Acceso a la configuración vigente

**Problema y aplicación.** Varios servicios necesitan los parámetros vigentes. Singleton establece un único gestor por proceso, inicializado al arrancar, que consulta el repositorio compartido. El repositorio conserva las versiones de `Configuracion`. Requisitos FR21, FR26 y FR27.

**Cambios en el UML**

- Se añade `GestorConfiguracion`, con constructor privado, el atributo estático `unicaInstancia` y las operaciones estáticas `inicializar()` e `instancia()`. El gestor ofrece `vigente()` y `publicar(nueva, actor)`.
- Se añade `RepositorioConfiguracion`, con `obtenerVigente()` y `publicarConAuditoria()`. Su relación con `Configuracion` y `RegistroAuditoria` representa la publicación de una versión con su registro de auditoría en la misma operación.
- `ObservadorCorreoInterno` utiliza el gestor para obtener la versión vigente antes de consultar el canal. La publicación exige autorización de superadministrador y validación de la configuración.

**Comprobación de diseño.** Tras publicar una nueva configuración, el siguiente aviso debe utilizar los canales vigentes. La versión anterior y el registro de auditoría deben conservarse.

[PlantUML](PlantUML/Patron_8_Singleton.puml) · [Imagen](Imagenes/Patron_8_Singleton.png)

## 3. Cambios en las vistas de clases

| Vista | Cambios respecto a la Entrega 2 | Archivos |
|---|---|---|
| **1. Usuarios y control** | Incorpora Observer para alertas, Strategy para informes, Command para acciones masivas y Singleton para configuración. Desde esta vista se ven las conexiones con facturas, cobros e incidencias mediante referencias. | [PlantUML](PlantUML/DiagramaClases_1_UsuariosControl.puml) · [Imagen](Imagenes/DiagramaClases_1_UsuariosControl.png) |
| **2. Clientes y suscripciones** | Añade el importador abstracto, los importadores concretos y la previsualización CSV. Se conectan con `Cliente`, `Factura` e `Importacion`. | [PlantUML](PlantUML/DiagramaClases_2_Clientes.puml) · [Imagen](Imagenes/DiagramaClases_2_Clientes.png) |
| **3. Facturación y cobros** | Incorpora State, Factory Method y Adapter. Muestra `Factura.aplicarEvento()`, `Cobro.claveOrigen` e `Incidencia.cambiarPrioridad()`, además de la referencia a `IAlerta` para los avisos de cobro. | [PlantUML](PlantUML/DiagramaClases_3_Facturacion.puml) · [Imagen](Imagenes/DiagramaClases_3_Facturacion.png) |
| **4. Enumerados** | Añade `EventoFactura` con los eventos del ciclo de facturación y conserva los valores de `EstadoFactura`. | [PlantUML](PlantUML/DiagramaClases_4_Enumerados.puml) · [Imagen](Imagenes/DiagramaClases_4_Enumerados.png) |
| **5. Vista general de patrones** | Presenta los ocho patrones juntos, con sus participantes principales y sus conexiones con el resto del modelo. | [PlantUML](PlantUML/DiagramaClases_5_VistaPatrones.puml) · [Imagen](Imagenes/DiagramaClases_5_VistaPatrones.png) |
| **Anexo completo** | Integra el dominio de la Entrega 2 con las clases, interfaces, operaciones y relaciones de los ocho patrones. | [PlantUML](PlantUML/DiagramaClases_Patrones_Anexo_Completo.puml) · [Imagen](Imagenes/DiagramaClases_Patrones_Anexo_Completo.png) |

## 4. Relación entre los patrones

- **Creación, emisión y cobro.** Factory Method construye el borrador. State gobierna los cambios de estado durante la aprobación, emisión, envío y cobro. Adapter normaliza los movimientos externos antes de conciliarlos. Tras un hecho de cobro, Observer publica el aviso correspondiente.
- **Reenvío masivo y seguimiento.** Command ejecuta cada reenvío mediante `ServicioEnvios`. El historial se vincula a la factura existente. Si después se registra un rebote, Observer lo comunica al responsable correspondiente.
- **Configuración y alertas.** Singleton permite obtener la versión vigente. Observer usa esa versión al decidir si cursa el aviso por correo interno.
- **Intercambio de datos.** Template Method fija el proceso de entrada de filas CSV. Strategy selecciona el algoritmo de salida del informe según el formato elegido.

## 5. Documentación de referencia

- Guía de la **Entrega 3**, apartado «Patrones de diseño».
- `docs/Finales/DOCUMENTACION DE REQUISITOS FINAL.md`.
- `docs/Finales/Diagrama Casos de Uso/CasosdeUso_Yousef_v7.md`.
- `docs/Finales/Diagrama Clases/Diagramas PUML Final/DiagramaClases_Anexo_Completo.puml`.
- `docs/Finales/Diagrama Componentes/DOCUMENTACION DIAGRAMA DE COMPONENTES.md`.
