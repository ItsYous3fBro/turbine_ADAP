# Interfaz de la demo · comparativa con el diseño del equipo

**Grupo:** Ramón Llull · 3.º B · **Entrega 3**
**Fuentes:**

- Diseño en Penpot *Interfaz GestorTurbine definitiva*: 67 pantallas y la página de componentes.
- Demo de la entrega 2 (Spring Boot + React + PostgreSQL).

## 1. Qué se ha hecho

La interfaz de la demo se ha rehecho con el sistema visual del diseño:

- **Colores:** tema oscuro, azul de acción `#1375fe`, superficies `#0a1628`/`#0f1e35` y estados verde, naranja y rojo.
- **Identidad:** logotipo y fondo del propio archivo de Penpot.
- **Estructura de las pantallas:**
  - barra lateral de iconos con contadores, la campana y el avatar abajo;
  - migas, título y subtítulo en cada pantalla;
  - tarjetas KPI con icono;
  - estados en píldora con punto de color;
  - pestañas;
  - modales de confirmación.

Además se han incorporado las ideas del diseño que mejoran la demo. Algunas han necesitado pequeños cambios en el backend; todas están probadas: 10 pruebas automáticas y un recorrido completo con el navegador.

## 2. Ideas del diseño incorporadas

| Pantalla del diseño | Idea | Cómo queda en la demo |
|---|---|---|
| 01 · 02 | Portada con lema y tres ventajas | Portada y acceso en la misma vista; los perfiles de la demo (02.4) son botones de acceso rápido |
| 10 · 19 | Un panel de inicio distinto por rol | **Usuario estándar:** KPI, notificaciones, anillo con el estado de sus facturas y las vencidas. **Administración:** por aprobar, cobros en revisión, vencidas, pendiente y «cobro del mes» |
| 11 | Filtros combinables en clientes | Búsqueda, estado, responsable y deuda, con paginación |
| 12 · 12.1–12.3 | Ficha con pestañas y barra de acciones | *Datos y contactos · Suscripción · Facturas · Incidencias · Historial*. El historial sale de la auditoría del cliente |
| 13 · 12.4 | Alta con contactos por función | Datos fiscales a la izquierda y contactos (comercial, administración, impagos) a la derecha; botón *Guardar y crear suscripción* |
| 15 · 15.1 | Comprobación de deuda antes de la baja | Muestra el saldo y avisa de que quedará en *baja pendiente* (R6) |
| 14 · 14.3 | Suscripción actual + revisión + histórico | Pausar (con motivo), reactivar, cancelar, cambio de nivel e histórico |
| 20 | Filtros, etiquetas *migrada* / *incobrable* y paginación | Estado, tipo, rango de fechas y suma de lo pendiente en la selección |
| 21 | Detalle con barra de acciones y tarjetas laterales | Conceptos con historial de estados y totales; cobros aplicados; registro de envíos; recordatorios de cobro; datos del documento |
| 22 | Resumen fijo con aviso de aprobación | El resumen calcula en vivo el IVA por tipo y avisa *antes* de emitir si la factura se retendrá (importe o descuento) |
| 23 | Vista previa antes de emitir | Documento con el aspecto del PDF, destinatarios del envío y aviso de aprobación; el número se asigna al emitir |
| 24 · 24.1 | Pestañas por tipo y rechazo con motivo | Sustituye los `prompt()` del navegador por un modal con motivo obligatorio |
| 25 | Rectificar con comparativa | Página propia: nueva cantidad o precio por línea, diferencia por línea y comparativa original / rectificada |
| 26 | Declarar incobrable | **Funcionalidad nueva (CU-23)**: modal con pendiente, antigüedad, gestiones hechas y «qué va a pasar» |
| 27 · 27.1 | Cierre de periodo con lo pendiente y confirmación fuerte | KPI del mes, lista de lo pendiente y confirmación escribiendo `CERRAR` |
| 28 · 29 | Cola de revisión con reparto | Se elige un cobro y se reparte entre una o varias facturas, con *total aplicado* y *diferencia* |
| 28.1 | Revertir con motivo | Modal con motivo obligatorio (antes era un `prompt()`) |
| 31 | Notificaciones con borde por tipo, leída / atendida | Bandeja propia con filtros *Todas · No leídas · Pendientes de atender* |
| 32 · 33 | Incidencias con recuento por prioridad y detalle | Listado con filtros y página de detalle con hilo de comentarios, notas privadas y recordatorios de la factura |
| 07 · 07.1 | Mi perfil y confirmar cierre de sesión | Datos de la cuenta, seguridad y cierre de sesión con confirmación |
| 09.1 · 09.2 | Auditoría con filtros; procesos con estado | Filtros por usuario, entidad, acción y fecha; estado de la última ejecución de cada proceso |

**Cambios en el backend** necesarios para estas ideas:

- `POST /api/facturas/{id}/incobrable` (CU-23): solo para administradores y facturas vencidas y no pagadas. La factura deja de contar como deuda y no recibe recordatorios; si el cliente estaba en *baja pendiente* y su deuda llega a cero, avisa al responsable (R6).
- Las facturas **migradas** tampoco reciben recordatorios (R4).
- `POST /api/notificaciones/{id}/leida` y `/atendida`.
- La ficha del cliente incluye su historial de auditoría y el detalle de factura incluye los contactos destinatarios.
- Prueba automática nueva para CU-23.

## 3. Ideas de nuestra demo que se mantienen (el diseño no las tenía)

- **Pago con tarjeta simulado** y el botón *Repetir el último aviso de la pasarela*: demuestran el pago parcial y la idempotencia.
- **Correo enviado:** bandeja del correo simulado para enseñar lo que recibe el cliente.
- **Procesos ejecutables a mano:** facturación recurrente y recordatorios, para no esperar al Planificador durante la presentación.
- **Huella SHA-256 del PDF** en el detalle de factura.
- **Avisos flotantes** de éxito o error tras cada acción, con el mensaje de la regla de negocio que falla.

## 4. Ideas del diseño que no se han incorporado, y por qué

| Pantalla | Motivo |
|---|---|
| 02.1 Crear cuenta | Contradice CU-03: las cuentas se crean **por invitación** de un administrador, no con registro libre |
| 02.4 Elección de rol tras iniciar sesión | El rol lo fija la cuenta (FR2); elegirlo al entrar permitiría a un usuario estándar entrar como administrador. En la demo solo se usa como acceso rápido a los usuarios de ejemplo |
| 02.2 · 02.5 Validaciones | Marcadas en el propio diseño como «no en implementación» |
| Acceder con Microsoft | Necesita un inquilino real de Entra ID: el botón aparece desactivado y lo explica |
| 06 · 08 Usuarios y roles, invitar, promover | Fuera del alcance de la demo (no hay pantallas de gestión de usuarios en el backend) |
| 09 · 09.3 Parámetros de negocio versionados | La configuración se lee del backend, pero editarla queda fuera del alcance |
| 14.1 · 14.2 Proponer excepción o cambio de nivel con aprobación | El backend de la demo solo retiene facturas y rectificativas; el cambio de nivel se aplica directamente |
| 16 Importar CSV · 18 Asignar y delegar | Fuera del alcance de la demo |
| 21 Enlace temporal del PDF | No implementado en el backend |
| 30 Búsqueda global y acciones masivas | Fuera del alcance; los filtros de cada listado cubren la demo |
| 34 Exportar informes · 36 Objetivos | Fuera del alcance (el dashboard sí compara con el objetivo del mes) |
| 35 Facturación por tramo | El backend del dashboard no agrega por nivel de tarifa |

## 5. Detalles a corregir en el diseño de Penpot (antes de entregarlo)

- **Pantalla 28:** el panel «Parámetros de subscripción» se superpone a la tabla de ingresos; parece un resto de otra pantalla.
- **Pantallas 28.1, 29.1 y 29.2:** aparece el texto «Operación registrada en el prototipo»; conviene un mensaje real.
- **Formato del número de factura:** el diseño usa `F-2026-0042` y la demo y el ER, `F2026-0042`. Conviene unificarlo.
- **Erratas:**
  - «Subscripcion» en la pantalla 14;
  - «su estdo» en la 06;
  - «Text xs Reguar» en las tipografías.
- **Pantalla 02.1:** si se mantiene, debería describirse como *activar cuenta* desde el enlace de invitación (CU-03), no como registro libre.
