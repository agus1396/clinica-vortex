import Doctor from "../models/doctor.js";
import Appointment from "../models/appointment.js";

// POST /doctors - Registrar nuevo doctor (solo admin o recepcion)
export const createDoctor = async (req, res) => {
  try {
    const allowedFields = ["name", "license", "specialty", "notes"];
    const receivedFields = Object.keys(req.body);

    const isValid = receivedFields.every((field) =>
      allowedFields.includes(field)
    );

    if (!isValid) {
      return res
        .status(400)
        .send({ error: "Campos inválidos en la solicitud" });
    }

    // Validar que no exista un doctor con la misma matrícula
    const existingDoctor = await Doctor.findOne({ license: req.body.license });
    if (existingDoctor) {
      return res
        .status(400)
        .send({ error: "Ya existe un doctor con esa matrícula" });
    }

    const doctor = new Doctor(req.body);
    await doctor.save();

    res.status(201).send({
      message: "Doctor registrado correctamente",
      doctor,
    });
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
};

// GET /doctors - Listar todos los doctores con filtros
export const getAllDoctors = async (req, res) => {
  const match = {}; // Para filtros
  const sort = {}; // Para ordenamiento

  // Filtro por especialidad (ej: /doctors?specialty=pediatria)
  if (req.query.specialty) {
    match.specialty = req.query.specialty.toLowerCase(); // Aseguramos minúscula
  }

  // Filtro por estado activo/inactivo
  if (req.query.active) {
    match.active = req.query.active === "true";
  }

  // Ordenamiento (ej: /doctors?sortBy=name:asc)
  if (req.query.sortBy) {
    const parts = req.query.sortBy.split(":");
    sort[parts[0]] = parts[1] === "desc" ? -1 : 1;
  }

  // Paginación
  const limit = parseInt(req.query.limit);
  const skip = parseInt(req.query.skip);

  try {
    const doctors = await Doctor.find(match).limit(limit).skip(skip).sort(sort);

    res.status(200).send(doctors);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// GET /doctors/:id - Obtener el detalle de un doctor
export const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).send({ error: "Doctor no encontrado" });
    }

    res.status(200).send(doctor);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// PATCH /doctors/:id - Editar un doctor (admin o recepción)
export const updateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).send({ error: "Doctor no encontrado" });
    }

    // Campos permitidos para editar
    const allowedFields = ["name", "specialty", "notes"];
    const receivedFields = Object.keys(req.body);

    const isValid = receivedFields.every((field) =>
      allowedFields.includes(field)
    );

    if (!isValid) {
      return res
        .status(400)
        .send({ error: "Campos inválidos en la solicitud" });
    }

    // Actualizar campos válidos
    receivedFields.forEach((field) => {
      doctor[field] = req.body[field];
    });

    await doctor.save();
    res
      .status(200)
      .send({ message: "Doctor actualizado correctamente", doctor });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// DELETE /doctors/:id - Baja lógica de un doctor (admin o recepción)
export const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).send({ error: "Doctor no encontrado" });
    }

    // Verificamos si el doctor tiene turnos pendientes
    const hasPendingAppointments = await Appointment.exists({
      //.exists solo devuelve true o false, ideal para esto, find me devolvería un array.
      doctor: doctor._id,
      status: "pendiente",
    });

    if (hasPendingAppointments) {
      return res.status(400).send({
        error: "No se puede dar de baja a un doctor con turnos pendientes",
      });
    }

    doctor.active = false;
    await doctor.save();

    res
      .status(200)
      .send({ message: "Doctor dado de baja correctamente", doctor });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// PATCH /doctors/:id/reactivate - Reactiva un doctor (admin o recepción)
export const reactivateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).send({ error: "Doctor no encontrado" });
    }

    if (doctor.active) {
      return res.status(400).send({ error: "El doctor ya está activo" });
    }

    doctor.active = true;
    await doctor.save();

    res
      .status(200)
      .send({ message: "Doctor reactivado correctamente", doctor });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// DELETE /doctors/:id/permanent - Eliminación definitiva de un doctor
export const deleteDoctorPermanent = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).send({ error: "Doctor no encontrado" });
    }

    if (doctor.active) {
      return res.status(400).send({
        error: "El doctor debe estar inactivo para eliminarlo permanentemente",
      });
    }

    // Verificamos que no tenga turnos asociados
    const hasAppointments = await Appointment.exists({ doctor: doctor._id });

    if (hasAppointments) {
      return res.status(400).send({
        error: "No se puede eliminar: El doctor tiene turnos asignados",
      });
    }

    await doctor.deleteOne();

    res.status(200).send({
      message: "Doctor eliminado de forma permanente",
      doctor,
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};
