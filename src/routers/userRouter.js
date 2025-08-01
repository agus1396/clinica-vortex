import express from "express";
import {
  registerUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  reactivateUser,
  deleteUserPermanent
} from "../controllers/userController.js";
import auth from "../middleware/auth.js";
import checkRole from "../middleware/checkRole.js";

const router = express.Router();

// Crear un nuevo usuario 
router.post("/", auth, checkRole("admin"), registerUser);

// Obtener todos los usuarios con filtros, paginación y ordenamiento 
router.get("/", auth, checkRole("admin"), getAllUsers);

// Obtener un usuario por ID
router.get("/:id", auth, checkRole("admin"), getUserById);

// Editar un usuario
router.patch("/:id", auth, checkRole("admin"), updateUser);

// Dar de baja lógica a un usuario
router.delete("/:id", auth, checkRole("admin"), deleteUser);

// Reactivar un usuario inactivo
router.patch("/:id/reactivate", auth, checkRole("admin"), reactivateUser);

// Eliminación definitiva de un usuario (solo admin)
router.delete("/:id/permanent", auth, checkRole("admin"), deleteUserPermanent);

export default router;
