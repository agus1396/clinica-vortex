import Appointment from "../models/appointment.js";
import Doctor from "../models/doctor.js";
import Patient from "../models/patient.js";

// POST /appointments - Crear nuevo turno (admin o recepcion)
export const createAppointment = async (req, res) => {
  try {
    const allowedFields = ["patient", "doctor", "date", "notes"];
    const receivedFields = Object.keys(req.body);

    // Validamos que no haya campos extraños
    const isValid = receivedFields.every((field) =>
      allowedFields.includes(field)
    );
    if (!isValid) {
      return res
        .status(400)
        .send({ error: "Campos inválidos en la solicitud" });
    }

    // Validamos que el doctor exista y esté activo
    const doctor = await Doctor.findById(req.body.doctor);
    if (!doctor || !doctor.active) {
      return res.status(400).send({ error: "Doctor no encontrado o inactivo" });
    }

    // Validamos que el paciente exista y esté activo
    const patient = await Patient.findById(req.body.patient);
    if (!patient || !patient.active) {
      return res
        .status(400)
        .send({ error: "Paciente no encontrado o inactivo" });
    }

    // Convertimos la fecha a objeto Date
    const appointmentDate = new Date(req.body.date);

    if (isNaN(appointmentDate)) {
      return res
        .status(400)
        .send({ error: "Fecha inválida. Usa formato ISO (YYYY-MM-DDTHH:mm)" });
    }

    // Validamos que sea día de semana (lunes a viernes)
    const day = appointmentDate.getDay(); // 0: domingo, 6: sábado
    if (day === 0 || day === 6) {
      return res
        .status(400)
        .send({ error: "Los turnos solo pueden asignarse de lunes a viernes" });
    }

    // Validamos que no sea una fecha anterior a hoy
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reseteamos hora para comparar solo fecha

    const appointmentDay = new Date(appointmentDate);
    appointmentDay.setHours(0, 0, 0, 0);

    if (appointmentDay < today) {
      return res.status(400).send({
        error:
          "No se pueden asignar turnos en días anteriores al día de la fecha",
      });
    }

    // Validamos horario permitido: 08:00 a 13:00 y 14:00 a 20:00 (almuerzo de 13 a 14)
    const hour = appointmentDate.getHours();
    const minutes = appointmentDate.getMinutes();

    const isValidHour = (hour >= 8 && hour < 13) || (hour >= 14 && hour < 20);

    if (!isValidHour) {
      return res.status(400).send({
        error: "Horario inválido. El turno debe ser entre 08-13 o 14-20 hs",
      });
    }

    // Validamos que el turno comience en :00 o :30
    if (minutes !== 0 && minutes !== 30) {
      return res
        .status(400)
        .send({ error: "El turno debe comenzar en punto o y media" });
    }

    // Verificamos que no exista otro turno del mismo doctor en esa fecha/hora exacta
    const existing = await Appointment.findOne({
      doctor: req.body.doctor,
      date: appointmentDate,
      status: { $ne: "cancelado" }, //Operador MongoDB "Not Equal", trae los turnos cuyo status no sea "cancelado"
    });

    if (existing) {
      return res.status(400).send({
        error: "El doctor ya tiene un turno asignado en esa fecha y hora",
      });
    }

    // Creamos el turno (estado pendiente por default)
    const appointment = new Appointment({
      ...req.body,
      date: appointmentDate, // Aseguramos que se guarde como Date real ya que en req.body.date esta viene como un string
    });

    await appointment.save();

    res.status(201).send({
      message: "Turno creado correctamente",
      appointment,
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// GET /appointments - Listar todos los turnos (admin o recepcion)
export const getAllAppointments = async (req, res) => {
  const match = {}; // Para aplicar filtros
  const sort = {}; // Para ordenar

  // Filtro por paciente (ej: /appointments?patient=ID)
  if (req.query.patient) {
    match.patient = req.query.patient;
  }

  // Filtro por doctor (ej: /appointments?doctor=ID)
  if (req.query.doctor) {
    match.doctor = req.query.doctor;
  }

  // Filtro por estado del turno (ej: /appointments?status=pendiente)
  if (req.query.status) {
    match.status = req.query.status.toLowerCase();
  }

  // Ordenamiento (ej: /appointments?sortBy=date:desc)
  if (req.query.sortBy) {
    const parts = req.query.sortBy.split(":");
    sort[parts[0]] = parts[1] === "desc" ? -1 : 1;
  }

  // Paginación (ej: /appointments?limit=5&skip=10)
  const limit = parseInt(req.query.limit);
  const skip = parseInt(req.query.skip);

  try {
    const appointments = await Appointment.find(match)
      .limit(limit)
      .skip(skip)
      .sort(sort)
      .populate("patient", "name dni") // Muestra datos clave del paciente
      .populate("doctor", "name specialty"); // Muestra datos clave del doctor

    res.status(200).send(appointments);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// GET /appointments/:id - Obtener el detalle de un turno
export const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("patient", "name dni")
      .populate("doctor", "name specialty");

    if (!appointment) {
      return res.status(404).send({ error: "Turno no encontrado" });
    }

    res.status(200).send(appointment);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// PATCH /appointments/:id - Actualizar estado u otros datos del turno
export const updateAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).send({ error: "Turno no encontrado" });
    }

    // Campos permitidos para editar (por ahora solo status y notas)
    const allowedFields = ["status", "notes"];
    const receivedFields = Object.keys(req.body);

    // Validamos que todos los campos enviados estén permitidos
    const isValid = receivedFields.every((field) =>
      allowedFields.includes(field)
    );

    if (!isValid) {
      return res
        .status(400)
        .send({ error: "Campos inválidos en la solicitud" });
    }

    // Validamos si se quiere cambiar el estado
    if (req.body.status) {
      const allowedStatuses = ["pendiente", "realizado", "cancelado"];
      if (!allowedStatuses.includes(req.body.status)) {
        return res.status(400).send({
          error:
            "Estado de turno inválido. Elija uno entre: pendiente, realizado o cancelado",
        });
      }
    }

    // Validamos que no haya solapamiento si el nuevo estado es pendiente o realizado
    if (["pendiente", "realizado"].includes(req.body.status)) {
      const conflicting = await Appointment.findOne({
        doctor: appointment.doctor,
        date: appointment.date,
        status: { $in: ["pendiente", "realizado"] }, // $ in (include) = incluye cualquiera de estos valores
        _id: { $ne: appointment._id }, // Ignoramos el turno actual, si no se va a encontrar a si mismo
      });

      if (conflicting) {
        return res.status(400).send({
          error: "Ya existe otro turno activo en ese horario para este doctor",
        });
      }
    }

    // Actualiza los campos permitidos
    receivedFields.forEach((field) => {
      appointment[field] = req.body[field];
    });

    await appointment.save();

    res.status(200).send({
      message: "Turno actualizado correctamente",
      appointment,
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// DELETE /appointments/:id/permanent - Eliminar turno cancelado de forma definitiva
export const deleteAppointmentPermanent = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).send({ error: "Turno no encontrado" });
    }

    if (appointment.status !== "cancelado") {
      return res.status(400).send({
        error: "Solo se pueden eliminar turnos con estado 'cancelado'",
      });
    }

    await appointment.deleteOne();

    res
      .status(200)
      .send({ message: "Turno eliminado de forma permanente", appointment });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};
