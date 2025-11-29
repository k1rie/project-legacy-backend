import { Router } from "express";
import {
  getApuntesByClase,
  getApunteById,
  getApunteByLink,
  createApunteFromAI,
  updateApunte,
  deleteApunte
} from "../controllers/apuntes.controller.js";

const router = Router();

// Obtener todos los apuntes de una clase
router.get("/clase/:claseId", getApuntesByClase);

// Obtener un apunte por ID (privado)
router.get("/:id", getApunteById);

// Obtener apunte por link único (público para alumnos)
router.get("/publico/:link", getApunteByLink);

// Generar y crear apunte automáticamente usando OpenAI
router.post("/ai", createApunteFromAI);

// Actualizar un apunte
router.put("/:id", updateApunte);

// Eliminar un apunte
router.delete("/:id", deleteApunte);

export default router;

