# Documentación de la API - TeachEs Backend

## Configuración Base

**URL Base:** `http://localhost:3000/api`

---

## Endpoints de Grupos

### 1. Obtener todos los grupos

**GET** `/api/grupos`

**Descripción:** Obtiene una lista de todos los grupos registrados.

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "nombre": "Grupo A",
      "numero_estudiantes": 25,
      "descripcion": "Grupo de nivel intermedio",
      "color": "#0A66E6",
      "icon": "users",
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

**Ejemplo con cURL:**
```bash
curl -X GET http://localhost:3000/api/grupos
```

---

### 2. Obtener un grupo por ID

**GET** `/api/grupos/:id`

**Descripción:** Obtiene la información de un grupo específico.

**Parámetros:**
- `id` (path parameter): ID del grupo

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "nombre": "Grupo A",
    "numero_estudiantes": 25,
    "descripcion": "Grupo de nivel intermedio",
    "color": "#0A66E6",
    "icon": "users",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

**Respuesta de error (404):**
```json
{
  "success": false,
  "message": "Grupo no encontrado"
}
```

**Ejemplo con cURL:**
```bash
curl -X GET http://localhost:3000/api/grupos/1
```

---

### 3. Crear un nuevo grupo

**POST** `/api/grupos`

**Descripción:** Crea un nuevo grupo en el sistema.

**Body (JSON):**
```json
{
  "nombre": "Grupo B",
  "numero_estudiantes": 30,
  "descripcion": "Grupo de nivel avanzado",
  "color": "#0A66E6",
  "icon": "users"
}
```

**Campos requeridos:**
- `nombre` (string): Nombre del grupo (obligatorio)

**Campos opcionales:**
- `numero_estudiantes` (number): Número de estudiantes (default: 0)
- `descripcion` (string): Descripción del grupo
- `color` (string): Color del grupo en formato hexadecimal (default: '#0A66E6')
  - Valores predefinidos: '#0A66E6' (Azul), '#13ADD0' (Cyan), '#6965DB' (Púrpura), '#EE46BC' (Rosa), '#FF6B6B' (Rojo), '#FFA94D' (Naranja)
  - También acepta cualquier código hexadecimal válido (formato: #RRGGBB)
- `icon` (string): Icono del grupo (default: 'users')
  - Valores válidos: 'users', 'book', 'graduation', 'users-round', 'school'

**Respuesta exitosa (201):**
```json
{
  "success": true,
  "message": "Grupo creado exitosamente",
  "data": {
    "id": 2,
    "nombre": "Grupo B",
    "numero_estudiantes": 30,
    "descripcion": "Grupo de nivel avanzado",
    "color": "#0A66E6",
    "icon": "users",
    "created_at": "2024-01-15T11:00:00.000Z",
    "updated_at": "2024-01-15T11:00:00.000Z"
  }
}
```

**Respuesta de error (400):**
```json
{
  "success": false,
  "message": "El nombre es obligatorio"
}
```

**Ejemplo con cURL:**
```bash
curl -X POST http://localhost:3000/api/grupos \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Grupo B",
    "numero_estudiantes": 30,
    "descripcion": "Grupo de nivel avanzado",
    "color": "#0A66E6",
    "icon": "users"
  }'
```

---

### 4. Actualizar un grupo

**PUT** `/api/grupos/:id`

**Descripción:** Actualiza la información de un grupo existente. Puedes actualizar solo los campos que desees.

**Parámetros:**
- `id` (path parameter): ID del grupo a actualizar

**Body (JSON) - Todos los campos son opcionales:**
```json
{
  "nombre": "Grupo A Actualizado",
  "numero_estudiantes": 28,
  "descripcion": "Nueva descripción",
  "color": "#13ADD0",
  "icon": "book"
}
```

**Campos opcionales:**
- `nombre` (string): Nombre del grupo
- `numero_estudiantes` (number): Número de estudiantes
- `descripcion` (string): Descripción del grupo
- `color` (string): Color del grupo en formato hexadecimal
  - Valores predefinidos: '#0A66E6' (Azul), '#13ADD0' (Cyan), '#6965DB' (Púrpura), '#EE46BC' (Rosa), '#FF6B6B' (Rojo), '#FFA94D' (Naranja)
  - También acepta cualquier código hexadecimal válido (formato: #RRGGBB)
- `icon` (string): Icono del grupo
  - Valores válidos: 'users', 'book', 'graduation', 'users-round', 'school'

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "message": "Grupo actualizado exitosamente",
  "data": {
    "id": 1,
    "nombre": "Grupo A Actualizado",
    "numero_estudiantes": 28,
    "descripcion": "Nueva descripción",
    "color": "#13ADD0",
    "icon": "book",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T12:00:00.000Z"
  }
}
```

**Respuesta de error (404):**
```json
{
  "success": false,
  "message": "Grupo no encontrado"
}
```

**Ejemplo con cURL:**
```bash
curl -X PUT http://localhost:3000/api/grupos/1 \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Grupo A Actualizado",
    "numero_estudiantes": 28,
    "color": "#13ADD0",
    "icon": "book"
  }'
```

---

### 5. Eliminar un grupo

**DELETE** `/api/grupos/:id`

**Descripción:** Elimina un grupo del sistema.

**Parámetros:**
- `id` (path parameter): ID del grupo a eliminar

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "message": "Grupo eliminado exitosamente"
}
```

**Respuesta de error (404):**
```json
{
  "success": false,
  "message": "Grupo no encontrado"
}
```

**Ejemplo con cURL:**
```bash
curl -X DELETE http://localhost:3000/api/grupos/1
```

---

## Endpoints de Clases

### 1. Obtener todas las clases

**GET** `/api/clases`

**Descripción:** Obtiene una lista de todas las clases registradas con información del grupo al que pertenecen.

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "grupo_id": 1,
      "tema": "Introducción a JavaScript",
      "contexto": "Clase introductoria para principiantes",
      "objetivos": "Aprender los conceptos básicos de JavaScript",
      "duracion": 90,
      "nivel": "Principiante",
      "recursos_necesarios": "Computadora, editor de código, navegador",
      "grupo_nombre": "Grupo A",
      "grupo_numero_estudiantes": 25,
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

**Ejemplo con cURL:**
```bash
curl -X GET http://localhost:3000/api/clases
```

---

### 2. Obtener clases de un grupo específico

**GET** `/api/clases/grupo/:grupoId`

**Descripción:** Obtiene todas las clases que pertenecen a un grupo específico.

**Parámetros:**
- `grupoId` (path parameter): ID del grupo

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "grupo_id": 1,
      "tema": "Introducción a JavaScript",
      "contexto": "Clase introductoria para principiantes",
      "objetivos": "Aprender los conceptos básicos de JavaScript",
      "duracion": 90,
      "nivel": "Principiante",
      "recursos_necesarios": "Computadora, editor de código, navegador",
      "grupo_nombre": "Grupo A",
      "grupo_numero_estudiantes": 25,
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T10:30:00.000Z"
    }
  ],
  "grupo": {
    "id": 1,
    "nombre": "Grupo A",
    "numero_estudiantes": 25,
    "descripcion": "Grupo de nivel intermedio"
  }
}
```

**Respuesta de error (404):**
```json
{
  "success": false,
  "message": "Grupo no encontrado"
}
```

**Ejemplo con cURL:**
```bash
curl -X GET http://localhost:3000/api/clases/grupo/1
```

---

### 3. Obtener una clase por ID

**GET** `/api/clases/:id`

**Descripción:** Obtiene la información de una clase específica con información del grupo al que pertenece.

**Parámetros:**
- `id` (path parameter): ID de la clase

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "grupo_id": 1,
    "tema": "Introducción a JavaScript",
    "contexto": "Clase introductoria para principiantes",
    "objetivos": "Aprender los conceptos básicos de JavaScript",
    "duracion": 90,
    "nivel": "Principiante",
    "recursos_necesarios": "Computadora, editor de código, navegador",
    "grupo_nombre": "Grupo A",
    "grupo_numero_estudiantes": 25,
    "grupo_descripcion": "Grupo de nivel intermedio",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

**Respuesta de error (404):**
```json
{
  "success": false,
  "message": "Clase no encontrada"
}
```

**Ejemplo con cURL:**
```bash
curl -X GET http://localhost:3000/api/clases/1
```

---

### 4. Crear una nueva clase

**POST** `/api/clases`

**Descripción:** Crea una nueva clase en el sistema. **Cada clase debe pertenecer a un grupo.**

**Body (JSON):**
```json
{
  "grupo_id": 1,
  "tema": "Programación Orientada a Objetos",
  "contexto": "Clase para estudiantes de nivel intermedio",
  "objetivos": "Comprender los conceptos de POO y aplicarlos en JavaScript",
  "duracion": 120,
  "nivel": "Intermedio",
  "recursos_necesarios": "Computadora, Node.js instalado, editor de código"
}
```

**Campos requeridos:**
- `grupo_id` (number): ID del grupo al que pertenece la clase (obligatorio)
- `tema` (string): Tema de la clase (obligatorio)
- `duracion` (number): Duración en minutos (obligatorio, debe ser > 0)
- `nivel` (string): Nivel de la clase (obligatorio, ej: "Principiante", "Intermedio", "Avanzado")

**Campos opcionales:**
- `contexto` (string): Contexto de la clase
- `objetivos` (string): Objetivos de la clase
- `recursos_necesarios` (string): Recursos necesarios para la clase

**Respuesta exitosa (201):**
```json
{
  "success": true,
  "message": "Clase creada exitosamente",
  "data": {
    "id": 2,
    "grupo_id": 1,
    "tema": "Programación Orientada a Objetos",
    "contexto": "Clase para estudiantes de nivel intermedio",
    "objetivos": "Comprender los conceptos de POO y aplicarlos en JavaScript",
    "duracion": 120,
    "nivel": "Intermedio",
    "recursos_necesarios": "Computadora, Node.js instalado, editor de código",
    "grupo_nombre": "Grupo A",
    "grupo_numero_estudiantes": 25,
    "created_at": "2024-01-15T11:00:00.000Z",
    "updated_at": "2024-01-15T11:00:00.000Z"
  }
}
```

**Respuesta de error (400):**
```json
{
  "success": false,
  "message": "El grupo_id es obligatorio"
}
```

**Respuesta de error (404):**
```json
{
  "success": false,
  "message": "El grupo especificado no existe"
}
```

**Ejemplo con cURL:**
```bash
curl -X POST http://localhost:3000/api/clases \
  -H "Content-Type: application/json" \
  -d '{
    "grupo_id": 1,
    "tema": "Programación Orientada a Objetos",
    "contexto": "Clase para estudiantes de nivel intermedio",
    "objetivos": "Comprender los conceptos de POO",
    "duracion": 120,
    "nivel": "Intermedio",
    "recursos_necesarios": "Computadora, Node.js instalado"
  }'
```

---

### 5. Actualizar una clase

**PUT** `/api/clases/:id`

**Descripción:** Actualiza la información de una clase existente. Puedes actualizar solo los campos que desees.

**Parámetros:**
- `id` (path parameter): ID de la clase a actualizar

**Body (JSON) - Todos los campos son opcionales:**
```json
{
  "grupo_id": 2,
  "tema": "POO Avanzado",
  "duracion": 150,
  "nivel": "Avanzado",
  "objetivos": "Dominar conceptos avanzados de POO"
}
```

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "message": "Clase actualizada exitosamente",
  "data": {
    "id": 1,
    "grupo_id": 2,
    "tema": "POO Avanzado",
    "contexto": "Clase introductoria para principiantes",
    "objetivos": "Dominar conceptos avanzados de POO",
    "duracion": 150,
    "nivel": "Avanzado",
    "recursos_necesarios": "Computadora, editor de código, navegador",
    "grupo_nombre": "Grupo B",
    "grupo_numero_estudiantes": 30,
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T12:00:00.000Z"
  }
}
```

**Respuesta de error (404):**
```json
{
  "success": false,
  "message": "Clase no encontrada"
}
```

**Ejemplo con cURL:**
```bash
curl -X PUT http://localhost:3000/api/clases/1 \
  -H "Content-Type: application/json" \
  -d '{
    "grupo_id": 2,
    "tema": "POO Avanzado",
    "duracion": 150,
    "nivel": "Avanzado"
  }'
```

---

### 6. Eliminar una clase

**DELETE** `/api/clases/:id`

**Descripción:** Elimina una clase del sistema.

**Parámetros:**
- `id` (path parameter): ID de la clase a eliminar

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "message": "Clase eliminada exitosamente"
}
```

**Respuesta de error (404):**
```json
{
  "success": false,
  "message": "Clase no encontrada"
}
```

**Ejemplo con cURL:**
```bash
curl -X DELETE http://localhost:3000/api/clases/1
```

---

## Endpoints de Flujos

Los flujos representan las diferentes partes o etapas de una clase. Cada flujo contiene información sobre qué hacer en esa parte específica de la clase.

### 1. Obtener todos los flujos de una clase

**GET** `/api/flujos/clase/:claseId`

**Descripción:** Obtiene todos los flujos de una clase específica, ordenados por su orden.

**Parámetros:**
- `claseId` (path parameter): ID de la clase

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "clase_id": 1,
      "nombre": "Introducción al tema",
      "descripcion": "Presentar el tema y objetivos de la clase",
      "tiempo_duracion": 10,
      "recursos": "Proyector, presentación en PowerPoint",
      "tips": "Mantener la atención de los estudiantes desde el inicio",
      "orden": 0,
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T10:30:00.000Z"
    },
    {
      "id": 2,
      "clase_id": 1,
      "nombre": "Desarrollo del contenido",
      "descripcion": "Explicar los conceptos principales",
      "tiempo_duracion": 60,
      "recursos": "Pizarra, ejemplos prácticos",
      "tips": "Hacer pausas para preguntas",
      "orden": 1,
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T10:30:00.000Z"
    }
  ],
  "clase": {
    "id": 1,
    "grupo_id": 1,
    "tema": "Introducción a JavaScript",
    "duracion": 90,
    "nivel": "Principiante"
  }
}
```

**Respuesta de error (404):**
```json
{
  "success": false,
  "message": "Clase no encontrada"
}
```

**Ejemplo con cURL:**
```bash
curl -X GET http://localhost:3000/api/flujos/clase/1
```

---

### 2. Obtener un flujo por ID

**GET** `/api/flujos/:id`

**Descripción:** Obtiene la información de un flujo específico.

**Parámetros:**
- `id` (path parameter): ID del flujo

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "clase_id": 1,
    "nombre": "Introducción al tema",
    "descripcion": "Presentar el tema y objetivos de la clase",
    "tiempo_duracion": 10,
    "recursos": "Proyector, presentación en PowerPoint",
    "tips": "Mantener la atención de los estudiantes desde el inicio",
    "orden": 0,
    "clase_tema": "Introducción a JavaScript",
    "clase_nivel": "Principiante",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

**Respuesta de error (404):**
```json
{
  "success": false,
  "message": "Flujo no encontrado"
}
```

**Ejemplo con cURL:**
```bash
curl -X GET http://localhost:3000/api/flujos/1
```

---

### 3. Crear un nuevo flujo

**POST** `/api/flujos`

**Descripción:** Crea un nuevo flujo para una clase.

**Body (JSON):**
```json
{
  "clase_id": 1,
  "nombre": "Introducción al tema",
  "descripcion": "Presentar el tema y objetivos de la clase",
  "tiempo_duracion": 10,
  "recursos": "Proyector, presentación en PowerPoint",
  "tips": "Mantener la atención de los estudiantes desde el inicio",
  "orden": 0
}
```

**Campos requeridos:**
- `clase_id` (number): ID de la clase a la que pertenece el flujo (obligatorio)
- `nombre` (string): Nombre del flujo (obligatorio)
- `tiempo_duracion` (number): Duración en minutos (obligatorio, debe ser > 0)

**Campos opcionales:**
- `descripcion` (string): Descripción del flujo
- `recursos` (string): Recursos necesarios para este flujo
- `tips` (string): Tips o consejos para este flujo
- `orden` (number): Orden del flujo en la clase (default: 0)

**Respuesta exitosa (201):**
```json
{
  "success": true,
  "message": "Flujo creado exitosamente",
  "data": {
    "id": 1,
    "clase_id": 1,
    "nombre": "Introducción al tema",
    "descripcion": "Presentar el tema y objetivos de la clase",
    "tiempo_duracion": 10,
    "recursos": "Proyector, presentación en PowerPoint",
    "tips": "Mantener la atención de los estudiantes desde el inicio",
    "orden": 0,
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

**Respuesta de error (400):**
```json
{
  "success": false,
  "message": "El nombre es obligatorio"
}
```

**Respuesta de error (404):**
```json
{
  "success": false,
  "message": "La clase especificada no existe"
}
```

**Ejemplo con cURL:**
```bash
curl -X POST http://localhost:3000/api/flujos \
  -H "Content-Type: application/json" \
  -d '{
    "clase_id": 1,
    "nombre": "Introducción al tema",
    "descripcion": "Presentar el tema y objetivos",
    "tiempo_duracion": 10,
    "recursos": "Proyector, presentación",
    "tips": "Mantener la atención desde el inicio",
    "orden": 0
  }'
```

---

### 4. Generar flujos automáticamente con OpenAI

**POST** `/api/flujos/ai`

**Descripción:** Genera y crea automáticamente múltiples flujos para una clase usando OpenAI (ChatGPT). El backend obtiene toda la información del grupo y la clase para crear un prompt de calidad y generar flujos personalizados. **Este endpoint maneja toda la comunicación con OpenAI de forma segura.**

**Body (JSON):**
```json
{
  "clase_id": 1
}
```

**Campos requeridos:**
- `clase_id` (number): ID de la clase para la cual se generarán los flujos (obligatorio)

**Cómo funciona:**
1. El backend obtiene toda la información de la clase y el grupo asociado
2. Construye un prompt detallado con el contexto completo (grupo, clase, objetivos, duración, nivel, etc.)
3. Hace la llamada a OpenAI (ChatGPT) para generar los flujos
4. Procesa y valida la respuesta de OpenAI
5. Crea todos los flujos en la base de datos en una transacción

**Nota importante:** Si la clase ya tiene flujos, este endpoint retornará un error. Debes eliminar los flujos existentes antes de generar nuevos.

**Respuesta exitosa (201):**
```json
{
  "success": true,
  "message": "5 flujo(s) generado(s) y creado(s) exitosamente usando IA",
  "data": [
    {
      "id": 1,
      "clase_id": 1,
      "nombre": "Introducción y presentación del tema",
      "descripcion": "Iniciar la clase presentando el tema principal y los objetivos de aprendizaje. Crear un ambiente acogedor y establecer expectativas claras para los estudiantes.",
      "tiempo_duracion": 10,
      "recursos": "Proyector, presentación en PowerPoint con el tema y objetivos",
      "tips": "Mantener contacto visual con todos los estudiantes. Usar ejemplos relevantes para captar su atención desde el inicio.",
      "orden": 0,
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T10:30:00.000Z"
    },
    {
      "id": 2,
      "clase_id": 1,
      "nombre": "Desarrollo del contenido principal",
      "descripcion": "Explicar los conceptos fundamentales del tema con ejemplos prácticos y demostraciones. Asegurar que los estudiantes comprendan los conceptos antes de avanzar.",
      "tiempo_duracion": 45,
      "recursos": "Pizarra o pizarra digital, ejemplos de código, diagramas explicativos",
      "tips": "Hacer pausas cada 10-15 minutos para verificar comprensión. Invitar a preguntas y usar analogías para facilitar el aprendizaje.",
      "orden": 1,
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T10:30:00.000Z"
    },
    {
      "id": 3,
      "clase_id": 1,
      "nombre": "Práctica guiada",
      "descripcion": "Los estudiantes practican los conceptos aprendidos con ejercicios guiados. El instructor circula entre los estudiantes para proporcionar ayuda individualizada.",
      "tiempo_duracion": 25,
      "recursos": "Computadoras o dispositivos, editor de código, ejercicios preparados, material de referencia",
      "tips": "Estar disponible para ayudar. Fomentar la colaboración entre estudiantes. Celebrar los logros para mantener la motivación.",
      "orden": 2,
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T10:30:00.000Z"
    },
    {
      "id": 4,
      "clase_id": 1,
      "nombre": "Resumen y cierre",
      "descripcion": "Recapitular los puntos clave de la clase, responder preguntas finales y proporcionar una visión general de lo que se cubrirá en la próxima sesión.",
      "tiempo_duracion": 10,
      "recursos": "Resumen visual de los puntos clave, material de referencia para llevar a casa",
      "tips": "Asegurar que todos los estudiantes tengan claridad sobre los conceptos principales. Dejar tiempo para preguntas finales.",
      "orden": 3,
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T10:30:00.000Z"
    }
  ],
  "clase": {
    "id": 1,
    "tema": "Introducción a JavaScript",
    "duracion": 90
  }
}
```

**Respuesta de error (400):**
```json
{
  "success": false,
  "message": "El clase_id es obligatorio"
}
```

**Respuesta de error (400) - Clase ya tiene flujos:**
```json
{
  "success": false,
  "message": "Esta clase ya tiene flujos. Elimina los flujos existentes antes de generar nuevos."
}
```

**Respuesta de error (404):**
```json
{
  "success": false,
  "message": "La clase especificada no existe"
}
```

**Respuesta de error (500) - Error con OpenAI:**
```json
{
  "success": false,
  "message": "Error al generar flujos con IA",
  "error": "Error detallado de OpenAI"
}
```

**Ejemplo con cURL:**
```bash
curl -X POST http://localhost:3000/api/flujos/ai \
  -H "Content-Type: application/json" \
  -d '{
    "clase_id": 1
  }'
```

**Notas:**
- El backend usa toda la información del grupo (nombre, número de estudiantes, descripción) y de la clase (tema, contexto, objetivos, duración, nivel, recursos) para crear un prompt de alta calidad
- Los flujos generados se adaptan automáticamente al nivel de la clase y al número de estudiantes
- La duración total de los flujos generados se ajusta aproximadamente a la duración total de la clase
- Se generan entre 3 y 8 flujos dependiendo de la duración de la clase

---

### 5. Actualizar un flujo

**PUT** `/api/flujos/:id`

**Descripción:** Actualiza la información de un flujo existente. Puedes actualizar solo los campos que desees.

**Parámetros:**
- `id` (path parameter): ID del flujo a actualizar

**Body (JSON) - Todos los campos son opcionales:**
```json
{
  "nombre": "Introducción actualizada",
  "tiempo_duracion": 15,
  "descripcion": "Nueva descripción del flujo",
  "recursos": "Nuevos recursos necesarios",
  "tips": "Nuevos tips",
  "orden": 1
}
```

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "message": "Flujo actualizado exitosamente",
  "data": {
    "id": 1,
    "clase_id": 1,
    "nombre": "Introducción actualizada",
    "descripcion": "Nueva descripción del flujo",
    "tiempo_duracion": 15,
    "recursos": "Nuevos recursos necesarios",
    "tips": "Nuevos tips",
    "orden": 1,
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T12:00:00.000Z"
  }
}
```

**Respuesta de error (404):**
```json
{
  "success": false,
  "message": "Flujo no encontrado"
}
```

**Ejemplo con cURL:**
```bash
curl -X PUT http://localhost:3000/api/flujos/1 \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Introducción actualizada",
    "tiempo_duracion": 15
  }'
```

---

### 6. Eliminar un flujo

**DELETE** `/api/flujos/:id`

**Descripción:** Elimina un flujo del sistema.

**Parámetros:**
- `id` (path parameter): ID del flujo a eliminar

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "message": "Flujo eliminado exitosamente"
}
```

**Respuesta de error (404):**
```json
{
  "success": false,
  "message": "Flujo no encontrado"
}
```

**Ejemplo con cURL:**
```bash
curl -X DELETE http://localhost:3000/api/flujos/1
```

---

## Endpoints de Apuntes

Los apuntes son materiales de estudio generados automáticamente con IA basados en el contenido de la clase. Los estudiantes pueden acceder a ellos a través de un link único.

### 1. Obtener todos los apuntes de una clase

**GET** `/api/apuntes/clase/:claseId`

**Descripción:** Obtiene todos los apuntes de una clase específica.

**Parámetros:**
- `claseId` (path parameter): ID de la clase

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "clase_id": 1,
      "titulo": "Apuntes: Introducción a JavaScript",
      "contenido": "# Introducción a JavaScript\n\n## Conceptos básicos...",
      "link_unico": "cfca1b475e73ef1c24a5950c55ea6418",
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T10:30:00.000Z"
    }
  ],
  "clase": {
    "id": 1,
    "tema": "Introducción a JavaScript"
  }
}
```

---

### 2. Obtener un apunte por ID

**GET** `/api/apuntes/:id`

**Descripción:** Obtiene la información de un apunte específico (acceso privado para profesores).

**Parámetros:**
- `id` (path parameter): ID del apunte

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "clase_id": 1,
    "titulo": "Apuntes: Introducción a JavaScript",
    "contenido": "# Introducción a JavaScript\n\n## Conceptos básicos...",
    "link_unico": "cfca1b475e73ef1c24a5950c55ea6418",
    "clase_tema": "Introducción a JavaScript",
    "clase_nivel": "Principiante",
    "grupo_nombre": "Grupo A",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### 3. Obtener apunte por link único (Público para alumnos)

**GET** `/api/apuntes/publico/:link`

**Descripción:** Endpoint público que permite a los estudiantes acceder al apunte usando el link único. No requiere autenticación.

**Parámetros:**
- `link` (path parameter): Link único del apunte (32 caracteres hexadecimales)

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "clase_id": 1,
    "titulo": "Apuntes: Introducción a JavaScript",
    "contenido": "# Introducción a JavaScript\n\n## Conceptos básicos...",
    "link_unico": "cfca1b475e73ef1c24a5950c55ea6418",
    "clase_tema": "Introducción a JavaScript",
    "clase_nivel": "Principiante",
    "grupo_nombre": "Grupo A",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

**Ejemplo de URL completa:**
```
http://localhost:3000/api/apuntes/publico/cfca1b475e73ef1c24a5950c55ea6418
```

---

### 4. Generar apunte automáticamente con OpenAI

**POST** `/api/apuntes/ai`

**Descripción:** Genera y crea automáticamente un apunte para una clase usando OpenAI. El backend obtiene toda la información de la clase y los flujos para crear apuntes completos y estructurados.

**Body (JSON):**
```json
{
  "clase_id": 1
}
```

**Campos requeridos:**
- `clase_id` (number): ID de la clase para la cual se generará el apunte

**Respuesta exitosa (201):**
```json
{
  "success": true,
  "message": "Apunte generado y creado exitosamente usando IA",
  "data": {
    "id": 1,
    "clase_id": 1,
    "titulo": "Apuntes: Introducción a JavaScript",
    "contenido": "# Introducción a JavaScript\n\n## Conceptos básicos\n\nJavaScript es un lenguaje de programación...",
    "link_unico": "cfca1b475e73ef1c24a5950c55ea6418",
    "clase_tema": "Introducción a JavaScript",
    "grupo_nombre": "Grupo A",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

**Ejemplo con cURL:**
```bash
curl -X POST http://localhost:3000/api/apuntes/ai \
  -H "Content-Type: application/json" \
  -d '{
    "clase_id": 1
  }'
```

---

### 5. Actualizar un apunte

**PUT** `/api/apuntes/:id`

**Descripción:** Actualiza la información de un apunte existente.

**Parámetros:**
- `id` (path parameter): ID del apunte a actualizar

**Body (JSON) - Todos los campos son opcionales:**
```json
{
  "titulo": "Apuntes actualizados: Introducción a JavaScript",
  "contenido": "# Contenido actualizado..."
}
```

---

### 6. Eliminar un apunte

**DELETE** `/api/apuntes/:id`

**Descripción:** Elimina un apunte del sistema.

---

## Endpoints de Tareas

Las tareas son ejercicios y actividades generadas automáticamente con IA basados en el contenido de la clase. Los estudiantes pueden acceder a ellas a través de un link único.

### 1. Obtener todas las tareas de una clase

**GET** `/api/tareas/clase/:claseId`

**Descripción:** Obtiene todas las tareas de una clase específica.

**Parámetros:**
- `claseId` (path parameter): ID de la clase

---

### 2. Obtener una tarea por ID

**GET** `/api/tareas/:id`

**Descripción:** Obtiene la información de una tarea específica (acceso privado para profesores).

---

### 3. Obtener tarea por link único (Público para alumnos)

**GET** `/api/tareas/publico/:link`

**Descripción:** Endpoint público que permite a los estudiantes acceder a la tarea usando el link único. No requiere autenticación.

**Parámetros:**
- `link` (path parameter): Link único de la tarea (32 caracteres hexadecimales)

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "clase_id": 1,
    "titulo": "Tarea: Ejercicios de JavaScript",
    "descripcion": "Esta tarea te ayudará a practicar los conceptos aprendidos en clase.",
    "instrucciones": "1. Resuelve los siguientes ejercicios...\n2. Entrega el código en formato...",
    "link_unico": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
    "fecha_limite": "2024-01-20T23:59:59.000Z",
    "clase_tema": "Introducción a JavaScript",
    "clase_nivel": "Principiante",
    "grupo_nombre": "Grupo A",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

**Ejemplo de URL completa:**
```
http://localhost:3000/api/tareas/publico/a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
```

---

### 4. Generar tarea automáticamente con OpenAI

**POST** `/api/tareas/ai`

**Descripción:** Genera y crea automáticamente una tarea para una clase usando OpenAI. El backend obtiene toda la información de la clase y los flujos para crear tareas relevantes y apropiadas.

**Body (JSON):**
```json
{
  "clase_id": 1,
  "fecha_limite": "2024-01-20T23:59:59.000Z"
}
```

**Campos requeridos:**
- `clase_id` (number): ID de la clase para la cual se generará la tarea

**Campos opcionales:**
- `fecha_limite` (datetime): Fecha límite para entregar la tarea (formato ISO 8601)

**Respuesta exitosa (201):**
```json
{
  "success": true,
  "message": "Tarea generada y creada exitosamente usando IA",
  "data": {
    "id": 1,
    "clase_id": 1,
    "titulo": "Tarea: Ejercicios de JavaScript",
    "descripcion": "Esta tarea te ayudará a practicar los conceptos aprendidos en clase.",
    "instrucciones": "1. Resuelve los siguientes ejercicios...\n2. Entrega el código en formato...",
    "link_unico": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
    "fecha_limite": "2024-01-20T23:59:59.000Z",
    "clase_tema": "Introducción a JavaScript",
    "grupo_nombre": "Grupo A",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

**Ejemplo con cURL:**
```bash
curl -X POST http://localhost:3000/api/tareas/ai \
  -H "Content-Type: application/json" \
  -d '{
    "clase_id": 1,
    "fecha_limite": "2024-01-20T23:59:59.000Z"
  }'
```

---

### 5. Actualizar una tarea

**PUT** `/api/tareas/:id`

**Descripción:** Actualiza la información de una tarea existente.

**Body (JSON) - Todos los campos son opcionales:**
```json
{
  "titulo": "Tarea actualizada",
  "descripcion": "Nueva descripción",
  "instrucciones": "Nuevas instrucciones...",
  "fecha_limite": "2024-01-25T23:59:59.000Z"
}
```

---

### 6. Eliminar una tarea

**DELETE** `/api/tareas/:id`

**Descripción:** Elimina una tarea del sistema.

---

## Códigos de Estado HTTP

- **200 OK**: Solicitud exitosa
- **201 Created**: Recurso creado exitosamente
- **400 Bad Request**: Error en la solicitud (validación fallida)
- **404 Not Found**: Recurso no encontrado
- **500 Internal Server Error**: Error del servidor

## Notas Importantes

1. Todos los endpoints requieren el header `Content-Type: application/json` para requests con body.

2. **Cada clase debe pertenecer a un grupo.** El campo `grupo_id` es obligatorio al crear una clase.

3. La duración de las clases se especifica en **minutos**.

4. Los niveles sugeridos para las clases son:
   - "Principiante"
   - "Intermedio"
   - "Avanzado"

5. Las actualizaciones (PUT) son parciales, solo necesitas enviar los campos que deseas actualizar. Puedes cambiar el grupo de una clase actualizando el `grupo_id`.

6. Al obtener clases, la respuesta incluye información del grupo al que pertenecen (nombre, número de estudiantes, etc.).

7. **Cada clase puede tener múltiples flujos.** Los flujos representan las diferentes partes o etapas de una clase.

8. Los flujos se ordenan por el campo `orden` (ascendente). Si no se especifica, el orden se asigna automáticamente.

9. **El endpoint `/api/flujos/ai` maneja toda la comunicación con OpenAI de forma segura desde el backend.** Solo necesitas enviar el `clase_id` y el backend:
   - Obtiene toda la información del grupo y la clase
   - Construye un prompt de calidad con el contexto completo
   - Hace la llamada a OpenAI
   - Procesa y valida la respuesta
   - Crea los flujos automáticamente

10. **Configuración de OpenAI:** Asegúrate de tener la variable de entorno `OPENAI_API_KEY` configurada en tu archivo `.env` para que los endpoints de generación con IA funcionen.

11. **Apuntes y Tareas:** Ambos se generan automáticamente con IA basándose en el contenido de la clase y sus flujos. Cada uno tiene un link único que puede compartirse con los estudiantes para acceso público.

12. **Links Únicos:** Los links únicos son cadenas de 32 caracteres hexadecimales que permiten acceso público a apuntes y tareas sin necesidad de autenticación. Comparte estos links con tus estudiantes.

13. Asegúrate de tener la base de datos configurada y las tablas creadas antes de usar la API.

## Ejemplos con Postman

### Importar colección
Puedes crear una colección en Postman con los siguientes endpoints:

**Grupos:**
- GET `http://localhost:3000/api/grupos`
- GET `http://localhost:3000/api/grupos/:id`
- POST `http://localhost:3000/api/grupos`
- PUT `http://localhost:3000/api/grupos/:id`
- DELETE `http://localhost:3000/api/grupos/:id`

**Clases:**
- GET `http://localhost:3000/api/clases`
- GET `http://localhost:3000/api/clases/grupo/:grupoId`
- GET `http://localhost:3000/api/clases/:id`
- POST `http://localhost:3000/api/clases`
- PUT `http://localhost:3000/api/clases/:id`
- DELETE `http://localhost:3000/api/clases/:id`

**Flujos:**
- GET `http://localhost:3000/api/flujos/clase/:claseId`
- GET `http://localhost:3000/api/flujos/:id`
- POST `http://localhost:3000/api/flujos`
- POST `http://localhost:3000/api/flujos/ai`
- PUT `http://localhost:3000/api/flujos/:id`
- DELETE `http://localhost:3000/api/flujos/:id`

**Apuntes:**
- GET `http://localhost:3000/api/apuntes/clase/:claseId`
- GET `http://localhost:3000/api/apuntes/:id`
- GET `http://localhost:3000/api/apuntes/publico/:link` (Público)
- POST `http://localhost:3000/api/apuntes/ai`
- PUT `http://localhost:3000/api/apuntes/:id`
- DELETE `http://localhost:3000/api/apuntes/:id`

**Tareas:**
- GET `http://localhost:3000/api/tareas/clase/:claseId`
- GET `http://localhost:3000/api/tareas/:id`
- GET `http://localhost:3000/api/tareas/publico/:link` (Público)
- POST `http://localhost:3000/api/tareas/ai`
- PUT `http://localhost:3000/api/tareas/:id`
- DELETE `http://localhost:3000/api/tareas/:id`

