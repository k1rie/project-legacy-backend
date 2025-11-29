import pool from '../database/connection.js';
import { generarTareaConIA } from '../services/openai.service.js';
import { generarLinkUnico } from '../utils/linkGenerator.js';

// Obtener todas las tareas de una clase
export const getTareasByClase = async (req, res) => {
  try {
    const { claseId } = req.params;
    
    // Verificar que la clase existe
    const [clase] = await pool.query('SELECT * FROM clases WHERE id = ?', [claseId]);
    if (clase.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Clase no encontrada'
      });
    }
    
    const [rows] = await pool.query(
      'SELECT * FROM tareas WHERE clase_id = ? ORDER BY created_at DESC',
      [claseId]
    );
    
    res.status(200).json({
      success: true,
      data: rows,
      clase: clase[0]
    });
  } catch (error) {
    console.error('Error al obtener tareas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener las tareas',
      error: error.message
    });
  }
};

// Obtener una tarea por ID
export const getTareaById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(`
      SELECT 
        t.*,
        c.tema as clase_tema,
        c.nivel as clase_nivel,
        g.nombre as grupo_nombre
      FROM tareas t
      INNER JOIN clases c ON t.clase_id = c.id
      INNER JOIN grupos g ON c.grupo_id = g.id
      WHERE t.id = ?
    `, [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada'
      });
    }
    
    res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Error al obtener tarea:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener la tarea',
      error: error.message
    });
  }
};

// Obtener tarea por link único (público para alumnos)
export const getTareaByLink = async (req, res) => {
  try {
    const { link } = req.params;
    const [rows] = await pool.query(`
      SELECT 
        t.*,
        c.tema as clase_tema,
        c.nivel as clase_nivel,
        g.nombre as grupo_nombre
      FROM tareas t
      INNER JOIN clases c ON t.clase_id = c.id
      INNER JOIN grupos g ON c.grupo_id = g.id
      WHERE t.link_unico = ?
    `, [link]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada'
      });
    }
    
    res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Error al obtener tarea por link:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener la tarea',
      error: error.message
    });
  }
};

// Generar y crear tarea automáticamente usando OpenAI
export const createTareaFromAI = async (req, res) => {
  try {
    const { clase_id, fecha_limite } = req.body;
    
    if (!clase_id) {
      return res.status(400).json({
        success: false,
        message: 'El clase_id es obligatorio'
      });
    }
    
    // Obtener información completa de la clase, grupo y flujos
    const [claseData] = await pool.query(`
      SELECT 
        c.*,
        g.nombre as grupo_nombre,
        g.numero_estudiantes as grupo_numero_estudiantes,
        g.descripcion as grupo_descripcion
      FROM clases c
      INNER JOIN grupos g ON c.grupo_id = g.id
      WHERE c.id = ?
    `, [clase_id]);
    
    if (claseData.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'La clase especificada no existe'
      });
    }
    
    const clase = claseData[0];
    
    // Obtener flujos de la clase
    const [flujos] = await pool.query(
      'SELECT nombre, descripcion FROM flujos WHERE clase_id = ? ORDER BY orden ASC',
      [clase_id]
    );
    
    // Construir contexto para OpenAI
    const contexto = {
      grupoNombre: clase.grupo_nombre,
      grupoNumeroEstudiantes: clase.grupo_numero_estudiantes,
      claseTema: clase.tema,
      claseContexto: clase.contexto,
      claseObjetivos: clase.objetivos,
      claseNivel: clase.nivel,
      flujos: flujos
    };
    
    // Generar tarea usando OpenAI
    let tareaGenerada;
    try {
      tareaGenerada = await generarTareaConIA(contexto);
    } catch (error) {
      console.error('Error al generar tarea con OpenAI:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al generar tarea con IA',
        error: error.message
      });
    }
    
    // Generar link único
    let linkUnico = generarLinkUnico();
    let linkExiste = true;
    let intentos = 0;
    
    // Asegurar que el link sea único
    while (linkExiste && intentos < 10) {
      const [existing] = await pool.query('SELECT id FROM tareas WHERE link_unico = ?', [linkUnico]);
      if (existing.length === 0) {
        linkExiste = false;
      } else {
        linkUnico = generarLinkUnico();
        intentos++;
      }
    }
    
    if (linkExiste) {
      return res.status(500).json({
        success: false,
        message: 'Error al generar link único'
      });
    }
    
    // Crear tarea
    const [result] = await pool.query(
      'INSERT INTO tareas (clase_id, titulo, descripcion, instrucciones, link_unico, fecha_limite) VALUES (?, ?, ?, ?, ?, ?)',
      [
        clase_id,
        tareaGenerada.titulo,
        tareaGenerada.descripcion || null,
        tareaGenerada.instrucciones,
        linkUnico,
        fecha_limite || null
      ]
    );
    
    const [newTarea] = await pool.query(`
      SELECT 
        t.*,
        c.tema as clase_tema,
        g.nombre as grupo_nombre
      FROM tareas t
      INNER JOIN clases c ON t.clase_id = c.id
      INNER JOIN grupos g ON c.grupo_id = g.id
      WHERE t.id = ?
    `, [result.insertId]);
    
    res.status(201).json({
      success: true,
      message: 'Tarea generada y creada exitosamente usando IA',
      data: newTarea[0]
    });
  } catch (error) {
    console.error('Error al crear tarea desde AI:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear la tarea',
      error: error.message
    });
  }
};

// Actualizar una tarea
export const updateTarea = async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, descripcion, instrucciones, fecha_limite } = req.body;
    
    // Verificar que la tarea existe
    const [existingTarea] = await pool.query('SELECT * FROM tareas WHERE id = ?', [id]);
    
    if (existingTarea.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada'
      });
    }
    
    // Construir la query dinámicamente
    const updates = [];
    const values = [];
    
    if (titulo !== undefined) {
      updates.push('titulo = ?');
      values.push(titulo);
    }
    
    if (descripcion !== undefined) {
      updates.push('descripcion = ?');
      values.push(descripcion);
    }
    
    if (instrucciones !== undefined) {
      updates.push('instrucciones = ?');
      values.push(instrucciones);
    }
    
    if (fecha_limite !== undefined) {
      updates.push('fecha_limite = ?');
      values.push(fecha_limite);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No se proporcionaron campos para actualizar'
      });
    }
    
    values.push(id);
    
    await pool.query(
      `UPDATE tareas SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
    
    const [updatedTarea] = await pool.query('SELECT * FROM tareas WHERE id = ?', [id]);
    
    res.status(200).json({
      success: true,
      message: 'Tarea actualizada exitosamente',
      data: updatedTarea[0]
    });
  } catch (error) {
    console.error('Error al actualizar tarea:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar la tarea',
      error: error.message
    });
  }
};

// Eliminar una tarea
export const deleteTarea = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Verificar que la tarea existe
    const [existingTarea] = await pool.query('SELECT * FROM tareas WHERE id = ?', [id]);
    
    if (existingTarea.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada'
      });
    }
    
    await pool.query('DELETE FROM tareas WHERE id = ?', [id]);
    
    res.status(200).json({
      success: true,
      message: 'Tarea eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar tarea:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar la tarea',
      error: error.message
    });
  }
};

