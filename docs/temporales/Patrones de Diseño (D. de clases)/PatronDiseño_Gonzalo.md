# **Patrones de Diseño · Gestor de facturas TurbineH**

**Grupo:** Ramón Llull · **Curso:** 3º B

**Base:** Documento de Requisitos v3, Diagrama de Componentes v1 y Diagrama de Clases (Versión final fusión).

## **1. Descripción General y contextualización**

Este documento recoge los **patrones de diseño de software (catálogo GoF)** aplicados sobre el modelo de clases del gestor de facturas y clientes de TurbineH. Su finalidad es refinar la arquitectura orientada a objetos para resolver problemas recurrentes de mantenibilidad, seguridad, control de estados e integración con terceros, manteniendo el bajo acoplamiento y la alta cohesión definidos en el diagrama de componentes.

El código fuente del diagrama UML asociado se encuentra en `PatronesDiseno_TurbineH.puml`.

## **2. Resumen de Patrones Aplicados**

Se han seleccionado **8 patrones de diseño** repartidos en las tres categorías clásicas (creacionales, estructurales y de comportamiento), justificados directamente por los requisitos del proyecto:

| Patrón | Categoría | Clases principales implicadas | Requisitos / CU | 
| ----- | ----- | ----- | ----- | 
| **Factory Method** | Creacional | `TokenTemporal`, `Invitacion`, `EnlaceRecuperacion` | FR1, FR3, NFR4 · CU-02, CU-03 | 
| **Adapter** | Estructural | `Cobro`, `Envio`, `Usuario` + interfaces `IPagos`, `IEnvio`, `IIdentidad` | FR1, FR18, FR20, FR28 · CU-20, CU-28 | 
| **Facade** | Estructural | `Factura`, `Cliente`, `PeriodoFacturacion`, `SerieFacturacion`, `DocumentoFactura` | FR14, FR17, NFR7 · CU-17 | 
| **Proxy** | Estructural | `DocumentoFactura`, `Sesion`, `CredencialAPI`, `Usuario` | FR2, FR17, NFR4, NFR5 · CU-13, CU-25 | 
| **State** | Comportamiento | `Factura` (`EstadoFactura`) y `Suscripcion` (`EstadoSuscripcion`) | FR9, FR14, FR15 · CU-09, CU-17, CU-22 | 
| **Observer** | Comportamiento | `RegistroAuditoria`, `Notificacion`, `Factura`, `Envio`, `SolicitudAprobacion` | FR21, FR26, NFR8 · CU-18, CU-26, CU-41 | 
| **Strategy** | Comportamiento | `Exportacion` (`CSV`, `PDF`, `ZIP`) | FR25 · CU-39, CU-40 | 
| **Template Method** | Comportamiento | `EjecucionProceso` (facturación recurrente, revisión anual, vencimientos) | FR13, FR19, NFR11 · CU-12, CU-16, CU-36 | 

## **3. Detalle de los Patrones**

### **A. Patrones Creacionales**

#### **1. Factory Method — Creación de `TokenTemporal`**

* **Problema:** El sistema genera distintos tipos de tokens de un solo uso (`Invitacion` para activar cuentas y `EnlaceRecuperacion` para restablecer contraseñas). Cada uno tiene reglas de caducidad distintas (por ejemplo, 15 minutos para recuperación según NFR4) y todos deben almacenarse como hash (`tokenHash`), nunca en claro.

* **Solución:** Se define una clase abstracta `FabricaToken` con el método de creación `crearToken(usuario)` y las subclases `FabricaInvitacion` y `FabricaEnlaceRecuperacion`.

* **Beneficio:** Centraliza la generación segura del hash y las reglas de caducidad en un único punto, evitando duplicar lógica de seguridad en los servicios de usuarios.

### **B. Patrones Estructurales**

#### **2. Adapter — Aislamiento de proveedores externos**

* **Problema:** TurbineH se integra con servicios de terceros con APIs heterogéneas: Stripe y Revolut para cobros (`Cobro`), Microsoft para autenticación corporativa (`Usuario`), y proveedores de correo y WhatsApp para notificaciones (`Envio`). El requisito FR28 exige que un fallo o cambio de proveedor nunca corrompa el dominio.

* **Solución:** Se crean adaptadores (`AdaptadorStripe`, `AdaptadorRevolut`, `AdaptadorCorreo`, `AdaptadorWhatsApp`) que implementan las interfaces internas del diagrama de componentes (`IPagos`, `IEnvio`, `IIdentidad`) y traducen las llamadas hacia las APIs externas.

* **Beneficio:** Desacopla completamente la lógica de negocio de las librerías de terceros y facilita la simulación de Stripe/WhatsApp en la fase de desarrollo.

#### **3. Facade — Orquestación de la emisión de facturas**

* **Problema:** Emitir una factura (CU-17) requiere coordinar múltiples clases en un orden estricto dentro de una transacción ACID (NFR7): validar datos fiscales en `Cliente`, comprobar que `PeriodoFacturacion` está abierto, verificar que no existe `SolicitudAprobacion` pendiente, asignar el número sin huecos desde `SerieFacturacion` y generar el PDF firmado en `DocumentoFactura`.

* **Solución:** La clase `FachadaFacturacion` (que implementa `IFacturacion`) expone un único método `emitirFactura()` que oculta toda esa complejidad a la interfaz web y al planificador.

* **Beneficio:** Reduce el acoplamiento de la capa de acceso y garantiza que ninguna factura se emita saltándose un paso legal o transaccional.

#### **4. Proxy (de protección) — Control de acceso RBAC y enlaces temporales**

* **Problema:** El requisito FR2 exige autorizar cada recurso en un único punto (interfaz web y API) según el rol y la cartera asignada, y el NFR4 obliga a proteger el acceso a `DocumentoFactura` mediante sesión activa o enlaces temporales de máximo 15 minutos.

* **Solución:** Se interpone `ProxySeguridadDocumentos` entre el consumidor y `ServicioDocumentosReal`. Antes de permitir la descarga, el proxy valida la `Sesion`, el `Rol` del usuario, la `CredencialAPI` o la vigencia del enlace temporal.

* **Beneficio:** Mantiene la lógica de seguridad separada de la lógica de almacenamiento y descarga de archivos.

### **C. Patrones de Comportamiento**

#### **5. State — Ciclo de vida de `Factura` (y `Suscripcion`)**

* **Problema:** `Factura` maneja 10 estados (`BORRADOR`, `PENDIENTE_APROBACION`, `APROBADA`, `EMITIDA`, `ENVIADA`, `NO_NOTIFICADA`, `VENCIDA`, `PAGADA`, `RECTIFICADA`, `ANULADA`) con reglas estrictas de transición e inmutabilidad tras la emisión (FR15). Gestionarlo con condicionales `if/else` o `switch` en cada método haría la clase frágil y difícil de mantener.

* **Solución:** Cada estado se modela como una clase que implementa `IEstadoFactura` (`EstadoBorrador`, `EstadoPendienteAprobacion`, `EstadoEmitida`, `EstadoPagada`, etc.). `Factura` delega en su estado actual qué operaciones están permitidas.

* **Beneficio:** Garantiza por diseño que una factura en `EstadoEmitida` rechace cualquier edición o borrado, y simplifica añadir nuevos estados en el futuro.

#### **6. Observer — Auditoría inmutable y notificaciones automáticas**

* **Problema:** Toda acción crítica debe quedar registrada en `RegistroAuditoria` sin posibilidad de alteración (FR26, NFR8), y eventos como rebotes de envío, impagos o aprobaciones pendientes deben generar una `Notificacion` al responsable del cliente (FR21).

* **Solución:** Las entidades de negocio publican eventos de dominio a través de `PublicadorEventos`. Dos observadores independientes —`ObservadorAuditoria` y `ObservadorNotificaciones`— reaccionan automáticamente creando los registros y avisos correspondientes.

* **Beneficio:** Alinea el modelo de clases con la decisión DD4 del diagrama de componentes (Auditoría como observador transversal independiente).

#### **7. Strategy — Formatos de `Exportacion`**

* **Problema:** El sistema debe generar informes en varios formatos (`CSV`, `PDF` y paquete periódico `ZIP` para la gestoría, según FR25), y en el futuro podrían añadirse nuevos formatos sin alterar la lógica de filtrado ni permisos de `Exportacion`.

* **Solución:** `Exportacion` delega la generación del archivo en una interfaz `IEstrategiaExportacion` con implementaciones concretas (`ExportadorCSV`, `ExportadorPDF`, `ExportadorPaqueteZIP`).

* **Beneficio:** Permite cambiar o ampliar el algoritmo de exportación en tiempo de ejecución cumpliendo el principio Abierto/Cerrado (OCP).

#### **8. Template Method — Ejecución de procesos programados**

* **Problema:** El Planificador ejecuta varios procesos periódicos distintos (facturación recurrente mensual en CU-16, revisión anual de tarifas en CU-12 y vencimientos programados en CU-36). Todos comparten el mismo ciclo de control: registrar inicio en `EjecucionProceso`, ejecutar la tarea de forma recuperable ante caídas sin duplicados (FR13, NFR11) y registrar el resultado final.

* **Solución:** La clase abstracta `ProcesoAutomatico` define el esqueleto fijo en `ejecutar()` y deja como paso abstracto `ejecutarLogica()`, que implementan `ProcesoFacturacionRecurrente`, `ProcesoRevisionAnual` y `ProcesoVencimientos`.

* **Beneficio:** Evita duplicar el código de control de errores, trazabilidad y recuperación en cada tarea programada.

## **4. Decisiones de diseño y patrones descartados**

* **Por qué NO se aplica Singleton a `Configuracion`:** Aunque es habitual plantear Singleton para parámetros globales, en TurbineH `Configuracion` es una entidad **versionada** (`vigenteDesde`) para que los cambios de parámetros no alteren el histórico (FR27). Hacerla Singleton rompería el versionado. En caso de necesitar una instancia única técnica, se aplicaría únicamente a un servicio de lectura o caché, nunca a la entidad de dominio.

* **Compatibilidad con el modelo de clases:** Los patrones introducen interfaces y clases de apoyo técnico (adaptadores, estados, observadores, fachadas) sin alterar las 40 entidades de dominio ni sus relaciones en el diagrama Entidad-Relación.

## **5. Trazabilidad con Requisitos y Casos de Uso**

| Patrón | Requisitos cubiertos | Casos de uso relacionados | 
| ----- | ----- | ----- | 
| Factory Method | FR1, FR3, NFR4 | CU-02, CU-03, CU-04 | 
| Adapter | FR1, FR18, FR20, FR28 | CU-01, CU-20, CU-28, CU-29 | 
| Facade | FR14, FR17, NFR7 | CU-17 | 
| Proxy | FR2, FR17, NFR4, NFR5 | CU-13, CU-14, CU-25 | 
| State | FR9, FR14, FR15 | CU-09, CU-17, CU-22, CU-23 | 
| Observer | FR21, FR26, NFR8 | CU-18, CU-26, CU-31, CU-41 | 
| Strategy | FR25 | CU-39, CU-40 | 
| Template Method | FR13, FR19, NFR11 | CU-12, CU-16, CU-36 | 
