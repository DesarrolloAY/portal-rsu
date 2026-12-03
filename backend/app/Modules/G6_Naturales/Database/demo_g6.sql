-- =====================================================================================
-- G6 · Datos de DEMOSTRACIÓN para probar el módulo (NO es parte del script maestro del núcleo).
-- Idempotente: se puede ejecutar varias veces.   mysql -u root -p portal_rsu_uac < demo_g6.sql
--   * Publica al emprendedor G6-E01 con datos de ejemplo y su consentimiento (reemplazar por la ficha oficial).
--   * Teléfonos 9000000xx = FICTICIOS. Cambiarlos por los reales antes de publicar.
--   * Fotos: enlaces a Wikimedia Commons (licencias libres CC BY / CC BY-SA / CC0 / dominio público).
-- =====================================================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

UPDATE emprendedores
   SET nombre_publico = 'Tiburcio Huillca (demo)', nombre_emprendimiento = 'Hierbas Huillca', slug = 'hierbas-huillca',
       descripcion = 'Hierbas, infusiones y preparados naturales cultivados en el Valle Sagrado.',
       historia = 'Emprendimiento familiar dedicado a cultivar y secar hierbas andinas de uso tradicional.',
       telefono_whatsapp = '900000005'
 WHERE codigo = 'G6-E01' AND nombre_publico LIKE 'Por confirmar%';

INSERT INTO consentimientos (id_emprendedor, publica_nombre, publica_foto, publica_whatsapp, fecha_otorgado, observacion)
SELECT e.id_emprendedor, 1, 0, 1, CURDATE(), 'Consentimiento de demostración'
  FROM emprendedores e
 WHERE e.codigo = 'G6-E01'
   AND NOT EXISTS (SELECT 1 FROM consentimientos c WHERE c.id_emprendedor = e.id_emprendedor);

UPDATE emprendedores SET estado = 'publicado' WHERE codigo = 'G6-E01' AND estado <> 'publicado';

INSERT IGNORE INTO ingredientes (nombre, es_alergeno) VALUES
  ('Caléndula', 0),
  ('Cera de abeja', 0),
  ('Eucalipto', 0),
  ('Hierba luisa', 0),
  ('Hoja de coca', 0),
  ('Kiwicha', 0),
  ('Maca', 0),
  ('Manzanilla', 0),
  ('Miel de abeja', 1),
  ('Muña', 0),
  ('Polen de abeja', 1),
  ('Propóleo', 1),
  ('Quinua', 0);

INSERT IGNORE INTO pn_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, presentacion, usos_tradicionales, advertencias,
                               precio, stock, revision_estado, revisado_por, revisado_en, estado)
SELECT e.id_emprendedor, (SELECT id_categoria FROM categorias WHERE id_bloque = 6 AND slug = 'hierbas-infusiones'), 'Manzanilla andina', 'manzanilla-andina', 'Manzanilla seca para infusión, de sabor suave.', 'Bolsa 50 g',
       'Se usa tradicionalmente como infusión después de las comidas.', 'Consulte a un profesional de la salud si está embarazada, en lactancia o toma medicamentos.', 6.5, 40, 'aprobada', (SELECT id FROM users WHERE username = 'admin_g6'), NOW(), 'publicado'
  FROM emprendedores e WHERE e.codigo = 'G6-E01';

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Chamomillae_romanae_flos_dried.jpg?width=640', 'Manzanilla andina', 1, 0
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'manzanilla-andina'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Chamomillae_romanae_flos_dried.jpg?width=640');

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Matricaria_recutita_%28German_chamomile%29%2C_flowers%2C_close-up_%28SaatPilot%29.jpg?width=640', 'Manzanilla andina', 0, 1
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'manzanilla-andina'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Matricaria_recutita_%28German_chamomile%29%2C_flowers%2C_close-up_%28SaatPilot%29.jpg?width=640');

INSERT IGNORE INTO pn_producto_ingredientes (id_producto, id_ingrediente)
SELECT p.id_producto, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Manzanilla')
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE e.codigo = 'G6-E01' AND p.slug = 'manzanilla-andina';

INSERT IGNORE INTO pn_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, presentacion, usos_tradicionales, advertencias,
                               precio, stock, revision_estado, revisado_por, revisado_en, estado)
SELECT e.id_emprendedor, (SELECT id_categoria FROM categorias WHERE id_bloque = 6 AND slug = 'hierbas-infusiones'), 'Muña en hojas', 'muna-en-hojas', 'Muña deshidratada, de aroma intenso.', 'Bolsa 40 g',
       'Se usa tradicionalmente como infusión digestiva en los Andes.', 'Evite el uso en embarazo. Consulte a un profesional de la salud.', 5.0, 35, 'aprobada', (SELECT id FROM users WHERE username = 'admin_g6'), NOW(), 'publicado'
  FROM emprendedores e WHERE e.codigo = 'G6-E01';

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Minthostachys_mollis_var._mollis_%28Mu%C3%B1a%29.jpg?width=640', 'Muña en hojas', 1, 0
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'muna-en-hojas'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Minthostachys_mollis_var._mollis_%28Mu%C3%B1a%29.jpg?width=640');

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Mu%C3%B1a_en_el_Parque_L%C3%ADtico_de_Huaraz.jpg?width=640', 'Muña en hojas', 0, 1
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'muna-en-hojas'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Mu%C3%B1a_en_el_Parque_L%C3%ADtico_de_Huaraz.jpg?width=640');

INSERT IGNORE INTO pn_producto_ingredientes (id_producto, id_ingrediente)
SELECT p.id_producto, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Muña')
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE e.codigo = 'G6-E01' AND p.slug = 'muna-en-hojas';

INSERT IGNORE INTO pn_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, presentacion, usos_tradicionales, advertencias,
                               precio, stock, revision_estado, revisado_por, revisado_en, estado)
SELECT e.id_emprendedor, (SELECT id_categoria FROM categorias WHERE id_bloque = 6 AND slug = 'hierbas-infusiones'), 'Hierba luisa', 'hierba-luisa', 'Hierba luisa seleccionada para preparar té.', 'Bolsa 40 g',
       'Se usa tradicionalmente como infusión aromática y relajante.', 'Consulte a un profesional de la salud ante dudas o si toma medicamentos.', 5.5, 30, 'aprobada', (SELECT id FROM users WHERE username = 'admin_g6'), NOW(), 'publicado'
  FROM emprendedores e WHERE e.codigo = 'G6-E01';

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Lemongrass_%28Cymbopogon_citratus%29_1.jpg?width=640', 'Hierba luisa', 1, 0
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'hierba-luisa'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Lemongrass_%28Cymbopogon_citratus%29_1.jpg?width=640');

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Lemongrass_%28Cymbopogon_citratus%29.jpg?width=640', 'Hierba luisa', 0, 1
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'hierba-luisa'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Lemongrass_%28Cymbopogon_citratus%29.jpg?width=640');

INSERT IGNORE INTO pn_producto_ingredientes (id_producto, id_ingrediente)
SELECT p.id_producto, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Hierba luisa')
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE e.codigo = 'G6-E01' AND p.slug = 'hierba-luisa';

INSERT IGNORE INTO pn_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, presentacion, usos_tradicionales, advertencias,
                               precio, stock, revision_estado, revisado_por, revisado_en, estado)
SELECT e.id_emprendedor, (SELECT id_categoria FROM categorias WHERE id_bloque = 6 AND slug = 'preparados-naturales'), 'Miel de abeja pura', 'miel-de-abeja-pura', 'Miel multifloral sin aditivos.', 'Frasco 350 g',
       'Se usa tradicionalmente para endulzar infusiones y alimentos.', 'No dar a menores de 1 año.', 22.0, 25, 'aprobada', (SELECT id FROM users WHERE username = 'admin_g6'), NOW(), 'publicado'
  FROM emprendedores e WHERE e.codigo = 'G6-E01';

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Honey_jars.jpg?width=640', 'Miel de abeja pura', 1, 0
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'miel-de-abeja-pura'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Honey_jars.jpg?width=640');

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Dipper_stick_and_honey_in_a_jar.jpg?width=640', 'Miel de abeja pura', 0, 1
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'miel-de-abeja-pura'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Dipper_stick_and_honey_in_a_jar.jpg?width=640');

INSERT IGNORE INTO pn_producto_ingredientes (id_producto, id_ingrediente)
SELECT p.id_producto, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Miel de abeja')
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE e.codigo = 'G6-E01' AND p.slug = 'miel-de-abeja-pura';

INSERT IGNORE INTO pn_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, presentacion, usos_tradicionales, advertencias,
                               precio, stock, revision_estado, revisado_por, revisado_en, estado)
SELECT e.id_emprendedor, (SELECT id_categoria FROM categorias WHERE id_bloque = 6 AND slug = 'preparados-naturales'), 'Polen de abeja', 'polen-de-abeja', 'Polen granulado de colmenas del Valle Sagrado.', 'Frasco 120 g',
       'Se consume tradicionalmente mezclado con jugos, yogur o cereales.', 'Puede causar alergias en personas sensibles al polen. No dar a menores de 1 año.', 18.0, 20, 'aprobada', (SELECT id FROM users WHERE username = 'admin_g6'), NOW(), 'publicado'
  FROM emprendedores e WHERE e.codigo = 'G6-E01';

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Apis_mellifera_take_bee_pollen.jpg?width=640', 'Polen de abeja', 1, 0
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'polen-de-abeja'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Apis_mellifera_take_bee_pollen.jpg?width=640');

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Bee_pollen_cells.jpg?width=640', 'Polen de abeja', 0, 1
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'polen-de-abeja'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Bee_pollen_cells.jpg?width=640');

INSERT IGNORE INTO pn_producto_ingredientes (id_producto, id_ingrediente)
SELECT p.id_producto, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Polen de abeja')
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE e.codigo = 'G6-E01' AND p.slug = 'polen-de-abeja';

INSERT IGNORE INTO pn_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, presentacion, usos_tradicionales, advertencias,
                               precio, stock, revision_estado, revisado_por, revisado_en, estado)
SELECT e.id_emprendedor, (SELECT id_categoria FROM categorias WHERE id_bloque = 6 AND slug = 'preparados-naturales'), 'Propóleo en gotas', 'propoleo-en-gotas', 'Extracto de propóleo en frasco gotero.', 'Frasco gotero 30 ml',
       'Uso tradicional en gotas diluidas en agua.', 'Puede causar alergias. Consulte a un profesional de la salud antes de usarlo.', 15.0, 18, 'aprobada', (SELECT id FROM users WHERE username = 'admin_g6'), NOW(), 'publicado'
  FROM emprendedores e WHERE e.codigo = 'G6-E01';

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Propolis_-_2017.jpg?width=640', 'Propóleo en gotas', 1, 0
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'propoleo-en-gotas'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Propolis_-_2017.jpg?width=640');

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Propolis_in_beehives.jpg?width=640', 'Propóleo en gotas', 0, 1
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'propoleo-en-gotas'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Propolis_in_beehives.jpg?width=640');

INSERT IGNORE INTO pn_producto_ingredientes (id_producto, id_ingrediente)
SELECT p.id_producto, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Propóleo')
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE e.codigo = 'G6-E01' AND p.slug = 'propoleo-en-gotas';

INSERT IGNORE INTO pn_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, presentacion, usos_tradicionales, advertencias,
                               precio, stock, revision_estado, revisado_por, revisado_en, estado)
SELECT e.id_emprendedor, (SELECT id_categoria FROM categorias WHERE id_bloque = 6 AND slug = 'preparados-naturales'), 'Aceite esencial de eucalipto', 'aceite-esencial-de-eucalipto', 'Aceite esencial aromático.', 'Frasco 15 ml',
       'Se usa tradicionalmente en vapores aromáticos y masajes diluidos.', 'Solo uso externo. No ingerir. Manténgase fuera del alcance de los niños.', 14.0, 22, 'aprobada', (SELECT id FROM users WHERE username = 'admin_g6'), NOW(), 'publicado'
  FROM emprendedores e WHERE e.codigo = 'G6-E01';

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Eucalypt_oils_1.jpg?width=640', 'Aceite esencial de eucalipto', 1, 0
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'aceite-esencial-de-eucalipto'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Eucalypt_oils_1.jpg?width=640');

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Eucalypt_oils_2.jpg?width=640', 'Aceite esencial de eucalipto', 0, 1
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'aceite-esencial-de-eucalipto'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Eucalypt_oils_2.jpg?width=640');

INSERT IGNORE INTO pn_producto_ingredientes (id_producto, id_ingrediente)
SELECT p.id_producto, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Eucalipto')
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE e.codigo = 'G6-E01' AND p.slug = 'aceite-esencial-de-eucalipto';

INSERT IGNORE INTO pn_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, presentacion, usos_tradicionales, advertencias,
                               precio, stock, revision_estado, revisado_por, revisado_en, estado)
SELECT e.id_emprendedor, (SELECT id_categoria FROM categorias WHERE id_bloque = 6 AND slug = 'preparados-naturales'), 'Jabón de coca y miel', 'jabon-de-coca-y-miel', 'Jabón artesanal elaborado en frío.', 'Barra 90 g',
       'Uso tradicional para la limpieza de la piel.', 'Solo uso externo. Suspenda su uso si hay irritación.', 8.0, 50, 'aprobada', (SELECT id FROM users WHERE username = 'admin_g6'), NOW(), 'publicado'
  FROM emprendedores e WHERE e.codigo = 'G6-E01';

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Handmade_soap.jpg?width=640', 'Jabón de coca y miel', 1, 0
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'jabon-de-coca-y-miel'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Handmade_soap.jpg?width=640');

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Bars_of_pure_Marseille_and_Aleppo_soap%2C_2024.jpg?width=640', 'Jabón de coca y miel', 0, 1
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'jabon-de-coca-y-miel'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Bars_of_pure_Marseille_and_Aleppo_soap%2C_2024.jpg?width=640');

INSERT IGNORE INTO pn_producto_ingredientes (id_producto, id_ingrediente)
SELECT p.id_producto, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Hoja de coca')
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE e.codigo = 'G6-E01' AND p.slug = 'jabon-de-coca-y-miel';

INSERT IGNORE INTO pn_producto_ingredientes (id_producto, id_ingrediente)
SELECT p.id_producto, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Miel de abeja')
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE e.codigo = 'G6-E01' AND p.slug = 'jabon-de-coca-y-miel';

INSERT IGNORE INTO pn_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, presentacion, usos_tradicionales, advertencias,
                               precio, stock, revision_estado, revisado_por, revisado_en, estado)
SELECT e.id_emprendedor, (SELECT id_categoria FROM categorias WHERE id_bloque = 6 AND slug = 'preparados-naturales'), 'Crema de caléndula', 'crema-de-calendula', 'Crema artesanal con caléndula y cera de abeja.', 'Pote 60 g',
       'Uso tradicional para el cuidado de la piel.', 'Solo uso externo. Pruebe primero en una zona pequeña de la piel.', 16.0, 15, 'aprobada', (SELECT id FROM users WHERE username = 'admin_g6'), NOW(), 'publicado'
  FROM emprendedores e WHERE e.codigo = 'G6-E01';

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Calendula_%28Calendula_officinalis%29.jpg?width=640', 'Crema de caléndula', 1, 0
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'crema-de-calendula'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Calendula_%28Calendula_officinalis%29.jpg?width=640');

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Calendula-officinalis-Sitia-Crete-Greece.jpg?width=640', 'Crema de caléndula', 0, 1
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'crema-de-calendula'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Calendula-officinalis-Sitia-Crete-Greece.jpg?width=640');

INSERT IGNORE INTO pn_producto_ingredientes (id_producto, id_ingrediente)
SELECT p.id_producto, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Caléndula')
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE e.codigo = 'G6-E01' AND p.slug = 'crema-de-calendula';

INSERT IGNORE INTO pn_producto_ingredientes (id_producto, id_ingrediente)
SELECT p.id_producto, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Cera de abeja')
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE e.codigo = 'G6-E01' AND p.slug = 'crema-de-calendula';

INSERT IGNORE INTO pn_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, presentacion, usos_tradicionales, advertencias,
                               precio, stock, revision_estado, revisado_por, revisado_en, estado)
SELECT e.id_emprendedor, (SELECT id_categoria FROM categorias WHERE id_bloque = 6 AND slug = 'preparados-naturales'), 'Maca en polvo', 'maca-en-polvo', 'Maca gelatinizada de cultivo andino.', 'Bolsa 250 g',
       'Se consume tradicionalmente mezclada con jugos, avena o postres.', 'Consulte a un profesional de la salud si tiene problemas hormonales o de tiroides.', 20.0, 30, 'aprobada', (SELECT id FROM users WHERE username = 'admin_g6'), NOW(), 'publicado'
  FROM emprendedores e WHERE e.codigo = 'G6-E01';

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Maca_%28Lepidium_meyenii%29.png?width=640', 'Maca en polvo', 1, 0
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'maca-en-polvo'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Maca_%28Lepidium_meyenii%29.png?width=640');

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Kluse_-_Lepidium_meyenii_-_Maca_04_ies.jpg?width=640', 'Maca en polvo', 0, 1
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'maca-en-polvo'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Kluse_-_Lepidium_meyenii_-_Maca_04_ies.jpg?width=640');

INSERT IGNORE INTO pn_producto_ingredientes (id_producto, id_ingrediente)
SELECT p.id_producto, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Maca')
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE e.codigo = 'G6-E01' AND p.slug = 'maca-en-polvo';

INSERT IGNORE INTO pn_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, presentacion, usos_tradicionales, advertencias,
                               precio, stock, revision_estado, revisado_por, revisado_en, estado)
SELECT e.id_emprendedor, (SELECT id_categoria FROM categorias WHERE id_bloque = 6 AND slug = 'preparados-naturales'), 'Quinua pop', 'quinua-pop', 'Quinua reventada, lista para el desayuno.', 'Bolsa 150 g',
       'Se consume tradicionalmente con leche, yogur o frutas.', NULL, 9.0, 45, 'aprobada', (SELECT id FROM users WHERE username = 'admin_g6'), NOW(), 'publicado'
  FROM emprendedores e WHERE e.codigo = 'G6-E01';

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Chenopodium_quinoa0.jpg?width=640', 'Quinua pop', 1, 0
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'quinua-pop'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Chenopodium_quinoa0.jpg?width=640');

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Calca_Peru-_Quinoa_seller_at_mercado.jpg?width=640', 'Quinua pop', 0, 1
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'quinua-pop'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Calca_Peru-_Quinoa_seller_at_mercado.jpg?width=640');

INSERT IGNORE INTO pn_producto_ingredientes (id_producto, id_ingrediente)
SELECT p.id_producto, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Quinua')
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE e.codigo = 'G6-E01' AND p.slug = 'quinua-pop';

INSERT IGNORE INTO pn_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, presentacion, usos_tradicionales, advertencias,
                               precio, stock, revision_estado, revisado_por, revisado_en, estado)
SELECT e.id_emprendedor, (SELECT id_categoria FROM categorias WHERE id_bloque = 6 AND slug = 'preparados-naturales'), 'Kiwicha tostada', 'kiwicha-tostada', 'Kiwicha tostada, lista para consumir.', 'Bolsa 200 g',
       'Se consume tradicionalmente como cereal o con miel.', NULL, 10.0, 40, 'aprobada', (SELECT id FROM users WHERE username = 'admin_g6'), NOW(), 'publicado'
  FROM emprendedores e WHERE e.codigo = 'G6-E01';

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Amaranthus_kiwicha.jpg?width=640', 'Kiwicha tostada', 1, 0
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'kiwicha-tostada'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Amaranthus_kiwicha.jpg?width=640');

INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden)
SELECT p.id_producto, 'https://commons.wikimedia.org/wiki/Special:FilePath/Amaranthus_caudatus_JdP.jpg?width=640', 'Kiwicha tostada', 0, 1
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor
 WHERE e.codigo = 'G6-E01' AND p.slug = 'kiwicha-tostada'
   AND NOT EXISTS (SELECT 1 FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto AND i.url_imagen = 'https://commons.wikimedia.org/wiki/Special:FilePath/Amaranthus_caudatus_JdP.jpg?width=640');

INSERT IGNORE INTO pn_producto_ingredientes (id_producto, id_ingrediente)
SELECT p.id_producto, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Kiwicha')
  FROM pn_productos p JOIN emprendedores e ON e.id_emprendedor = p.id_emprendedor WHERE e.codigo = 'G6-E01' AND p.slug = 'kiwicha-tostada';

-- Preguntas frecuentes del bloque 6 (se suman a las generales del núcleo; las gestiona el admin en /api/core/admin/bloques/6/faqs)
INSERT IGNORE INTO preguntas_frecuentes (id_bloque, pregunta, respuesta, orden) VALUES
  (6, '¿Cómo preparo una infusión?', 'En general: una cucharadita de hierba por taza de agua recién hervida, tape y deje reposar 5 a 10 minutos. Ante dudas, consulte a un especialista.', 2),
  (6, '¿Cómo conservo las hierbas y la miel?', 'Guarde las hierbas en un frasco o bolsa cerrada, en un lugar fresco, seco y sin luz directa. La miel se conserva a temperatura ambiente, bien tapada.', 3),
  (6, '¿Puedo tomarlos si estoy embarazada o tomo medicamentos?', 'No podemos indicarlo. Consulte antes a un profesional de la salud; también puede hablar con nuestra orientación de uso responsable.', 4),
  (6, '¿Por qué un producto dice «uso tradicional»?', 'Porque describe cómo se usa en la tradición andina. No es una promesa de curación ni reemplaza a un tratamiento médico.', 5),
  (6, '¿Cómo es la entrega de mi pedido?', 'La entrega la coordina directamente el emprendedor con usted por WhatsApp, una vez que confirma su pedido. Allí también acuerdan el pago.', 7),
  (6, '¿Todos los productos fueron revisados?', 'Sí. Un producto solo se publica después de que el equipo revisa su descripción y advertencias.', 6);
