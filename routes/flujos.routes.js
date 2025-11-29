import { Router } from "express";
import {
  getFlujosByClase,
  getFlujoById,
  createFlujo,
  createFlujosFromAI,
  updateFlujo,
  deleteFlujo
} from "../controllers/flujos.controller.js";

const router = Router();

// Obtener todos los flujos de una clase
router.get("/clase/:claseId", getFlujosByClase);

// Obtener un flujo por ID
router.get("/:id", getFlujoById);

// Crear un nuevo flujo
router.post("/", createFlujo);

// Crear múltiples flujos desde respuesta de OpenAI
router.post("/ai", createFlujosFromAI);

// Actualizar un flujo
router.put("/:id", updateFlujo);

// Eliminar un flujo
router.delete("/:id", deleteFlujo);

export default router;

