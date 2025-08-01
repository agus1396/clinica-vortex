import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    dni: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    coverage: {
      type: String,
      required: true,
      enum: ["osde", "pami", "galeno", "sancor", "ninguna"],
      trim: true,
      lowercase: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
    birthDate: {
      type: Date,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    strict: "throw", // Evita que se guarden campos no definidos
  }
);

const Patient = mongoose.model("Patient", patientSchema);
export default Patient;
