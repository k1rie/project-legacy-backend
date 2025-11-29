-- Script de migración para agregar la tabla flujos
-- Ejecutar este script si ya tienes datos en la base de datos

-- Crear tabla de Flujos
CREATE TABLE IF NOT EXISTS flujos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    clase_id INT NOT NULL,
    nombre VARCHAR(255) NOT NULL,
    descripcion TEXT,
    tiempo_duracion INT NOT NULL COMMENT 'Duración en minutos',
    recursos TEXT COMMENT 'Recursos necesarios para este flujo',
    tips TEXT COMMENT 'Tips o consejos para este flujo',
    orden INT DEFAULT 0 COMMENT 'Orden del flujo en la clase',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (clase_id) REFERENCES clases(id) ON DELETE CASCADE
);

-- Crear índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_flujos_clase ON flujos(clase_id);
CREATE INDEX IF NOT EXISTS idx_flujos_orden ON flujos(clase_id, orden);

