import Patient from "../models/patient.js";
import Appointment from "../models/appointment.js";

// POST /patients - Crear un nuevo paciente (admin y recepcion)
export const createPatient = async (req, res) => {
  try {
    const allowedFields = ["name", "dni", "coverage", "birthDate", "notes"];
    const receivedFields = Object.keys(req.body);

    const isValid = receivedFields.every((field) =>
      allowedFields.includes(field)
    );

    if (!isValid) {
      return res.status(400).send({ error: "Campos inválidos en la solicitud" });
    }

    //  Valida que no exista ya un paciente con ese DNI
    const existingPatient = await Patient.findOne({ dni: req.body.dni });
    if (existingPatient) {
      return res.status(400).send({ error: "Ya existe un paciente con ese DNI" });
    }

    // Guardamos
    const patient = new Patient(req.body);
    await patient.save();

    res.status(201).send({
      message: "Paciente creado correctamente",
      patient,
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// GET /patients - Listar pacientes con filtros, paginación y ordenamiento
export const getAllPatients = async (req, res) => {
  const match = {}; // Filtros
  const sort = {}; // Ordenamiento

  // Filtro por nombre (coincidencia parcial, sin mayúsculas)
  if (req.query.name) {
    //$regex (regular expresion): Operador MongoDB que permite buscar coincidencias de texto parciales o con patrones
    //$options: "i": es una opción de insensibilidad a mayúsculas
    match.name = { $regex: req.query.name, $options: "i" };
  }

  // Filtro por DNI exacto
  if (req.query.dni) {
    match.dni = req.query.dni;
  }

  // Filtro por cobertura médica
  if (req.query.coverage) {
    match.coverage = req.query.coverage.toLowerCase(); // Aseguramos minúscula
  }

  // Filtro por estado activo/inactivo 
  if (req.query.active) {
    match.active = req.query.active === "true";
  }

  // Ordenamiento (ej: ?sortBy=name:desc)
  if (req.query.sortBy) {
    const parts = req.query.sortBy.split(":");
    sort[parts[0]] = parts[1] === "desc" ? -1 : 1;
  }

  // Paginación
  const limit = parseInt(req.query.limit);
  const skip = parseInt(req.query.skip);

  try {
    const patients = await Patient.find(match)
      .limit(limit)
      .skip(skip)
      .sort(sort);

    res.status(200).send(patients);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// GET /patients/:id - Obtener el detalle de un paciente
export const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).send({ error: "Paciente no encontrado" });
    }

    res.status(200).send(patient);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// PATCH /patients/:id - Editar paciente (admin o recepción)
export const updatePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).send({ error: "Paciente no encontrado" });
    }

    // Campos permitidos para editar
    const allowedFields = ["name", "coverage", "birthDate", "notes"];
    const receivedFields = Object.keys(req.body);

    const isValid = receivedFields.every((field) =>
      allowedFields.includes(field)
    );

    if (!isValid) {
      return res
        .status(400)
        .send({ error: "Campos inválidos en la solicitud" });
    }

    // Actualizar los campos válidos
    receivedFields.forEach((field) => {
      patient[field] = req.body[field];
    });

    await patient.save();

    res.status(200).send({
      message: "Paciente actualizado correctamente",
      patient,
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// DELETE /patients/:id - Baja lógica de un paciente (admin o recepción)
export const deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).send({ error: "Paciente no encontrado" });
    }

    patient.active = false;
    await patient.save();

    res
      .status(200)
      .send({ message: "Paciente dado de baja correctamente", patient });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// PATCH /patients/:id/reactivate - Reactiva un paciente dado de baja (admin o recepción)
export const reactivatePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).send({ error: "Paciente no encontrado" });
    }

    if (patient.active) {
      return res.status(400).send({ error: "El paciente ya está activo" });
    }

    patient.active = true;
    await patient.save();

    res.status(200).send({
      message: "Paciente reactivado correctamente",
      patient
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// DELETE /patients/:id/permanent - Eliminación definitiva de un paciente
export const deletePatientPermanent = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).send({ error: "Paciente no encontrado" });
    }

    if (patient.active) {
      return res
        .status(400)
        .send({ error: "El paciente debe estar inactivo para poder eliminarlo" });
    }

    // Verificamos que no tenga ningún turno asignado
    const hasAppointments = await Appointment.exists({ patient: patient._id }); //.exists devuelve un objeto con solo el id del primer documento que cumple la condición

    if (hasAppointments) {
      return res.status(400).send({
        error: "No se puede eliminar: el paciente tiene turnos asociados",
      });
    }

    await patient.deleteOne();

    res.status(200).send({
      message: "Paciente eliminado de forma permanente",
      patient,
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};
