-- Script de migración para agregar tablas de apuntes y tareas
-- Ejecutar este script si ya tienes datos en la base de datos

-- Crear tabla de Apuntes
CREATE TABLE IF NOT EXISTS apuntes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    clase_id INT NOT NULL,
    titulo VARCHAR(255) NOT NULL,
    contenido TEXT NOT NULL COMMENT 'Contenido del apunte generado por IA',
    link_unico VARCHAR(100) UNIQUE NOT NULL COMMENT 'Link único para compartir con alumnos',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (clase_id) REFERENCES clases(id) ON DELETE CASCADE
);

-- Crear tabla de Tareas
CREATE TABLE IF NOT EXISTS tareas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    clase_id INT NOT NULL,
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT COMMENT 'Descripción de la tarea',
    instrucciones TEXT NOT NULL COMMENT 'Instrucciones detalladas generadas por IA',
    link_unico VARCHAR(100) UNIQUE NOT NULL COMMENT 'Link único para compartir con alumnos',
    fecha_limite DATETIME COMMENT 'Fecha límite para entregar la tarea',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (clase_id) REFERENCES clases(id) ON DELETE CASCADE
);

-- Crear índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_apuntes_clase ON apuntes(clase_id);
CREATE INDEX IF NOT EXISTS idx_apuntes_link ON apuntes(link_unico);
CREATE INDEX IF NOT EXISTS idx_tareas_clase ON tareas(clase_id);
CREATE INDEX IF NOT EXISTS idx_tareas_link ON tareas(link_unico);

