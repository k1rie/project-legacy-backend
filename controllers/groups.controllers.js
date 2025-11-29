import pool from '../database/connection.js';

// Obtener todos los grupos
export const getAllGroups = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM grupos ORDER BY created_at DESC');
    res.status(200).json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Error al obtener grupos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener los grupos',
      error: error.message
    });
  }
};

// Obtener un grupo por ID
export const getGroupById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM grupos WHERE id = ?', [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Grupo no encontrado'
      });
    }
    
    res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Error al obtener grupo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener el grupo',
      error: error.message
    });
  }
};

// Validar color hexadecimal
const validarColor = (color) => {
  if (!color) return '#0A66E6'; // Valor por defecto
  
  const coloresValidos = ['#0A66E6', '#13ADD0', '#6965DB', '#EE46BC', '#FF6B6B', '#FFA94D'];
  
  // Si el color está en la lista de válidos, retornarlo
  if (coloresValidos.includes(color)) {
    return color;
  }
  
  // Si es un código hexadecimal válido (formato #RRGGBB), aceptarlo
  if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
    return color;
  }
  
  // Si no es válido, retornar el valor por defecto
  return '#0A66E6';
};

// Validar icon
const validarIcon = (icon) => {
  if (!icon) return 'users'; // Valor por defecto
  
  const iconosValidos = ['users', 'book', 'graduation', 'users-round', 'school'];
  
  if (iconosValidos.includes(icon)) {
    return icon;
  }
  
  // Si no es válido, retornar el valor por defecto
  return 'users';
};

// Crear un nuevo grupo
export const createGroup = async (req, res) => {
  try {
    const { nombre, numero_estudiantes, descripcion, color, icon } = req.body;
    
    // Validaciones
    if (!nombre) {
      return res.status(400).json({
        success: false,
        message: 'El nombre es obligatorio'
      });
    }
    
    if (numero_estudiantes === undefined || numero_estudiantes < 0) {
      return res.status(400).json({
        success: false,
        message: 'El número de estudiantes debe ser un valor válido (>= 0)'
      });
    }
    
    // Validar y normalizar color e icon
    const colorValidado = validarColor(color);
    const iconValidado = validarIcon(icon);
    
    const [result] = await pool.query(
      'INSERT INTO grupos (nombre, numero_estudiantes, descripcion, color, icon) VALUES (?, ?, ?, ?, ?)',
      [nombre, numero_estudiantes || 0, descripcion || null, colorValidado, iconValidado]
    );
    
    const [newGroup] = await pool.query('SELECT * FROM grupos WHERE id = ?', [result.insertId]);
    
    res.status(201).json({
      success: true,
      message: 'Grupo creado exitosamente',
      data: newGroup[0]
    });
  } catch (error) {
    console.error('Error al crear grupo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear el grupo',
      error: error.message
    });
  }
};

// Actualizar un grupo
export const updateGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, numero_estudiantes, descripcion, color, icon } = req.body;
    
    // Verificar que el grupo existe
    const [existingGroup] = await pool.query('SELECT * FROM grupos WHERE id = ?', [id]);
    
    if (existingGroup.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Grupo no encontrado'
      });
    }
    
    // Validaciones
    if (numero_estudiantes !== undefined && numero_estudiantes < 0) {
      return res.status(400).json({
        success: false,
        message: 'El número de estudiantes debe ser un valor válido (>= 0)'
      });
    }
    
    // Construir la query dinámicamente solo con los campos proporcionados
    const updates = [];
    const values = [];
    
    if (nombre !== undefined) {
      updates.push('nombre = ?');
      values.push(nombre);
    }
    
    if (numero_estudiantes !== undefined) {
      updates.push('numero_estudiantes = ?');
      values.push(numero_estudiantes);
    }
    
    if (descripcion !== undefined) {
      updates.push('descripcion = ?');
      values.push(descripcion);
    }
    
    if (color !== undefined) {
      updates.push('color = ?');
      values.push(validarColor(color));
    }
    
    if (icon !== undefined) {
      updates.push('icon = ?');
      values.push(validarIcon(icon));
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No se proporcionaron campos para actualizar'
      });
    }
    
    values.push(id);
    
    await pool.query(
      `UPDATE grupos SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
    
    const [updatedGroup] = await pool.query('SELECT * FROM grupos WHERE id = ?', [id]);
    
    res.status(200).json({
      success: true,
      message: 'Grupo actualizado exitosamente',
      data: updatedGroup[0]
    });
  } catch (error) {
    console.error('Error al actualizar grupo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar el grupo',
      error: error.message
    });
  }
};

// Eliminar un grupo
export const deleteGroup = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Verificar que el grupo existe
    const [existingGroup] = await pool.query('SELECT * FROM grupos WHERE id = ?', [id]);
    
    if (existingGroup.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Grupo no encontrado'
      });
    }
    
    await pool.query('DELETE FROM grupos WHERE id = ?', [id]);
    
    res.status(200).json({
      success: true,
      message: 'Grupo eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar grupo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar el grupo',
      error: error.message
    });
  }
};