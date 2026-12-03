-- =====================================================================================
-- PORTAL RSU "EMPRENDE DIGITAL ADULTO MAYOR" - UNIVERSIDAD ANDINA DEL CUSCO (2026-II)
-- Script SQL maestro consolidado  ·  schema_rsu_master_v03.sql
-- Responsable: Grupo 7 (Core / Coordinación General)
--
-- Motor objetivo: MySQL 8.4 LTS (probado también en MySQL 8.0.29+), InnoDB, utf8mb4_unicode_ci
--
-- ESTE SCRIPT ES IDEMPOTENTE: puede ejecutarse varias veces sobre la misma base.
--   * Tablas  -> CREATE TABLE IF NOT EXISTS (nunca DROP TABLE)
--   * Vistas  -> CREATE OR REPLACE VIEW
--   * Triggers-> DROP TRIGGER IF EXISTS + CREATE (no borra datos, solo reemplaza la lógica)
--   * Datos   -> INSERT IGNORE / INSERT ... ON DUPLICATE KEY UPDATE
--   Si una tabla ya existe con otra estructura, este script NO la modifica: los cambios de
--   estructura se piden por Issue al Grupo 7 y se publican como un script de migración aparte.
--
-- ESTÁNDAR (acta de coordinación del 14/11/2026):
--   * Tablas y atributos en minúsculas.  * Todos los identificadores (PK y FK) son INT.
--   * Tablas de dominio: PK "id_<entidad>". Tablas del framework Laravel (users,
--     personal_access_tokens, sessions, password_reset_tokens) conservan sus columnas
--     estándar ("id", "user_id") para no romper Laravel ni Sanctum.
--
-- PREFIJOS:  (sin prefijo) Núcleo G7 · art_ G1 Artesanías · gas_ G2 Gastronomía
--            mun_ G3 Muñecas, juguetes y peluches · tex_ G4 Textiles y cuero
--            rec_ G5 Turismo y recreación · pn_ G6 Productos naturales
--
-- PRIVACIDAD (Ley N.° 29733 y lineamientos RSU): ninguna tabla almacena DNI, edad, fecha de
-- nacimiento ni domicilio particular. Un emprendedor solo es público si tiene un consentimiento
-- vigente con publica_nombre = 1 (lo garantizan los triggers y las vistas de la sección D).
--
-- FLUJO COMERCIAL: el portal NO procesa pagos. El pedido se registra en "pedidos" y se envía al
-- WhatsApp del emprendedor, donde ambas partes acuerdan pago y comprobante.
-- =====================================================================================

SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS portal_rsu_uac
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE portal_rsu_uac;

-- =====================================================================================
-- A. NÚCLEO G7: ROLES, USUARIOS Y AUTENTICACIÓN
-- =====================================================================================

CREATE TABLE IF NOT EXISTS roles (
  id_rol        INT          NOT NULL AUTO_INCREMENT,
  codigo        VARCHAR(30)  NOT NULL,                -- superadmin | admin_modulo | emprendedor | cliente
  nombre        VARCHAR(60)  NOT NULL,
  descripcion   VARCHAR(255) NULL,
  created_at    TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_rol),
  UNIQUE KEY uq_roles_codigo (codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS permisos (
  id_permiso    INT          NOT NULL AUTO_INCREMENT,
  codigo        VARCHAR(60)  NOT NULL,                -- ej. comentarios.moderar
  descripcion   VARCHAR(255) NULL,
  PRIMARY KEY (id_permiso),
  UNIQUE KEY uq_permisos_codigo (codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rol_permiso (
  id_rol_permiso INT NOT NULL AUTO_INCREMENT,
  id_rol         INT NOT NULL,
  id_permiso     INT NOT NULL,
  PRIMARY KEY (id_rol_permiso),
  UNIQUE KEY uq_rol_permiso (id_rol, id_permiso),
  CONSTRAINT fk_rol_permiso_rol     FOREIGN KEY (id_rol)     REFERENCES roles (id_rol)        ON DELETE CASCADE,
  CONSTRAINT fk_rol_permiso_permiso FOREIGN KEY (id_permiso) REFERENCES permisos (id_permiso) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Login con email O username (pensado para adultos mayores sin correo).
CREATE TABLE IF NOT EXISTS users (
  id                INT          NOT NULL AUTO_INCREMENT,
  id_rol            INT          NOT NULL,
  name              VARCHAR(120) NOT NULL,
  username          VARCHAR(50)  NOT NULL,
  email             VARCHAR(150) NULL,
  telefono          VARCHAR(15)  NULL,                -- solo para coordinar pedidos; nunca se publica
  email_verified_at TIMESTAMP    NULL,
  password          VARCHAR(255) NOT NULL,
  activo            TINYINT(1)   NOT NULL DEFAULT 1,
  ultimo_acceso     DATETIME     NULL,
  remember_token    VARCHAR(100) NULL,
  created_at        TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_rol (id_rol),
  CONSTRAINT fk_users_rol FOREIGN KEY (id_rol) REFERENCES roles (id_rol) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  email      VARCHAR(150) NOT NULL,
  token      VARCHAR(255) NOT NULL,
  created_at TIMESTAMP    NULL,
  PRIMARY KEY (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Estructura de Laravel Sanctum con identificadores INT.
CREATE TABLE IF NOT EXISTS personal_access_tokens (
  id             INT          NOT NULL AUTO_INCREMENT,
  tokenable_type VARCHAR(255) NOT NULL,
  tokenable_id   INT          NOT NULL,
  name           TEXT         NOT NULL,
  token          VARCHAR(64)  NOT NULL,
  abilities      TEXT         NULL,
  last_used_at   TIMESTAMP    NULL,
  expires_at     TIMESTAMP    NULL,
  created_at     TIMESTAMP    NULL,
  updated_at     TIMESTAMP    NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_pat_token (token),
  KEY idx_pat_tokenable (tokenable_type, tokenable_id),
  KEY idx_pat_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
  id            VARCHAR(255) NOT NULL,
  user_id       INT          NULL,
  ip_address    VARCHAR(45)  NULL,
  user_agent    TEXT         NULL,
  payload       LONGTEXT     NOT NULL,
  last_activity INT          NOT NULL,
  PRIMARY KEY (id),
  KEY idx_sessions_user (user_id),
  KEY idx_sessions_last_activity (last_activity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================================
-- B. NÚCLEO G7: BLOQUES, EMPRENDEDORES, CONSENTIMIENTO Y CONTENIDO COMPARTIDO
-- =====================================================================================

CREATE TABLE IF NOT EXISTS bloques (
  id_bloque         INT          NOT NULL,             -- 1..6, fijo (no autoincremental)
  codigo            VARCHAR(5)   NOT NULL,             -- G1..G6
  prefijo           VARCHAR(5)   NOT NULL,             -- art_, gas_, ...
  nombre_modulo     VARCHAR(80)  NOT NULL,
  nombre_comercial  VARCHAR(120) NOT NULL,
  slug              VARCHAR(60)  NOT NULL,             -- ruta pública: /artesanias, /gastronomia...
  descripcion       VARCHAR(400) NULL,
  color_hex         CHAR(7)      NOT NULL DEFAULT '#8B5E34',
  icono             VARCHAR(40)  NULL,
  imagen_portada    VARCHAR(255) NULL,
  whatsapp_soporte  VARCHAR(15)  NULL,                 -- soporte RSU del bloque (opcional)
  orden             TINYINT      NOT NULL DEFAULT 0,
  activo            TINYINT(1)   NOT NULL DEFAULT 1,
  created_at        TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_bloque),
  UNIQUE KEY uq_bloques_codigo (codigo),
  UNIQUE KEY uq_bloques_prefijo (prefijo),
  UNIQUE KEY uq_bloques_slug (slug),
  CONSTRAINT chk_bloques_color CHECK (color_hex REGEXP '^#[0-9A-Fa-f]{6}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Pivote: qué bloques administra cada usuario admin_modulo (y a qué bloque pertenece un emprendedor).
CREATE TABLE IF NOT EXISTS usuario_bloque (
  id_usuario_bloque INT       NOT NULL AUTO_INCREMENT,
  user_id           INT       NOT NULL,
  id_bloque         INT       NOT NULL,
  created_at        TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario_bloque),
  UNIQUE KEY uq_usuario_bloque (user_id, id_bloque),
  KEY idx_usuario_bloque_bloque (id_bloque),
  CONSTRAINT fk_usuario_bloque_user   FOREIGN KEY (user_id)   REFERENCES users (id)          ON DELETE CASCADE,
  CONSTRAINT fk_usuario_bloque_bloque FOREIGN KEY (id_bloque) REFERENCES bloques (id_bloque) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Perfil público del emprendimiento. SIN DNI, edad, fecha de nacimiento ni domicilio.
CREATE TABLE IF NOT EXISTS emprendedores (
  id_emprendedor        INT          NOT NULL AUTO_INCREMENT,
  id_bloque             INT          NOT NULL,
  user_id               INT          NULL,             -- cuenta del emprendedor (rol emprendedor), opcional
  codigo                VARCHAR(12)  NOT NULL,         -- G1-E01 ... G6-E01 (código oficial RSU)
  nombre_publico        VARCHAR(120) NOT NULL,         -- se muestra solo con consentimiento vigente
  nombre_emprendimiento VARCHAR(150) NOT NULL,
  slug                  VARCHAR(160) NOT NULL,
  descripcion           TEXT         NULL,
  historia              TEXT         NULL,
  foto_perfil           VARCHAR(255) NULL,
  telefono_whatsapp     VARCHAR(15)  NULL,             -- 9 dígitos, sin +51; el portal arma wa.me/51...
  estado                ENUM('borrador','en_revision','publicado','despublicado','suspendido')
                                     NOT NULL DEFAULT 'borrador',
  publicado_en          DATETIME     NULL,
  created_at            TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_emprendedor),
  UNIQUE KEY uq_emprendedores_codigo (codigo),
  UNIQUE KEY uq_emprendedores_slug (slug),
  UNIQUE KEY uq_emprendedores_user (user_id),
  KEY idx_emprendedores_bloque_estado (id_bloque, estado),
  CONSTRAINT fk_emprendedores_bloque FOREIGN KEY (id_bloque) REFERENCES bloques (id_bloque),
  CONSTRAINT fk_emprendedores_user   FOREIGN KEY (user_id)   REFERENCES users (id) ON DELETE SET NULL,
  CONSTRAINT chk_emprendedores_whatsapp CHECK (telefono_whatsapp IS NULL OR telefono_whatsapp REGEXP '^9[0-9]{8}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Consentimiento informado de publicación (formato firmado RSU). El vigente es el más reciente
-- no revocado con fecha_otorgado <= hoy (ver v_consentimiento_vigente).
CREATE TABLE IF NOT EXISTS consentimientos (
  id_consentimiento INT          NOT NULL AUTO_INCREMENT,
  id_emprendedor    INT          NOT NULL,
  publica_nombre    TINYINT(1)   NOT NULL DEFAULT 0,   -- requisito para aparecer en el portal
  publica_foto      TINYINT(1)   NOT NULL DEFAULT 0,
  publica_whatsapp  TINYINT(1)   NOT NULL DEFAULT 0,   -- requisito para recibir pedidos por WhatsApp
  version_formato   VARCHAR(20)  NOT NULL DEFAULT 'RSU-2026-v1',
  fecha_otorgado    DATE         NOT NULL,
  fecha_revocado    DATE         NULL,
  evidencia_url     VARCHAR(255) NULL,                 -- escaneo del formato firmado (almacenamiento privado)
  registrado_por    INT          NULL,
  observacion       VARCHAR(255) NULL,
  created_at        TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_consentimiento),
  KEY idx_consentimientos_emprendedor (id_emprendedor, fecha_otorgado),
  CONSTRAINT fk_consentimientos_emprendedor FOREIGN KEY (id_emprendedor) REFERENCES emprendedores (id_emprendedor) ON DELETE CASCADE,
  CONSTRAINT fk_consentimientos_user        FOREIGN KEY (registrado_por) REFERENCES users (id) ON DELETE SET NULL,
  CONSTRAINT chk_consentimientos_fechas CHECK (fecha_revocado IS NULL OR fecha_revocado >= fecha_otorgado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Puntos de venta, ferias o talleres. NUNCA el domicilio particular del adulto mayor.
CREATE TABLE IF NOT EXISTS ubicaciones (
  id_ubicacion          INT          NOT NULL AUTO_INCREMENT,
  id_emprendedor        INT          NOT NULL,
  tipo                  ENUM('punto_venta','feria','taller','punto_encuentro') NOT NULL DEFAULT 'punto_venta',
  nombre_lugar          VARCHAR(120) NOT NULL,
  direccion_referencial VARCHAR(255) NULL,
  distrito              VARCHAR(60)  NULL,
  latitud               DECIMAL(9,6) NULL,
  longitud              DECIMAL(9,6) NULL,
  es_publica            TINYINT(1)   NOT NULL DEFAULT 1,
  created_at            TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_ubicacion),
  KEY idx_ubicaciones_emprendedor (id_emprendedor),
  CONSTRAINT fk_ubicaciones_emprendedor FOREIGN KEY (id_emprendedor) REFERENCES emprendedores (id_emprendedor) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS horarios_atencion (
  id_horario     INT          NOT NULL AUTO_INCREMENT,
  id_emprendedor INT          NOT NULL,
  dia_semana     TINYINT      NOT NULL,                -- 1 = lunes ... 7 = domingo
  hora_inicio    TIME         NOT NULL,
  hora_fin       TIME         NOT NULL,
  observacion    VARCHAR(150) NULL,
  PRIMARY KEY (id_horario),
  UNIQUE KEY uq_horarios (id_emprendedor, dia_semana, hora_inicio),
  CONSTRAINT fk_horarios_emprendedor FOREIGN KEY (id_emprendedor) REFERENCES emprendedores (id_emprendedor) ON DELETE CASCADE,
  CONSTRAINT chk_horarios_dia   CHECK (dia_semana BETWEEN 1 AND 7),
  CONSTRAINT chk_horarios_horas CHECK (hora_fin > hora_inicio)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS emprendedor_galeria (
  id_galeria        INT          NOT NULL AUTO_INCREMENT,
  id_emprendedor    INT          NOT NULL,
  url_imagen        VARCHAR(255) NOT NULL,
  texto_alternativo VARCHAR(150) NOT NULL,
  es_portada        TINYINT(1)   NOT NULL DEFAULT 0,
  orden             SMALLINT     NOT NULL DEFAULT 0,
  created_at        TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_galeria),
  KEY idx_galeria_emprendedor (id_emprendedor, orden),
  CONSTRAINT fk_galeria_emprendedor FOREIGN KEY (id_emprendedor) REFERENCES emprendedores (id_emprendedor) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS capacitaciones (
  id_capacitacion INT          NOT NULL AUTO_INCREMENT,
  id_bloque       INT          NULL,                   -- NULL = capacitación general del portal
  titulo          VARCHAR(150) NOT NULL,
  descripcion     TEXT         NULL,
  fecha           DATE         NOT NULL,
  modalidad       ENUM('presencial','virtual') NOT NULL DEFAULT 'presencial',
  lugar           VARCHAR(150) NULL,
  responsable     VARCHAR(120) NULL,
  created_at      TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_capacitacion),
  KEY idx_capacitaciones_bloque (id_bloque, fecha),
  CONSTRAINT fk_capacitaciones_bloque FOREIGN KEY (id_bloque) REFERENCES bloques (id_bloque)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS asistencia_capacitaciones (
  id_asistencia   INT          NOT NULL AUTO_INCREMENT,
  id_capacitacion INT          NOT NULL,
  id_emprendedor  INT          NOT NULL,
  asistio         TINYINT(1)   NOT NULL DEFAULT 1,
  observacion     VARCHAR(255) NULL,
  PRIMARY KEY (id_asistencia),
  UNIQUE KEY uq_asistencia (id_capacitacion, id_emprendedor),
  CONSTRAINT fk_asistencia_capacitacion FOREIGN KEY (id_capacitacion) REFERENCES capacitaciones (id_capacitacion) ON DELETE CASCADE,
  CONSTRAINT fk_asistencia_emprendedor  FOREIGN KEY (id_emprendedor)  REFERENCES emprendedores (id_emprendedor)  ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categorias (
  id_categoria INT          NOT NULL AUTO_INCREMENT,
  id_bloque    INT          NOT NULL,
  nombre       VARCHAR(80)  NOT NULL,
  slug         VARCHAR(90)  NOT NULL,
  descripcion  VARCHAR(255) NULL,
  activo       TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (id_categoria),
  UNIQUE KEY uq_categorias (id_bloque, slug),
  CONSTRAINT fk_categorias_bloque FOREIGN KEY (id_bloque) REFERENCES bloques (id_bloque)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS materiales (
  id_material INT         NOT NULL AUTO_INCREMENT,
  id_bloque   INT         NOT NULL,
  nombre      VARCHAR(80) NOT NULL,
  PRIMARY KEY (id_material),
  UNIQUE KEY uq_materiales (id_bloque, nombre),
  CONSTRAINT fk_materiales_bloque FOREIGN KEY (id_bloque) REFERENCES bloques (id_bloque)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ingredientes (
  id_ingrediente INT         NOT NULL AUTO_INCREMENT,
  nombre         VARCHAR(80) NOT NULL,
  es_alergeno    TINYINT(1)  NOT NULL DEFAULT 0,
  PRIMARY KEY (id_ingrediente),
  UNIQUE KEY uq_ingredientes_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Cabecera común del pedido. Un pedido = un emprendedor (el cliente paga a cada uno por separado).
-- El detalle vive en <prefijo>_pedido_detalles de cada módulo.
CREATE TABLE IF NOT EXISTS pedidos (
  id_pedido        INT           NOT NULL AUTO_INCREMENT,
  codigo           VARCHAR(20)   NOT NULL,             -- RSU-AAAAMMDD-XXXXXX
  id_bloque        INT           NOT NULL,
  id_emprendedor   INT           NOT NULL,
  user_id          INT           NOT NULL,             -- cliente autenticado
  nombre_cliente   VARCHAR(120)  NOT NULL,
  telefono_cliente VARCHAR(15)   NULL,
  total            DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  moneda           CHAR(3)       NOT NULL DEFAULT 'PEN',
  estado           ENUM('enviado_whatsapp','confirmado','entregado','cancelado') NOT NULL DEFAULT 'enviado_whatsapp',
  mensaje_whatsapp TEXT          NULL,
  notas_cliente    VARCHAR(500)  NULL,
  created_at       TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_pedido),
  UNIQUE KEY uq_pedidos_codigo (codigo),
  KEY idx_pedidos_bloque_estado (id_bloque, estado),
  KEY idx_pedidos_emprendedor (id_emprendedor, created_at),
  KEY idx_pedidos_user (user_id, created_at),
  CONSTRAINT fk_pedidos_bloque      FOREIGN KEY (id_bloque)      REFERENCES bloques (id_bloque),
  CONSTRAINT fk_pedidos_emprendedor FOREIGN KEY (id_emprendedor) REFERENCES emprendedores (id_emprendedor),
  CONSTRAINT fk_pedidos_user        FOREIGN KEY (user_id)        REFERENCES users (id),
  CONSTRAINT chk_pedidos_total CHECK (total >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pedido_historial (
  id_historial    INT          NOT NULL AUTO_INCREMENT,
  id_pedido       INT          NOT NULL,
  estado_anterior VARCHAR(20)  NULL,
  estado_nuevo    VARCHAR(20)  NOT NULL,
  user_id         INT          NULL,
  comentario      VARCHAR(255) NULL,
  created_at      TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_historial),
  KEY idx_historial_pedido (id_pedido, created_at),
  CONSTRAINT fk_historial_pedido FOREIGN KEY (id_pedido) REFERENCES pedidos (id_pedido) ON DELETE CASCADE,
  CONSTRAINT fk_historial_user   FOREIGN KEY (user_id)   REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Comentarios y reseñas sobre un emprendedor o un producto de cualquier módulo.
-- tipo_objetivo + id_objetivo apuntan a la tabla correspondiente; un trigger valida que exista
-- y completa id_bloque (para que cada admin_modulo modere solo su bloque).
CREATE TABLE IF NOT EXISTS comentarios (
  id_comentario      INT        NOT NULL AUTO_INCREMENT,
  user_id            INT        NOT NULL,
  id_bloque          INT        NOT NULL DEFAULT 0,    -- lo completa trg_comentarios_bi
  tipo_objetivo      ENUM('emprendedor','art_producto','gas_plato','mun_producto','tex_producto','rec_experiencia','pn_producto') NOT NULL,
  id_objetivo        INT        NOT NULL,
  calificacion       TINYINT    NULL,
  contenido          TEXT       NOT NULL,
  estado             ENUM('publicado','pendiente','oculto') NOT NULL DEFAULT 'publicado',
  respuesta_vendedor TEXT       NULL,
  respondido_por     INT        NULL,
  respondido_en      DATETIME   NULL,
  created_at         TIMESTAMP  NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         TIMESTAMP  NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_comentario),
  KEY idx_comentarios_objetivo (tipo_objetivo, id_objetivo, estado),
  KEY idx_comentarios_bloque (id_bloque, estado),
  KEY idx_comentarios_user (user_id),
  CONSTRAINT fk_comentarios_user       FOREIGN KEY (user_id)        REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_comentarios_respondido FOREIGN KEY (respondido_por) REFERENCES users (id) ON DELETE SET NULL,
  CONSTRAINT chk_comentarios_calificacion CHECK (calificacion IS NULL OR calificacion BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS preguntas_frecuentes (
  id_pregunta INT          NOT NULL AUTO_INCREMENT,
  id_bloque   INT          NULL,                       -- NULL = pregunta general del portal
  bloque_clave INT         AS (COALESCE(id_bloque, 0)) STORED, -- permite UNIQUE también para las generales
  pregunta    VARCHAR(255) NOT NULL,
  respuesta   TEXT         NOT NULL,
  orden       SMALLINT     NOT NULL DEFAULT 0,
  activo      TINYINT(1)   NOT NULL DEFAULT 1,
  created_at  TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_pregunta),
  UNIQUE KEY uq_faq_pregunta (bloque_clave, pregunta),
  KEY idx_faq_bloque (id_bloque, activo, orden),
  CONSTRAINT fk_faq_bloque FOREIGN KEY (id_bloque) REFERENCES bloques (id_bloque)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS eventos_visita (
  id_evento      INT          NOT NULL AUTO_INCREMENT,
  id_bloque      INT          NULL,
  id_emprendedor INT          NULL,
  tipo           ENUM('feria','visita','taller','degustacion') NOT NULL DEFAULT 'feria',
  titulo         VARCHAR(150) NOT NULL,
  descripcion    TEXT         NULL,
  fecha_inicio   DATETIME     NOT NULL,
  fecha_fin      DATETIME     NULL,
  lugar          VARCHAR(150) NULL,
  created_at     TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_evento),
  KEY idx_eventos_fecha (fecha_inicio),
  CONSTRAINT fk_eventos_bloque      FOREIGN KEY (id_bloque)      REFERENCES bloques (id_bloque),
  CONSTRAINT fk_eventos_emprendedor FOREIGN KEY (id_emprendedor) REFERENCES emprendedores (id_emprendedor) ON DELETE CASCADE,
  CONSTRAINT chk_eventos_fechas CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS auditoria (
  id_auditoria   INT         NOT NULL AUTO_INCREMENT,
  user_id        INT         NULL,
  id_bloque      INT         NULL,
  accion         VARCHAR(60) NOT NULL,                 -- login, pedido.crear, comentario.ocultar...
  tabla_afectada VARCHAR(64) NULL,
  id_registro    INT         NULL,
  detalle        JSON        NULL,
  ip             VARCHAR(45) NULL,
  created_at     TIMESTAMP   NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_auditoria),
  KEY idx_auditoria_user (user_id, created_at),
  KEY idx_auditoria_accion (accion, created_at),
  CONSTRAINT fk_auditoria_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================================
-- C. TABLAS MODULARES (cada grupo es dueño de las tablas con su prefijo)
--    Patrón común de producto: id_emprendedor, id_categoria, nombre, slug, precio, stock, estado
--    Patrón común de detalle de pedido: id_pedido -> pedidos, cantidad, precio_unitario, subtotal
-- =====================================================================================

-- ---------- G1 · art_ · Artesanías Culturales ("Artesanos Digitales del Cusco") ----------
CREATE TABLE IF NOT EXISTS art_productos (
  id_producto     INT           NOT NULL AUTO_INCREMENT,
  id_emprendedor  INT           NOT NULL,
  id_categoria    INT           NULL,
  nombre          VARCHAR(150)  NOT NULL,
  slug            VARCHAR(160)  NOT NULL,
  descripcion     TEXT          NULL,
  tecnica         VARCHAR(120)  NULL,                  -- ej. cerámica vidriada, tallado en madera
  historia_cultural TEXT        NULL,
  precio          DECIMAL(10,2) NOT NULL,
  stock           INT           NOT NULL DEFAULT 0,
  hecho_a_pedido  TINYINT(1)    NOT NULL DEFAULT 0,
  estado          ENUM('borrador','publicado','agotado','oculto') NOT NULL DEFAULT 'borrador',
  created_at      TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_producto),
  UNIQUE KEY uq_art_productos_slug (id_emprendedor, slug),
  KEY idx_art_productos_estado (estado),
  CONSTRAINT fk_art_productos_emprendedor FOREIGN KEY (id_emprendedor) REFERENCES emprendedores (id_emprendedor) ON DELETE CASCADE,
  CONSTRAINT fk_art_productos_categoria   FOREIGN KEY (id_categoria)   REFERENCES categorias (id_categoria) ON DELETE SET NULL,
  CONSTRAINT chk_art_productos_precio CHECK (precio >= 0),
  CONSTRAINT chk_art_productos_stock  CHECK (stock >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS art_producto_imagenes (
  id_imagen         INT          NOT NULL AUTO_INCREMENT,
  id_producto       INT          NOT NULL,
  url_imagen        VARCHAR(255) NOT NULL,
  texto_alternativo VARCHAR(150) NOT NULL,
  es_principal      TINYINT(1)   NOT NULL DEFAULT 0,
  orden             SMALLINT     NOT NULL DEFAULT 0,
  PRIMARY KEY (id_imagen),
  KEY idx_art_imagenes_producto (id_producto, orden),
  CONSTRAINT fk_art_imagenes_producto FOREIGN KEY (id_producto) REFERENCES art_productos (id_producto) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS art_producto_materiales (
  id_producto_material INT NOT NULL AUTO_INCREMENT,
  id_producto          INT NOT NULL,
  id_material          INT NOT NULL,
  PRIMARY KEY (id_producto_material),
  UNIQUE KEY uq_art_producto_material (id_producto, id_material),
  CONSTRAINT fk_art_pm_producto FOREIGN KEY (id_producto) REFERENCES art_productos (id_producto) ON DELETE CASCADE,
  CONSTRAINT fk_art_pm_material FOREIGN KEY (id_material) REFERENCES materiales (id_material)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS art_pedido_detalles (
  id_detalle      INT           NOT NULL AUTO_INCREMENT,
  id_pedido       INT           NOT NULL,
  id_producto     INT           NOT NULL,
  cantidad        INT           NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal        DECIMAL(10,2) AS (cantidad * precio_unitario) STORED,
  PRIMARY KEY (id_detalle),
  KEY idx_art_detalles_pedido (id_pedido),
  CONSTRAINT fk_art_detalles_pedido   FOREIGN KEY (id_pedido)   REFERENCES pedidos (id_pedido) ON DELETE CASCADE,
  CONSTRAINT fk_art_detalles_producto FOREIGN KEY (id_producto) REFERENCES art_productos (id_producto),
  CONSTRAINT chk_art_detalles_cantidad CHECK (cantidad > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- G2 · gas_ · Gastronomía y Alimentos ("Sabores y Tradiciones del Cusco") ----------
CREATE TABLE IF NOT EXISTS gas_platos (
  id_plato        INT           NOT NULL AUTO_INCREMENT,
  id_emprendedor  INT           NOT NULL,
  id_categoria    INT           NULL,
  nombre          VARCHAR(150)  NOT NULL,
  slug            VARCHAR(160)  NOT NULL,
  descripcion     TEXT          NULL,
  porcion         VARCHAR(60)   NULL,                  -- ej. "1 plato", "6 unidades"
  precio          DECIMAL(10,2) NOT NULL,
  disponible_hoy  TINYINT(1)    NOT NULL DEFAULT 1,
  anticipacion_horas SMALLINT   NOT NULL DEFAULT 0,
  estado          ENUM('borrador','publicado','agotado','oculto') NOT NULL DEFAULT 'borrador',
  created_at      TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_plato),
  UNIQUE KEY uq_gas_platos_slug (id_emprendedor, slug),
  KEY idx_gas_platos_estado (estado),
  CONSTRAINT fk_gas_platos_emprendedor FOREIGN KEY (id_emprendedor) REFERENCES emprendedores (id_emprendedor) ON DELETE CASCADE,
  CONSTRAINT fk_gas_platos_categoria   FOREIGN KEY (id_categoria)   REFERENCES categorias (id_categoria) ON DELETE SET NULL,
  CONSTRAINT chk_gas_platos_precio CHECK (precio >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS gas_plato_imagenes (
  id_imagen         INT          NOT NULL AUTO_INCREMENT,
  id_plato          INT          NOT NULL,
  url_imagen        VARCHAR(255) NOT NULL,
  texto_alternativo VARCHAR(150) NOT NULL,
  es_principal      TINYINT(1)   NOT NULL DEFAULT 0,
  orden             SMALLINT     NOT NULL DEFAULT 0,
  PRIMARY KEY (id_imagen),
  KEY idx_gas_imagenes_plato (id_plato, orden),
  CONSTRAINT fk_gas_imagenes_plato FOREIGN KEY (id_plato) REFERENCES gas_platos (id_plato) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS gas_plato_ingredientes (
  id_plato_ingrediente INT NOT NULL AUTO_INCREMENT,
  id_plato             INT NOT NULL,
  id_ingrediente       INT NOT NULL,
  PRIMARY KEY (id_plato_ingrediente),
  UNIQUE KEY uq_gas_plato_ingrediente (id_plato, id_ingrediente),
  CONSTRAINT fk_gas_pi_plato       FOREIGN KEY (id_plato)       REFERENCES gas_platos (id_plato) ON DELETE CASCADE,
  CONSTRAINT fk_gas_pi_ingrediente FOREIGN KEY (id_ingrediente) REFERENCES ingredientes (id_ingrediente)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS gas_menus (
  id_menu        INT           NOT NULL AUTO_INCREMENT,
  id_emprendedor INT           NOT NULL,
  nombre         VARCHAR(120)  NOT NULL,               -- ej. "Menú del día"
  fecha          DATE          NULL,                   -- NULL = menú permanente
  precio         DECIMAL(10,2) NOT NULL,
  activo         TINYINT(1)    NOT NULL DEFAULT 1,
  PRIMARY KEY (id_menu),
  KEY idx_gas_menus_emprendedor (id_emprendedor, fecha),
  CONSTRAINT fk_gas_menus_emprendedor FOREIGN KEY (id_emprendedor) REFERENCES emprendedores (id_emprendedor) ON DELETE CASCADE,
  CONSTRAINT chk_gas_menus_precio CHECK (precio >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS gas_menu_platos (
  id_menu_plato INT NOT NULL AUTO_INCREMENT,
  id_menu       INT NOT NULL,
  id_plato      INT NOT NULL,
  tiempo        ENUM('entrada','fondo','postre','bebida') NOT NULL DEFAULT 'fondo',
  PRIMARY KEY (id_menu_plato),
  UNIQUE KEY uq_gas_menu_plato (id_menu, id_plato),
  CONSTRAINT fk_gas_mp_menu  FOREIGN KEY (id_menu)  REFERENCES gas_menus (id_menu)   ON DELETE CASCADE,
  CONSTRAINT fk_gas_mp_plato FOREIGN KEY (id_plato) REFERENCES gas_platos (id_plato) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS gas_pedido_detalles (
  id_detalle      INT           NOT NULL AUTO_INCREMENT,
  id_pedido       INT           NOT NULL,
  id_plato        INT           NOT NULL,
  cantidad        INT           NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal        DECIMAL(10,2) AS (cantidad * precio_unitario) STORED,
  observacion     VARCHAR(255)  NULL,                  -- ej. "sin ají"
  PRIMARY KEY (id_detalle),
  KEY idx_gas_detalles_pedido (id_pedido),
  CONSTRAINT fk_gas_detalles_pedido FOREIGN KEY (id_pedido) REFERENCES pedidos (id_pedido) ON DELETE CASCADE,
  CONSTRAINT fk_gas_detalles_plato  FOREIGN KEY (id_plato)  REFERENCES gas_platos (id_plato),
  CONSTRAINT chk_gas_detalles_cantidad CHECK (cantidad > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- G3 · mun_ · Muñecas, Juguetes y Peluches ("Creaciones con Cariño") ----------
CREATE TABLE IF NOT EXISTS mun_productos (
  id_producto       INT           NOT NULL AUTO_INCREMENT,
  id_emprendedor    INT           NOT NULL,
  id_categoria      INT           NULL,
  nombre            VARCHAR(150)  NOT NULL,
  slug              VARCHAR(160)  NOT NULL,
  descripcion       TEXT          NULL,
  medidas           VARCHAR(60)   NULL,                -- ej. "30 cm de alto"
  edad_recomendada  VARCHAR(40)   NULL,                -- del NIÑO usuario del juguete, ej. "3+ años"
  advertencia_seguridad VARCHAR(255) NULL,             -- ej. "piezas pequeñas"
  precio            DECIMAL(10,2) NOT NULL,
  stock             INT           NOT NULL DEFAULT 0,
  personalizable    TINYINT(1)    NOT NULL DEFAULT 0,
  estado            ENUM('borrador','publicado','agotado','oculto') NOT NULL DEFAULT 'borrador',
  created_at        TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_producto),
  UNIQUE KEY uq_mun_productos_slug (id_emprendedor, slug),
  KEY idx_mun_productos_estado (estado),
  CONSTRAINT fk_mun_productos_emprendedor FOREIGN KEY (id_emprendedor) REFERENCES emprendedores (id_emprendedor) ON DELETE CASCADE,
  CONSTRAINT fk_mun_productos_categoria   FOREIGN KEY (id_categoria)   REFERENCES categorias (id_categoria) ON DELETE SET NULL,
  CONSTRAINT chk_mun_productos_precio CHECK (precio >= 0),
  CONSTRAINT chk_mun_productos_stock  CHECK (stock >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS mun_producto_imagenes (
  id_imagen         INT          NOT NULL AUTO_INCREMENT,
  id_producto       INT          NOT NULL,
  url_imagen        VARCHAR(255) NOT NULL,
  texto_alternativo VARCHAR(150) NOT NULL,
  es_principal      TINYINT(1)   NOT NULL DEFAULT 0,
  orden             SMALLINT     NOT NULL DEFAULT 0,
  PRIMARY KEY (id_imagen),
  KEY idx_mun_imagenes_producto (id_producto, orden),
  CONSTRAINT fk_mun_imagenes_producto FOREIGN KEY (id_producto) REFERENCES mun_productos (id_producto) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS mun_producto_materiales (
  id_producto_material INT NOT NULL AUTO_INCREMENT,
  id_producto          INT NOT NULL,
  id_material          INT NOT NULL,
  PRIMARY KEY (id_producto_material),
  UNIQUE KEY uq_mun_producto_material (id_producto, id_material),
  CONSTRAINT fk_mun_pm_producto FOREIGN KEY (id_producto) REFERENCES mun_productos (id_producto) ON DELETE CASCADE,
  CONSTRAINT fk_mun_pm_material FOREIGN KEY (id_material) REFERENCES materiales (id_material)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS mun_pedido_detalles (
  id_detalle      INT           NOT NULL AUTO_INCREMENT,
  id_pedido       INT           NOT NULL,
  id_producto     INT           NOT NULL,
  cantidad        INT           NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal        DECIMAL(10,2) AS (cantidad * precio_unitario) STORED,
  personalizacion VARCHAR(255)  NULL,                  -- ej. nombre bordado
  PRIMARY KEY (id_detalle),
  KEY idx_mun_detalles_pedido (id_pedido),
  CONSTRAINT fk_mun_detalles_pedido   FOREIGN KEY (id_pedido)   REFERENCES pedidos (id_pedido) ON DELETE CASCADE,
  CONSTRAINT fk_mun_detalles_producto FOREIGN KEY (id_producto) REFERENCES mun_productos (id_producto),
  CONSTRAINT chk_mun_detalles_cantidad CHECK (cantidad > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- G4 · tex_ · Textiles y Cuero ("Tejiendo Oportunidades") ----------
CREATE TABLE IF NOT EXISTS tex_tallas (
  id_talla INT         NOT NULL AUTO_INCREMENT,
  codigo   VARCHAR(10) NOT NULL,                       -- XS, S, M, L, XL, Única, 2, 4...
  orden    SMALLINT    NOT NULL DEFAULT 0,
  PRIMARY KEY (id_talla),
  UNIQUE KEY uq_tex_tallas_codigo (codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tex_colores (
  id_color INT         NOT NULL AUTO_INCREMENT,
  nombre   VARCHAR(40) NOT NULL,
  hex      CHAR(7)     NULL,
  PRIMARY KEY (id_color),
  UNIQUE KEY uq_tex_colores_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tex_productos (
  id_producto     INT           NOT NULL AUTO_INCREMENT,
  id_emprendedor  INT           NOT NULL,
  id_categoria    INT           NULL,
  nombre          VARCHAR(150)  NOT NULL,
  slug            VARCHAR(160)  NOT NULL,
  descripcion     TEXT          NULL,
  fibra           VARCHAR(80)   NULL,                  -- alpaca, oveja, algodón, cuero...
  cuidados        VARCHAR(255)  NULL,
  precio_base     DECIMAL(10,2) NOT NULL,
  estado          ENUM('borrador','publicado','agotado','oculto') NOT NULL DEFAULT 'borrador',
  created_at      TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_producto),
  UNIQUE KEY uq_tex_productos_slug (id_emprendedor, slug),
  KEY idx_tex_productos_estado (estado),
  CONSTRAINT fk_tex_productos_emprendedor FOREIGN KEY (id_emprendedor) REFERENCES emprendedores (id_emprendedor) ON DELETE CASCADE,
  CONSTRAINT fk_tex_productos_categoria   FOREIGN KEY (id_categoria)   REFERENCES categorias (id_categoria) ON DELETE SET NULL,
  CONSTRAINT chk_tex_productos_precio CHECK (precio_base >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Variantes talla/color. Una prenda sin talla o sin color usa NULL; las columnas generadas
-- talla_clave/color_clave (COALESCE(...,0)) permiten que la clave única también impida
-- duplicados cuando hay NULL. (MySQL exige que las FK sobre columnas base de una columna
-- generada STORED no usen CASCADE ni SET NULL; por eso usan RESTRICT.)
CREATE TABLE IF NOT EXISTS tex_variantes (
  id_variante      INT           NOT NULL AUTO_INCREMENT,
  id_producto      INT           NOT NULL,
  id_talla         INT           NULL,
  id_color         INT           NULL,
  talla_clave      INT           AS (COALESCE(id_talla, 0)) STORED,
  color_clave      INT           AS (COALESCE(id_color, 0)) STORED,
  sku              VARCHAR(40)   NULL,
  precio_adicional DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  stock            INT           NOT NULL DEFAULT 0,
  activo           TINYINT(1)    NOT NULL DEFAULT 1,
  PRIMARY KEY (id_variante),
  UNIQUE KEY uq_tex_variantes (id_producto, talla_clave, color_clave),
  UNIQUE KEY uq_tex_variantes_sku (sku),
  CONSTRAINT fk_tex_variantes_producto FOREIGN KEY (id_producto) REFERENCES tex_productos (id_producto) ON DELETE CASCADE,
  CONSTRAINT fk_tex_variantes_talla    FOREIGN KEY (id_talla)    REFERENCES tex_tallas (id_talla) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_tex_variantes_color    FOREIGN KEY (id_color)    REFERENCES tex_colores (id_color) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT chk_tex_variantes_stock CHECK (stock >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tex_producto_imagenes (
  id_imagen         INT          NOT NULL AUTO_INCREMENT,
  id_producto       INT          NOT NULL,
  url_imagen        VARCHAR(255) NOT NULL,
  texto_alternativo VARCHAR(150) NOT NULL,
  es_principal      TINYINT(1)   NOT NULL DEFAULT 0,
  orden             SMALLINT     NOT NULL DEFAULT 0,
  PRIMARY KEY (id_imagen),
  KEY idx_tex_imagenes_producto (id_producto, orden),
  CONSTRAINT fk_tex_imagenes_producto FOREIGN KEY (id_producto) REFERENCES tex_productos (id_producto) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tex_producto_materiales (
  id_producto_material INT NOT NULL AUTO_INCREMENT,
  id_producto          INT NOT NULL,
  id_material          INT NOT NULL,
  PRIMARY KEY (id_producto_material),
  UNIQUE KEY uq_tex_producto_material (id_producto, id_material),
  CONSTRAINT fk_tex_pm_producto FOREIGN KEY (id_producto) REFERENCES tex_productos (id_producto) ON DELETE CASCADE,
  CONSTRAINT fk_tex_pm_material FOREIGN KEY (id_material) REFERENCES materiales (id_material)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tex_pedido_detalles (
  id_detalle      INT           NOT NULL AUTO_INCREMENT,
  id_pedido       INT           NOT NULL,
  id_producto     INT           NOT NULL,
  id_variante     INT           NULL,
  cantidad        INT           NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal        DECIMAL(10,2) AS (cantidad * precio_unitario) STORED,
  PRIMARY KEY (id_detalle),
  KEY idx_tex_detalles_pedido (id_pedido),
  CONSTRAINT fk_tex_detalles_pedido   FOREIGN KEY (id_pedido)   REFERENCES pedidos (id_pedido) ON DELETE CASCADE,
  CONSTRAINT fk_tex_detalles_producto FOREIGN KEY (id_producto) REFERENCES tex_productos (id_producto),
  CONSTRAINT fk_tex_detalles_variante FOREIGN KEY (id_variante) REFERENCES tex_variantes (id_variante) ON DELETE SET NULL,
  CONSTRAINT chk_tex_detalles_cantidad CHECK (cantidad > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- G5 · rec_ · Turismo y Recreación ("Experiencias Vivas Cusco") ----------
-- Una experiencia solo puede publicarse si fue verificada por el equipo RSU (seguridad del visitante).
CREATE TABLE IF NOT EXISTS rec_experiencias (
  id_experiencia     INT           NOT NULL AUTO_INCREMENT,
  id_emprendedor     INT           NOT NULL,
  id_categoria       INT           NULL,
  titulo             VARCHAR(150)  NOT NULL,
  slug               VARCHAR(160)  NOT NULL,
  descripcion        TEXT          NULL,
  duracion_minutos   SMALLINT      NULL,
  cupo_maximo        SMALLINT      NULL,
  precio_por_persona DECIMAL(10,2) NOT NULL,
  punto_encuentro    VARCHAR(255)  NULL,               -- lugar público, nunca el domicilio
  incluye            VARCHAR(500)  NULL,
  verificada         TINYINT(1)    NOT NULL DEFAULT 0,
  verificada_por     INT           NULL,
  verificada_en      DATETIME      NULL,
  estado             ENUM('borrador','publicado','oculto') NOT NULL DEFAULT 'borrador',
  created_at         TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_experiencia),
  UNIQUE KEY uq_rec_experiencias_slug (id_emprendedor, slug),
  KEY idx_rec_experiencias_estado (estado),
  CONSTRAINT fk_rec_experiencias_emprendedor FOREIGN KEY (id_emprendedor) REFERENCES emprendedores (id_emprendedor) ON DELETE CASCADE,
  CONSTRAINT fk_rec_experiencias_categoria   FOREIGN KEY (id_categoria)   REFERENCES categorias (id_categoria) ON DELETE SET NULL,
  CONSTRAINT fk_rec_experiencias_verificador FOREIGN KEY (verificada_por) REFERENCES users (id),
  CONSTRAINT chk_rec_experiencias_precio CHECK (precio_por_persona >= 0),
  CONSTRAINT chk_rec_experiencia_verificada CHECK (estado <> 'publicado' OR verificada = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rec_experiencia_imagenes (
  id_imagen         INT          NOT NULL AUTO_INCREMENT,
  id_experiencia    INT          NOT NULL,
  url_imagen        VARCHAR(255) NOT NULL,
  texto_alternativo VARCHAR(150) NOT NULL,
  es_principal      TINYINT(1)   NOT NULL DEFAULT 0,
  orden             SMALLINT     NOT NULL DEFAULT 0,
  PRIMARY KEY (id_imagen),
  KEY idx_rec_imagenes_experiencia (id_experiencia, orden),
  CONSTRAINT fk_rec_imagenes_experiencia FOREIGN KEY (id_experiencia) REFERENCES rec_experiencias (id_experiencia) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rec_fechas_disponibles (
  id_fecha        INT      NOT NULL AUTO_INCREMENT,
  id_experiencia  INT      NOT NULL,
  fecha_hora      DATETIME NOT NULL,
  cupos           SMALLINT NOT NULL,
  PRIMARY KEY (id_fecha),
  UNIQUE KEY uq_rec_fechas (id_experiencia, fecha_hora),
  CONSTRAINT fk_rec_fechas_experiencia FOREIGN KEY (id_experiencia) REFERENCES rec_experiencias (id_experiencia) ON DELETE CASCADE,
  CONSTRAINT chk_rec_fechas_cupos CHECK (cupos >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rec_pedido_detalles (
  id_detalle       INT           NOT NULL AUTO_INCREMENT,
  id_pedido        INT           NOT NULL,
  id_experiencia   INT           NOT NULL,
  id_fecha         INT           NULL,
  cantidad         INT           NOT NULL,             -- número de personas
  precio_unitario  DECIMAL(10,2) NOT NULL,
  subtotal         DECIMAL(10,2) AS (cantidad * precio_unitario) STORED,
  PRIMARY KEY (id_detalle),
  KEY idx_rec_detalles_pedido (id_pedido),
  CONSTRAINT fk_rec_detalles_pedido      FOREIGN KEY (id_pedido)      REFERENCES pedidos (id_pedido) ON DELETE CASCADE,
  CONSTRAINT fk_rec_detalles_experiencia FOREIGN KEY (id_experiencia) REFERENCES rec_experiencias (id_experiencia),
  CONSTRAINT fk_rec_detalles_fecha       FOREIGN KEY (id_fecha)       REFERENCES rec_fechas_disponibles (id_fecha) ON DELETE SET NULL,
  CONSTRAINT chk_rec_detalles_cantidad CHECK (cantidad > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- G6 · pn_ · Productos Naturales ("Raíces Naturales") ----------
-- Un producto natural solo puede publicarse con revisión aprobada (sin promesas curativas).
CREATE TABLE IF NOT EXISTS pn_productos (
  id_producto        INT           NOT NULL AUTO_INCREMENT,
  id_emprendedor     INT           NOT NULL,
  id_categoria       INT           NULL,
  nombre             VARCHAR(150)  NOT NULL,
  slug               VARCHAR(160)  NOT NULL,
  descripcion        TEXT          NULL,
  presentacion       VARCHAR(80)   NULL,               -- ej. "frasco 250 ml", "bolsa 100 g"
  usos_tradicionales TEXT          NULL,
  advertencias       VARCHAR(500)  NULL,
  precio             DECIMAL(10,2) NOT NULL,
  stock              INT           NOT NULL DEFAULT 0,
  revision_estado    ENUM('pendiente','aprobada','observada') NOT NULL DEFAULT 'pendiente',
  revisado_por       INT           NULL,
  revisado_en        DATETIME      NULL,
  observacion_revision VARCHAR(255) NULL,
  estado             ENUM('borrador','publicado','agotado','oculto') NOT NULL DEFAULT 'borrador',
  created_at         TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_producto),
  UNIQUE KEY uq_pn_productos_slug (id_emprendedor, slug),
  KEY idx_pn_productos_estado (estado),
  CONSTRAINT fk_pn_productos_emprendedor FOREIGN KEY (id_emprendedor) REFERENCES emprendedores (id_emprendedor) ON DELETE CASCADE,
  CONSTRAINT fk_pn_productos_categoria   FOREIGN KEY (id_categoria)   REFERENCES categorias (id_categoria) ON DELETE SET NULL,
  CONSTRAINT fk_pn_productos_revisor     FOREIGN KEY (revisado_por)   REFERENCES users (id),
  CONSTRAINT chk_pn_productos_precio CHECK (precio >= 0),
  CONSTRAINT chk_pn_productos_stock  CHECK (stock >= 0),
  CONSTRAINT chk_pn_revision_aprobada CHECK (estado <> 'publicado' OR revision_estado = 'aprobada')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pn_producto_imagenes (
  id_imagen         INT          NOT NULL AUTO_INCREMENT,
  id_producto       INT          NOT NULL,
  url_imagen        VARCHAR(255) NOT NULL,
  texto_alternativo VARCHAR(150) NOT NULL,
  es_principal      TINYINT(1)   NOT NULL DEFAULT 0,
  orden             SMALLINT     NOT NULL DEFAULT 0,
  PRIMARY KEY (id_imagen),
  KEY idx_pn_imagenes_producto (id_producto, orden),
  CONSTRAINT fk_pn_imagenes_producto FOREIGN KEY (id_producto) REFERENCES pn_productos (id_producto) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pn_producto_ingredientes (
  id_producto_ingrediente INT NOT NULL AUTO_INCREMENT,
  id_producto             INT NOT NULL,
  id_ingrediente          INT NOT NULL,
  PRIMARY KEY (id_producto_ingrediente),
  UNIQUE KEY uq_pn_producto_ingrediente (id_producto, id_ingrediente),
  CONSTRAINT fk_pn_pi_producto    FOREIGN KEY (id_producto)    REFERENCES pn_productos (id_producto) ON DELETE CASCADE,
  CONSTRAINT fk_pn_pi_ingrediente FOREIGN KEY (id_ingrediente) REFERENCES ingredientes (id_ingrediente)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pn_pedido_detalles (
  id_detalle      INT           NOT NULL AUTO_INCREMENT,
  id_pedido       INT           NOT NULL,
  id_producto     INT           NOT NULL,
  cantidad        INT           NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal        DECIMAL(10,2) AS (cantidad * precio_unitario) STORED,
  PRIMARY KEY (id_detalle),
  KEY idx_pn_detalles_pedido (id_pedido),
  CONSTRAINT fk_pn_detalles_pedido   FOREIGN KEY (id_pedido)   REFERENCES pedidos (id_pedido) ON DELETE CASCADE,
  CONSTRAINT fk_pn_detalles_producto FOREIGN KEY (id_producto) REFERENCES pn_productos (id_producto),
  CONSTRAINT chk_pn_detalles_cantidad CHECK (cantidad > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================================
-- D. VISTAS (privacidad por consentimiento y catálogo unificado)
-- =====================================================================================

-- Consentimiento vigente = el más reciente no revocado y ya otorgado, por emprendedor.
CREATE OR REPLACE VIEW v_consentimiento_vigente AS
SELECT x.id_consentimiento, x.id_emprendedor, x.publica_nombre, x.publica_foto,
       x.publica_whatsapp, x.version_formato, x.fecha_otorgado
FROM (
  SELECT c.*,
         ROW_NUMBER() OVER (PARTITION BY c.id_emprendedor
                            ORDER BY c.fecha_otorgado DESC, c.id_consentimiento DESC) AS rn
  FROM consentimientos c
  WHERE c.fecha_revocado IS NULL
    AND c.fecha_otorgado <= CURRENT_DATE
) x
WHERE x.rn = 1;

-- Lo ÚNICO que el frontend público puede leer de un emprendedor. Foto y WhatsApp se ocultan
-- si el consentimiento no los autoriza.
CREATE OR REPLACE VIEW v_emprendedores_publicos AS
SELECT e.id_emprendedor, e.codigo, e.id_bloque, b.codigo AS codigo_bloque, b.slug AS slug_bloque,
       b.nombre_comercial AS nombre_bloque,
       e.nombre_publico, e.nombre_emprendimiento, e.slug, e.descripcion, e.historia,
       CASE WHEN c.publica_foto = 1     THEN e.foto_perfil       ELSE NULL END AS foto_perfil,
       CASE WHEN c.publica_whatsapp = 1 THEN e.telefono_whatsapp ELSE NULL END AS telefono_whatsapp,
       e.publicado_en,
       (SELECT ROUND(AVG(co.calificacion), 1) FROM comentarios co
         WHERE co.tipo_objetivo = 'emprendedor' AND co.id_objetivo = e.id_emprendedor
           AND co.estado = 'publicado' AND co.calificacion IS NOT NULL) AS calificacion_promedio,
       (SELECT COUNT(*) FROM comentarios co
         WHERE co.tipo_objetivo = 'emprendedor' AND co.id_objetivo = e.id_emprendedor
           AND co.estado = 'publicado') AS total_comentarios
FROM emprendedores e
JOIN bloques b                   ON b.id_bloque = e.id_bloque AND b.activo = 1
JOIN v_consentimiento_vigente c  ON c.id_emprendedor = e.id_emprendedor
WHERE e.estado = 'publicado'
  AND c.publica_nombre = 1;

-- Catálogo unificado de los 6 módulos: solo ítems publicados de emprendedores públicos.
CREATE OR REPLACE VIEW v_catalogo_portal AS
SELECT 'art_producto' AS tipo_item, p.id_producto AS id_item, ep.id_bloque, ep.codigo_bloque, ep.slug_bloque,
       ep.id_emprendedor, ep.nombre_emprendimiento, p.nombre, p.slug, p.descripcion, p.precio,
       (SELECT i.url_imagen FROM art_producto_imagenes i WHERE i.id_producto = p.id_producto
         ORDER BY i.es_principal DESC, i.orden LIMIT 1) AS imagen,
       p.created_at
FROM art_productos p JOIN v_emprendedores_publicos ep ON ep.id_emprendedor = p.id_emprendedor
WHERE p.estado = 'publicado'
UNION ALL
SELECT 'gas_plato', p.id_plato, ep.id_bloque, ep.codigo_bloque, ep.slug_bloque,
       ep.id_emprendedor, ep.nombre_emprendimiento, p.nombre, p.slug, p.descripcion, p.precio,
       (SELECT i.url_imagen FROM gas_plato_imagenes i WHERE i.id_plato = p.id_plato
         ORDER BY i.es_principal DESC, i.orden LIMIT 1),
       p.created_at
FROM gas_platos p JOIN v_emprendedores_publicos ep ON ep.id_emprendedor = p.id_emprendedor
WHERE p.estado = 'publicado'
UNION ALL
SELECT 'mun_producto', p.id_producto, ep.id_bloque, ep.codigo_bloque, ep.slug_bloque,
       ep.id_emprendedor, ep.nombre_emprendimiento, p.nombre, p.slug, p.descripcion, p.precio,
       (SELECT i.url_imagen FROM mun_producto_imagenes i WHERE i.id_producto = p.id_producto
         ORDER BY i.es_principal DESC, i.orden LIMIT 1),
       p.created_at
FROM mun_productos p JOIN v_emprendedores_publicos ep ON ep.id_emprendedor = p.id_emprendedor
WHERE p.estado = 'publicado'
UNION ALL
SELECT 'tex_producto', p.id_producto, ep.id_bloque, ep.codigo_bloque, ep.slug_bloque,
       ep.id_emprendedor, ep.nombre_emprendimiento, p.nombre, p.slug, p.descripcion, p.precio_base,
       (SELECT i.url_imagen FROM tex_producto_imagenes i WHERE i.id_producto = p.id_producto
         ORDER BY i.es_principal DESC, i.orden LIMIT 1),
       p.created_at
FROM tex_productos p JOIN v_emprendedores_publicos ep ON ep.id_emprendedor = p.id_emprendedor
WHERE p.estado = 'publicado'
UNION ALL
SELECT 'rec_experiencia', p.id_experiencia, ep.id_bloque, ep.codigo_bloque, ep.slug_bloque,
       ep.id_emprendedor, ep.nombre_emprendimiento, p.titulo, p.slug, p.descripcion, p.precio_por_persona,
       (SELECT i.url_imagen FROM rec_experiencia_imagenes i WHERE i.id_experiencia = p.id_experiencia
         ORDER BY i.es_principal DESC, i.orden LIMIT 1),
       p.created_at
FROM rec_experiencias p JOIN v_emprendedores_publicos ep ON ep.id_emprendedor = p.id_emprendedor
WHERE p.estado = 'publicado' AND p.verificada = 1
UNION ALL
SELECT 'pn_producto', p.id_producto, ep.id_bloque, ep.codigo_bloque, ep.slug_bloque,
       ep.id_emprendedor, ep.nombre_emprendimiento, p.nombre, p.slug, p.descripcion, p.precio,
       (SELECT i.url_imagen FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto
         ORDER BY i.es_principal DESC, i.orden LIMIT 1),
       p.created_at
FROM pn_productos p JOIN v_emprendedores_publicos ep ON ep.id_emprendedor = p.id_emprendedor
WHERE p.estado = 'publicado' AND p.revision_estado = 'aprobada';

-- Resumen de pedidos por bloque y emprendedor (panel superadmin / admin_modulo).
CREATE OR REPLACE VIEW v_pedidos_totales AS
SELECT p.id_bloque, b.codigo AS codigo_bloque, p.id_emprendedor, e.nombre_emprendimiento,
       COUNT(*)                                         AS total_pedidos,
       SUM(p.estado = 'enviado_whatsapp')               AS pedidos_enviados,
       SUM(p.estado = 'confirmado')                     AS pedidos_confirmados,
       SUM(p.estado = 'entregado')                      AS pedidos_entregados,
       SUM(p.estado = 'cancelado')                      AS pedidos_cancelados,
       COALESCE(SUM(CASE WHEN p.estado IN ('confirmado','entregado') THEN p.total END), 0) AS monto_concretado,
       COALESCE(SUM(CASE WHEN p.estado <> 'cancelado' THEN p.total END), 0)               AS monto_solicitado,
       MAX(p.created_at)                                AS ultimo_pedido
FROM pedidos p
JOIN bloques b       ON b.id_bloque = p.id_bloque
JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
GROUP BY p.id_bloque, b.codigo, p.id_emprendedor, e.nombre_emprendimiento;

-- =====================================================================================
-- E. TRIGGERS (bloqueo y despublicación automática por consentimiento; integridad)
-- =====================================================================================
DELIMITER $$

-- 1) No se puede publicar un emprendedor sin consentimiento vigente con publica_nombre = 1.
DROP TRIGGER IF EXISTS trg_emprendedores_bi $$
CREATE TRIGGER trg_emprendedores_bi BEFORE INSERT ON emprendedores
FOR EACH ROW
BEGIN
  IF NEW.estado = 'publicado' THEN
    -- Un emprendedor recién insertado aún no puede tener consentimientos.
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'RSU: registre primero el consentimiento (publica_nombre = 1) y luego publique al emprendedor.';
  END IF;
END $$

DROP TRIGGER IF EXISTS trg_emprendedores_bu $$
CREATE TRIGGER trg_emprendedores_bu BEFORE UPDATE ON emprendedores
FOR EACH ROW
BEGIN
  IF NEW.estado = 'publicado' AND (OLD.estado <> 'publicado' OR NEW.id_emprendedor <> OLD.id_emprendedor) THEN
    IF NOT EXISTS (SELECT 1 FROM v_consentimiento_vigente v
                   WHERE v.id_emprendedor = NEW.id_emprendedor AND v.publica_nombre = 1) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'RSU: no se puede publicar sin consentimiento vigente con publica_nombre = 1.';
    END IF;
    SET NEW.publicado_en = NOW();
  END IF;
END $$

-- 2) Si el consentimiento vigente deja de autorizar el nombre (revocación, nuevo formato con
--    publica_nombre = 0 o eliminación), el emprendedor se despublica automáticamente.
DROP TRIGGER IF EXISTS trg_consentimientos_ai $$
CREATE TRIGGER trg_consentimientos_ai AFTER INSERT ON consentimientos
FOR EACH ROW
BEGIN
  IF NOT EXISTS (SELECT 1 FROM v_consentimiento_vigente v
                 WHERE v.id_emprendedor = NEW.id_emprendedor AND v.publica_nombre = 1) THEN
    UPDATE emprendedores SET estado = 'despublicado'
     WHERE id_emprendedor = NEW.id_emprendedor AND estado = 'publicado';
  END IF;
END $$

DROP TRIGGER IF EXISTS trg_consentimientos_au $$
CREATE TRIGGER trg_consentimientos_au AFTER UPDATE ON consentimientos
FOR EACH ROW
BEGIN
  IF NOT EXISTS (SELECT 1 FROM v_consentimiento_vigente v
                 WHERE v.id_emprendedor = NEW.id_emprendedor AND v.publica_nombre = 1) THEN
    UPDATE emprendedores SET estado = 'despublicado'
     WHERE id_emprendedor = NEW.id_emprendedor AND estado = 'publicado';
  END IF;
END $$

DROP TRIGGER IF EXISTS trg_consentimientos_ad $$
CREATE TRIGGER trg_consentimientos_ad AFTER DELETE ON consentimientos
FOR EACH ROW
BEGIN
  IF NOT EXISTS (SELECT 1 FROM v_consentimiento_vigente v
                 WHERE v.id_emprendedor = OLD.id_emprendedor AND v.publica_nombre = 1) THEN
    UPDATE emprendedores SET estado = 'despublicado'
     WHERE id_emprendedor = OLD.id_emprendedor AND estado = 'publicado';
  END IF;
END $$

-- 3) Comentarios: valida que el objetivo exista y fija id_bloque según el objetivo.
DROP TRIGGER IF EXISTS trg_comentarios_bi $$
CREATE TRIGGER trg_comentarios_bi BEFORE INSERT ON comentarios
FOR EACH ROW
BEGIN
  DECLARE v_bloque INT DEFAULT NULL;
  CASE NEW.tipo_objetivo
    WHEN 'emprendedor'     THEN SELECT e.id_bloque INTO v_bloque FROM emprendedores e WHERE e.id_emprendedor = NEW.id_objetivo;
    WHEN 'art_producto'    THEN SELECT e.id_bloque INTO v_bloque FROM art_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE p.id_producto = NEW.id_objetivo;
    WHEN 'gas_plato'       THEN SELECT e.id_bloque INTO v_bloque FROM gas_platos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE p.id_plato = NEW.id_objetivo;
    WHEN 'mun_producto'    THEN SELECT e.id_bloque INTO v_bloque FROM mun_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE p.id_producto = NEW.id_objetivo;
    WHEN 'tex_producto'    THEN SELECT e.id_bloque INTO v_bloque FROM tex_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE p.id_producto = NEW.id_objetivo;
    WHEN 'rec_experiencia' THEN SELECT e.id_bloque INTO v_bloque FROM rec_experiencias p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE p.id_experiencia = NEW.id_objetivo;
    WHEN 'pn_producto'     THEN SELECT e.id_bloque INTO v_bloque FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE p.id_producto = NEW.id_objetivo;
  END CASE;
  IF v_bloque IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'RSU: el emprendedor o producto comentado no existe.';
  END IF;
  SET NEW.id_bloque = v_bloque;
END $$

-- 4) Historial automático de estados del pedido.
DROP TRIGGER IF EXISTS trg_pedidos_ai $$
CREATE TRIGGER trg_pedidos_ai AFTER INSERT ON pedidos
FOR EACH ROW
BEGIN
  INSERT INTO pedido_historial (id_pedido, estado_anterior, estado_nuevo, user_id, comentario)
  VALUES (NEW.id_pedido, NULL, NEW.estado, NEW.user_id, 'Pedido enviado al WhatsApp del emprendedor');
END $$

DROP TRIGGER IF EXISTS trg_pedidos_au $$
CREATE TRIGGER trg_pedidos_au AFTER UPDATE ON pedidos
FOR EACH ROW
BEGIN
  IF NEW.estado <> OLD.estado THEN
    INSERT INTO pedido_historial (id_pedido, estado_anterior, estado_nuevo, user_id, comentario)
    VALUES (NEW.id_pedido, OLD.estado, NEW.estado, @rsu_user_id, NULL);
  END IF;
END $$

DELIMITER ;

-- =====================================================================================
-- F. DATOS INICIALES (idempotentes)
-- =====================================================================================

-- F.1 Roles
INSERT INTO roles (codigo, nombre, descripcion) VALUES
  ('superadmin',   'Superadministrador (G7)',  'Acceso total a los 6 bloques, usuarios, roles, auditoría y configuración'),
  ('admin_modulo', 'Administrador de módulo',  'Administra solo el/los bloque(s) asignados en usuario_bloque'),
  ('emprendedor',  'Emprendedor',              'Gestiona únicamente su propio perfil y catálogo'),
  ('cliente',      'Cliente',                  'Comprador: envía pedidos por WhatsApp y comenta')
AS n ON DUPLICATE KEY UPDATE nombre = n.nombre, descripcion = n.descripcion;

-- F.2 Permisos y asignación a roles
INSERT INTO permisos (codigo, descripcion) VALUES
  ('usuarios.gestionar',      'Crear, editar y desactivar usuarios'),
  ('roles.gestionar',         'Administrar roles y permisos'),
  ('bloques.gestionar',       'Configurar los bloques del portal'),
  ('auditoria.ver',           'Consultar la auditoría'),
  ('emprendedores.gestionar', 'Gestionar emprendedores del bloque'),
  ('consentimientos.gestionar','Registrar y revocar consentimientos'),
  ('productos.gestionar',     'Gestionar productos del bloque'),
  ('comentarios.moderar',     'Ocultar o responder comentarios del bloque'),
  ('faqs.gestionar',          'Gestionar preguntas frecuentes del bloque'),
  ('pedidos.ver',             'Ver pedidos del bloque o propios'),
  ('pedidos.actualizar',      'Cambiar el estado de un pedido'),
  ('perfil.propio',           'Editar el propio perfil de emprendedor'),
  ('catalogo.propio',         'Gestionar el propio catálogo'),
  ('pedidos.crear',           'Enviar pedidos por WhatsApp'),
  ('comentarios.crear',       'Publicar comentarios y valoraciones')
AS n ON DUPLICATE KEY UPDATE descripcion = n.descripcion;

INSERT IGNORE INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso FROM roles r JOIN permisos p
WHERE r.codigo = 'superadmin'
   OR (r.codigo = 'admin_modulo' AND p.codigo IN ('emprendedores.gestionar','consentimientos.gestionar','productos.gestionar',
                                                  'comentarios.moderar','faqs.gestionar','pedidos.ver','pedidos.actualizar'))
   OR (r.codigo = 'emprendedor'  AND p.codigo IN ('perfil.propio','catalogo.propio','pedidos.ver','pedidos.actualizar','comentarios.moderar'))
   OR (r.codigo = 'cliente'      AND p.codigo IN ('pedidos.crear','comentarios.crear','pedidos.ver'));

-- F.3 Los 6 bloques productivos
INSERT INTO bloques (id_bloque, codigo, prefijo, nombre_modulo, nombre_comercial, slug, descripcion, color_hex, icono, orden) VALUES
  (1, 'G1', 'art_', 'Artesanías Culturales',          'Artesanos Digitales del Cusco', 'artesanias',
      'Cerámica, tallado, retablos e imaginería hechos a mano por artesanos adultos mayores.', '#B5552B', 'vase', 1),
  (2, 'G2', 'gas_', 'Gastronomía y Alimentos',        'Sabores y Tradiciones del Cusco', 'gastronomia',
      'Platos típicos, panes y dulces tradicionales preparados con recetas de familia.', '#C8892B', 'utensils', 2),
  (3, 'G3', 'mun_', 'Muñecas, Juguetes y Peluches',   'Creaciones con Cariño', 'munecas-juguetes',
      'Muñecas, peluches y juguetes artesanales tejidos y cosidos a mano.', '#C2507A', 'heart', 3),
  (4, 'G4', 'tex_', 'Textiles y Cuero',               'Tejiendo Oportunidades', 'textiles',
      'Chompas, mantas, chalinas y artículos de cuero con técnicas andinas.', '#6B4C9A', 'scissors', 4),
  (5, 'G5', 'rec_', 'Turismo y Recreación',           'Experiencias Vivas Cusco', 'experiencias',
      'Vivencias, talleres y espacios recreativos guiados por sus anfitriones.', '#2E7D6B', 'map', 5),
  (6, 'G6', 'pn_',  'Productos Naturales',            'Raíces Naturales', 'productos-naturales',
      'Hierbas, infusiones y preparados naturales de uso tradicional.', '#4E7A2E', 'leaf', 6)
AS n ON DUPLICATE KEY UPDATE nombre_modulo = n.nombre_modulo, nombre_comercial = n.nombre_comercial,
                             descripcion = n.descripcion, color_hex = n.color_hex, icono = n.icono, orden = n.orden;

-- F.4 Categorías base
INSERT IGNORE INTO categorias (id_bloque, nombre, slug) VALUES
  (1, 'Cerámica', 'ceramica'), (1, 'Tallado en madera', 'tallado-madera'), (1, 'Retablos e imaginería', 'retablos-imagineria'), (1, 'Bisutería', 'bisuteria'),
  (2, 'Platos típicos', 'platos-tipicos'), (2, 'Panes y dulces', 'panes-dulces'), (2, 'Bebidas tradicionales', 'bebidas-tradicionales'),
  (3, 'Muñecas', 'munecas'), (3, 'Peluches', 'peluches'), (3, 'Juguetes artesanales', 'juguetes-artesanales'),
  (4, 'Prendas tejidas', 'prendas-tejidas'), (4, 'Mantas y chalinas', 'mantas-chalinas'), (4, 'Artículos de cuero', 'cuero'),
  (5, 'Vivencias culturales', 'vivencias-culturales'), (5, 'Talleres', 'talleres'), (5, 'Espacios recreativos', 'espacios-recreativos'),
  (6, 'Hierbas e infusiones', 'hierbas-infusiones'), (6, 'Preparados naturales', 'preparados-naturales');

INSERT IGNORE INTO materiales (id_bloque, nombre) VALUES
  (1, 'Arcilla'), (1, 'Madera'), (1, 'Yeso'), (3, 'Tela de algodón'), (3, 'Lana'), (3, 'Relleno de fibra'),
  (4, 'Lana de alpaca'), (4, 'Lana de oveja'), (4, 'Algodón'), (4, 'Cuero');

INSERT IGNORE INTO tex_tallas (codigo, orden) VALUES ('XS',1),('S',2),('M',3),('L',4),('XL',5),('Única',6);
INSERT IGNORE INTO tex_colores (nombre, hex) VALUES ('Natural','#E8DCC4'),('Rojo','#B22222'),('Azul','#1F4E8C'),('Negro','#222222'),('Multicolor',NULL);

-- F.5 Los 28 emprendedores oficiales (G1:5 · G2:10 · G3:4 · G4:6 · G5:2 · G6:1).
--     Quedan en 'borrador' y sin publicar. Cada grupo reemplaza nombre_publico y
--     nombre_emprendimiento con los datos de la ficha oficial (sin DNI, edad ni domicilio),
--     registra el consentimiento y recién entonces cambia el estado a 'publicado'.
INSERT IGNORE INTO emprendedores (id_bloque, codigo, nombre_publico, nombre_emprendimiento, slug, estado) VALUES
  (1,'G1-E01','Por confirmar G1-E01','Emprendimiento G1-E01','g1-e01','borrador'),
  (1,'G1-E02','Por confirmar G1-E02','Emprendimiento G1-E02','g1-e02','borrador'),
  (1,'G1-E03','Por confirmar G1-E03','Emprendimiento G1-E03','g1-e03','borrador'),
  (1,'G1-E04','Por confirmar G1-E04','Emprendimiento G1-E04','g1-e04','borrador'),
  (1,'G1-E05','Por confirmar G1-E05','Emprendimiento G1-E05','g1-e05','borrador'),
  (2,'G2-E01','Por confirmar G2-E01','Emprendimiento G2-E01','g2-e01','borrador'),
  (2,'G2-E02','Por confirmar G2-E02','Emprendimiento G2-E02','g2-e02','borrador'),
  (2,'G2-E03','Por confirmar G2-E03','Emprendimiento G2-E03','g2-e03','borrador'),
  (2,'G2-E04','Por confirmar G2-E04','Emprendimiento G2-E04','g2-e04','borrador'),
  (2,'G2-E05','Por confirmar G2-E05','Emprendimiento G2-E05','g2-e05','borrador'),
  (2,'G2-E06','Por confirmar G2-E06','Emprendimiento G2-E06','g2-e06','borrador'),
  (2,'G2-E07','Por confirmar G2-E07','Emprendimiento G2-E07','g2-e07','borrador'),
  (2,'G2-E08','Por confirmar G2-E08','Emprendimiento G2-E08','g2-e08','borrador'),
  (2,'G2-E09','Por confirmar G2-E09','Emprendimiento G2-E09','g2-e09','borrador'),
  (2,'G2-E10','Por confirmar G2-E10','Emprendimiento G2-E10','g2-e10','borrador'),
  (3,'G3-E01','Alejandrina Solís Aucapuri','CIAM San Sebastián, Todo por Cachimayo','g3-e01','borrador'),
  (3,'G3-E02','Hipólita Gutiérrez Condori','Emprendimiento G3-E02','g3-e02','borrador'),
  (3,'G3-E03','Anastacia Quille Corahua','Emprendimiento G3-E03','g3-e03','borrador'),
  (3,'G3-E04','Teodoro Sánchez Olivera','Emprendimiento G3-E04','g3-e04','borrador'),
  (4,'G4-E01','Por confirmar G4-E01','Emprendimiento G4-E01','g4-e01','borrador'),
  (4,'G4-E02','Por confirmar G4-E02','Emprendimiento G4-E02','g4-e02','borrador'),
  (4,'G4-E03','Por confirmar G4-E03','Emprendimiento G4-E03','g4-e03','borrador'),
  (4,'G4-E04','Por confirmar G4-E04','Emprendimiento G4-E04','g4-e04','borrador'),
  (4,'G4-E05','Por confirmar G4-E05','Emprendimiento G4-E05','g4-e05','borrador'),
  (4,'G4-E06','Por confirmar G4-E06','Emprendimiento G4-E06','g4-e06','borrador'),
  (5,'G5-E01','Por confirmar G5-E01','Emprendimiento G5-E01','g5-e01','borrador'),
  (5,'G5-E02','Por confirmar G5-E02','Emprendimiento G5-E02','g5-e02','borrador'),
  (6,'G6-E01','Por confirmar G6-E01','Emprendimiento G6-E01','g6-e01','borrador');

-- Datos G3 identificados en la ficha oficial. Se actualizan de forma idempotente:
-- los nombres públicos son datos confirmados y los nombres comerciales aún por confirmar
-- conservan el marcador visible hasta recibir autorización y datos oficiales.
UPDATE emprendedores
SET nombre_publico = 'Alejandrina Solís Aucapuri',
    nombre_emprendimiento = 'CIAM San Sebastián, Todo por Cachimayo'
WHERE id_bloque = 3 AND codigo = 'G3-E01';

UPDATE emprendedores
SET nombre_publico = 'Hipólita Gutiérrez Condori'
WHERE id_bloque = 3 AND codigo = 'G3-E02';

UPDATE emprendedores
SET nombre_publico = 'Anastacia Quille Corahua'
WHERE id_bloque = 3 AND codigo = 'G3-E03';

UPDATE emprendedores
SET nombre_publico = 'Teodoro Sánchez Olivera'
WHERE id_bloque = 3 AND codigo = 'G3-E04';

-- F.6 Preguntas frecuentes iniciales (NULL = generales)
INSERT IGNORE INTO preguntas_frecuentes (id_bloque, pregunta, respuesta, orden) VALUES
  (NULL, '¿Cómo compro en el portal?',
         'Agrega productos al carrito, revisa el resumen y presiona "Enviar pedido por WhatsApp". Te pediremos iniciar sesión solo en ese momento. El pedido llega directo al WhatsApp del emprendedor.', 1),
  (NULL, '¿Cómo pago mi pedido?',
         'El portal no cobra ni guarda datos de tarjetas. El pago (Yape, Plin, transferencia o efectivo) y el comprobante se acuerdan directamente con el emprendedor por WhatsApp.', 2),
  (NULL, '¿Necesito una cuenta para ver los productos?',
         'No. Puedes navegar todo el portal sin registrarte. Solo pedimos iniciar sesión para enviar un pedido o dejar un comentario.', 3),
  (NULL, '¿Quiénes son los emprendedores?',
         'Son adultos mayores del Cusco acompañados por el programa de Responsabilidad Social Universitaria de la Universidad Andina del Cusco. Solo mostramos los datos que cada uno autorizó.', 4),
  (NULL, '¿Puedo pedir a varios emprendedores a la vez?',
         'Sí. El carrito agrupa los productos por emprendedor y genera un mensaje de WhatsApp para cada uno, porque cada emprendedor cobra por separado.', 5),
  (1, '¿Las artesanías son hechas a mano?', 'Sí. Cada pieza es elaborada a mano por el artesano; puede haber pequeñas diferencias entre unidades.', 1),
  (2, '¿Con cuánta anticipación debo pedir?', 'Cada plato indica la anticipación necesaria. Confirma la hora de recojo o entrega con el emprendedor por WhatsApp.', 1),
  (3, '¿Los juguetes son aptos para bebés?', 'Revisa la edad recomendada y las advertencias de cada producto. Los que tienen piezas pequeñas no son aptos para menores de 3 años.', 1),
  (4, '¿Puedo pedir una talla o color especial?', 'Muchas prendas se tejen a pedido. Indícalo en las notas del pedido y el emprendedor te confirmará el plazo.', 1),
  (5, '¿Las experiencias son seguras?', 'Solo publicamos experiencias verificadas por el equipo RSU. Confirma la fecha, el punto de encuentro y el cupo por WhatsApp.', 1),
  (6, '¿Los productos naturales reemplazan un tratamiento médico?', 'No. Son productos de uso tradicional y no sustituyen la indicación de un profesional de la salud.', 1);

-- F.7 Usuarios de prueba (contraseña de TODOS: RsuUac2026!  ·  bcrypt cost 12)
--     ¡Cambiar o desactivar antes de publicar el portal en producción!
INSERT IGNORE INTO users (id_rol, name, username, email, password, activo)
SELECT r.id_rol, u.name, u.username, u.email,
       '$2y$12$SYEs/kdDp5XAw8N11z2Rbe0BNQQQWX65WeDsGcHA33UH0Ifm45gDi', 1
FROM (
  SELECT 'superadmin'   AS rol, 'Superadministrador G7'      AS name, 'superadmin_g7' AS username, 'superadmin_g7@rsu-uac.test' AS email
  UNION ALL SELECT 'admin_modulo', 'Administrador G1 Artesanías',  'admin_g1', 'admin_g1@rsu-uac.test'
  UNION ALL SELECT 'admin_modulo', 'Administrador G2 Gastronomía', 'admin_g2', 'admin_g2@rsu-uac.test'
  UNION ALL SELECT 'admin_modulo', 'Administrador G3 Muñecas',     'admin_g3', 'admin_g3@rsu-uac.test'
  UNION ALL SELECT 'admin_modulo', 'Administrador G4 Textiles',    'admin_g4', 'admin_g4@rsu-uac.test'
  UNION ALL SELECT 'admin_modulo', 'Administrador G5 Recreación',  'admin_g5', 'admin_g5@rsu-uac.test'
  UNION ALL SELECT 'admin_modulo', 'Administrador G6 Naturales',   'admin_g6', 'admin_g6@rsu-uac.test'
  UNION ALL SELECT 'cliente',      'Cliente de prueba',            'cliente_demo', 'cliente_demo@rsu-uac.test'
) u
JOIN roles r ON r.codigo = u.rol;

-- Cada admin_gN queda amarrado EXCLUSIVAMENTE a su bloque N.
INSERT IGNORE INTO usuario_bloque (user_id, id_bloque)
SELECT u.id, b.id_bloque
FROM users u
JOIN bloques b ON u.username = CONCAT('admin_', LOWER(b.codigo))
WHERE u.username LIKE 'admin\_g_';

-- Fin del script v03.
