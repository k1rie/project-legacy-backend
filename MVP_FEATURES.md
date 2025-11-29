# Features Sugeridas para MVP - TeachEs

## 🎯 Objetivo del MVP
Lanzar una versión funcional que permita medir la aceptación y obtener feedback de los usuarios (profesores).

---

## ✅ Features Actuales
- ✅ Gestión de Grupos (con personalización color/icono)
- ✅ Gestión de Clases (asociadas a grupos)
- ✅ Generación automática de Flujos con IA (guiones literales)
- ✅ CRUD completo de todas las entidades

---

## 🚀 Features Prioritarias para MVP (Alta Prioridad)

### 1. **Seguimiento de Progreso de Clase** ⭐⭐⭐
**Valor:** Permite al profesor marcar qué flujos completó y ver el progreso en tiempo real.

**Implementación:**
- Agregar campo `completado` (BOOLEAN) a la tabla `flujos`
- Agregar campo `fecha_clase` (DATETIME) a la tabla `clases` (cuando se da la clase)
- Endpoint: `PUT /api/flujos/:id/completar` - Marcar flujo como completado
- Endpoint: `GET /api/clases/:id/progreso` - Obtener progreso de la clase

**Por qué es importante:**
- Mide engagement (¿completan los flujos?)
- Permite reanudar clases
- Feedback visual del progreso

**Complejidad:** Baja ⚡

---

### 2. **Notas/Observaciones durante la Clase** ⭐⭐⭐
**Valor:** El profesor puede tomar notas rápidas mientras da la clase.

**Implementación:**
- Nueva tabla `notas_clase`:
  - `id`, `clase_id`, `flujo_id` (opcional), `nota` (TEXT), `created_at`
- Endpoints:
  - `POST /api/clases/:id/notas` - Crear nota
  - `GET /api/clases/:id/notas` - Obtener todas las notas
  - `PUT /api/notas/:id` - Actualizar nota
  - `DELETE /api/notas/:id` - Eliminar nota

**Por qué es importante:**
- Valor inmediato para el profesor
- Permite mejorar clases futuras
- Mide uso real de la app

**Complejidad:** Baja ⚡

---

### 3. **Evaluación Rápida Post-Clase** ⭐⭐⭐
**Valor:** Feedback rápido después de dar la clase (¿cómo fue? ¿qué mejorar?).

**Implementación:**
- Agregar campos a `clases`:
  - `calificacion` (INT 1-5) - ¿Qué tan bien fue la clase?
  - `feedback` (TEXT) - Notas del profesor sobre la clase
  - `fecha_evaluacion` (DATETIME)
- Endpoint: `POST /api/clases/:id/evaluar`

**Por qué es importante:**
- Mide satisfacción
- Genera datos para mejorar
- Feedback loop rápido

**Complejidad:** Baja ⚡

---

### 4. **Historial de Clases Dadas** ⭐⭐
**Valor:** Ver qué clases se han dado y cuándo.

**Implementación:**
- Endpoint: `GET /api/clases/historial` - Clases con `fecha_clase` no nula
- Filtrar por grupo, fecha, etc.
- Ordenar por fecha más reciente

**Por qué es importante:**
- Mide frecuencia de uso
- Permite revisar clases pasadas
- Datos para analytics

**Complejidad:** Muy Baja ⚡⚡

---

## 🎨 Features de Mejora de UX (Media Prioridad)

### 5. **Duplicar/Clonar Clases** ⭐⭐
**Valor:** Reutilizar clases existentes como plantilla.

**Implementación:**
- Endpoint: `POST /api/clases/:id/duplicar`
- Copia la clase y todos sus flujos
- Permite cambiar grupo, tema, etc.

**Complejidad:** Media ⚡⚡

---

### 6. **Búsqueda y Filtros** ⭐⭐
**Valor:** Encontrar clases/grupos rápidamente.

**Implementación:**
- `GET /api/clases?buscar=tema&grupo_id=1&nivel=Principiante`
- `GET /api/grupos?buscar=nombre`

**Complejidad:** Baja ⚡

---

### 7. **Estadísticas Básicas** ⭐
**Valor:** Dashboard simple con métricas.

**Implementación:**
- `GET /api/estadisticas`
- Total de grupos, clases, flujos
- Clases dadas este mes
- Promedio de calificación

**Complejidad:** Media ⚡⚡

---

## 🔮 Features Futuras (Baja Prioridad para MVP)

### 8. **Compartir Clases entre Profesores**
- Sistema de usuarios/profesores
- Compartir clases con otros profesores
- Biblioteca de clases compartidas

**Complejidad:** Alta ⚡⚡⚡

---

### 9. **Plantillas de Clases**
- Guardar clases como plantillas
- Categorías de plantillas
- Biblioteca de plantillas

**Complejidad:** Media ⚡⚡

---

### 10. **Exportar/Importar**
- Exportar clase a PDF/JSON
- Importar desde archivo
- Compartir fuera de la app

**Complejidad:** Media ⚡⚡

---

## 📊 Recomendación para MVP

### Fase 1 (Lanzamiento Inicial) - 1-2 semanas:
1. ✅ Seguimiento de Progreso de Clase
2. ✅ Notas/Observaciones durante la Clase
3. ✅ Evaluación Rápida Post-Clase
4. ✅ Historial de Clases Dadas

### Fase 2 (Mejoras Inmediatas) - 1 semana:
5. ✅ Duplicar/Clonar Clases
6. ✅ Búsqueda y Filtros

### Fase 3 (Post-MVP) - Según feedback:
7. Estadísticas Básicas
8. Otras features según demanda

---

## 🎯 Métricas para Medir Aceptación

1. **Engagement:**
   - Número de clases creadas
   - Número de flujos completados
   - Frecuencia de uso

2. **Satisfacción:**
   - Calificaciones promedio de clases
   - Feedback de profesores
   - Tasa de reutilización (clases duplicadas)

3. **Adopción:**
   - Número de grupos activos
   - Clases dadas por semana
   - Uso de notas/observaciones

4. **Retención:**
   - Profesores que vuelven a usar la app
   - Clases dadas consecutivas
   - Tiempo promedio en la app

---

## 💡 Consideraciones Técnicas

- Todas las features sugeridas son **compatibles** con la estructura actual
- No requieren cambios mayores en la arquitectura
- Pueden implementarse de forma incremental
- Permiten medir aceptación sin complejidad excesiva

---

## 🚦 Priorización Final

**Must Have para MVP:**
1. Seguimiento de Progreso
2. Notas/Observaciones
3. Evaluación Post-Clase
4. Historial

**Nice to Have:**
5. Duplicar Clases
6. Búsqueda/Filtros

**Future:**
7. Estadísticas
8. Compartir
9. Exportar/Importar

