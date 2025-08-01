import express from "express";
import dotenv from "dotenv";
import connectDB from "./db/mongoose.js"; // Conexión a la BD
import userRouter from "./routers/userRouter.js"; 
import authRouter from "./routers/authRouter.js";
import patientRouter from "./routers/patientRouter.js" 
import doctorRouter from "./routers/doctorRouter.js" 
import appointmentRouter from "./routers/appointmentRouter.js";

// Carga variables de entorno desde el archivo .env
dotenv.config();

// Conecta a MongoDB Atlas
await connectDB();

// Crea una instancia de la app de Express
const app = express();

// Middleware para interpretar JSON en los requests
app.use(express.json());

// Ruta base para confirmar funcionamiento
app.get("/", (req, res) => {
  res.send("✅ API Clínica Vortex funcionando correctamente");
});

// Rutas Principales
app.use("/users", userRouter);
app.use("/auth", authRouter);
app.use("/patients", patientRouter);
app.use("/doctors", doctorRouter);
app.use("/appointments", appointmentRouter);

// Define el puerto desde el .env o por defecto 3000
const PORT = process.env.PORT || 3000;

// Inicia el servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});
