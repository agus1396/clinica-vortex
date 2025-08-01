import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Patient",
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Doctor",
    },
    date: {
      type: Date, //YYYY-MM-DDTHH:mm
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ["pendiente", "realizado", "cancelado"],
      default: "pendiente",
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    strict: "throw",
  }
);

const Appointment = mongoose.model("Appointment", appointmentSchema);
export default Appointment;
