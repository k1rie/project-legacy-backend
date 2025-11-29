import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Genera flujos de clase usando OpenAI basándose en el contexto del grupo y la clase
 * @param {Object} contexto - Contexto completo de la clase y grupo
 * @param {string} contexto.grupoNombre - Nombre del grupo
 * @param {number} contexto.grupoNumeroEstudiantes - Número de estudiantes
 * @param {string} contexto.grupoDescripcion - Descripción del grupo
 * @param {string} contexto.claseTema - Tema de la clase
 * @param {string} contexto.claseContexto - Contexto de la clase
 * @param {string} contexto.claseObjetivos - Objetivos de la clase
 * @param {number} contexto.claseDuracion - Duración total de la clase en minutos
 * @param {string} contexto.claseNivel - Nivel de la clase
 * @param {string} contexto.claseRecursos - Recursos necesarios para la clase
 * @returns {Promise<Array>} Array de flujos generados
 */
export const generarFlujosConIA = async (contexto) => {
  try {
    const prompt = construirPrompt(contexto);
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "Eres un experto en diseño instruccional y pedagogía. Tu tarea es crear GUÍAS LITERALES Y COMPLETAS para profesores. Cada flujo debe ser un GUION DETALLADO que el profesor pueda seguir palabra por palabra. Debes incluir EXACTAMENTE qué decir, qué hacer en cada momento, cómo moverse, qué escribir en la pizarra, qué preguntas hacer, cómo responder a los estudiantes, qué materiales usar y cuándo usarlos. El objetivo es que el profesor tenga TODO lo necesario en la app para dar la clase sin necesidad de preparación adicional. Cada descripción debe ser tan detallada que un profesor nuevo pueda dar la clase perfectamente solo siguiendo las instrucciones."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      response_format: { type: "json_object" }
    });

    const respuesta = JSON.parse(completion.choices[0].message.content);
    
    // Validar y formatear la respuesta
    if (!respuesta.flujos || !Array.isArray(respuesta.flujos)) {
      throw new Error('La respuesta de OpenAI no contiene un array de flujos válido');
    }

    const flujosFormateados = respuesta.flujos.map((flujo, index) => {
      // Normalizar tips: si es un array, unirlo; si es string, usarlo tal cual
      let tipsNormalizado = '';
      if (Array.isArray(flujo.tips)) {
        tipsNormalizado = flujo.tips.join('\n');
      } else if (typeof flujo.tips === 'string') {
        tipsNormalizado = flujo.tips;
      }

      // Normalizar recursos de la misma manera
      let recursosNormalizado = '';
      if (Array.isArray(flujo.recursos)) {
        recursosNormalizado = flujo.recursos.join(', ');
      } else if (typeof flujo.recursos === 'string') {
        recursosNormalizado = flujo.recursos;
      }

      return {
        nombre: flujo.nombre || `Flujo ${index + 1}`,
        descripcion: flujo.descripcion || '',
        tiempo_duracion: flujo.tiempo_duracion || 10,
        recursos: recursosNormalizado,
        tips: tipsNormalizado,
        orden: flujo.orden !== undefined ? flujo.orden : index
      };
    });

    // Validar y ajustar la suma de tiempos para que coincida exactamente con la duración total
    const sumaTiempos = flujosFormateados.reduce((sum, flujo) => sum + flujo.tiempo_duracion, 0);
    const diferencia = contexto.claseDuracion - sumaTiempos;

    if (Math.abs(diferencia) > 0 && flujosFormateados.length > 0) {
      // Ajustar el último flujo (o el más largo si hay diferencia significativa) para que la suma sea exacta
      const indiceAjuste = diferencia > 0 
        ? flujosFormateados.findIndex(f => f.tiempo_duracion === Math.max(...flujosFormateados.map(f => f.tiempo_duracion)))
        : flujosFormateados.length - 1;
      
      if (indiceAjuste >= 0) {
        flujosFormateados[indiceAjuste].tiempo_duracion += diferencia;
        // Asegurar que no sea negativo
        if (flujosFormateados[indiceAjuste].tiempo_duracion < 1) {
          flujosFormateados[indiceAjuste].tiempo_duracion = 1;
        }
      }
    }

    return flujosFormateados;
  } catch (error) {
    console.error('Error al generar flujos con OpenAI:', error);
    throw new Error(`Error al generar flujos con IA: ${error.message}`);
  }
};

/**
 * Genera apuntes usando OpenAI basándose en el contexto de la clase
 * @param {Object} contexto - Contexto completo de la clase y grupo
 * @returns {Promise<Object>} Objeto con titulo y contenido del apunte
 */
export const generarApunteConIA = async (contexto) => {
  try {
    const prompt = construirPromptApunte(contexto);
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "Eres un experto en educación y creación de material didáctico para ESTUDIANTES. Tu tarea es crear apuntes claros, estructurados y completos que los ESTUDIANTES puedan usar para estudiar y repasar. Los apuntes deben estar escritos directamente para estudiantes, con lenguaje claro, ejemplos prácticos, y explicaciones que les ayuden a comprender y recordar el contenido. Deben ser fáciles de entender, bien organizados y cubrir todos los conceptos importantes de la clase desde la perspectiva del estudiante."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      response_format: { type: "json_object" }
    });

    const respuesta = JSON.parse(completion.choices[0].message.content);
    
    if (!respuesta.titulo || !respuesta.contenido) {
      throw new Error('La respuesta de OpenAI no contiene título o contenido válido');
    }

    return {
      titulo: respuesta.titulo,
      contenido: respuesta.contenido
    };
  } catch (error) {
    console.error('Error al generar apunte con OpenAI:', error);
    throw new Error(`Error al generar apunte con IA: ${error.message}`);
  }
};

/**
 * Genera tareas usando OpenAI basándose en el contexto de la clase
 * @param {Object} contexto - Contexto completo de la clase y grupo
 * @returns {Promise<Object>} Objeto con titulo, descripcion e instrucciones de la tarea
 */
export const generarTareaConIA = async (contexto) => {
  try {
    const prompt = construirPromptTarea(contexto);
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "Eres un experto en educación y creación de tareas y ejercicios para ESTUDIANTES. Tu tarea es crear tareas claras, desafiantes pero alcanzables, y bien estructuradas que los ESTUDIANTES puedan realizar. Las instrucciones deben estar escritas directamente para estudiantes, con lenguaje claro y directo, explicando qué deben hacer, cómo hacerlo, y qué se espera de ellos. Las tareas deben ser relevantes al contenido de la clase y apropiadas para el nivel de los estudiantes."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      response_format: { type: "json_object" }
    });

    const respuesta = JSON.parse(completion.choices[0].message.content);
    
    if (!respuesta.titulo || !respuesta.instrucciones) {
      throw new Error('La respuesta de OpenAI no contiene título o instrucciones válidas');
    }

    return {
      titulo: respuesta.titulo,
      descripcion: respuesta.descripcion || '',
      instrucciones: respuesta.instrucciones
    };
  } catch (error) {
    console.error('Error al generar tarea con OpenAI:', error);
    throw new Error(`Error al generar tarea con IA: ${error.message}`);
  }
};

/**
 * Construye el prompt para OpenAI basándose en el contexto completo
 */
const construirPrompt = (contexto) => {
  const {
    grupoNombre,
    grupoNumeroEstudiantes,
    grupoDescripcion,
    claseTema,
    claseContexto,
    claseObjetivos,
    claseDuracion,
    claseNivel,
    claseRecursos
  } = contexto;

  // Calcular número sugerido de flujos basado en duración y número de estudiantes
  const calcularNumeroFlujos = (duracion, numEstudiantes) => {
    if (duracion <= 30) return 3;
    if (duracion <= 60) return 4;
    if (duracion <= 90) return 5;
    if (duracion <= 120) return 6;
    if (numEstudiantes > 20) {
      // Grupos grandes necesitan más flujos para mantener la atención
      return Math.min(8, Math.floor(duracion / 15));
    }
    return Math.min(7, Math.floor(duracion / 20));
  };

  const numeroFlujosSugerido = calcularNumeroFlujos(claseDuracion, grupoNumeroEstudiantes);
  const tiempoPromedioPorFlujo = Math.floor(claseDuracion / numeroFlujosSugerido);

  return `Eres un experto en diseño instruccional y pedagogía. Tu tarea es crear un plan de clase detallado dividido en flujos secuenciales.

**CONTEXTO COMPLETO DEL GRUPO:**
- Nombre del grupo: ${grupoNombre}
- Número de estudiantes: ${grupoNumeroEstudiantes} estudiantes
- Descripción del grupo: ${grupoDescripcion || 'No especificada'}

**CONTEXTO COMPLETO DE LA CLASE:**
- Tema principal: ${claseTema}
- Contexto de la clase: ${claseContexto || 'No especificado'}
- Objetivos de aprendizaje: ${claseObjetivos || 'No especificados'}
- Duración total de la clase: ${claseDuracion} minutos
- Nivel de los estudiantes: ${claseNivel}
- Recursos disponibles: ${claseRecursos || 'No especificados'}

**INSTRUCCIONES CRÍTICAS PARA GENERAR LOS FLUJOS:**

1. **NÚMERO DE FLUJOS:**
   - Considera que hay ${grupoNumeroEstudiantes} estudiantes
   - Para grupos grandes (más de 20 estudiantes), crea más flujos (6-8) para mantener la atención y permitir diferentes actividades
   - Para grupos pequeños (menos de 10 estudiantes), puedes crear menos flujos (3-5) con más tiempo de interacción
   - Genera aproximadamente ${numeroFlujosSugerido} flujos (puede variar según el contexto)
   - Cada flujo debe tener una duración promedio de ${tiempoPromedioPorFlujo} minutos aproximadamente

2. **DISTRIBUCIÓN DEL TIEMPO:**
   - La suma TOTAL de todos los tiempos_duracion debe ser EXACTAMENTE ${claseDuracion} minutos
   - Distribuye el tiempo de manera inteligente:
     * Introducción: 5-15 minutos (dependiendo de la duración total)
     * Desarrollo del contenido: 40-60% del tiempo total
     * Práctica/Actividades: 20-30% del tiempo total
     * Evaluación/Cierre: 5-10 minutos
   - Considera el número de estudiantes (${grupoNumeroEstudiantes}):
     * Con muchos estudiantes: divide en más flujos cortos para mantener atención
     * Con pocos estudiantes: puedes tener flujos más largos con más interacción

3. **ESTRUCTURA DE CADA FLUJO:**
   Cada flujo debe ser UNA GUÍA COMPLETA Y DETALLADA para el profesor. Debe incluir:

   - **nombre**: Nombre claro y descriptivo del flujo (ej: "Introducción y activación de conocimientos previos", "Desarrollo del concepto X con ejemplos prácticos")
   
   - **descripcion**: GUION LITERAL Y COMPLETO (mínimo 8-12 oraciones) que indique EXACTAMENTE cómo debe hacer la clase el profesor. Debe ser como un script que el profesor pueda seguir palabra por palabra:
     * Frases EXACTAS que debe decir al inicio (ej: "Buenos días, hoy vamos a aprender sobre...")
     * Qué escribir en la pizarra, en qué orden y cómo organizarlo
     * Qué preguntas hacer, cuándo hacerlas y a quién dirigirlas
     * Cómo explicar cada concepto, con ejemplos específicos a mencionar
     * Qué actividades realizar, paso a paso, con instrucciones precisas
     * Cómo moverse por el aula y cómo interactuar con los ${grupoNumeroEstudiantes} estudiantes
     * Qué materiales usar en cada momento específico y cómo usarlos
     * Cómo verificar comprensión (preguntas específicas, ejercicios, etc.)
     * Qué hacer si los estudiantes no entienden (alternativas y explicaciones adicionales)
     * Transiciones entre conceptos (qué decir para pasar de un tema a otro)
     * El objetivo es que el profesor tenga TODO en la app y no necesite preparar nada más
   
   - **tiempo_duracion**: Duración exacta en minutos (número entero). La suma de todos debe ser ${claseDuracion} minutos
   
   - **recursos**: Lista específica y detallada de recursos necesarios para ESE flujo específico (puede diferir de los recursos generales)
   
   - **tips**: Tips MUY ESPECÍFICOS para el profesor (mínimo 3-4 tips):
     * Cómo manejar a ${grupoNumeroEstudiantes} estudiantes en esta parte
     * Qué errores comunes evitar
     * Cómo mantener la atención
     * Cómo adaptar si los estudiantes no entienden
     * Técnicas específicas para este flujo
   
   - **orden**: Orden secuencial (empezando en 0)

4. **ADAPTACIÓN AL CONTEXTO:**
   - Nivel ${claseNivel}: Ajusta la complejidad y el lenguaje
   - ${grupoNumeroEstudiantes} estudiantes: 
     * Si es un grupo grande (>20): Incluye actividades que permitan participación de todos, considera trabajo en parejas o grupos pequeños
     * Si es un grupo pequeño (<10): Permite más interacción individual y personalizada
   - Duración de ${claseDuracion} minutos: Distribuye el tiempo de manera realista

5. **TIPOS DE FLUJOS TÍPICOS:**
   - Introducción/Activación (5-15 min)
   - Desarrollo del contenido principal (varía según duración total)
   - Ejemplos y demostraciones (10-20 min)
   - Práctica guiada (15-30 min)
   - Práctica independiente o en grupos (10-25 min)
   - Evaluación formativa/Verificación (5-10 min)
   - Cierre/Resumen (5-10 min)

6. **CRÍTICO - GUION LITERAL:**
   - Cada descripción debe ser un GUION COMPLETO que el profesor pueda seguir literalmente
   - Incluye frases EXACTAS que debe decir el profesor (entre comillas cuando sea apropiado)
   - Especifica QUÉ escribir en la pizarra, DÓNDE escribirlo y en QUÉ orden
   - Indica QUÉ preguntas hacer, CUÁNDO hacerlas y a QUIÉN dirigirlas
   - Proporciona ejemplos CONCRETOS y específicos que el profesor debe mencionar
   - Describe actividades paso a paso con instrucciones precisas
   - Incluye instrucciones sobre cómo moverse, dónde pararse, cómo distribuir materiales
   - Especifica cómo manejar a ${grupoNumeroEstudiantes} estudiantes (trabajo individual, parejas, grupos)
   - Incluye qué hacer si algo sale mal o si los estudiantes no entienden
   - El objetivo es que TODO esté en la app: el profesor solo debe seguir las instrucciones
   - Los tips deben ser accionables y específicos para este flujo exacto
   - Considera el nivel ${claseNivel} en todo momento (ajusta el lenguaje y complejidad)
   - La suma de tiempos_duracion debe ser EXACTAMENTE ${claseDuracion} minutos

**FORMATO DE RESPUESTA:**
Responde ÚNICAMENTE con un JSON válido en este formato exacto:
{
  "flujos": [
    {
      "nombre": "Nombre descriptivo y claro del flujo",
      "descripcion": "GUION LITERAL Y COMPLETO (8-12 oraciones mínimo) que sea un script paso a paso para el profesor. Debe incluir: frases exactas a decir, qué escribir en la pizarra y cómo, qué preguntas hacer y cuándo, ejemplos específicos a mencionar, actividades paso a paso, cómo moverse e interactuar con los ${grupoNumeroEstudiantes} estudiantes, qué materiales usar en cada momento, cómo verificar comprensión, qué hacer si no entienden, transiciones entre conceptos. El objetivo es que el profesor tenga TODO en la app.",
      "tiempo_duracion": 15,
      "recursos": "Lista específica y detallada de recursos para este flujo",
      "tips": "Tips muy específicos y accionables (3-4 tips mínimo) sobre cómo manejar este flujo con ${grupoNumeroEstudiantes} estudiantes de nivel ${claseNivel}",
      "orden": 0
    }
  ]
}

**RECUERDA - OBJETIVO PRINCIPAL:**
- El objetivo es que TODO esté en la app: el profesor debe poder dar la clase solo siguiendo las instrucciones
- Cada descripción debe ser un GUION LITERAL con frases exactas, instrucciones paso a paso, ejemplos específicos
- Genera aproximadamente ${numeroFlujosSugerido} flujos
- La suma de tiempos_duracion debe ser EXACTAMENTE ${claseDuracion} minutos
- Cada descripción debe ser EXTREMADAMENTE DETALLADA (8-12 oraciones mínimo) con instrucciones literales
- Incluye frases exactas, qué escribir en la pizarra, qué preguntas hacer, ejemplos concretos, actividades paso a paso
- Adapta todo al contexto de ${grupoNumeroEstudiantes} estudiantes y nivel ${claseNivel}
- El profesor NO debe necesitar preparar nada adicional: TODO debe estar en los flujos`;
};

/**
 * Construye el prompt para generar apuntes
 */
const construirPromptApunte = (contexto) => {
  const {
    grupoNombre,
    grupoNumeroEstudiantes,
    claseTema,
    claseContexto,
    claseObjetivos,
    claseNivel,
    flujos
  } = contexto;

  return `Necesito que generes apuntes completos y bien estructurados para estudiantes basándote en la siguiente clase:

**INFORMACIÓN DEL GRUPO:**
- Nombre: ${grupoNombre}
- Número de estudiantes: ${grupoNumeroEstudiantes}
- Nivel: ${claseNivel}

**INFORMACIÓN DE LA CLASE:**
- Tema: ${claseTema}
- Contexto: ${claseContexto || 'No especificado'}
- Objetivos: ${claseObjetivos || 'No especificados'}

**CONTENIDO DE LA CLASE (Flujos):**
${flujos ? flujos.map((f, i) => `${i + 1}. ${f.nombre}: ${f.descripcion.substring(0, 200)}...`).join('\n') : 'No hay flujos disponibles'}

**INSTRUCCIONES:**
1. Crea un título claro y descriptivo para los apuntes (orientado a estudiantes)
2. El contenido debe estar ESCRITO DIRECTAMENTE PARA ESTUDIANTES:
   - Usa lenguaje claro y directo, como si le estuvieras explicando a un estudiante
   - Bien estructurado con secciones y subsecciones
   - Claro y fácil de entender para estudiantes de nivel ${claseNivel}
   - Completo, cubriendo todos los conceptos importantes de la clase
   - Con ejemplos prácticos y casos de uso que los estudiantes puedan entender
   - Con formato markdown para mejor legibilidad (usar # para títulos, ## para subtítulos, ** para negrita, listas, etc.)
   - Incluye tips de estudio, puntos clave a recordar, y resúmenes
   - Explica conceptos como si fuera la primera vez que el estudiante los ve
3. Adapta el lenguaje y complejidad al nivel ${claseNivel}
4. Incluye los conceptos clave, definiciones importantes, y puntos principales explicados de manera que los estudiantes puedan entenderlos
5. El contenido debe ser útil para que los ESTUDIANTES puedan estudiar, repasar y comprender el material
6. NO uses lenguaje técnico excesivo sin explicarlo primero
7. Incluye analogías y ejemplos del mundo real cuando sea apropiado

**FORMATO DE RESPUESTA:**
Responde ÚNICAMENTE con un JSON válido en este formato:
{
  "titulo": "Título claro y descriptivo de los apuntes",
  "contenido": "Contenido completo y estructurado en formato markdown. Debe incluir todas las secciones, conceptos clave, definiciones, ejemplos, etc. Usa formato markdown para títulos, listas, negritas, etc."
}`;
};

/**
 * Construye el prompt para generar tareas
 */
const construirPromptTarea = (contexto) => {
  const {
    grupoNombre,
    grupoNumeroEstudiantes,
    claseTema,
    claseContexto,
    claseObjetivos,
    claseNivel,
    flujos
  } = contexto;

  return `Necesito que generes una tarea completa y bien estructurada para estudiantes basándote en la siguiente clase:

**INFORMACIÓN DEL GRUPO:**
- Nombre: ${grupoNombre}
- Número de estudiantes: ${grupoNumeroEstudiantes}
- Nivel: ${claseNivel}

**INFORMACIÓN DE LA CLASE:**
- Tema: ${claseTema}
- Contexto: ${claseContexto || 'No especificado'}
- Objetivos: ${claseObjetivos || 'No especificados'}

**CONTENIDO DE LA CLASE (Flujos):**
${flujos ? flujos.map((f, i) => `${i + 1}. ${f.nombre}: ${f.descripcion.substring(0, 200)}...`).join('\n') : 'No hay flujos disponibles'}

**INSTRUCCIONES:**
1. Crea un título claro y descriptivo para la tarea (orientado a estudiantes)
2. La descripción debe estar ESCRITA DIRECTAMENTE PARA ESTUDIANTES:
   - Breve (2-3 oraciones) explicando el propósito de la tarea
   - Usa lenguaje claro y motivador
   - Explica por qué esta tarea es importante para su aprendizaje
3. Las instrucciones deben estar ESCRITAS DIRECTAMENTE PARA ESTUDIANTES:
   - Muy claras y detalladas, como si le estuvieras hablando directamente al estudiante
   - Paso a paso cuando sea apropiado
   - Específicas sobre qué deben hacer los estudiantes
   - Usa "debes", "deberás", "tu tarea es", etc. (segunda persona)
   - Apropiadas para el nivel ${claseNivel}
   - Incluir criterios de evaluación para que sepan cómo serán evaluados
   - Mencionar formato de entrega (cómo entregar, dónde, cuándo)
   - Incluir ejemplos o plantillas si es apropiado
4. La tarea debe ser:
   - Desafiante pero alcanzable para estudiantes de nivel ${claseNivel}
   - Relevante al contenido de la clase
   - Que permita a los estudiantes demostrar comprensión
   - Apropiada para ${grupoNumeroEstudiantes} estudiantes
5. Puede incluir ejercicios prácticos, preguntas de reflexión, proyectos, etc.
6. Las instrucciones deben ser tan claras que un estudiante pueda completar la tarea sin ayuda adicional

**FORMATO DE RESPUESTA:**
Responde ÚNICAMENTE con un JSON válido en este formato:
{
  "titulo": "Título claro y descriptivo de la tarea",
  "descripcion": "Descripción breve (2-3 oraciones) del propósito de la tarea",
  "instrucciones": "Instrucciones detalladas y claras, paso a paso, específicas sobre qué hacer, cómo hacerlo, qué se espera, criterios de evaluación, formato de entrega, etc."
}`;
};

