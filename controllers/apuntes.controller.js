import pool from '../database/connection.js';
import { generarApunteConIA } from '../services/openai.service.js';
import { generarLinkUnico } from '../utils/linkGenerator.js';

// Obtener todos los apuntes de una clase
export const getApuntesByClase = async (req, res) => {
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
      'SELECT * FROM apuntes WHERE clase_id = ? ORDER BY created_at DESC',
      [claseId]
    );
    
    res.status(200).json({
      success: true,
      data: rows,
      clase: clase[0]
    });
  } catch (error) {
    console.error('Error al obtener apuntes:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener los apuntes',
      error: error.message
    });
  }
};

// Obtener un apunte por ID
export const getApunteById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(`
      SELECT 
        a.*,
        c.tema as clase_tema,
        c.nivel as clase_nivel,
        g.nombre as grupo_nombre
      FROM apuntes a
      INNER JOIN clases c ON a.clase_id = c.id
      INNER JOIN grupos g ON c.grupo_id = g.id
      WHERE a.id = ?
    `, [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Apunte no encontrado'
      });
    }
    
    res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Error al obtener apunte:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener el apunte',
      error: error.message
    });
  }
};

// Obtener apunte por link único (público para alumnos)
export const getApunteByLink = async (req, res) => {
  try {
    const { link } = req.params;
    const [rows] = await pool.query(`
      SELECT 
        a.*,
        c.tema as clase_tema,
        c.nivel as clase_nivel,
        g.nombre as grupo_nombre
      FROM apuntes a
      INNER JOIN clases c ON a.clase_id = c.id
      INNER JOIN grupos g ON c.grupo_id = g.id
      WHERE a.link_unico = ?
    `, [link]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Apunte no encontrado'
      });
    }
    
    res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Error al obtener apunte por link:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener el apunte',
      error: error.message
    });
  }
};

// Generar y crear apunte automáticamente usando OpenAI
export const createApunteFromAI = async (req, res) => {
  try {
    const { clase_id } = req.body;
    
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
    
    // Generar apunte usando OpenAI
    let apunteGenerado;
    try {
      apunteGenerado = await generarApunteConIA(contexto);
    } catch (error) {
      console.error('Error al generar apunte con OpenAI:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al generar apunte con IA',
        error: error.message
      });
    }
    
    // Generar link único
    let linkUnico = generarLinkUnico();
    let linkExiste = true;
    let intentos = 0;
    
    // Asegurar que el link sea único
    while (linkExiste && intentos < 10) {
      const [existing] = await pool.query('SELECT id FROM apuntes WHERE link_unico = ?', [linkUnico]);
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
    
    // Crear apunte
    const [result] = await pool.query(
      'INSERT INTO apuntes (clase_id, titulo, contenido, link_unico) VALUES (?, ?, ?, ?)',
      [clase_id, apunteGenerado.titulo, apunteGenerado.contenido, linkUnico]
    );
    
    const [newApunte] = await pool.query(`
      SELECT 
        a.*,
        c.tema as clase_tema,
        g.nombre as grupo_nombre
      FROM apuntes a
      INNER JOIN clases c ON a.clase_id = c.id
      INNER JOIN grupos g ON c.grupo_id = g.id
      WHERE a.id = ?
    `, [result.insertId]);
    
    res.status(201).json({
      success: true,
      message: 'Apunte generado y creado exitosamente usando IA',
      data: newApunte[0]
    });
  } catch (error) {
    console.error('Error al crear apunte desde AI:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear el apunte',
      error: error.message
    });
  }
};

// Actualizar un apunte
export const updateApunte = async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, contenido } = req.body;
    
    // Verificar que el apunte existe
    const [existingApunte] = await pool.query('SELECT * FROM apuntes WHERE id = ?', [id]);
    
    if (existingApunte.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Apunte no encontrado'
      });
    }
    
    // Construir la query dinámicamente
    const updates = [];
    const values = [];
    
    if (titulo !== undefined) {
      updates.push('titulo = ?');
      values.push(titulo);
    }
    
    if (contenido !== undefined) {
      updates.push('contenido = ?');
      values.push(contenido);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No se proporcionaron campos para actualizar'
      });
    }
    
    values.push(id);
    
    await pool.query(
      `UPDATE apuntes SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
    
    const [updatedApunte] = await pool.query('SELECT * FROM apuntes WHERE id = ?', [id]);
    
    res.status(200).json({
      success: true,
      message: 'Apunte actualizado exitosamente',
      data: updatedApunte[0]
    });
  } catch (error) {
    console.error('Error al actualizar apunte:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar el apunte',
      error: error.message
    });
  }
};

// Eliminar un apunte
export const deleteApunte = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Verificar que el apunte existe
    const [existingApunte] = await pool.query('SELECT * FROM apuntes WHERE id = ?', [id]);
    
    if (existingApunte.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Apunte no encontrado'
      });
    }
    
    await pool.query('DELETE FROM apuntes WHERE id = ?', [id]);
    
    res.status(200).json({
      success: true,
      message: 'Apunte eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar apunte:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar el apunte',
      error: error.message
    });
  }
};

