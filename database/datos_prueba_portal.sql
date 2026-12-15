-- =====================================================================================
-- DATOS DE PRUEBA del Portal RSU (versión 2, bloques G1 a G6). Para la base portal_rsu_uac.
-- Ejecutar DESPUÉS de schema_rsu_master_v03.sql. Todos los datos son FICTICIOS.
-- No modifica los 28 emprendedores oficiales ni los productos que ya cargó G6.
-- Se puede repetir: primero borra lo anterior de los emprendedores con código DEMO-...
-- (incluidos los pedidos, comentarios y productos que hayas creado sobre ellos).
-- =====================================================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
USE portal_rsu_uac;

-- El número de WhatsApp de cada grupo va en cada INSERT de emprendedores.

SET @safe = @@SQL_SAFE_UPDATES;
SET SQL_SAFE_UPDATES = 0;
START TRANSACTION;

-- Limpieza de una carga anterior
DELETE FROM comentarios WHERE tipo_objetivo = 'emprendedor' AND id_objetivo IN (SELECT id_emprendedor FROM emprendedores WHERE codigo LIKE 'DEMO-%');
DELETE FROM comentarios WHERE tipo_objetivo = 'art_producto' AND id_objetivo IN (SELECT id_producto FROM art_productos WHERE id_emprendedor IN (SELECT id_emprendedor FROM emprendedores WHERE codigo LIKE 'DEMO-%'));
DELETE FROM comentarios WHERE tipo_objetivo = 'gas_plato' AND id_objetivo IN (SELECT id_plato FROM gas_platos WHERE id_emprendedor IN (SELECT id_emprendedor FROM emprendedores WHERE codigo LIKE 'DEMO-%'));
DELETE FROM comentarios WHERE tipo_objetivo = 'mun_producto' AND id_objetivo IN (SELECT id_producto FROM mun_productos WHERE id_emprendedor IN (SELECT id_emprendedor FROM emprendedores WHERE codigo LIKE 'DEMO-%'));
DELETE FROM comentarios WHERE tipo_objetivo = 'tex_producto' AND id_objetivo IN (SELECT id_producto FROM tex_productos WHERE id_emprendedor IN (SELECT id_emprendedor FROM emprendedores WHERE codigo LIKE 'DEMO-%'));
DELETE FROM comentarios WHERE tipo_objetivo = 'rec_experiencia' AND id_objetivo IN (SELECT id_experiencia FROM rec_experiencias WHERE id_emprendedor IN (SELECT id_emprendedor FROM emprendedores WHERE codigo LIKE 'DEMO-%'));
DELETE FROM comentarios WHERE tipo_objetivo = 'pn_producto' AND id_objetivo IN (SELECT id_producto FROM pn_productos WHERE id_emprendedor IN (SELECT id_emprendedor FROM emprendedores WHERE codigo LIKE 'DEMO-%'));
DELETE FROM pedidos WHERE id_emprendedor IN (SELECT id_emprendedor FROM emprendedores WHERE codigo LIKE 'DEMO-%');
DELETE FROM emprendedores WHERE codigo LIKE 'DEMO-%';
INSERT IGNORE INTO materiales (id_bloque, nombre) VALUES (1, 'Cedro');
INSERT IGNORE INTO materiales (id_bloque, nombre) VALUES (1, 'Pan de oro');
INSERT IGNORE INTO materiales (id_bloque, nombre) VALUES (1, 'Semillas');
INSERT IGNORE INTO materiales (id_bloque, nombre) VALUES (1, 'Plata');
INSERT IGNORE INTO materiales (id_bloque, nombre) VALUES (1, 'Pigmentos naturales');

-- DEMO-G1-1: Cerámica Ccori de Raqchi
INSERT INTO emprendedores (id_bloque, codigo, nombre_publico, nombre_emprendimiento, slug, descripcion, historia, telefono_whatsapp, estado) VALUES (1, 'DEMO-G1-1', 'Julián Ccori (demo)', 'Cerámica Ccori de Raqchi', 'ceramica-ccori-demo', 'Cerámica modelada a mano con arcilla de la zona.', 'Datos ficticios para probar el portal.', '984400485', 'borrador');
SET @e = LAST_INSERT_ID();
INSERT INTO consentimientos (id_emprendedor, publica_nombre, publica_foto, publica_whatsapp, fecha_otorgado, observacion) VALUES (@e, 1, 1, 1, CURDATE() - INTERVAL 1 DAY, 'Consentimiento ficticio de prueba');
UPDATE emprendedores SET estado = 'publicado' WHERE id_emprendedor = @e;
INSERT INTO ubicaciones (id_emprendedor, tipo, nombre_lugar, distrito, es_publica) VALUES (@e, 'punto_venta', 'Feria artesanal de Raqchi', 'San Pedro', 1);
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 1, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 3, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 6, '09:00', '17:00');
INSERT INTO art_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, tecnica, precio, stock, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 1 AND slug = 'ceramica'), 'Vasija decorada', 'vasija', 'Vasija decorada, pieza hecha a mano.', 'Trabajo artesanal', 70, 4, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO art_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Recuay_-_Painted_Dipper_Vessel_-_Walters_482838.jpg?width=640', 'Vasija decorada', 1, 1);
INSERT INTO art_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 1 AND nombre = 'Arcilla'));
SET @e1 = @e;
SET @p1 = @p;
INSERT INTO art_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, tecnica, precio, stock, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 1 AND slug = 'ceramica'), 'Cántaro ceremonial', 'cantaro', 'Cántaro ceremonial, pieza hecha a mano.', 'Trabajo artesanal', 85, 3, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO art_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Aryballos_(AM_1968.117-7).jpg?width=640', 'Cántaro ceremonial', 1, 1);
INSERT INTO art_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 1 AND nombre = 'Arcilla'));
INSERT INTO art_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, tecnica, precio, stock, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 1 AND slug = 'ceramica'), 'Torito de Pucará', 'toro', 'Torito de Pucará, pieza hecha a mano.', 'Trabajo artesanal', 55, 6, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO art_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Kleine_Stiere_von_Pucar%C3%A1-_Keramik-Figuren_f%C3%BCr_Schutz_und_Gl%C3%BCck.jpg?width=640', 'Torito de Pucará', 1, 1);
INSERT INTO art_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 1 AND nombre = 'Arcilla'));
INSERT INTO art_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, tecnica, precio, stock, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 1 AND slug = 'ceramica'), 'Qero de cabeza de felino', 'kero', 'Qero de cabeza de felino, pieza hecha a mano.', 'Trabajo artesanal', 65, 5, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO art_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Kero_cabeza_jaguar.JPG?width=640', 'Qero de cabeza de felino', 1, 1);
INSERT INTO art_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 1 AND nombre = 'Arcilla'));

-- DEMO-G1-2: Taller de imaginería Apaza
INSERT INTO emprendedores (id_bloque, codigo, nombre_publico, nombre_emprendimiento, slug, descripcion, historia, telefono_whatsapp, estado) VALUES (1, 'DEMO-G1-2', 'Valentín Apaza (demo)', 'Taller de imaginería Apaza', 'imagineria-apaza-demo', 'Imaginería y tallado del barrio de San Blas.', 'Datos ficticios para probar el portal.', '984400485', 'borrador');
SET @e = LAST_INSERT_ID();
INSERT INTO consentimientos (id_emprendedor, publica_nombre, publica_foto, publica_whatsapp, fecha_otorgado, observacion) VALUES (@e, 1, 1, 1, CURDATE() - INTERVAL 1 DAY, 'Consentimiento ficticio de prueba');
UPDATE emprendedores SET estado = 'publicado' WHERE id_emprendedor = @e;
INSERT INTO ubicaciones (id_emprendedor, tipo, nombre_lugar, distrito, es_publica) VALUES (@e, 'punto_venta', 'Plazoleta de San Blas', 'Cusco', 1);
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 1, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 3, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 6, '09:00', '17:00');
INSERT INTO art_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, tecnica, precio, stock, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 1 AND slug = 'retablos-imagineria'), 'Niño Manuelito', 'nino', 'Niño Manuelito, pieza hecha a mano.', 'Trabajo artesanal', 180, 3, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO art_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/NI%C3%91OS_MANUELITOS_CON_VESTIMENTE_TIPICA_CUSQUE%C3%91A.jpg?width=640', 'Niño Manuelito', 1, 1);
INSERT INTO art_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 1 AND nombre = 'Cedro'));
INSERT INTO art_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, tecnica, precio, stock, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 1 AND slug = 'retablos-imagineria'), 'Retablo andino', 'retablo', 'Retablo andino, pieza hecha a mano.', 'Trabajo artesanal', 240, 1, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO art_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Retablo_ayacuchano_(38621536495).jpg?width=640', 'Retablo andino', 1, 1);
INSERT INTO art_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 1 AND nombre = 'Madera'));
INSERT INTO art_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, tecnica, precio, stock, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 1 AND slug = 'tallado-madera'), 'Máscara de danza', 'mascara', 'Máscara de danza, pieza hecha a mano.', 'Trabajo artesanal', 150, 2, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO art_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/2015_Smithsonian_folklife_festival_DC_-_mask_-_5.JPG?width=640', 'Máscara de danza', 1, 1);
INSERT INTO art_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 1 AND nombre = 'Madera'));
INSERT INTO art_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, tecnica, precio, stock, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 1 AND slug = 'tallado-madera'), 'Mate burilado', 'mate', 'Mate burilado, pieza hecha a mano.', 'Trabajo artesanal', 60, 7, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO art_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Mate_burilado_from_Peru_PD_2012_07.JPG?width=640', 'Mate burilado', 1, 1);
INSERT INTO art_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 1 AND nombre = 'Pigmentos naturales'));
INSERT INTO art_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, tecnica, precio, stock, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 1 AND slug = 'tallado-madera'), 'Mate pintado', 'mate2', 'Mate pintado, pieza hecha a mano.', 'Trabajo artesanal', 45, 9, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO art_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Mate_burilado_from_Peru_PD_2012_08.JPG?width=640', 'Mate pintado', 1, 1);
INSERT INTO art_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 1 AND nombre = 'Pigmentos naturales'));

-- DEMO-G1-3: Bisutería Wayta
INSERT INTO emprendedores (id_bloque, codigo, nombre_publico, nombre_emprendimiento, slug, descripcion, historia, telefono_whatsapp, estado) VALUES (1, 'DEMO-G1-3', 'Rosa Mamani (demo)', 'Bisutería Wayta', 'bisuteria-wayta-demo', 'Aretes y joyas de plata.', 'Datos ficticios para probar el portal.', '984400485', 'borrador');
SET @e = LAST_INSERT_ID();
INSERT INTO consentimientos (id_emprendedor, publica_nombre, publica_foto, publica_whatsapp, fecha_otorgado, observacion) VALUES (@e, 1, 1, 1, CURDATE() - INTERVAL 1 DAY, 'Consentimiento ficticio de prueba');
UPDATE emprendedores SET estado = 'publicado' WHERE id_emprendedor = @e;
INSERT INTO ubicaciones (id_emprendedor, tipo, nombre_lugar, distrito, es_publica) VALUES (@e, 'punto_venta', 'Mercado artesanal de Chinchero', 'Chinchero', 1);
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 1, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 3, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 6, '09:00', '17:00');
INSERT INTO art_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, tecnica, precio, stock, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 1 AND slug = 'bisuteria'), 'Aretes de filigrana', 'aretes', 'Aretes de filigrana, pieza hecha a mano.', 'Trabajo artesanal', 65, 4, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO art_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Tarakasi_Earrings_(Silver_filigree)_from_Cuttack%2C_Orissa.jpg?width=640', 'Aretes de filigrana', 1, 1);
INSERT INTO art_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 1 AND nombre = 'Plata'));
INSERT INTO art_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, tecnica, precio, stock, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 1 AND slug = 'bisuteria'), 'Aretes de plata con turquesa', 'aretes2', 'Aretes de plata con turquesa, pieza hecha a mano.', 'Trabajo artesanal', 80, 3, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO art_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Silver_filigree_and_turqoise_earrings_by_Jos%C3%A9_Jorge_Garc%C3%ADa_Garc%C3%ADa.jpg?width=640', 'Aretes de plata con turquesa', 1, 1);
INSERT INTO art_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 1 AND nombre = 'Plata'));
INSERT IGNORE INTO ingredientes (nombre, es_alergeno) VALUES ('Maíz', 0);
INSERT IGNORE INTO ingredientes (nombre, es_alergeno) VALUES ('Cuy', 0);
INSERT IGNORE INTO ingredientes (nombre, es_alergeno) VALUES ('Queso', 1);
INSERT IGNORE INTO ingredientes (nombre, es_alergeno) VALUES ('Cerdo', 0);
INSERT IGNORE INTO ingredientes (nombre, es_alergeno) VALUES ('Quinua', 0);
INSERT IGNORE INTO ingredientes (nombre, es_alergeno) VALUES ('Trigo', 1);
INSERT IGNORE INTO ingredientes (nombre, es_alergeno) VALUES ('Leche', 1);

-- DEMO-G2-1: Picantería Doña Epifania
INSERT INTO emprendedores (id_bloque, codigo, nombre_publico, nombre_emprendimiento, slug, descripcion, historia, telefono_whatsapp, estado) VALUES (2, 'DEMO-G2-1', 'Epifania Quispe (demo)', 'Picantería Doña Epifania', 'picanteria-epifania-demo', 'Platos típicos cusqueños de fin de semana.', 'Datos ficticios para probar el portal.', '902808260', 'borrador');
SET @e = LAST_INSERT_ID();
INSERT INTO consentimientos (id_emprendedor, publica_nombre, publica_foto, publica_whatsapp, fecha_otorgado, observacion) VALUES (@e, 1, 1, 1, CURDATE() - INTERVAL 1 DAY, 'Consentimiento ficticio de prueba');
UPDATE emprendedores SET estado = 'publicado' WHERE id_emprendedor = @e;
INSERT INTO ubicaciones (id_emprendedor, tipo, nombre_lugar, distrito, es_publica) VALUES (@e, 'punto_venta', 'Feria de Huancaro', 'Santiago', 1);
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 1, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 3, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 6, '09:00', '17:00');
INSERT INTO gas_platos (id_emprendedor, id_categoria, nombre, slug, descripcion, porcion, precio, disponible_hoy, anticipacion_horas, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 2 AND slug = 'platos-tipicos'), 'Chiriuchu tradicional', 'plato-1-1', 'Chiriuchu tradicional preparado con receta de familia.', '1 plato', 45, 1, 24, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO gas_plato_imagenes (id_plato, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Chiriuchu.jpg?width=960', 'Chiriuchu tradicional', 1, 1);
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Maíz'));
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Cuy'));
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Queso'));
SET @e2 = @e;
SET @p2 = @p;
SET @primero = @p;
INSERT INTO gas_platos (id_emprendedor, id_categoria, nombre, slug, descripcion, porcion, precio, disponible_hoy, anticipacion_horas, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 2 AND slug = 'platos-tipicos'), 'Lechón al horno con tamal', 'plato-1-2', 'Lechón al horno con tamal preparado con receta de familia.', '1 plato', 40, 1, 48, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO gas_plato_imagenes (id_plato, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Lech%C3%B3n%2C%20tamal%2C%20moraya%20y%20rocoto%20relleno%20en%20el%20Cusco.jpg?width=960', 'Lechón al horno con tamal', 1, 1);
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Cerdo'));
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Maíz'));
INSERT INTO gas_platos (id_emprendedor, id_categoria, nombre, slug, descripcion, porcion, precio, disponible_hoy, anticipacion_horas, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 2 AND slug = 'platos-tipicos'), 'Cuy chactado', 'plato-1-3', 'Cuy chactado preparado con receta de familia.', '1 cuy entero', 50, 1, 24, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO gas_plato_imagenes (id_plato, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Cuy%20Chactado.jpg?width=960', 'Cuy chactado', 1, 1);
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Cuy'));
INSERT INTO gas_platos (id_emprendedor, id_categoria, nombre, slug, descripcion, porcion, precio, disponible_hoy, anticipacion_horas, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 2 AND slug = 'platos-tipicos'), 'Rocoto relleno', 'plato-1-4', 'Rocoto relleno preparado con receta de familia.', '1 plato', 22, 1, 12, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO gas_plato_imagenes (id_plato, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Rocoto_relleno.jpg?width=640', 'Rocoto relleno', 1, 1);
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Queso'));
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Cerdo'));
INSERT INTO gas_platos (id_emprendedor, id_categoria, nombre, slug, descripcion, porcion, precio, disponible_hoy, anticipacion_horas, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 2 AND slug = 'platos-tipicos'), 'Tamal cusqueño', 'plato-1-5', 'Tamal cusqueño preparado con receta de familia.', '1 unidad', 6, 1, 0, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO gas_plato_imagenes (id_plato, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Tamal_peruano_envuelto.jpg?width=640', 'Tamal cusqueño', 1, 1);
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Maíz'));
INSERT INTO gas_platos (id_emprendedor, id_categoria, nombre, slug, descripcion, porcion, precio, disponible_hoy, anticipacion_horas, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 2 AND slug = 'platos-tipicos'), 'Trucha frita', 'plato-1-6', 'Trucha frita preparado con receta de familia.', '1 plato', 28, 1, 6, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO gas_plato_imagenes (id_plato, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Trucha_frita.jpg?width=640', 'Trucha frita', 1, 1);
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Maíz'));
INSERT INTO gas_menus (id_emprendedor, nombre, precio, activo) VALUES (@e, 'Menú de la casa', 45, 1);
SET @m = LAST_INSERT_ID();
INSERT INTO gas_menu_platos (id_menu, id_plato, tiempo) VALUES (@m, @primero, 'fondo');

-- DEMO-G2-2: Panes de Oropesa Marcelina
INSERT INTO emprendedores (id_bloque, codigo, nombre_publico, nombre_emprendimiento, slug, descripcion, historia, telefono_whatsapp, estado) VALUES (2, 'DEMO-G2-2', 'Marcelina Huamán (demo)', 'Panes de Oropesa Marcelina', 'panes-marcelina-demo', 'Pan chuta y dulces horneados en horno de leña.', 'Datos ficticios para probar el portal.', '902808260', 'borrador');
SET @e = LAST_INSERT_ID();
INSERT INTO consentimientos (id_emprendedor, publica_nombre, publica_foto, publica_whatsapp, fecha_otorgado, observacion) VALUES (@e, 1, 1, 1, CURDATE() - INTERVAL 1 DAY, 'Consentimiento ficticio de prueba');
UPDATE emprendedores SET estado = 'publicado' WHERE id_emprendedor = @e;
INSERT INTO ubicaciones (id_emprendedor, tipo, nombre_lugar, distrito, es_publica) VALUES (@e, 'punto_venta', 'Plaza de Oropesa', 'Oropesa', 1);
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 1, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 3, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 6, '09:00', '17:00');
INSERT INTO gas_platos (id_emprendedor, id_categoria, nombre, slug, descripcion, porcion, precio, disponible_hoy, anticipacion_horas, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 2 AND slug = 'panes-dulces'), 'Pan chuta de Oropesa', 'plato-2-1', 'Pan chuta de Oropesa preparado con receta de familia.', '1 unidad grande', 8, 1, 0, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO gas_plato_imagenes (id_plato, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Pan_Chuta_(49400827183).jpg?width=640', 'Pan chuta de Oropesa', 1, 1);
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Trigo'));
SET @primero = @p;
INSERT INTO gas_platos (id_emprendedor, id_categoria, nombre, slug, descripcion, porcion, precio, disponible_hoy, anticipacion_horas, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 2 AND slug = 'panes-dulces'), 'Maicillos caseros', 'plato-2-2', 'Maicillos caseros preparado con receta de familia.', '12 unidades', 10, 1, 24, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO gas_plato_imagenes (id_plato, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Galletas_de_masa_de_ma%C3%ADz.jpg?width=640', 'Maicillos caseros', 1, 1);
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Maíz'));
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Trigo'));
INSERT INTO gas_platos (id_emprendedor, id_categoria, nombre, slug, descripcion, porcion, precio, disponible_hoy, anticipacion_horas, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 2 AND slug = 'panes-dulces'), 'Empanadas de queso', 'plato-2-3', 'Empanadas de queso preparado con receta de familia.', '4 unidades', 12, 1, 12, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO gas_plato_imagenes (id_plato, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Empanadas_peruanas.jpg?width=640', 'Empanadas de queso', 1, 1);
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Trigo'));
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Queso'));
INSERT INTO gas_platos (id_emprendedor, id_categoria, nombre, slug, descripcion, porcion, precio, disponible_hoy, anticipacion_horas, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 2 AND slug = 'panes-dulces'), 'Mazamorra morada', 'plato-2-4', 'Mazamorra morada preparado con receta de familia.', '1 porción', 6, 1, 0, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO gas_plato_imagenes (id_plato, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Mazamorra_morada_en_olla.jpg?width=640', 'Mazamorra morada', 1, 1);
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Maíz'));
INSERT INTO gas_menus (id_emprendedor, nombre, precio, activo) VALUES (@e, 'Menú de la casa', 8, 1);
SET @m = LAST_INSERT_ID();
INSERT INTO gas_menu_platos (id_menu, id_plato, tiempo) VALUES (@m, @primero, 'fondo');

-- DEMO-G2-3: Bebidas Don Sabino
INSERT INTO emprendedores (id_bloque, codigo, nombre_publico, nombre_emprendimiento, slug, descripcion, historia, telefono_whatsapp, estado) VALUES (2, 'DEMO-G2-3', 'Sabino Condori (demo)', 'Bebidas Don Sabino', 'bebidas-sabino-demo', 'Chicha y refrescos tradicionales.', 'Datos ficticios para probar el portal.', '902808260', 'borrador');
SET @e = LAST_INSERT_ID();
INSERT INTO consentimientos (id_emprendedor, publica_nombre, publica_foto, publica_whatsapp, fecha_otorgado, observacion) VALUES (@e, 1, 1, 1, CURDATE() - INTERVAL 1 DAY, 'Consentimiento ficticio de prueba');
UPDATE emprendedores SET estado = 'publicado' WHERE id_emprendedor = @e;
INSERT INTO ubicaciones (id_emprendedor, tipo, nombre_lugar, distrito, es_publica) VALUES (@e, 'punto_venta', 'Mercado de San Jerónimo', 'San Jerónimo', 1);
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 1, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 3, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 6, '09:00', '17:00');
INSERT INTO gas_platos (id_emprendedor, id_categoria, nombre, slug, descripcion, porcion, precio, disponible_hoy, anticipacion_horas, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 2 AND slug = 'bebidas-tradicionales'), 'Chicha de jora', 'plato-3-1', 'Chicha de jora preparado con receta de familia.', 'Jarra de 1 litro', 15, 1, 0, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO gas_plato_imagenes (id_plato, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Picanter%C3%ADas%20cusque%C3%B1as%2005.jpg?width=960', 'Chicha de jora', 1, 1);
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Maíz'));
SET @primero = @p;
INSERT INTO gas_platos (id_emprendedor, id_categoria, nombre, slug, descripcion, porcion, precio, disponible_hoy, anticipacion_horas, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 2 AND slug = 'bebidas-tradicionales'), 'Chicha morada', 'plato-3-2', 'Chicha morada preparado con receta de familia.', 'Jarra de 1 litro', 10, 1, 0, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO gas_plato_imagenes (id_plato, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Chicha_Morada_2017.jpg?width=640', 'Chicha morada', 1, 1);
INSERT INTO gas_plato_ingredientes (id_plato, id_ingrediente) VALUES (@p, (SELECT id_ingrediente FROM ingredientes WHERE nombre = 'Maíz'));
INSERT INTO gas_menus (id_emprendedor, nombre, precio, activo) VALUES (@e, 'Menú de la casa', 15, 1);
SET @m = LAST_INSERT_ID();
INSERT INTO gas_menu_platos (id_menu, id_plato, tiempo) VALUES (@m, @primero, 'fondo');

-- DEMO-G3-1: Muñecas Hermelinda
INSERT INTO emprendedores (id_bloque, codigo, nombre_publico, nombre_emprendimiento, slug, descripcion, historia, telefono_whatsapp, estado) VALUES (3, 'DEMO-G3-1', 'Hermelinda Ttito (demo)', 'Muñecas Hermelinda', 'munecas-hermelinda-demo', 'Muñecas de trapo y tejidas.', 'Datos ficticios para probar el portal.', '923241777', 'borrador');
SET @e = LAST_INSERT_ID();
INSERT INTO consentimientos (id_emprendedor, publica_nombre, publica_foto, publica_whatsapp, fecha_otorgado, observacion) VALUES (@e, 1, 1, 1, CURDATE() - INTERVAL 1 DAY, 'Consentimiento ficticio de prueba');
UPDATE emprendedores SET estado = 'publicado' WHERE id_emprendedor = @e;
INSERT INTO ubicaciones (id_emprendedor, tipo, nombre_lugar, distrito, es_publica) VALUES (@e, 'punto_venta', 'Feria de Wanchaq', 'Wanchaq', 1);
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 1, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 3, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 6, '09:00', '17:00');
INSERT INTO mun_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, medidas, edad_recomendada, precio, stock, personalizable, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 3 AND slug = 'munecas'), 'Muñeca con traje bordado', 'juguete-1-1', 'Muñeca con traje bordado, hecho a mano.', '30 cm de alto', '3+ años', 35, 10, 1, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO mun_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Mexican_rag_doll_from_Chiapas_(mu%C3%B1eca_chiapaneca).jpg?width=640', 'Muñeca con traje bordado', 1, 1);
SET @e3 = @e;
SET @p3 = @p;
INSERT INTO mun_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, medidas, edad_recomendada, precio, stock, personalizable, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 3 AND slug = 'munecas'), 'Muñecas andinas', 'juguete-1-2', 'Muñecas andinas, hecho a mano.', '25 cm de alto', '5+ años', 60, 4, 1, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO mun_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/H%C3%A5ndlagede_dokker_fra_Andesfjellene_i_Peru.JPG?width=640', 'Muñecas andinas', 1, 1);
INSERT INTO mun_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, medidas, edad_recomendada, precio, stock, personalizable, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 3 AND slug = 'munecas'), 'Juego de muñecas de trapo', 'juguete-1-3', 'Juego de muñecas de trapo, hecho a mano.', '20 cm de alto', '3+ años', 75, 3, 1, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO mun_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Hand_made_dolls.jpg?width=640', 'Juego de muñecas de trapo', 1, 1);
INSERT INTO mun_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, medidas, edad_recomendada, precio, stock, personalizable, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 3 AND slug = 'munecas'), 'Muñeco tejido a mano', 'juguete-1-4', 'Muñeco tejido a mano, hecho a mano.', '18 cm de alto', '3+ años', 28, 8, 1, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO mun_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Knitted_rag_doll.jpg?width=640', 'Muñeco tejido a mano', 1, 1);

-- DEMO-G3-2: Juguetes con Cariño
INSERT INTO emprendedores (id_bloque, codigo, nombre_publico, nombre_emprendimiento, slug, descripcion, historia, telefono_whatsapp, estado) VALUES (3, 'DEMO-G3-2', 'Fortunato Ñahui (demo)', 'Juguetes con Cariño', 'juguetes-fortunato-demo', 'Juguetes de madera y títeres.', 'Datos ficticios para probar el portal.', '923241777', 'borrador');
SET @e = LAST_INSERT_ID();
INSERT INTO consentimientos (id_emprendedor, publica_nombre, publica_foto, publica_whatsapp, fecha_otorgado, observacion) VALUES (@e, 1, 1, 1, CURDATE() - INTERVAL 1 DAY, 'Consentimiento ficticio de prueba');
UPDATE emprendedores SET estado = 'publicado' WHERE id_emprendedor = @e;
INSERT INTO ubicaciones (id_emprendedor, tipo, nombre_lugar, distrito, es_publica) VALUES (@e, 'punto_venta', 'Parque de San Sebastián', 'San Sebastián', 1);
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 1, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 3, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 6, '09:00', '17:00');
INSERT INTO mun_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, medidas, edad_recomendada, precio, stock, personalizable, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 3 AND slug = 'juguetes-artesanales'), 'Trompo pintado', 'juguete-2-1', 'Trompo pintado, hecho a mano.', '8 cm', '6+ años', 12, 20, 0, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO mun_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Juguetes_del_taller_de_Zen%C3%B3n_Hern%C3%A1ndez_en_Teocaltiche%2C_Jalisco_13.jpg?width=640', 'Trompo pintado', 1, 1);
INSERT INTO mun_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, medidas, edad_recomendada, precio, stock, personalizable, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 3 AND slug = 'juguetes-artesanales'), 'Trompo clásico de madera', 'juguete-2-2', 'Trompo clásico de madera, hecho a mano.', '7 cm', '6+ años', 9, 25, 0, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO mun_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Trompo_de_madera_-_(M.A.B.H_Escuela_de_la_Barranca).jpg?width=640', 'Trompo clásico de madera', 1, 1);
INSERT INTO mun_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, medidas, edad_recomendada, precio, stock, personalizable, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 3 AND slug = 'juguetes-artesanales'), 'Camión de madera', 'juguete-2-3', 'Camión de madera, hecho a mano.', '22 cm de largo', '3+ años', 38, 5, 0, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO mun_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Tiny_wooden_army_truck_(28461858334).jpg?width=640', 'Camión de madera', 1, 1);
INSERT INTO mun_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, medidas, edad_recomendada, precio, stock, personalizable, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 3 AND slug = 'juguetes-artesanales'), 'Títeres de dedo', 'juguete-2-4', 'Títeres de dedo, hecho a mano.', '6 cm', '3+ años', 15, 15, 0, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO mun_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Finger_puppets.jpg?width=640', 'Títeres de dedo', 1, 1);

-- DEMO-G3-3: Tejidos para Jugar
INSERT INTO emprendedores (id_bloque, codigo, nombre_publico, nombre_emprendimiento, slug, descripcion, historia, telefono_whatsapp, estado) VALUES (3, 'DEMO-G3-3', 'Alejandrina Puma (demo)', 'Tejidos para Jugar', 'tejidos-jugar-demo', 'Peluches tejidos a crochet.', 'Datos ficticios para probar el portal.', '923241777', 'borrador');
SET @e = LAST_INSERT_ID();
INSERT INTO consentimientos (id_emprendedor, publica_nombre, publica_foto, publica_whatsapp, fecha_otorgado, observacion) VALUES (@e, 1, 1, 1, CURDATE() - INTERVAL 1 DAY, 'Consentimiento ficticio de prueba');
UPDATE emprendedores SET estado = 'publicado' WHERE id_emprendedor = @e;
INSERT INTO ubicaciones (id_emprendedor, tipo, nombre_lugar, distrito, es_publica) VALUES (@e, 'punto_venta', 'Feria de Huancaro', 'Santiago', 1);
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 1, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 3, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 6, '09:00', '17:00');
INSERT INTO mun_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, medidas, edad_recomendada, precio, stock, personalizable, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 3 AND slug = 'peluches'), 'Osito tejido', 'juguete-3-1', 'Osito tejido, hecho a mano.', '25 cm de alto', '3+ años', 40, 6, 0, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO mun_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Teddy_torticollis.jpg?width=640', 'Osito tejido', 1, 1);
INSERT INTO mun_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, medidas, edad_recomendada, precio, stock, personalizable, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 3 AND slug = 'peluches'), 'Pulpo y estrella a crochet', 'juguete-3-2', 'Pulpo y estrella a crochet, hecho a mano.', '15 cm', '3+ años', 25, 7, 0, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO mun_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Octopus_%5E_starfish_buddy_-_Flickr_-_moon_angel.jpg?width=640', 'Pulpo y estrella a crochet', 1, 1);

-- DEMO-G4-1: Tejidos Dominga
INSERT INTO emprendedores (id_bloque, codigo, nombre_publico, nombre_emprendimiento, slug, descripcion, historia, telefono_whatsapp, estado) VALUES (4, 'DEMO-G4-1', 'Dominga Pumacahua (demo)', 'Tejidos Dominga', 'tejidos-dominga-demo', 'Prendas en lana de alpaca.', 'Datos ficticios para probar el portal.', '957223772', 'borrador');
SET @e = LAST_INSERT_ID();
INSERT INTO consentimientos (id_emprendedor, publica_nombre, publica_foto, publica_whatsapp, fecha_otorgado, observacion) VALUES (@e, 1, 1, 1, CURDATE() - INTERVAL 1 DAY, 'Consentimiento ficticio de prueba');
UPDATE emprendedores SET estado = 'publicado' WHERE id_emprendedor = @e;
INSERT INTO ubicaciones (id_emprendedor, tipo, nombre_lugar, distrito, es_publica) VALUES (@e, 'punto_venta', 'Centro textil de Chinchero', 'Chinchero', 1);
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 1, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 3, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 6, '09:00', '17:00');
INSERT INTO tex_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, fibra, cuidados, precio_base, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 4 AND slug = 'prendas-tejidas'), 'Chullo de alpaca', 'chullo', 'Chullo de alpaca elaborado a mano.', 'Alpaca', 'Lavar a mano con agua fría.', 30, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO tex_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Greyllamachullo.jpg?width=640', 'Chullo de alpaca', 1, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'Única'), (SELECT id_color FROM tex_colores WHERE nombre = 'Multicolor'), 0, 8, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'Única'), (SELECT id_color FROM tex_colores WHERE nombre = 'Natural'), 0, 5, 1);
INSERT INTO tex_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 4 AND nombre = 'Lana de alpaca'));
SET @e4 = @e;
SET @p4 = @p;
INSERT INTO tex_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, fibra, cuidados, precio_base, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 4 AND slug = 'prendas-tejidas'), 'Chompa tejida', 'chompa', 'Chompa tejida elaborado a mano.', 'Alpaca', 'Lavar a mano con agua fría.', 120, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO tex_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Seaman_jumper.JPG?width=640', 'Chompa tejida', 1, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'S'), (SELECT id_color FROM tex_colores WHERE nombre = 'Natural'), 0, 2, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'M'), (SELECT id_color FROM tex_colores WHERE nombre = 'Rojo'), 0, 3, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'L'), (SELECT id_color FROM tex_colores WHERE nombre = 'Azul'), 10, 2, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'XL'), (SELECT id_color FROM tex_colores WHERE nombre = 'Negro'), 15, 0, 1);
INSERT INTO tex_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 4 AND nombre = 'Lana de alpaca'));
INSERT INTO tex_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, fibra, cuidados, precio_base, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 4 AND slug = 'prendas-tejidas'), 'Medias de lana', 'medias', 'Medias de lana elaborado a mano.', 'Oveja', 'Lavar a mano con agua fría.', 22, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO tex_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Hand-knitted_Himachali_socks%2C4.jpg?width=640', 'Medias de lana', 1, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'S'), (SELECT id_color FROM tex_colores WHERE nombre = 'Multicolor'), 0, 6, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'M'), (SELECT id_color FROM tex_colores WHERE nombre = 'Multicolor'), 0, 6, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'L'), (SELECT id_color FROM tex_colores WHERE nombre = 'Multicolor'), 2, 4, 1);
INSERT INTO tex_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 4 AND nombre = 'Lana de oveja'));
INSERT INTO tex_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, fibra, cuidados, precio_base, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 4 AND slug = 'prendas-tejidas'), 'Mitones tejidos', 'guantes', 'Mitones tejidos elaborado a mano.', 'Alpaca', 'Lavar a mano con agua fría.', 28, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO tex_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/I_knit_this._-_Flickr_-_Kelly_Sue.jpg?width=640', 'Mitones tejidos', 1, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'Única'), (SELECT id_color FROM tex_colores WHERE nombre = 'Natural'), 0, 6, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'Única'), (SELECT id_color FROM tex_colores WHERE nombre = 'Multicolor'), 0, 4, 1);
INSERT INTO tex_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 4 AND nombre = 'Lana de alpaca'));

-- DEMO-G4-2: Mantas Leonarda
INSERT INTO emprendedores (id_bloque, codigo, nombre_publico, nombre_emprendimiento, slug, descripcion, historia, telefono_whatsapp, estado) VALUES (4, 'DEMO-G4-2', 'Leonarda Sutta (demo)', 'Mantas Leonarda', 'mantas-leonarda-demo', 'Mantas y chalinas en telar.', 'Datos ficticios para probar el portal.', '957223772', 'borrador');
SET @e = LAST_INSERT_ID();
INSERT INTO consentimientos (id_emprendedor, publica_nombre, publica_foto, publica_whatsapp, fecha_otorgado, observacion) VALUES (@e, 1, 1, 1, CURDATE() - INTERVAL 1 DAY, 'Consentimiento ficticio de prueba');
UPDATE emprendedores SET estado = 'publicado' WHERE id_emprendedor = @e;
INSERT INTO ubicaciones (id_emprendedor, tipo, nombre_lugar, distrito, es_publica) VALUES (@e, 'punto_venta', 'Mercado artesanal de Pisac', 'Pisac', 1);
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 1, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 3, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 6, '09:00', '17:00');
INSERT INTO tex_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, fibra, cuidados, precio_base, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 4 AND slug = 'mantas-chalinas'), 'Manta lliclla', 'lliclla', 'Manta lliclla elaborado a mano.', 'Oveja', 'Lavar a mano con agua fría.', 150, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO tex_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Woman%27s_Mantle_(lliclla)_MET_DT3832rev.jpg?width=640', 'Manta lliclla', 1, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'Única'), (SELECT id_color FROM tex_colores WHERE nombre = 'Multicolor'), 0, 3, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'Única'), (SELECT id_color FROM tex_colores WHERE nombre = 'Rojo'), 0, 2, 1);
INSERT INTO tex_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 4 AND nombre = 'Lana de oveja'));
INSERT INTO tex_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, fibra, cuidados, precio_base, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 4 AND slug = 'mantas-chalinas'), 'Chalina de alpaca', 'chalina', 'Chalina de alpaca elaborado a mano.', 'Alpaca', 'Lavar a mano con agua fría.', 55, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO tex_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Alpaca_wool_scarf.JPG?width=640', 'Chalina de alpaca', 1, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'Única'), (SELECT id_color FROM tex_colores WHERE nombre = 'Natural'), 0, 6, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'Única'), (SELECT id_color FROM tex_colores WHERE nombre = 'Azul'), 5, 4, 1);
INSERT INTO tex_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 4 AND nombre = 'Lana de alpaca'));

-- DEMO-G4-3: Cueros Layme
INSERT INTO emprendedores (id_bloque, codigo, nombre_publico, nombre_emprendimiento, slug, descripcion, historia, telefono_whatsapp, estado) VALUES (4, 'DEMO-G4-3', 'Gregorio Layme (demo)', 'Cueros Layme', 'cueros-layme-demo', 'Carteras y accesorios de cuero.', 'Datos ficticios para probar el portal.', '957223772', 'borrador');
SET @e = LAST_INSERT_ID();
INSERT INTO consentimientos (id_emprendedor, publica_nombre, publica_foto, publica_whatsapp, fecha_otorgado, observacion) VALUES (@e, 1, 1, 1, CURDATE() - INTERVAL 1 DAY, 'Consentimiento ficticio de prueba');
UPDATE emprendedores SET estado = 'publicado' WHERE id_emprendedor = @e;
INSERT INTO ubicaciones (id_emprendedor, tipo, nombre_lugar, distrito, es_publica) VALUES (@e, 'punto_venta', 'Feria de Huancaro', 'Santiago', 1);
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 1, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 3, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 6, '09:00', '17:00');
INSERT INTO tex_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, fibra, cuidados, precio_base, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 4 AND slug = 'cuero'), 'Cartera de cuero repujado', 'cartera', 'Cartera de cuero repujado elaborado a mano.', 'Cuero', 'Lavar a mano con agua fría.', 140, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO tex_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/1935-45_Prada_handbag%2C_tooled_and_gilded_leather_02.jpg?width=640', 'Cartera de cuero repujado', 1, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'Única'), (SELECT id_color FROM tex_colores WHERE nombre = 'Negro'), 0, 3, 1);
INSERT INTO tex_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 4 AND nombre = 'Cuero'));
INSERT INTO tex_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, fibra, cuidados, precio_base, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 4 AND slug = 'cuero'), 'Cinturón de cuero repujado', 'cinturon', 'Cinturón de cuero repujado elaborado a mano.', 'Cuero', 'Lavar a mano con agua fría.', 45, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO tex_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Hand-tooled_Leather_Armament_Belt_Given_to_Charles_A._Lindbergh_-_DPLA_-_8e06705c5ea4f246dac4208e62bcbe24_(page_46).jpg?width=640', 'Cinturón de cuero repujado', 1, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'M'), (SELECT id_color FROM tex_colores WHERE nombre = 'Negro'), 0, 5, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'L'), (SELECT id_color FROM tex_colores WHERE nombre = 'Negro'), 5, 5, 1);
INSERT INTO tex_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 4 AND nombre = 'Cuero'));
INSERT INTO tex_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, fibra, cuidados, precio_base, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 4 AND slug = 'cuero'), 'Billetera de cuero', 'billetera', 'Billetera de cuero elaborado a mano.', 'Cuero', 'Lavar a mano con agua fría.', 35, 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO tex_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Leather_bi-fold_wallet_by_Eugene_Pik_(2021)_04.jpg?width=640', 'Billetera de cuero', 1, 1);
INSERT INTO tex_variantes (id_producto, id_talla, id_color, precio_adicional, stock, activo) VALUES (@p, (SELECT id_talla FROM tex_tallas WHERE codigo = 'Única'), (SELECT id_color FROM tex_colores WHERE nombre = 'Negro'), 0, 10, 1);
INSERT INTO tex_producto_materiales (id_producto, id_material) VALUES (@p, (SELECT id_material FROM materiales WHERE id_bloque = 4 AND nombre = 'Cuero'));

-- DEMO-G5-1: Andenes y Saberes de Tipón
INSERT INTO emprendedores (id_bloque, codigo, nombre_publico, nombre_emprendimiento, slug, descripcion, historia, telefono_whatsapp, estado) VALUES (5, 'DEMO-G5-1', 'Eusebio Tupa (demo)', 'Andenes y Saberes de Tipón', 'saberes-tipon-demo', 'Caminatas y vivencias en el Valle Sur.', 'Datos ficticios para probar el portal.', '955250357', 'borrador');
SET @e = LAST_INSERT_ID();
INSERT INTO consentimientos (id_emprendedor, publica_nombre, publica_foto, publica_whatsapp, fecha_otorgado, observacion) VALUES (@e, 1, 1, 1, CURDATE() - INTERVAL 1 DAY, 'Consentimiento ficticio de prueba');
UPDATE emprendedores SET estado = 'publicado' WHERE id_emprendedor = @e;
INSERT INTO ubicaciones (id_emprendedor, tipo, nombre_lugar, distrito, es_publica) VALUES (@e, 'punto_venta', 'Plaza de Tipón', 'Oropesa', 1);
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 1, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 3, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 6, '09:00', '17:00');
INSERT INTO rec_experiencias (id_emprendedor, id_categoria, titulo, slug, descripcion, duracion_minutos, cupo_maximo, precio_por_persona, punto_encuentro, incluye, verificada, verificada_por, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 5 AND slug = 'vivencias-culturales'), 'Caminata por los andenes de Tipón', 'experiencia-1-1', 'Caminata por los andenes de Tipón guiado por su anfitrión.', 180, 12, 35, 'Plaza de Tipón', 'Guía local', 1, (SELECT id FROM users WHERE username = 'admin_g5'), 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO rec_experiencia_imagenes (id_experiencia, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Terracing%2C%20Tipon.jpg?width=960', 'Caminata por los andenes de Tipón', 1, 1);
INSERT INTO rec_fechas_disponibles (id_experiencia, fecha_hora, cupos) VALUES (@p, TIMESTAMP(CURDATE() + INTERVAL 12 DAY, '09:00:00'), 12);
INSERT INTO rec_fechas_disponibles (id_experiencia, fecha_hora, cupos) VALUES (@p, TIMESTAMP(CURDATE() + INTERVAL 19 DAY, '09:00:00'), 12);
SET @e5 = @e;
SET @p5 = @p;
INSERT INTO rec_experiencias (id_emprendedor, id_categoria, titulo, slug, descripcion, duracion_minutos, cupo_maximo, precio_por_persona, punto_encuentro, incluye, verificada, verificada_por, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 5 AND slug = 'espacios-recreativos'), 'Día de campo bajo los sauces', 'experiencia-1-2', 'Día de campo bajo los sauces guiado por su anfitrión.', 240, 20, 20, 'Plaza de Tipón', 'Guía local', 1, (SELECT id FROM users WHERE username = 'admin_g5'), 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO rec_experiencia_imagenes (id_experiencia, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Tipon%20monumental%20terraces%202%20DSC%204766.jpg?width=960', 'Día de campo bajo los sauces', 1, 1);
INSERT INTO rec_fechas_disponibles (id_experiencia, fecha_hora, cupos) VALUES (@p, TIMESTAMP(CURDATE() + INTERVAL 12 DAY, '09:00:00'), 20);
INSERT INTO rec_fechas_disponibles (id_experiencia, fecha_hora, cupos) VALUES (@p, TIMESTAMP(CURDATE() + INTERVAL 19 DAY, '09:00:00'), 20);
INSERT INTO rec_experiencias (id_emprendedor, id_categoria, titulo, slug, descripcion, duracion_minutos, cupo_maximo, precio_por_persona, punto_encuentro, incluye, verificada, verificada_por, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 5 AND slug = 'vivencias-culturales'), 'Visita guiada a las salineras de Maras', 'experiencia-1-3', 'Visita guiada a las salineras de Maras guiado por su anfitrión.', 210, 15, 45, 'Plaza de Tipón', 'Guía local', 1, (SELECT id FROM users WHERE username = 'admin_g5'), 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO rec_experiencia_imagenes (id_experiencia, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Salineras_de_Maras%2C_Maras%2C_Per%C3%BA%2C_2015-07-30%2C_DD_17.JPG?width=640', 'Visita guiada a las salineras de Maras', 1, 1);
INSERT INTO rec_fechas_disponibles (id_experiencia, fecha_hora, cupos) VALUES (@p, TIMESTAMP(CURDATE() + INTERVAL 12 DAY, '09:00:00'), 15);
INSERT INTO rec_fechas_disponibles (id_experiencia, fecha_hora, cupos) VALUES (@p, TIMESTAMP(CURDATE() + INTERVAL 19 DAY, '09:00:00'), 15);
INSERT INTO rec_experiencias (id_emprendedor, id_categoria, titulo, slug, descripcion, duracion_minutos, cupo_maximo, precio_por_persona, punto_encuentro, incluye, verificada, verificada_por, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 5 AND slug = 'vivencias-culturales'), 'Recorrido por los andenes de Moray', 'experiencia-1-4', 'Recorrido por los andenes de Moray guiado por su anfitrión.', 180, 15, 40, 'Plaza de Tipón', 'Guía local', 1, (SELECT id FROM users WHERE username = 'admin_g5'), 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO rec_experiencia_imagenes (id_experiencia, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Incan_terraces_at_Moray_and_a_beautiful_skyline.jpg?width=640', 'Recorrido por los andenes de Moray', 1, 1);
INSERT INTO rec_fechas_disponibles (id_experiencia, fecha_hora, cupos) VALUES (@p, TIMESTAMP(CURDATE() + INTERVAL 12 DAY, '09:00:00'), 15);
INSERT INTO rec_fechas_disponibles (id_experiencia, fecha_hora, cupos) VALUES (@p, TIMESTAMP(CURDATE() + INTERVAL 19 DAY, '09:00:00'), 15);

-- DEMO-G5-2: Casa Taller Vicentina
INSERT INTO emprendedores (id_bloque, codigo, nombre_publico, nombre_emprendimiento, slug, descripcion, historia, telefono_whatsapp, estado) VALUES (5, 'DEMO-G5-2', 'Vicentina Quillahuamán (demo)', 'Casa Taller Vicentina', 'taller-vicentina-demo', 'Talleres de tintes y tejido.', 'Datos ficticios para probar el portal.', '955250357', 'borrador');
SET @e = LAST_INSERT_ID();
INSERT INTO consentimientos (id_emprendedor, publica_nombre, publica_foto, publica_whatsapp, fecha_otorgado, observacion) VALUES (@e, 1, 1, 1, CURDATE() - INTERVAL 1 DAY, 'Consentimiento ficticio de prueba');
UPDATE emprendedores SET estado = 'publicado' WHERE id_emprendedor = @e;
INSERT INTO ubicaciones (id_emprendedor, tipo, nombre_lugar, distrito, es_publica) VALUES (@e, 'punto_venta', 'Plaza de San Jerónimo', 'San Jerónimo', 1);
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 1, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 3, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 6, '09:00', '17:00');
INSERT INTO rec_experiencias (id_emprendedor, id_categoria, titulo, slug, descripcion, duracion_minutos, cupo_maximo, precio_por_persona, punto_encuentro, incluye, verificada, verificada_por, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 5 AND slug = 'talleres'), 'Taller de tintes naturales', 'experiencia-2-1', 'Taller de tintes naturales guiado por su anfitrión.', 150, 8, 50, 'Plaza de San Jerónimo', 'Guía local', 1, (SELECT id FROM users WHERE username = 'admin_g5'), 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO rec_experiencia_imagenes (id_experiencia, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/12_Coloured_wool_with_its_dyes_plants_(4874571517).jpg?width=640', 'Taller de tintes naturales', 1, 1);
INSERT INTO rec_fechas_disponibles (id_experiencia, fecha_hora, cupos) VALUES (@p, TIMESTAMP(CURDATE() + INTERVAL 12 DAY, '09:00:00'), 8);
INSERT INTO rec_fechas_disponibles (id_experiencia, fecha_hora, cupos) VALUES (@p, TIMESTAMP(CURDATE() + INTERVAL 19 DAY, '09:00:00'), 8);
INSERT INTO rec_experiencias (id_emprendedor, id_categoria, titulo, slug, descripcion, duracion_minutos, cupo_maximo, precio_por_persona, punto_encuentro, incluye, verificada, verificada_por, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 5 AND slug = 'talleres'), 'Taller de cerámica en torno', 'experiencia-2-2', 'Taller de cerámica en torno guiado por su anfitrión.', 120, 6, 60, 'Plaza de San Jerónimo', 'Guía local', 1, (SELECT id FROM users WHERE username = 'admin_g5'), 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO rec_experiencia_imagenes (id_experiencia, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/8.The_Rhythm_of_Clay_Echoes_of_an_Ancient_Craft.jpg?width=640', 'Taller de cerámica en torno', 1, 1);
INSERT INTO rec_fechas_disponibles (id_experiencia, fecha_hora, cupos) VALUES (@p, TIMESTAMP(CURDATE() + INTERVAL 12 DAY, '09:00:00'), 6);
INSERT INTO rec_fechas_disponibles (id_experiencia, fecha_hora, cupos) VALUES (@p, TIMESTAMP(CURDATE() + INTERVAL 19 DAY, '09:00:00'), 6);

-- DEMO-G6-1: Semillas y Hierbas Nicanor
INSERT INTO emprendedores (id_bloque, codigo, nombre_publico, nombre_emprendimiento, slug, descripcion, historia, telefono_whatsapp, estado) VALUES (6, 'DEMO-G6-1', 'Nicanor Huillca (demo)', 'Semillas y Hierbas Nicanor', 'semillas-nicanor-demo', 'Semillas y hierbas secas.', 'Datos ficticios para probar el portal.', '951209709', 'borrador');
SET @e = LAST_INSERT_ID();
INSERT INTO consentimientos (id_emprendedor, publica_nombre, publica_foto, publica_whatsapp, fecha_otorgado, observacion) VALUES (@e, 1, 1, 1, CURDATE() - INTERVAL 1 DAY, 'Consentimiento ficticio de prueba');
UPDATE emprendedores SET estado = 'publicado' WHERE id_emprendedor = @e;
INSERT INTO ubicaciones (id_emprendedor, tipo, nombre_lugar, distrito, es_publica) VALUES (@e, 'punto_venta', 'Mercado de San Pedro', 'Cusco', 1);
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 1, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 3, '09:00', '17:00');
INSERT INTO horarios_atencion (id_emprendedor, dia_semana, hora_inicio, hora_fin) VALUES (@e, 6, '09:00', '17:00');
INSERT INTO pn_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, presentacion, usos_tradicionales, advertencias, precio, stock, revision_estado, revisado_por, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 6 AND slug = 'preparados-naturales'), 'Semillas de chía', 'natural-1', 'Semillas de chía, producto de uso tradicional.', 'Bolsa 250 g', 'Se usa tradicionalmente en bebidas y comidas.', 'No reemplaza la indicación de un profesional de la salud.', 9, 30, 'aprobada', (SELECT id FROM users WHERE username = 'admin_g6'), 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Chia_seeds_in_a_cup.jpg?width=640', 'Semillas de chía', 1, 1);
INSERT INTO pn_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, presentacion, usos_tradicionales, advertencias, precio, stock, revision_estado, revisado_por, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 6 AND slug = 'preparados-naturales'), 'Linaza entera', 'natural-2', 'Linaza entera, producto de uso tradicional.', 'Bolsa 250 g', 'Se usa tradicionalmente en bebidas y comidas.', 'No reemplaza la indicación de un profesional de la salud.', 7, 30, 'aprobada', (SELECT id FROM users WHERE username = 'admin_g6'), 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Brown_Flax_Seeds.jpg?width=640', 'Linaza entera', 1, 1);
INSERT INTO pn_productos (id_emprendedor, id_categoria, nombre, slug, descripcion, presentacion, usos_tradicionales, advertencias, precio, stock, revision_estado, revisado_por, estado) VALUES (@e, (SELECT id_categoria FROM categorias WHERE id_bloque = 6 AND slug = 'hierbas-infusiones'), 'Hojas de cedrón', 'natural-3', 'Hojas de cedrón, producto de uso tradicional.', 'Bolsa 40 g', 'Se usa tradicionalmente en bebidas y comidas.', 'No reemplaza la indicación de un profesional de la salud.', 6, 30, 'aprobada', (SELECT id FROM users WHERE username = 'admin_g6'), 'publicado');
SET @p = LAST_INSERT_ID();
INSERT INTO pn_producto_imagenes (id_producto, url_imagen, texto_alternativo, es_principal, orden) VALUES (@p, 'https://commons.wikimedia.org/wiki/Special:FilePath/Leaves_of_Aloysia_citrodora.jpg?width=640', 'Hojas de cedrón', 1, 1);

-- Pedidos y comentarios de cliente_demo
SET @cli = (SELECT id FROM users WHERE username = 'cliente_demo');
INSERT INTO pedidos (codigo, id_bloque, id_emprendedor, user_id, nombre_cliente, total, estado, notas_cliente) VALUES ('RSU-DEMO-G1', 1, @e1, @cli, 'Cliente de prueba', 140, 'enviado_whatsapp', 'Pedido de prueba');
SET @o = LAST_INSERT_ID();
INSERT INTO art_pedido_detalles (id_pedido, id_producto, cantidad, precio_unitario) VALUES (@o, @p1, 2, 70);
INSERT INTO comentarios (user_id, tipo_objetivo, id_objetivo, calificacion, contenido, estado) VALUES (@cli, 'art_producto', @p1, 5, 'Muy buena atención. (comentario de prueba)', 'publicado');
INSERT INTO pedidos (codigo, id_bloque, id_emprendedor, user_id, nombre_cliente, total, estado, notas_cliente) VALUES ('RSU-DEMO-G2', 2, @e2, @cli, 'Cliente de prueba', 90, 'confirmado', 'Pedido de prueba');
SET @o = LAST_INSERT_ID();
INSERT INTO gas_pedido_detalles (id_pedido, id_plato, cantidad, precio_unitario) VALUES (@o, @p2, 2, 45);
INSERT INTO comentarios (user_id, tipo_objetivo, id_objetivo, calificacion, contenido, estado) VALUES (@cli, 'gas_plato', @p2, 4, 'Muy buena atención. (comentario de prueba)', 'publicado');
INSERT INTO pedidos (codigo, id_bloque, id_emprendedor, user_id, nombre_cliente, total, estado, notas_cliente) VALUES ('RSU-DEMO-G3', 3, @e3, @cli, 'Cliente de prueba', 70, 'entregado', 'Pedido de prueba');
SET @o = LAST_INSERT_ID();
INSERT INTO mun_pedido_detalles (id_pedido, id_producto, cantidad, precio_unitario) VALUES (@o, @p3, 2, 35);
INSERT INTO comentarios (user_id, tipo_objetivo, id_objetivo, calificacion, contenido, estado) VALUES (@cli, 'mun_producto', @p3, 5, 'Muy buena atención. (comentario de prueba)', 'publicado');
INSERT INTO pedidos (codigo, id_bloque, id_emprendedor, user_id, nombre_cliente, total, estado, notas_cliente) VALUES ('RSU-DEMO-G4', 4, @e4, @cli, 'Cliente de prueba', 60, 'enviado_whatsapp', 'Pedido de prueba');
SET @o = LAST_INSERT_ID();
INSERT INTO tex_pedido_detalles (id_pedido, id_producto, cantidad, precio_unitario) VALUES (@o, @p4, 2, 30);
INSERT INTO comentarios (user_id, tipo_objetivo, id_objetivo, calificacion, contenido, estado) VALUES (@cli, 'tex_producto', @p4, 4, 'Muy buena atención. (comentario de prueba)', 'publicado');
INSERT INTO pedidos (codigo, id_bloque, id_emprendedor, user_id, nombre_cliente, total, estado, notas_cliente) VALUES ('RSU-DEMO-G5', 5, @e5, @cli, 'Cliente de prueba', 70, 'confirmado', 'Pedido de prueba');
SET @o = LAST_INSERT_ID();
INSERT INTO rec_pedido_detalles (id_pedido, id_experiencia, cantidad, precio_unitario) VALUES (@o, @p5, 2, 35);
INSERT INTO comentarios (user_id, tipo_objetivo, id_objetivo, calificacion, contenido, estado) VALUES (@cli, 'rec_experiencia', @p5, 5, 'Muy buena atención. (comentario de prueba)', 'publicado');

COMMIT;
SET SQL_SAFE_UPDATES = @safe;

-- Verificación: cuántos ítems públicos hay por bloque
SELECT codigo_bloque, COUNT(*) AS items_publicados FROM v_catalogo_portal GROUP BY codigo_bloque ORDER BY codigo_bloque;
