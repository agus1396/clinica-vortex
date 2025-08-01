import express from "express";
import {
  createPatient,
  getAllPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  reactivatePatient,
  deletePatientPermanent
} from "../controllers/patientController.js";
import auth from "../middleware/auth.js";
import checkRole from "../middleware/checkRole.js";

const router = express.Router();

// Crear paciente 
router.post("/", auth, checkRole("admin", "recepcion"), createPatient);

// Listar todos los pacientes 
router.get("/", auth, checkRole("admin", "recepcion"), getAllPatients);

// Detalle de un paciente 
router.get("/:id", auth, checkRole("admin", "recepcion"), getPatientById);

// Editar un paciente
router.patch("/:id", auth, checkRole("admin", "recepcion"), updatePatient);

// Dar de baja lógica
router.delete("/:id", auth, checkRole("admin", "recepcion"), deletePatient);

// Reactivar paciente
router.patch("/:id/reactivate", auth, checkRole("admin", "recepcion"), reactivatePatient);

// Eliminación definitiva de un paciente (solo admin)
router.delete("/:id/permanent", auth, checkRole("admin"), deletePatientPermanent);

export default router;
