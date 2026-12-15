-- Un número de WhatsApp por grupo. Ejecutar completo en MySQL Workbench.
-- Cambia TODOS los emprendedores de cada bloque (reales y de prueba).
-- Si vuelves a cargar otro script de datos, ejecuta este archivo al final.
-- OJO: borra los números que los admins hayan cambiado desde el panel. Úsalo solo como carga inicial.
USE portal_rsu_uac;
SET @safe = @@SQL_SAFE_UPDATES;
SET SQL_SAFE_UPDATES = 0;

UPDATE emprendedores SET telefono_whatsapp = '984400485' WHERE id_bloque = 1;  -- Grupo 1
UPDATE emprendedores SET telefono_whatsapp = '902808260' WHERE id_bloque = 2;  -- Grupo 2
UPDATE emprendedores SET telefono_whatsapp = '923241777' WHERE id_bloque = 3;  -- Grupo 3
UPDATE emprendedores SET telefono_whatsapp = '957223772' WHERE id_bloque = 4;  -- Grupo 4
UPDATE emprendedores SET telefono_whatsapp = '955250357' WHERE id_bloque = 5;  -- Grupo 5
UPDATE emprendedores SET telefono_whatsapp = '951209709' WHERE id_bloque = 6;  -- Grupo 6

SET SQL_SAFE_UPDATES = @safe;

-- Verificación: debe salir un solo número por bloque
SELECT id_bloque, telefono_whatsapp, COUNT(*) AS emprendedores
FROM emprendedores GROUP BY id_bloque, telefono_whatsapp ORDER BY id_bloque;
