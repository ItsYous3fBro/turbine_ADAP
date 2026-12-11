-- Datos maestros de la demo (contraseña de todos los usuarios: turbine123)
INSERT INTO usuario (nombre, email, hash_contrasena, rol, estado) VALUES
 ('Ana Superadmin',   'super@turbine.local',  '$2a$10$4NdrfRIF2S1WjlyCJVHRm./rGXMwV1RrQ65Y5.2G.Leel8tPeWg1O', 'SUPERADMINISTRADOR', 'ACTIVA'),
 ('Marta Admin',      'admin@turbine.local',  '$2a$10$4NdrfRIF2S1WjlyCJVHRm./rGXMwV1RrQ65Y5.2G.Leel8tPeWg1O', 'ADMINISTRADOR',      'ACTIVA'),
 ('Laura Gómez',      'laura@turbine.local',  '$2a$10$4NdrfRIF2S1WjlyCJVHRm./rGXMwV1RrQ65Y5.2G.Leel8tPeWg1O', 'ESTANDAR',           'ACTIVA'),
 ('Carlos Ruiz',      'carlos@turbine.local', '$2a$10$4NdrfRIF2S1WjlyCJVHRm./rGXMwV1RrQ65Y5.2G.Leel8tPeWg1O', 'ESTANDAR',           'ACTIVA');

INSERT INTO configuracion (vigente_desde, plazo_pago_dias, cadencia_recordatorios, fecha_revision_anual,
    umbral_descuento, umbral_importe_atipico, umbral_rectificacion, minutos_bloqueo_acceso,
    retencion_exportaciones_dias, impuestos_permitidos, correo_gestoria)
VALUES ('2026-01-01T00:00:00Z', 30, '0,7,15,30', '2027-01-15', 20.00, 5000.00, 1000.00, 15, 30, '0,4,10,21',
        'gestoria@ejemplo.local');

INSERT INTO serie_facturacion (codigo, formato, ultimo_numero, activa) VALUES
 ('F', 'F{AAAA}-{NNNN}', 0, TRUE),
 ('R', 'R{AAAA}-{NNNN}', 0, TRUE);

INSERT INTO nivel_tarifa (nombre, facturacion_minima, facturacion_maxima, cuota_mensual, vigente_desde) VALUES
 ('Básico',        0.00,      50000.00,  49.00, '2026-01-01'),
 ('Profesional',   50000.00, 250000.00, 149.00, '2026-01-01'),
 ('Empresa',      250000.00,      NULL, 399.00, '2026-01-01');

INSERT INTO concepto (nombre, precio_base, impuesto) VALUES
 ('Cuota mensual de servicio',  49.00, 21.00),
 ('Consultoría (hora)',         60.00, 21.00),
 ('Formación (jornada)',       450.00, 21.00),
 ('Implantación inicial',     1200.00, 21.00);

INSERT INTO plantilla_mensaje (tipo, idioma, asunto, cuerpo, activa) VALUES
 ('FACTURA', 'es', 'Factura {numero} de Turbine',
  'Hola {contacto},\n\nAdjuntamos la factura {numero} por importe de {total} {moneda}, con vencimiento el {vencimiento}.\n\nUn saludo,\nEquipo de administración de Turbine', TRUE),
 ('RECORDATORIO', 'es', 'Recordatorio de pago: factura {numero}',
  'Hola {contacto},\n\nLe recordamos que la factura {numero} tiene pendientes {pendiente} {moneda} (vencimiento: {vencimiento}).\nSi ya ha realizado el pago, ignore este mensaje.\n\nUn saludo,\nEquipo de administración de Turbine', TRUE);

-- Clientes ficticios
INSERT INTO cliente (responsable_id, nombre_comercial, razon_social, identificador_fiscal, domicilio, pais, moneda,
                     representante_legal, facturacion_anual, fecha_alta, estado) VALUES
 (3, 'Talleres Sol',        'Talleres Sol S.L.',          'B11111111', 'C/ Larios 1, Málaga',            'ES', 'EUR', 'Pedro Sol',     42000.00, '2026-02-01', 'ACTIVO'),
 (3, 'Distribuciones Mar',  'Distribuciones Mar S.A.',    'A22222222', 'Av. Andalucía 25, Málaga',       'ES', 'EUR', 'Elena Mar',    180000.00, '2026-03-10', 'ACTIVO'),
 (4, 'Logística Norte',     'Logística Norte S.L.',       'B33333333', 'Pol. Ind. Guadalhorce, Málaga',  'ES', 'EUR', 'Iván Norte',   320000.00, '2026-04-22', 'ACTIVO'),
 (4, 'Café Central',        NULL,                         NULL,        NULL,                             'ES', 'EUR', NULL,                NULL, '2026-11-30', 'INCOMPLETO');

INSERT INTO contacto (cliente_id, nombre, email, telefono, funcion, idioma) VALUES
 (1, 'Pedro Sol',     'pedro@talleressol.local',     '600111111', 'ADMINISTRACION', 'es'),
 (1, 'Lucía Prado',   'impagos@talleressol.local',   '600111112', 'IMPAGOS',        'es'),
 (2, 'Elena Mar',     'elena@distmar.local',         '600222222', 'ADMINISTRACION', 'es'),
 (3, 'Iván Norte',    'ivan@logisticanorte.local',   '600333333', 'ADMINISTRACION', 'es'),
 (4, 'Rosa Central',  'rosa@cafecentral.local',      NULL,        'COMERCIAL',      'es');

INSERT INTO suscripcion (cliente_id, nivel_tarifa_id, fecha_inicio, estado) VALUES
 (1, 1, '2026-02-01', 'ACTIVA'),
 (2, 2, '2026-03-10', 'ACTIVA'),
 (3, 3, '2026-04-22', 'ACTIVA');

INSERT INTO objetivo_financiero (definido_por_id, tipo, importe, moneda, vigente_desde) VALUES
 (2, 'FACTURACION_MENSUAL', 1500.00, 'EUR', '2026-01-01');

-- Credencial de la API para Brain (rol técnico, FR2). Clave de la demo: brain-demo-key
INSERT INTO credencial_api (sistema, hash_clave, activa) VALUES
 ('Brain', '$2a$10$f7TPApINzZB3HVT1TZFNPuEjdc/3b37WCH49mIyDkJrECtV1cAXrC', TRUE);
