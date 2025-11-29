-- Script de migración para agregar campos de personalización (color e icon) a la tabla grupos
-- Ejecutar este script si ya tienes datos en la base de datos

-- Agregar columna color
ALTER TABLE grupos ADD COLUMN color VARCHAR(7) DEFAULT '#0A66E6' COMMENT 'Color del grupo en formato hexadecimal';

-- Agregar columna icon
ALTER TABLE grupos ADD COLUMN icon VARCHAR(20) DEFAULT 'users' COMMENT 'Icono del grupo';

-- Actualizar grupos existentes con valores por defecto (opcional, ya que tienen DEFAULT)
-- UPDATE grupos SET color = '#0A66E6' WHERE color IS NULL;
-- UPDATE grupos SET icon = 'users' WHERE icon IS NULL;

