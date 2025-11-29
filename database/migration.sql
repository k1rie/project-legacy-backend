-- Script de migración para agregar grupo_id a la tabla clases
-- Ejecutar este script si ya tienes datos en la base de datos

-- Paso 1: Eliminar la tabla grupo_clase si existe (ya no es necesaria)
DROP TABLE IF EXISTS grupo_clase;

-- Paso 2: Agregar la columna grupo_id a la tabla clases
-- NOTA: Si ya tienes clases, necesitarás asignarles un grupo_id válido antes de ejecutar esto
-- O puedes hacerlo en dos pasos:
--   1. Agregar la columna como nullable primero
--   2. Actualizar las clases existentes con un grupo_id
--   3. Hacer la columna NOT NULL

-- Opción A: Si NO tienes datos en la tabla clases, ejecuta esto:
ALTER TABLE clases ADD COLUMN grupo_id INT NOT NULL AFTER id;
ALTER TABLE clases ADD FOREIGN KEY (grupo_id) REFERENCES grupos(id) ON DELETE CASCADE;
CREATE INDEX idx_clases_grupo ON clases(grupo_id);

-- Opción B: Si YA tienes datos en la tabla clases, ejecuta esto paso a paso:
-- 1. Agregar columna como nullable
-- ALTER TABLE clases ADD COLUMN grupo_id INT NULL AFTER id;
-- 
-- 2. Asignar un grupo_id a las clases existentes (ajusta el ID según tu caso)
-- UPDATE clases SET grupo_id = 1 WHERE grupo_id IS NULL;
-- 
-- 3. Hacer la columna NOT NULL
-- ALTER TABLE clases MODIFY COLUMN grupo_id INT NOT NULL;
-- 
-- 4. Agregar la foreign key
-- ALTER TABLE clases ADD FOREIGN KEY (grupo_id) REFERENCES grupos(id) ON DELETE CASCADE;
-- 
-- 5. Crear índice
-- CREATE INDEX idx_clases_grupo ON clases(grupo_id);

-- Paso 3: Eliminar índices antiguos si existen
DROP INDEX IF EXISTS idx_grupo_clase_grupo ON grupo_clase;
DROP INDEX IF EXISTS idx_grupo_clase_clase ON grupo_clase;

