-- Tabla de Grupos
CREATE TABLE grupos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(255) NOT NULL,
    numero_estudiantes INT NOT NULL DEFAULT 0,
    descripcion TEXT,
    color VARCHAR(7) DEFAULT '#0A66E6' COMMENT 'Color del grupo en formato hexadecimal',
    icon VARCHAR(20) DEFAULT 'users' COMMENT 'Icono del grupo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de Clases
CREATE TABLE clases (
    id INT PRIMARY KEY AUTO_INCREMENT,
    grupo_id INT NOT NULL,
    tema VARCHAR(255) NOT NULL,
    contexto TEXT,
    objetivos TEXT,
    duracion INT NOT NULL COMMENT 'Duración en minutos',
    nivel VARCHAR(50) NOT NULL COMMENT 'Ej: Principiante, Intermedio, Avanzado',
    recursos_necesarios TEXT COMMENT 'Lista de recursos necesarios para la clase',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (grupo_id) REFERENCES grupos(id) ON DELETE CASCADE
);

-- Tabla de Flujos
CREATE TABLE flujos (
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

-- Tabla de Apuntes
CREATE TABLE apuntes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    clase_id INT NOT NULL,
    titulo VARCHAR(255) NOT NULL,
    contenido TEXT NOT NULL COMMENT 'Contenido del apunte generado por IA',
    link_unico VARCHAR(100) UNIQUE NOT NULL COMMENT 'Link único para compartir con alumnos',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (clase_id) REFERENCES clases(id) ON DELETE CASCADE
);

-- Tabla de Tareas
CREATE TABLE tareas (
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

-- Índices para mejorar el rendimiento
CREATE INDEX idx_grupos_nombre ON grupos(nombre);
CREATE INDEX idx_clases_tema ON clases(tema);
CREATE INDEX idx_clases_nivel ON clases(nivel);
CREATE INDEX idx_clases_grupo ON clases(grupo_id);
CREATE INDEX idx_flujos_clase ON flujos(clase_id);
CREATE INDEX idx_flujos_orden ON flujos(clase_id, orden);
CREATE INDEX idx_apuntes_clase ON apuntes(clase_id);
CREATE INDEX idx_apuntes_link ON apuntes(link_unico);
CREATE INDEX idx_tareas_clase ON tareas(clase_id);
CREATE INDEX idx_tareas_link ON tareas(link_unico);

