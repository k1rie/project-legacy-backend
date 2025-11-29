import express from "express";
import dotenv from "dotenv";
import groupsRoutes from "./routes/groups.routes.js";
import classesRoutes from "./routes/classes.routes.js";
import flujosRoutes from "./routes/flujos.routes.js";
import apuntesRoutes from "./routes/apuntes.routes.js";
import tareasRoutes from "./routes/tareas.routes.js";
import cors from "cors";

dotenv.config();

const app = express();

// Middlewares básicos
app.use(express.json());
app.use(cors());
// Rutas principales de la API
app.use("/api/grupos", groupsRoutes);
app.use("/api/clases", classesRoutes);
app.use("/api/flujos", flujosRoutes);
app.use("/api/apuntes", apuntesRoutes);
app.use("/api/tareas", tareasRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});