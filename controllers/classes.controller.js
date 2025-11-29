import pool from '../database/connection.js';

// Obtener todas las clases
export const getAllClasses = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        c.*,
        g.nombre as grupo_nombre,
        g.numero_estudiantes as grupo_numero_estudiantes
      FROM clases c
      INNER JOIN grupos g ON c.grupo_id = g.id
      ORDER BY c.created_at DESC
    `);
    res.status(200).json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Error al obtener clases:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener las clases',
      error: error.message
    });
  }
};

// Obtener una clase por ID
export const getClassById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(`
      SELECT 
        c.*,
        g.nombre as grupo_nombre,
        g.numero_estudiantes as grupo_numero_estudiantes,
        g.descripcion as grupo_descripcion
      FROM clases c
      INNER JOIN grupos g ON c.grupo_id = g.id
      WHERE c.id = ?
    `, [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Clase no encontrada'
      });
    }
    
    res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Error al obtener clase:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener la clase',
      error: error.message
    });
  }
};

// Crear una nueva clase
export const createClass = async (req, res) => {
  try {
    const { grupo_id, tema, contexto, objetivos, duracion, nivel, recursos_necesarios } = req.body;
    
    // Validaciones
    if (!grupo_id) {
      return res.status(400).json({
        success: false,
        message: 'El grupo_id es obligatorio'
      });
    }
    
    if (!tema) {
      return res.status(400).json({
        success: false,
        message: 'El tema es obligatorio'
      });
    }
    
    if (!duracion || duracion <= 0) {
      return res.status(400).json({
        success: false,
        message: 'La duración debe ser un valor válido mayor a 0'
      });
    }
    
    if (!nivel) {
      return res.status(400).json({
        success: false,
        message: 'El nivel es obligatorio'
      });
    }
    
    // Verificar que el grupo existe
    const [grupo] = await pool.query('SELECT * FROM grupos WHERE id = ?', [grupo_id]);
    if (grupo.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'El grupo especificado no existe'
      });
    }
    
    const [result] = await pool.query(
      'INSERT INTO clases (grupo_id, tema, contexto, objetivos, duracion, nivel, recursos_necesarios) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [grupo_id, tema, contexto || null, objetivos || null, duracion, nivel, recursos_necesarios || null]
    );
    
    const [newClass] = await pool.query(`
      SELECT 
        c.*,
        g.nombre as grupo_nombre,
        g.numero_estudiantes as grupo_numero_estudiantes
      FROM clases c
      INNER JOIN grupos g ON c.grupo_id = g.id
      WHERE c.id = ?
    `, [result.insertId]);
    
    res.status(201).json({
      success: true,
      message: 'Clase creada exitosamente',
      data: newClass[0]
    });
  } catch (error) {
    console.error('Error al crear clase:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear la clase',
      error: error.message
    });
  }
};

// Actualizar una clase
export const updateClass = async (req, res) => {
  try {
    const { id } = req.params;
    const { grupo_id, tema, contexto, objetivos, duracion, nivel, recursos_necesarios } = req.body;
    
    // Verificar que la clase existe
    const [existingClass] = await pool.query('SELECT * FROM clases WHERE id = ?', [id]);
    
    if (existingClass.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Clase no encontrada'
      });
    }
    
    // Validaciones
    if (duracion !== undefined && duracion <= 0) {
      return res.status(400).json({
        success: false,
        message: 'La duración debe ser un valor válido mayor a 0'
      });
    }
    
    // Si se proporciona grupo_id, verificar que existe
    if (grupo_id !== undefined) {
      const [grupo] = await pool.query('SELECT * FROM grupos WHERE id = ?', [grupo_id]);
      if (grupo.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'El grupo especificado no existe'
        });
      }
    }
    
    // Construir la query dinámicamente solo con los campos proporcionados
    const updates = [];
    const values = [];
    
    if (grupo_id !== undefined) {
      updates.push('grupo_id = ?');
      values.push(grupo_id);
    }
    
    if (tema !== undefined) {
      updates.push('tema = ?');
      values.push(tema);
    }
    
    if (contexto !== undefined) {
      updates.push('contexto = ?');
      values.push(contexto);
    }
    
    if (objetivos !== undefined) {
      updates.push('objetivos = ?');
      values.push(objetivos);
    }
    
    if (duracion !== undefined) {
      updates.push('duracion = ?');
      values.push(duracion);
    }
    
    if (nivel !== undefined) {
      updates.push('nivel = ?');
      values.push(nivel);
    }
    
    if (recursos_necesarios !== undefined) {
      updates.push('recursos_necesarios = ?');
      values.push(recursos_necesarios);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No se proporcionaron campos para actualizar'
      });
    }
    
    values.push(id);
    
    await pool.query(
      `UPDATE clases SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
    
    const [updatedClass] = await pool.query(`
      SELECT 
        c.*,
        g.nombre as grupo_nombre,
        g.numero_estudiantes as grupo_numero_estudiantes
      FROM clases c
      INNER JOIN grupos g ON c.grupo_id = g.id
      WHERE c.id = ?
    `, [id]);
    
    res.status(200).json({
      success: true,
      message: 'Clase actualizada exitosamente',
      data: updatedClass[0]
    });
  } catch (error) {
    console.error('Error al actualizar clase:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar la clase',
      error: error.message
    });
  }
};

// Eliminar una clase
export const deleteClass = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Verificar que la clase existe
    const [existingClass] = await pool.query('SELECT * FROM clases WHERE id = ?', [id]);
    
    if (existingClass.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Clase no encontrada'
      });
    }
    
    await pool.query('DELETE FROM clases WHERE id = ?', [id]);
    
    res.status(200).json({
      success: true,
      message: 'Clase eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar clase:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar la clase',
      error: error.message
    });
  }
};

// Obtener todas las clases de un grupo específico
export const getClassesByGroup = async (req, res) => {
  try {
    const { grupoId } = req.params;
    
    // Verificar que el grupo existe
    const [grupo] = await pool.query('SELECT * FROM grupos WHERE id = ?', [grupoId]);
    if (grupo.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Grupo no encontrado'
      });
    }
    
    const [rows] = await pool.query(`
      SELECT 
        c.*,
        g.nombre as grupo_nombre,
        g.numero_estudiantes as grupo_numero_estudiantes
      FROM clases c
      INNER JOIN grupos g ON c.grupo_id = g.id
      WHERE c.grupo_id = ?
      ORDER BY c.created_at DESC
    `, [grupoId]);
    
    res.status(200).json({
      success: true,
      data: rows,
      grupo: grupo[0]
    });
  } catch (error) {
    console.error('Error al obtener clases del grupo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener las clases del grupo',
      error: error.message
    });
  }
};