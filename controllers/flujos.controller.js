import pool from '../database/connection.js';
import { generarFlujosConIA } from '../services/openai.service.js';

// Obtener todos los flujos de una clase
export const getFlujosByClase = async (req, res) => {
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
      'SELECT * FROM flujos WHERE clase_id = ? ORDER BY orden ASC, created_at ASC',
      [claseId]
    );
    
    res.status(200).json({
      success: true,
      data: rows,
      clase: clase[0]
    });
  } catch (error) {
    console.error('Error al obtener flujos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener los flujos',
      error: error.message
    });
  }
};

// Obtener un flujo por ID
export const getFlujoById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(`
      SELECT 
        f.*,
        c.tema as clase_tema,
        c.nivel as clase_nivel
      FROM flujos f
      INNER JOIN clases c ON f.clase_id = c.id
      WHERE f.id = ?
    `, [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Flujo no encontrado'
      });
    }
    
    res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Error al obtener flujo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener el flujo',
      error: error.message
    });
  }
};

// Crear un nuevo flujo
export const createFlujo = async (req, res) => {
  try {
    const { clase_id, nombre, descripcion, tiempo_duracion, recursos, tips, orden } = req.body;
    
    // Validaciones
    if (!clase_id) {
      return res.status(400).json({
        success: false,
        message: 'El clase_id es obligatorio'
      });
    }
    
    if (!nombre) {
      return res.status(400).json({
        success: false,
        message: 'El nombre es obligatorio'
      });
    }
    
    if (!tiempo_duracion || tiempo_duracion <= 0) {
      return res.status(400).json({
        success: false,
        message: 'El tiempo de duración debe ser un valor válido mayor a 0'
      });
    }
    
    // Verificar que la clase existe
    const [clase] = await pool.query('SELECT * FROM clases WHERE id = ?', [clase_id]);
    if (clase.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'La clase especificada no existe'
      });
    }
    
    // Asegurar que todos los valores sean del tipo correcto
    const nombreValidado = String(nombre || '').substring(0, 255);
    const descripcionValidada = descripcion ? String(descripcion) : null;
    const tiempoDuracionValidado = parseInt(tiempo_duracion) || 10;
    const recursosValidados = recursos ? String(recursos) : null;
    const tipsValidados = tips ? String(tips) : null;
    const ordenValidado = orden !== undefined ? parseInt(orden) : 0;
    
    const [result] = await pool.query(
      'INSERT INTO flujos (clase_id, nombre, descripcion, tiempo_duracion, recursos, tips, orden) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        clase_id,
        nombreValidado,
        descripcionValidada,
        tiempoDuracionValidado,
        recursosValidados,
        tipsValidados,
        ordenValidado
      ]
    );
    
    const [newFlujo] = await pool.query('SELECT * FROM flujos WHERE id = ?', [result.insertId]);
    
    res.status(201).json({
      success: true,
      message: 'Flujo creado exitosamente',
      data: newFlujo[0]
    });
  } catch (error) {
    console.error('Error al crear flujo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear el flujo',
      error: error.message
    });
  }
};

// Generar y crear flujos automáticamente usando OpenAI
export const createFlujosFromAI = async (req, res) => {
  try {
    const { clase_id } = req.body;
    
    // Validaciones
    if (!clase_id) {
      return res.status(400).json({
        success: false,
        message: 'El clase_id es obligatorio'
      });
    }
    
    // Obtener información completa de la clase y el grupo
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
    
    // Verificar si ya existen flujos para esta clase
    const [flujosExistentes] = await pool.query(
      'SELECT COUNT(*) as count FROM flujos WHERE clase_id = ?',
      [clase_id]
    );
    
    if (flujosExistentes[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: 'Esta clase ya tiene flujos. Elimina los flujos existentes antes de generar nuevos.'
      });
    }
    
    // Construir contexto para OpenAI
    const contexto = {
      grupoNombre: clase.grupo_nombre,
      grupoNumeroEstudiantes: clase.grupo_numero_estudiantes,
      grupoDescripcion: clase.grupo_descripcion,
      claseTema: clase.tema,
      claseContexto: clase.contexto,
      claseObjetivos: clase.objetivos,
      claseDuracion: clase.duracion,
      claseNivel: clase.nivel,
      claseRecursos: clase.recursos_necesarios
    };
    
    // Generar flujos usando OpenAI
    let flujosGenerados;
    try {
      flujosGenerados = await generarFlujosConIA(contexto);
    } catch (error) {
      console.error('Error al generar flujos con OpenAI:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al generar flujos con IA',
        error: error.message
      });
    }
    
    if (!flujosGenerados || flujosGenerados.length === 0) {
      return res.status(500).json({
        success: false,
        message: 'No se pudieron generar flujos. Por favor, intenta nuevamente.'
      });
    }
    
    // Validar flujos generados
    for (let i = 0; i < flujosGenerados.length; i++) {
      const flujo = flujosGenerados[i];
      if (!flujo.nombre) {
        return res.status(500).json({
          success: false,
          message: `El flujo generado en la posición ${i + 1} no tiene nombre`
        });
      }
      if (!flujo.tiempo_duracion || flujo.tiempo_duracion <= 0) {
        return res.status(500).json({
          success: false,
          message: `El flujo generado en la posición ${i + 1} no tiene un tiempo de duración válido`
        });
      }
    }
    
    // Crear todos los flujos en una transacción
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    
    try {
      const createdFlujos = [];
      
      for (let i = 0; i < flujosGenerados.length; i++) {
        const flujo = flujosGenerados[i];
        
        // Asegurar que todos los valores sean del tipo correcto y manejar strings largos
        const nombre = String(flujo.nombre || '').substring(0, 255);
        const descripcion = flujo.descripcion ? String(flujo.descripcion) : null;
        const tiempoDuracion = parseInt(flujo.tiempo_duracion) || 10;
        const recursos = flujo.recursos ? String(flujo.recursos) : null;
        const tips = flujo.tips ? String(flujo.tips) : null;
        const orden = flujo.orden !== undefined ? parseInt(flujo.orden) : i;
        
        const [result] = await connection.query(
          'INSERT INTO flujos (clase_id, nombre, descripcion, tiempo_duracion, recursos, tips, orden) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [
            clase_id,
            nombre,
            descripcion,
            tiempoDuracion,
            recursos,
            tips,
            orden
          ]
        );
        
        const [newFlujo] = await connection.query('SELECT * FROM flujos WHERE id = ?', [result.insertId]);
        createdFlujos.push(newFlujo[0]);
      }
      
      await connection.commit();
      
      res.status(201).json({
        success: true,
        message: `${createdFlujos.length} flujo(s) generado(s) y creado(s) exitosamente usando IA`,
        data: createdFlujos,
        clase: {
          id: clase.id,
          tema: clase.tema,
          duracion: clase.duracion
        }
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error al crear flujos desde AI:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear los flujos',
      error: error.message
    });
  }
};

// Actualizar un flujo
export const updateFlujo = async (req, res) => {
  try {
    const { id } = req.params;
    const { clase_id, nombre, descripcion, tiempo_duracion, recursos, tips, orden } = req.body;
    
    // Verificar que el flujo existe
    const [existingFlujo] = await pool.query('SELECT * FROM flujos WHERE id = ?', [id]);
    
    if (existingFlujo.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Flujo no encontrado'
      });
    }
    
    // Validaciones
    if (tiempo_duracion !== undefined && tiempo_duracion <= 0) {
      return res.status(400).json({
        success: false,
        message: 'El tiempo de duración debe ser un valor válido mayor a 0'
      });
    }
    
    // Si se proporciona clase_id, verificar que existe
    if (clase_id !== undefined) {
      const [clase] = await pool.query('SELECT * FROM clases WHERE id = ?', [clase_id]);
      if (clase.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'La clase especificada no existe'
        });
      }
    }
    
    // Construir la query dinámicamente solo con los campos proporcionados
    const updates = [];
    const values = [];
    
    if (clase_id !== undefined) {
      updates.push('clase_id = ?');
      values.push(clase_id);
    }
    
    if (nombre !== undefined) {
      updates.push('nombre = ?');
      values.push(nombre);
    }
    
    if (descripcion !== undefined) {
      updates.push('descripcion = ?');
      values.push(descripcion);
    }
    
    if (tiempo_duracion !== undefined) {
      updates.push('tiempo_duracion = ?');
      values.push(tiempo_duracion);
    }
    
    if (recursos !== undefined) {
      updates.push('recursos = ?');
      values.push(recursos);
    }
    
    if (tips !== undefined) {
      updates.push('tips = ?');
      values.push(tips);
    }
    
    if (orden !== undefined) {
      updates.push('orden = ?');
      values.push(orden);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No se proporcionaron campos para actualizar'
      });
    }
    
    values.push(id);
    
    await pool.query(
      `UPDATE flujos SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
    
    const [updatedFlujo] = await pool.query('SELECT * FROM flujos WHERE id = ?', [id]);
    
    res.status(200).json({
      success: true,
      message: 'Flujo actualizado exitosamente',
      data: updatedFlujo[0]
    });
  } catch (error) {
    console.error('Error al actualizar flujo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar el flujo',
      error: error.message
    });
  }
};

// Eliminar un flujo
export const deleteFlujo = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Verificar que el flujo existe
    const [existingFlujo] = await pool.query('SELECT * FROM flujos WHERE id = ?', [id]);
    
    if (existingFlujo.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Flujo no encontrado'
      });
    }
    
    await pool.query('DELETE FROM flujos WHERE id = ?', [id]);
    
    res.status(200).json({
      success: true,
      message: 'Flujo eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar flujo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar el flujo',
      error: error.message
    });
  }
};

