-- =====================================================================
-- Gestor de facturas Turbine · Grupo Ramón Llull · 3.º B
-- Esquema físico: traducción directa del Diagrama ER (versión fusión).
-- 38 tablas · mismos nombres, tipos, claves, CHECK e índices que el ER.
-- Política de borrado: RESTRICT salvo composiciones y herencia (CASCADE).
-- =====================================================================

-- ---------- Vista 1 · Usuarios, acceso, control e informes ----------

CREATE TABLE usuario (
    id                 BIGSERIAL PRIMARY KEY,
    nombre             VARCHAR(100) NOT NULL,
    email              VARCHAR(150) NOT NULL UNIQUE,
    hash_contrasena    VARCHAR(255),
    cuenta_microsoft   VARCHAR(150) UNIQUE,
    rol                VARCHAR(20)  NOT NULL CHECK (rol IN ('ESTANDAR','ADMINISTRADOR','SUPERADMINISTRADOR')),
    estado             VARCHAR(20)  NOT NULL CHECK (estado IN ('INVITADA','ACTIVA','BLOQUEADA','DESACTIVADA')),
    intentos_fallidos  INTEGER      NOT NULL DEFAULT 0 CHECK (intentos_fallidos >= 0),
    bloqueado_hasta    TIMESTAMPTZ
);

CREATE TABLE sesion (
    id                BIGSERIAL PRIMARY KEY,
    usuario_id        BIGINT      NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    creada_en         TIMESTAMPTZ NOT NULL,
    ultima_actividad  TIMESTAMPTZ NOT NULL,
    expira_en         TIMESTAMPTZ NOT NULL,
    activa            BOOLEAN     NOT NULL
);
CREATE INDEX idx_sesion_usuario_activa ON sesion (usuario_id) WHERE activa;

CREATE TABLE token_temporal (
    id               BIGSERIAL PRIMARY KEY,
    usuario_id       BIGINT       NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    tipo             VARCHAR(20)  NOT NULL CHECK (tipo IN ('INVITACION','RECUPERACION')),
    token_hash       VARCHAR(255) NOT NULL UNIQUE,
    fecha_caducidad  TIMESTAMPTZ  NOT NULL,
    usado            BOOLEAN      NOT NULL DEFAULT FALSE
);

CREATE TABLE credencial_api (
    id          BIGSERIAL PRIMARY KEY,
    sistema     VARCHAR(100) NOT NULL UNIQUE,
    hash_clave  VARCHAR(255) NOT NULL,
    activa      BOOLEAN      NOT NULL DEFAULT TRUE,
    ultimo_uso  TIMESTAMPTZ
);

-- ---------- Vista 2 · Clientes y suscripciones ----------

CREATE TABLE cliente (
    id                    BIGSERIAL PRIMARY KEY,
    responsable_id        BIGINT       NOT NULL REFERENCES usuario(id),
    nombre_comercial      VARCHAR(150) NOT NULL,
    razon_social          VARCHAR(150),
    identificador_fiscal  VARCHAR(20)  UNIQUE,
    domicilio             VARCHAR(255),
    pais                  CHAR(2),
    moneda                CHAR(3)      NOT NULL DEFAULT 'EUR',
    representante_legal   VARCHAR(150),
    facturacion_anual     NUMERIC(12,2),
    fecha_alta            DATE         NOT NULL DEFAULT CURRENT_DATE,
    estado                VARCHAR(20)  NOT NULL CHECK (estado IN ('ACTIVO','INCOMPLETO','BAJA_PENDIENTE','DADO_DE_BAJA'))
);
CREATE INDEX idx_cliente_nombre ON cliente (nombre_comercial);

CREATE TABLE contacto (
    id          BIGSERIAL PRIMARY KEY,
    cliente_id  BIGINT       NOT NULL REFERENCES cliente(id) ON DELETE CASCADE,
    nombre      VARCHAR(100) NOT NULL,
    email       VARCHAR(150) NOT NULL,
    telefono    VARCHAR(20),
    funcion     VARCHAR(20)  NOT NULL CHECK (funcion IN ('COMERCIAL','ADMINISTRACION','IMPAGOS')),
    idioma      CHAR(2)      NOT NULL DEFAULT 'es',
    activo      BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE delegacion (
    id                 BIGSERIAL PRIMARY KEY,
    usuario_id         BIGINT      NOT NULL REFERENCES usuario(id),
    cliente_id         BIGINT      NOT NULL REFERENCES cliente(id),
    autorizada_por_id  BIGINT      NOT NULL REFERENCES usuario(id),
    fecha_inicio       DATE        NOT NULL,
    fecha_fin          DATE        NOT NULL,
    estado             VARCHAR(20) NOT NULL CHECK (estado IN ('VIGENTE','FINALIZADA','REVOCADA')),
    CHECK (fecha_fin >= fecha_inicio)
);
CREATE UNIQUE INDEX uq_delegacion_vigente ON delegacion (cliente_id) WHERE estado = 'VIGENTE';

CREATE TABLE nivel_tarifa (
    id                  BIGSERIAL PRIMARY KEY,
    nombre              VARCHAR(50)   NOT NULL,
    facturacion_minima  NUMERIC(12,2) NOT NULL,
    facturacion_maxima  NUMERIC(12,2),
    cuota_mensual       NUMERIC(12,2) NOT NULL CHECK (cuota_mensual >= 0),
    vigente_desde       DATE          NOT NULL,
    vigente_hasta       DATE,
    CHECK (facturacion_maxima > facturacion_minima)
);

CREATE TABLE suscripcion (
    id                  BIGSERIAL PRIMARY KEY,
    cliente_id          BIGINT       NOT NULL REFERENCES cliente(id),
    nivel_tarifa_id     BIGINT       NOT NULL REFERENCES nivel_tarifa(id),
    fecha_inicio        DATE         NOT NULL,
    fecha_fin           DATE,
    estado              VARCHAR(20)  NOT NULL CHECK (estado IN ('PROGRAMADA','ACTIVA','PAUSADA','CANCELADA')),
    motivo_pausa        VARCHAR(255),
    fecha_reactivacion  DATE
);
-- Como máximo una suscripción no cancelada por cliente (CU-09)
CREATE UNIQUE INDEX uq_suscripcion_no_cancelada ON suscripcion (cliente_id) WHERE estado <> 'CANCELADA';

CREATE TABLE excepcion_comercial (
    id              BIGSERIAL PRIMARY KEY,
    suscripcion_id  BIGINT        NOT NULL REFERENCES suscripcion(id),
    tipo            VARCHAR(30)   NOT NULL,
    valor           NUMERIC(12,2) NOT NULL,
    vigente_desde   DATE          NOT NULL,
    vigente_hasta   DATE,
    motivo          VARCHAR(255)  NOT NULL,
    CHECK (vigente_hasta >= vigente_desde)
);

CREATE TABLE propuesta_cambio_nivel (
    id                  BIGSERIAL PRIMARY KEY,
    suscripcion_id      BIGINT        NOT NULL REFERENCES suscripcion(id),
    nivel_propuesto_id  BIGINT        NOT NULL REFERENCES nivel_tarifa(id),
    fecha               DATE          NOT NULL,
    facturacion_anual   NUMERIC(12,2) NOT NULL
);

CREATE TABLE solicitud_baja (
    id                 BIGSERIAL PRIMARY KEY,
    cliente_id         BIGINT       NOT NULL REFERENCES cliente(id),
    revisada_por_id    BIGINT       REFERENCES usuario(id),
    credencial_api_id  BIGINT       REFERENCES credencial_api(id),
    origen             VARCHAR(10)  NOT NULL CHECK (origen IN ('EMPLEADO','API')),
    fecha_solicitud    TIMESTAMPTZ  NOT NULL,
    motivo             VARCHAR(255) NOT NULL,
    estado             VARCHAR(20)  NOT NULL CHECK (estado IN ('PENDIENTE','APROBADA','RECHAZADA')),
    CHECK (origen <> 'API' OR credencial_api_id IS NOT NULL)
);
CREATE UNIQUE INDEX uq_solicitud_baja_pendiente ON solicitud_baja (cliente_id) WHERE estado = 'PENDIENTE';

CREATE TABLE importacion (
    id              BIGSERIAL PRIMARY KEY,
    usuario_id      BIGINT      NOT NULL REFERENCES usuario(id),
    tipo            VARCHAR(20) NOT NULL,
    fecha           TIMESTAMPTZ NOT NULL,
    filas_validas   INTEGER     NOT NULL,
    filas_erroneas  INTEGER     NOT NULL,
    informe_errores TEXT
);

-- ---------- Vista 3 · Facturación y aprobaciones ----------

CREATE TABLE serie_facturacion (
    id             BIGSERIAL PRIMARY KEY,
    codigo         VARCHAR(10) NOT NULL UNIQUE,
    formato        VARCHAR(30) NOT NULL,
    ultimo_numero  INTEGER     NOT NULL DEFAULT 0 CHECK (ultimo_numero >= 0),
    activa         BOOLEAN     NOT NULL DEFAULT TRUE
);

CREATE TABLE periodo_facturacion (
    id              BIGSERIAL PRIMARY KEY,
    cerrado_por_id  BIGINT      REFERENCES usuario(id),
    fecha_inicio    DATE        NOT NULL UNIQUE,
    fecha_fin       DATE        NOT NULL,
    estado          VARCHAR(20) NOT NULL CHECK (estado IN ('ABIERTO','INCOMPLETO','CERRADO')),
    cerrado_en      TIMESTAMPTZ,
    CHECK ((estado = 'CERRADO') = (cerrado_en IS NOT NULL))
);

CREATE TABLE ejecucion_proceso (
    id         BIGSERIAL PRIMARY KEY,
    proceso    VARCHAR(50) NOT NULL,
    inicio     TIMESTAMPTZ NOT NULL,
    fin        TIMESTAMPTZ,
    completa   BOOLEAN     NOT NULL DEFAULT FALSE,
    resultado  TEXT
);

CREATE TABLE factura (
    id                       BIGSERIAL PRIMARY KEY,
    cliente_id               BIGINT        NOT NULL REFERENCES cliente(id),
    suscripcion_id           BIGINT        REFERENCES suscripcion(id),
    serie_id                 BIGINT        REFERENCES serie_facturacion(id),
    periodo_id               BIGINT        REFERENCES periodo_facturacion(id),
    ejecucion_proceso_id     BIGINT        REFERENCES ejecucion_proceso(id),
    creada_por_id            BIGINT        REFERENCES usuario(id),
    numero                   VARCHAR(20),
    fecha_emision            DATE,
    fecha_vencimiento        DATE,
    tipo                     VARCHAR(20)   NOT NULL CHECK (tipo IN ('PUNTUAL','RECURRENTE','PRORRATEO')),
    estado                   VARCHAR(25)   NOT NULL CHECK (estado IN ('BORRADOR','PENDIENTE_APROBACION','APROBADA','EMITIDA','ENVIADA','NO_NOTIFICADA','VENCIDA','PAGADA','RECTIFICADA','ANULADA')),
    periodo_servicio         VARCHAR(50),
    moneda                   CHAR(3)       NOT NULL DEFAULT 'EUR',
    subtotal                 NUMERIC(12,2) NOT NULL DEFAULT 0,
    impuestos                NUMERIC(12,2) NOT NULL DEFAULT 0,
    total                    NUMERIC(12,2) NOT NULL DEFAULT 0,
    migrada                  BOOLEAN       NOT NULL DEFAULT FALSE,
    incobrable               BOOLEAN       NOT NULL DEFAULT FALSE,
    datos_fiscales_emitidos  JSONB,
    UNIQUE (serie_id, numero),
    -- Una factura aún no emitida (borrador, pendiente de aprobación o aprobada) no tiene número;
    -- una vez emitida debe tener serie, número, periodo, fecha y datos fiscales congelados (CU-17).
    CHECK (estado IN ('BORRADOR','PENDIENTE_APROBACION','APROBADA')
           OR (numero IS NOT NULL AND serie_id IS NOT NULL AND periodo_id IS NOT NULL
               AND fecha_emision IS NOT NULL AND datos_fiscales_emitidos IS NOT NULL)),
    CHECK (total = subtotal + impuestos),
    CHECK (NOT incobrable OR estado = 'VENCIDA')
);
-- Una suscripción no se factura dos veces en el mismo periodo (CU-16)
CREATE UNIQUE INDEX uq_factura_recurrente_periodo ON factura (suscripcion_id, periodo_id) WHERE tipo = 'RECURRENTE';
CREATE INDEX idx_factura_cliente ON factura (cliente_id);
CREATE INDEX idx_factura_estado_vto ON factura (estado, fecha_vencimiento);

-- Herencia: tabla por subclase (PK = FK a factura)
CREATE TABLE factura_rectificativa (
    factura_id           BIGINT       PRIMARY KEY REFERENCES factura(id) ON DELETE CASCADE,
    factura_original_id  BIGINT       NOT NULL REFERENCES factura(id),
    motivo               VARCHAR(255) NOT NULL,
    anula_totalmente     BOOLEAN      NOT NULL DEFAULT FALSE,
    CHECK (factura_id <> factura_original_id)
);

CREATE TABLE concepto (
    id           BIGSERIAL PRIMARY KEY,
    nombre       VARCHAR(100)  NOT NULL UNIQUE,
    precio_base  NUMERIC(12,2) NOT NULL,
    impuesto     NUMERIC(5,2)  NOT NULL
);

CREATE TABLE linea_factura (
    id               BIGSERIAL PRIMARY KEY,
    factura_id       BIGINT        NOT NULL REFERENCES factura(id) ON DELETE CASCADE,
    concepto_id      BIGINT        REFERENCES concepto(id),
    descripcion      VARCHAR(255)  NOT NULL,
    cantidad         NUMERIC(10,2) NOT NULL CHECK (cantidad > 0),
    precio_unitario  NUMERIC(12,2) NOT NULL,
    descuento        NUMERIC(5,2)  NOT NULL DEFAULT 0 CHECK (descuento BETWEEN 0 AND 100),
    impuesto         NUMERIC(5,2)  NOT NULL DEFAULT 21 CHECK (impuesto BETWEEN 0 AND 100)
);

CREATE TABLE documento_factura (
    id          BIGSERIAL PRIMARY KEY,
    factura_id  BIGINT       NOT NULL UNIQUE REFERENCES factura(id) ON DELETE CASCADE,
    ruta_local  VARCHAR(255) NOT NULL,
    ruta_nube   VARCHAR(255),
    huella      CHAR(64)     NOT NULL,
    firmado     BOOLEAN      NOT NULL DEFAULT FALSE,
    creado_en   TIMESTAMPTZ  NOT NULL
);

-- Interfaz Aprobable → arco exclusivo: exactamente una de las tres FK rellena
CREATE TABLE solicitud_aprobacion (
    id                         BIGSERIAL PRIMARY KEY,
    factura_id                 BIGINT       REFERENCES factura(id),
    excepcion_comercial_id     BIGINT       REFERENCES excepcion_comercial(id),
    propuesta_cambio_nivel_id  BIGINT       REFERENCES propuesta_cambio_nivel(id),
    creada_por_id              BIGINT       NOT NULL REFERENCES usuario(id),
    asignada_a_id              BIGINT       REFERENCES usuario(id),
    resuelta_por_id            BIGINT       REFERENCES usuario(id),
    motivo                     VARCHAR(255) NOT NULL,
    estado                     VARCHAR(20)  NOT NULL CHECK (estado IN ('PENDIENTE','APROBADA','RECHAZADA')),
    fecha_solicitud            TIMESTAMPTZ  NOT NULL,
    fecha_resolucion           TIMESTAMPTZ,
    motivo_decision            VARCHAR(255),
    CHECK (num_nonnulls(factura_id, excepcion_comercial_id, propuesta_cambio_nivel_id) = 1),
    -- Principio de los cuatro ojos
    CHECK (resuelta_por_id <> creada_por_id)
);

-- ---------- Vista 4 · Envíos, cobros e incidencias ----------

CREATE TABLE plantilla_mensaje (
    id      BIGSERIAL PRIMARY KEY,
    tipo    VARCHAR(30)  NOT NULL,
    idioma  CHAR(2)      NOT NULL,
    asunto  VARCHAR(150) NOT NULL,
    cuerpo  TEXT         NOT NULL,
    activa  BOOLEAN      NOT NULL DEFAULT TRUE
);
CREATE UNIQUE INDEX uq_plantilla_activa ON plantilla_mensaje (tipo, idioma) WHERE activa;

CREATE TABLE envio (
    id                 BIGSERIAL PRIMARY KEY,
    factura_id         BIGINT       REFERENCES factura(id),
    plantilla_id       BIGINT       REFERENCES plantilla_mensaje(id),
    contacto_id        BIGINT       REFERENCES contacto(id),
    fecha              TIMESTAMPTZ  NOT NULL,
    tipo               VARCHAR(20)  NOT NULL CHECK (tipo IN ('FACTURA','RECORDATORIO','INFORME')),
    canal              VARCHAR(20)  NOT NULL,
    destinatarios      TEXT         NOT NULL,
    contenido_enviado  TEXT         NOT NULL,
    id_proveedor       VARCHAR(100),
    reintentos         INTEGER      NOT NULL DEFAULT 0 CHECK (reintentos >= 0),
    resultado          VARCHAR(50),
    CHECK (tipo = 'INFORME' OR factura_id IS NOT NULL)
);

CREATE TABLE cobro (
    id                   BIGSERIAL PRIMARY KEY,
    importe              NUMERIC(12,2) NOT NULL CHECK (importe > 0),
    moneda               CHAR(3)       NOT NULL DEFAULT 'EUR',
    fecha                DATE          NOT NULL,
    origen               VARCHAR(20)   NOT NULL CHECK (origen IN ('PASARELA','TRANSFERENCIA','REVOLUT')),
    referencia           VARCHAR(100)  NOT NULL,
    estado               VARCHAR(20)   NOT NULL CHECK (estado IN ('VINCULADO','EN_REVISION','NO_IDENTIFICADO')),
    motivo_discrepancia  VARCHAR(255),
    -- Idempotencia: un aviso repetido de la pasarela no crea un segundo cobro
    UNIQUE (origen, referencia)
);

CREATE TABLE conciliacion (
    id                BIGSERIAL PRIMARY KEY,
    cobro_id          BIGINT        NOT NULL REFERENCES cobro(id),
    factura_id        BIGINT        NOT NULL REFERENCES factura(id),
    validada_por_id   BIGINT        REFERENCES usuario(id),
    revertida_por_id  BIGINT        REFERENCES usuario(id),
    importe_aplicado  NUMERIC(12,2) NOT NULL CHECK (importe_aplicado > 0),
    fecha             TIMESTAMPTZ   NOT NULL,
    estado            VARCHAR(20)   NOT NULL CHECK (estado IN ('VIGENTE','REVERTIDA')),
    fecha_reversion   TIMESTAMPTZ,
    motivo_reversion  VARCHAR(255),
    CHECK (estado <> 'REVERTIDA' OR (fecha_reversion IS NOT NULL AND revertida_por_id IS NOT NULL))
);
CREATE INDEX idx_conciliacion_factura ON conciliacion (factura_id);
CREATE INDEX idx_conciliacion_cobro ON conciliacion (cobro_id);

-- Regla de importes (afecta a varias filas → disparador):
-- Σ importe_aplicado VIGENTE de un cobro ≤ cobro.importe y de una factura ≤ factura.total
CREATE FUNCTION fn_conciliacion_importes() RETURNS trigger AS $$
DECLARE
    aplicado_cobro   NUMERIC(12,2);
    aplicado_factura NUMERIC(12,2);
    importe_cobro    NUMERIC(12,2);
    total_factura    NUMERIC(12,2);
BEGIN
    IF NEW.estado <> 'VIGENTE' THEN
        RETURN NEW;
    END IF;
    SELECT importe INTO importe_cobro FROM cobro WHERE id = NEW.cobro_id FOR UPDATE;
    SELECT total   INTO total_factura FROM factura WHERE id = NEW.factura_id FOR UPDATE;
    SELECT COALESCE(SUM(importe_aplicado), 0) INTO aplicado_cobro
      FROM conciliacion WHERE cobro_id = NEW.cobro_id AND estado = 'VIGENTE' AND id <> NEW.id;
    SELECT COALESCE(SUM(importe_aplicado), 0) INTO aplicado_factura
      FROM conciliacion WHERE factura_id = NEW.factura_id AND estado = 'VIGENTE' AND id <> NEW.id;
    IF aplicado_cobro + NEW.importe_aplicado > importe_cobro THEN
        RAISE EXCEPTION 'Lo aplicado (%) supera el importe del cobro (%)',
            aplicado_cobro + NEW.importe_aplicado, importe_cobro USING ERRCODE = 'check_violation';
    END IF;
    IF aplicado_factura + NEW.importe_aplicado > total_factura THEN
        RAISE EXCEPTION 'Lo aplicado (%) supera el total de la factura (%)',
            aplicado_factura + NEW.importe_aplicado, total_factura USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_conciliacion_importes
    BEFORE INSERT OR UPDATE ON conciliacion
    FOR EACH ROW EXECUTE FUNCTION fn_conciliacion_importes();

CREATE TABLE incidencia (
    id              BIGSERIAL PRIMARY KEY,
    cliente_id      BIGINT      NOT NULL REFERENCES cliente(id),
    factura_id      BIGINT      REFERENCES factura(id),
    responsable_id  BIGINT      NOT NULL REFERENCES usuario(id),
    descripcion     TEXT        NOT NULL,
    prioridad       VARCHAR(10) NOT NULL CHECK (prioridad IN ('BAJA','MEDIA','ALTA')),
    estado          VARCHAR(10) NOT NULL CHECK (estado IN ('ABIERTA','CERRADA')),
    fecha_apertura  TIMESTAMPTZ NOT NULL,
    fecha_cierre    TIMESTAMPTZ,
    CHECK (fecha_cierre >= fecha_apertura)
);

CREATE TABLE pausa_recordatorios (
    id                 BIGSERIAL PRIMARY KEY,
    factura_id         BIGINT       NOT NULL REFERENCES factura(id) ON DELETE CASCADE,
    incidencia_id      BIGINT       REFERENCES incidencia(id),
    creada_por_id      BIGINT       NOT NULL REFERENCES usuario(id),
    motivo             VARCHAR(255) NOT NULL,
    inicio             TIMESTAMPTZ  NOT NULL,
    fecha_revision     DATE         NOT NULL,
    fecha_reanudacion  TIMESTAMPTZ,
    activa             BOOLEAN      NOT NULL,
    CHECK (activa = (fecha_reanudacion IS NULL))
);
-- Una sola pausa activa por factura (índice único parcial)
CREATE UNIQUE INDEX uq_pausa_activa ON pausa_recordatorios (factura_id) WHERE activa;

CREATE TABLE comentario (
    id             BIGSERIAL PRIMARY KEY,
    incidencia_id  BIGINT      NOT NULL REFERENCES incidencia(id) ON DELETE CASCADE,
    autor_id       BIGINT      NOT NULL REFERENCES usuario(id),
    autorizado_id  BIGINT      REFERENCES usuario(id),
    texto          TEXT        NOT NULL,
    fecha          TIMESTAMPTZ NOT NULL,
    privado        BOOLEAN     NOT NULL DEFAULT FALSE,
    CHECK (privado OR autorizado_id IS NULL)
);

CREATE TABLE adjunto (
    id             BIGSERIAL PRIMARY KEY,
    incidencia_id  BIGINT       NOT NULL REFERENCES incidencia(id) ON DELETE CASCADE,
    nombre         VARCHAR(255) NOT NULL,
    formato        VARCHAR(10)  NOT NULL,
    tamano         BIGINT       NOT NULL CHECK (tamano > 0),
    ruta           VARCHAR(255) NOT NULL
);

-- ---------- Vista 1 (cont.) · notificaciones, vistas, control e informes ----------

CREATE TABLE notificacion (
    id                 BIGSERIAL PRIMARY KEY,
    usuario_id         BIGINT      NOT NULL REFERENCES usuario(id),
    cliente_id         BIGINT      REFERENCES cliente(id),
    factura_id         BIGINT      REFERENCES factura(id),
    incidencia_id      BIGINT      REFERENCES incidencia(id),
    solicitud_baja_id  BIGINT      REFERENCES solicitud_baja(id),
    tipo               VARCHAR(30) NOT NULL,
    mensaje            TEXT        NOT NULL,
    prioridad          VARCHAR(10) NOT NULL DEFAULT 'MEDIA',
    fecha              TIMESTAMPTZ NOT NULL,
    leida              BOOLEAN     NOT NULL DEFAULT FALSE,
    atendida           BOOLEAN     NOT NULL DEFAULT FALSE,
    CHECK (num_nonnulls(cliente_id, factura_id, incidencia_id, solicitud_baja_id) <= 1)
);
CREATE INDEX idx_notificacion_bandeja ON notificacion (usuario_id, atendida);

CREATE TABLE vista_guardada (
    id              BIGSERIAL PRIMARY KEY,
    usuario_id      BIGINT       NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    nombre          VARCHAR(100) NOT NULL,
    filtros         JSONB        NOT NULL,
    predeterminada  BOOLEAN      NOT NULL DEFAULT FALSE,
    UNIQUE (usuario_id, nombre)
);
CREATE UNIQUE INDEX uq_vista_predeterminada ON vista_guardada (usuario_id) WHERE predeterminada;

CREATE TABLE registro_auditoria (
    id              BIGSERIAL PRIMARY KEY,
    usuario_id      BIGINT      REFERENCES usuario(id),
    fecha           TIMESTAMPTZ NOT NULL,
    accion          VARCHAR(50) NOT NULL,
    entidad         VARCHAR(50) NOT NULL,
    entidad_id      BIGINT      NOT NULL,
    valor_anterior  JSONB,
    valor_nuevo     JSONB
);
CREATE INDEX idx_auditoria_entidad ON registro_auditoria (entidad, entidad_id, fecha);

-- Registro inalterable: solo INSERT (sin UPDATE ni DELETE)
CREATE FUNCTION fn_auditoria_inalterable() RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'El registro de auditoría no se puede modificar ni borrar';
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_auditoria_inalterable
    BEFORE UPDATE OR DELETE ON registro_auditoria
    FOR EACH ROW EXECUTE FUNCTION fn_auditoria_inalterable();

CREATE TABLE copia_seguridad (
    id         BIGSERIAL PRIMARY KEY,
    fecha      TIMESTAMPTZ  NOT NULL,
    estado     VARCHAR(20)  NOT NULL,
    ubicacion  VARCHAR(255) NOT NULL,
    tamano     BIGINT       NOT NULL
);

CREATE TABLE configuracion (
    id                            BIGSERIAL PRIMARY KEY,
    vigente_desde                 TIMESTAMPTZ   NOT NULL UNIQUE,
    plazo_pago_dias               INTEGER       NOT NULL CHECK (plazo_pago_dias > 0),
    cadencia_recordatorios        VARCHAR(50)   NOT NULL,
    fecha_revision_anual          DATE          NOT NULL,
    umbral_descuento              NUMERIC(12,2) NOT NULL,
    umbral_importe_atipico        NUMERIC(12,2) NOT NULL,
    umbral_rectificacion          NUMERIC(12,2) NOT NULL,
    minutos_bloqueo_acceso        INTEGER       NOT NULL CHECK (minutos_bloqueo_acceso > 0),
    retencion_exportaciones_dias  INTEGER       NOT NULL CHECK (retencion_exportaciones_dias > 0),
    impuestos_permitidos          VARCHAR(100)  NOT NULL,
    correo_gestoria               VARCHAR(150)
);

CREATE TABLE objetivo_financiero (
    id               BIGSERIAL PRIMARY KEY,
    definido_por_id  BIGINT        NOT NULL REFERENCES usuario(id),
    tipo             VARCHAR(30)   NOT NULL,
    importe          NUMERIC(12,2) NOT NULL,
    moneda           CHAR(3)       NOT NULL DEFAULT 'EUR',
    vigente_desde    DATE          NOT NULL
);

CREATE TABLE programacion_informe (
    id                 BIGSERIAL PRIMARY KEY,
    usuario_id         BIGINT      NOT NULL REFERENCES usuario(id),
    tipo_informe       VARCHAR(50) NOT NULL,
    periodicidad       VARCHAR(20) NOT NULL,
    destinatarios      TEXT        NOT NULL,
    proxima_ejecucion  TIMESTAMPTZ NOT NULL,
    activa             BOOLEAN     NOT NULL DEFAULT TRUE
);

CREATE TABLE exportacion (
    id                BIGSERIAL PRIMARY KEY,
    usuario_id        BIGINT       NOT NULL REFERENCES usuario(id),
    programacion_id   BIGINT       REFERENCES programacion_informe(id),
    tipo_informe      VARCHAR(50)  NOT NULL,
    formato           VARCHAR(10)  NOT NULL,
    filtros           JSONB,
    fecha_generacion  TIMESTAMPTZ  NOT NULL,
    caduca_el         DATE         NOT NULL,
    ruta              VARCHAR(255) NOT NULL
);
