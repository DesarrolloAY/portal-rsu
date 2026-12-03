-- =====================================================================================
-- G5 · Turismo y Recreación ("Experiencias Vivas Cusco") · TABLAS DEL MÓDULO (prefijo tur_)
--
-- Estructura tomada de schema_rsu_master_v2_unificado.sql (sección G, tablas tur_), enlazada
-- al núcleo del repositorio (schema_rsu_master_v03.sql): la FK va a `emprendedores`, que en
-- la v03 reemplaza a `emprendedor`.
--
-- La carpeta database/ es del Grupo 7: este archivo se entrega por Issue para que lo sumen al
-- script maestro. Mientras tanto, cada integrante lo ejecuta en su MySQL local DESPUÉS de
-- schema_rsu_master_v03.sql. Es idempotente: CREATE TABLE IF NOT EXISTS, nunca DROP.
-- =====================================================================================
USE portal_rsu_uac;

-- Lo que ofrece cada emprendedor del bloque 5: platos, espacios, hierbas y artesanías.
CREATE TABLE IF NOT EXISTS tur_catalogo (
  id_catalogo               INT           NOT NULL AUTO_INCREMENT,
  id_emprendedor            INT           NOT NULL,
  tipo_item                 ENUM('plato_tipico','espacio_recreacional','hierba_medicinal','artesania') NOT NULL,
  titulo                    VARCHAR(150)  NOT NULL,
  descripcion               TEXT          NOT NULL,
  detalles_adicionales      TEXT          NULL,
  precio_referencial        DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  unidad_medida             VARCHAR(50)   DEFAULT 'unidad',
  disponibilidad_dias       VARCHAR(100)  DEFAULT 'Todos los días',
  controla_stock            TINYINT(1)    DEFAULT 0,
  stock_disponible          INT           NULL,
  en_stock                  TINYINT(1)    DEFAULT 1,
  anticipacion_minima_horas INT           DEFAULT 0,
  cupo_maximo_personas      INT           NULL,
  verificado_rsu            TINYINT(1)    DEFAULT 0,
  estado_publicacion        ENUM('borrador','publicado','oculto') DEFAULT 'borrador',
  created_at                TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at                TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_catalogo),
  KEY idx_tur_catalogo_emprendedor_tipo (id_emprendedor, tipo_item, estado_publicacion),
  CONSTRAINT fk_tur_catalogo_id_emprendedor FOREIGN KEY (id_emprendedor)
    REFERENCES emprendedores (id_emprendedor) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_tur_catalogo_precio CHECK (precio_referencial >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tur_galeria (
  id_galeria          INT          NOT NULL AUTO_INCREMENT,
  id_catalogo         INT          NOT NULL,
  url_imagen          VARCHAR(255) NOT NULL,
  es_portada          TINYINT(1)   DEFAULT 0,
  texto_alternativo   VARCHAR(150) NOT NULL,
  orden_visualizacion TINYINT      DEFAULT 1,
  created_at          TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_galeria),
  KEY idx_tur_galeria_catalogo (id_catalogo, orden_visualizacion),
  CONSTRAINT fk_tur_galeria_id_catalogo FOREIGN KEY (id_catalogo)
    REFERENCES tur_catalogo (id_catalogo) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Reserva en la quinta o pedido de productos. El visitante no necesita cuenta.
CREATE TABLE IF NOT EXISTS tur_solicitud (
  id_solicitud          INT           NOT NULL AUTO_INCREMENT,
  id_emprendedor        INT           NOT NULL,
  tipo_operacion        ENUM('reserva_quinta','pedido_productos') NOT NULL,
  cliente_nombre        VARCHAR(100)  NOT NULL,
  cliente_telefono      VARCHAR(20)   NOT NULL,
  cliente_email         VARCHAR(100)  NULL,
  fecha_reserva         DATE          NULL,
  hora_llegada          TIME          NULL,
  cantidad_personas     INT           NULL,
  notas_especiales      TEXT          NULL,
  monto_total_estimado  DECIMAL(10,2) DEFAULT 0.00,
  canal_notificacion    ENUM('web_y_whatsapp','solo_web') DEFAULT 'web_y_whatsapp',
  estado_solicitud      ENUM('pendiente','confirmada','rechazada','completada','cancelada') DEFAULT 'pendiente',
  created_at            TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_solicitud),
  KEY idx_tur_solicitud_emprendedor_estado (id_emprendedor, estado_solicitud, fecha_reserva),
  CONSTRAINT fk_tur_solicitud_id_emprendedor FOREIGN KEY (id_emprendedor)
    REFERENCES emprendedores (id_emprendedor) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tur_solicitud_detalle (
  id_detalle                INT           NOT NULL AUTO_INCREMENT,
  id_solicitud              INT           NOT NULL,
  id_catalogo               INT           NOT NULL,
  cantidad                  INT           NOT NULL DEFAULT 1,
  precio_unitario_historico DECIMAL(10,2) NOT NULL,
  observacion_item          VARCHAR(200)  NULL,
  PRIMARY KEY (id_detalle),
  KEY idx_tur_detalle_solicitud (id_solicitud),
  CONSTRAINT fk_tur_detalle_id_solicitud FOREIGN KEY (id_solicitud)
    REFERENCES tur_solicitud (id_solicitud) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_tur_detalle_id_catalogo FOREIGN KEY (id_catalogo)
    REFERENCES tur_catalogo (id_catalogo) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_tur_detalle_cantidad CHECK (cantidad > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dudas de los visitantes para un emprendedor (opcionalmente sobre un ítem).
CREATE TABLE IF NOT EXISTS tur_consulta (
  id_consulta           INT          NOT NULL AUTO_INCREMENT,
  id_emprendedor        INT          NOT NULL,
  id_catalogo           INT          NULL,
  remitente_nombre      VARCHAR(100) NOT NULL,
  remitente_telefono    VARCHAR(20)  NOT NULL,
  mensaje_consulta      TEXT         NOT NULL,
  respuesta_emprendedor TEXT         NULL,
  estado_atencion       ENUM('no_leido','respondido_web','respondido_whatsapp') DEFAULT 'no_leido',
  created_at            TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_consulta),
  KEY idx_tur_consulta_estado (id_emprendedor, estado_atencion),
  CONSTRAINT fk_tur_consulta_id_emprendedor FOREIGN KEY (id_emprendedor)
    REFERENCES emprendedores (id_emprendedor) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_tur_consulta_id_catalogo FOREIGN KEY (id_catalogo)
    REFERENCES tur_catalogo (id_catalogo) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
