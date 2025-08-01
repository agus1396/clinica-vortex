import express from "express";
import {
  loginUser,
  getProfile,
  forgotPassword,
  resetPassword
} from "../controllers/authController.js";
import auth from "../middleware/auth.js";

const router = express.Router();

// Ruta para iniciar sesión
router.post("/login", loginUser);

// Ruta para obtener el perfil del usuario autenticado
router.get("/me", auth, getProfile);

// Ruta para el recupero de contraseña
router.post("/forgot-password", forgotPassword);

// Ruta para el reseteo de contraseña 
router.post("/reset-password", resetPassword);
export default router;
