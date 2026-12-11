# Gestor de facturas Turbine · Demo V1

Aplicación de demostración del diseño del **Grupo Ramón Llull** (3.º B, Análisis y Diseño de Aplicaciones, UMA).
Implementa el núcleo del sistema diseñado en las entregas 1 y 2: clientes y suscripciones, facturas puntuales y
recurrentes con aprobación, envío, cobros con conciliación (pago parcial), recordatorios, incidencias y dashboard.

**Stack (decisión D-01 del informe Scrum):** Spring Boot 3 (Java 21) + React + PostgreSQL 16.

---

## 1. Cómo arrancarla

### Opción A · Todo con Docker (recomendada)

Requisito: **Docker Desktop** abierto.

```bash
docker compose up --build
```

La primera vez tarda unos minutos (descarga imágenes y librerías). Cuando en el log aparezca
`Datos de ejemplo cargados.`, abre **http://localhost:8080**.

Para empezar de cero (borrar la base de datos y los PDF): `docker compose down -v`.

### Opción B · Rápida, con el .jar ya compilado

Requisitos: **Java 21** y Docker Desktop (solo para la base de datos).

1. `docker compose up -d db` (levanta solo PostgreSQL)
2. Doble clic en **`arrancar.bat`** (Windows) o `java -jar ejecutable/gestor-facturas.jar`
3. Abre **http://localhost:8080**

Si ya tenéis un PostgreSQL instalado, basta con crear la base de datos `turbine` (usuario y contraseña `turbine`)
y saltar el paso 1. Se puede cambiar la conexión con las variables `DB_URL`, `DB_USER` y `DB_PASSWORD`.

### Usuarios de la demo

Contraseña de todos: **`turbine123`** (en la pantalla de acceso hay botones para entrar con un clic).

| Usuario | Rol | Para qué sirve en la demo |
|---|---|---|
| laura@turbine.local | Usuario estándar | Responsable de Talleres Sol y Distribuciones Mar: solo ve sus clientes |
| carlos@turbine.local | Usuario estándar | Responsable de Logística Norte y Café Central |
| admin@turbine.local | Administrador (Marta) | Cobros, aprobaciones, rectificaciones, procesos, dashboard |
| super@turbine.local | Superadministrador (Ana) | Segundo administrador para enseñar los **cuatro ojos** |

La primera vez que arranca, la aplicación carga un histórico de ejemplo: dos meses de facturación recurrente,
cobros (uno parcial), una factura vencida, una incidencia con recordatorios pausados y un cobro sin identificar.

---

## 2. Guion para la demo (unos 5 minutos)

| # | Quién | Qué hacer | Qué enseña |
|---|---|---|---|
| 1 | Laura | Entrar. En **Inicio** se ven los avisos y lo pendiente | CU-01, CU-31 |
| 2 | Laura | **Clientes → Talleres Sol**: datos fiscales, contactos, suscripción, facturas | CU-07, CU-09 |
| 3 | Laura | **Nueva factura** a Talleres Sol (4 h de consultoría) → *Confirmar y emitir* | CU-15 → CU-17 → CU-20: número correlativo, PDF con huella, correo |
| 4 | Laura | Abrir **Ver PDF** y **Correo enviado** | Documentos y firma, correo simulado |
| 5 | Marta | **Nueva factura** a Distribuciones Mar de 5 × Implantación (7.260 €) → queda **retenida** | CU-18 (importe atípico) |
| 6 | Marta | **Aprobaciones**: no puede aprobarla («la creaste tú») | Principio de los cuatro ojos |
| 7 | Ana | **Aprobaciones → Aprobar**. Vuelve Marta y pulsa *Emitir factura aprobada* | CU-19 |
| 8 | Marta | En esa factura, **Pago con tarjeta (simulado)** de 2.000 € → pendiente 5.260 € | CU-28 + **pago parcial** con conciliación |
| 9 | Marta | **Repetir el último aviso de la pasarela** → «no se ha duplicado» | Idempotencia `UNIQUE (origen, referencia)` |
| 10 | Marta | **Cobros → Conciliar** el cobro sin identificar contra una factura | CU-29 (cola de revisión) |
| 11 | Marta | En la factura, **Revertir** una conciliación → queda en el histórico | Revertir no borra |
| 12 | Marta | **Procesos → Ejecutar ahora** (recurrentes del mes) y **Enviar recordatorios** | CU-16 y CU-27 (la factura pausada no recibe recordatorio) |
| 13 | Marta | **Rectificar / anular** una factura emitida → rectificativa R2026-0001 | CU-22 (herencia FacturaRectificativa) |
| 14 | Marta | **Dashboard** y **Auditoría** | CU-37 y registro inalterable |

Extra para preguntas: la **API para Brain** (IConsultaDeuda) responde así:

```bash
curl -H "X-API-Key: brain-demo-key" http://localhost:8080/api/v1/clientes/B11111111/deuda
```

---

## 3. Cómo encaja con el diseño

| Diseño (Entrega 2) | En el código |
|---|---|
| **Diagrama de componentes**: 6 capas, 16 componentes | Paquetes `acceso`, `negocio.*`, `servicios.*`, `infraestructura`, `auditoria`, `externos` |
| **Interfaces** IAuth, IClientes, IFacturacion, ICobros, IInformes, IDocumentos, IAlerta, ILog, IEnvio, IPagos, IConsultaDeuda | Interfaces Java con el mismo nombre; los componentes solo se llaman a través de ellas |
| La capa de acceso no tiene lógica (DD1) | `WebApi` y `ApiExterna` solo canalizan peticiones hacia las interfaces |
| Brain consume nuestra API (DD9) | `GET /api/v1/clientes/{nif}/deuda` con clave `X-API-Key` |
| Planificador = actor «Temporizador» (DD7) | `infraestructura/Planificador` con `@Scheduled` (día 1 a las 06:00 y cada día a las 08:00) |
| **Diagrama de clases** | Entidades JPA en `dominio/` con los mismos nombres: `Factura`, `LineaFactura`, `Conciliacion`… |
| Interfaz **Aprobable** | `dominio/Aprobable`, implementada por `Factura` |
| Herencia **FacturaRectificativa → Factura** | `@Inheritance(JOINED)`: tabla por subclase, como en el ER |
| Composición Factura ◆ LineaFactura | `cascade = ALL, orphanRemoval = true` + `ON DELETE CASCADE` en la BD |
| `SerieFacturacion.siguienteNumero()` | Método de la entidad, con la serie bloqueada (`SELECT … FOR UPDATE`) para que no haya huecos |
| **Diagrama físico ER** (38 tablas) | `backend/src/main/resources/db/migration/V1__esquema.sql`: las 38 tablas con sus CHECK, UNIQUE, índices parciales y disparadores |
| Regla de importes de la conciliación (disparador) | `fn_conciliacion_importes()` en PostgreSQL |
| Auditoría inalterable | Disparador que impide UPDATE y DELETE en `registro_auditoria` |
| **Diagramas de secuencia** CU-15, CU-17, CU-27 | `FacturacionService.confirmar()` → `emitir()` (el número se asigna **después** de validar) → `enviarFactura()`; `CobrosService.enviarRecordatorios()` registra **dentro** del loop (una transacción por factura) |

### Pruebas automáticas

`backend/src/test/java/.../FlujosPrincipalesTest.java`: 9 pruebas contra un PostgreSQL real (emisión y numeración
sin huecos, retención y cuatro ojos, pago parcial e idempotencia, disparador de importes, rectificativa,
recurrentes sin duplicados, baja con deuda, bloqueo tras 5 fallos). Se ejecutan con `mvn test` si hay una base de
datos `turbine_test` disponible.

---

## 4. Qué está simulado y qué no incluye

**Simulado** (para no depender de servicios externos en la demo):

- **Correo** (`externos/CorreoSimulado`): no sale nada a internet. Lo enviado se guarda en la tabla `envio`
  y se ve en *Correo enviado*. Si un contacto tiene «rebote» en su dirección, el envío falla (CU-26).
- **Pasarela de pago (Stripe)**: el botón «Pago con tarjeta» llama al mismo webhook que usaría Stripe.
- **Firma digital del PDF**: se calcula y guarda la huella SHA-256; la firma con certificado es simulada.

**Fuera del alcance de la demo:** inicio de sesión con Microsoft, invitaciones y recuperación de contraseña,
gestión de usuarios y roles, delegaciones, importación CSV, excepciones comerciales y revisión anual de tarifas,
exportaciones e informes programados, copias de seguridad y pantalla de configuración. Las tablas existen
(el esquema es el ER completo), pero no tienen pantallas.

**Seguridad:** es una demo; no se ha endurecido (CSRF desactivado, sin HTTPS, contraseñas de ejemplo).

---

## 5. Estructura

```
backend/   Spring Boot · src/main/java/com/turbine/gestor
  acceso/          Interfaz web y API REST (sin lógica)
  negocio/         auth · clientes · facturacion · cobros · informes
  servicios/       documentos (PDF) · notificaciones (avisos y correo)
  infraestructura/ planificador, configuración y datos de ejemplo
  auditoria/       registro inalterable
  externos/        correo simulado
  dominio/         entidades del diagrama de clases
  repositorio/     acceso a la base de datos
  resources/db/migration/  esquema del ER (Flyway)
frontend/  React + Vite (se compila dentro del backend)
```

Para desarrollar la interfaz: arrancar el backend y, en `frontend/`, `npm install` y `npm run dev`
(abre http://localhost:5173 con recarga automática).
