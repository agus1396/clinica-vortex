import express from "express";
import {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointment,
  deleteAppointmentPermanent
} from "../controllers/appointmentController.js";
import auth from "../middleware/auth.js";
import checkRole from "../middleware/checkRole.js";

const router = express.Router();

// Crear un nuevo turno
router.post("/", auth, checkRole("admin", "recepcion"), createAppointment);

// Listar todos los turnos
router.get("/", auth, checkRole("admin", "recepcion"), getAllAppointments);

// Detalle de un turno
router.get("/:id", auth, checkRole("admin", "recepcion"), getAppointmentById);

// Editar un turno
router.patch("/:id", auth, checkRole("admin", "recepcion"), updateAppointment);

// Eliminación definitiva de turnos cancelados
router.delete("/:id/permanent", auth, checkRole("admin", "recepcion"), deleteAppointmentPermanent);

export default router;
