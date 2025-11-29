import { Router } from "express";
import {
  getTareasByClase,
  getTareaById,
  getTareaByLink,
  createTareaFromAI,
  updateTarea,
  deleteTarea
} from "../controllers/tareas.controller.js";

const router = Router();

// Obtener todas las tareas de una clase
router.get("/clase/:claseId", getTareasByClase);

// Obtener una tarea por ID (privado)
router.get("/:id", getTareaById);

// Obtener tarea por link único (público para alumnos)
router.get("/publico/:link", getTareaByLink);

// Generar y crear tarea automáticamente usando OpenAI
router.post("/ai", createTareaFromAI);

// Actualizar una tarea
router.put("/:id", updateTarea);

// Eliminar una tarea
router.delete("/:id", deleteTarea);

export default router;

