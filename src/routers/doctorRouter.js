import express from "express";
import {
  createDoctor,
  getAllDoctors,
  getDoctorById,
  updateDoctor,
  deleteDoctor,
  reactivateDoctor,
  deleteDoctorPermanent
} from "../controllers/doctorController.js";
import auth from "../middleware/auth.js";
import checkRole from "../middleware/checkRole.js";

const router = express.Router();

// Crear un nuevo doctor 
router.post("/", auth, checkRole("admin", "recepcion"), createDoctor);

// Listar todos los doctores 
router.get("/", auth, checkRole("admin", "recepcion"), getAllDoctors);

// Detalle de un doctor 
router.get("/:id", auth, checkRole("admin", "recepcion"), getDoctorById);

// Editar un doctor
router.patch("/:id", auth, checkRole("admin", "recepcion"), updateDoctor);

// Dar de baja lógica
router.delete("/:id", auth, checkRole("admin", "recepcion"), deleteDoctor);

// Reactivar doctor
router.patch("/:id/reactivate", auth, checkRole("admin", "recepcion"), reactivateDoctor);

// Eliminar definitivamente un doctor (solo admin)
router.delete("/:id/permanent", auth, checkRole("admin"), deleteDoctorPermanent);

export default router;
