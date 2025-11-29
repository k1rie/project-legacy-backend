import crypto from 'crypto';

/**
 * Genera un link único para compartir apuntes o tareas
 * @returns {string} Link único (32 caracteres hexadecimales)
 */
export const generarLinkUnico = () => {
  return crypto.randomBytes(16).toString('hex');
};

