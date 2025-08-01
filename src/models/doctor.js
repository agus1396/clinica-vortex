import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    license: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    specialty: {
      type: String,
      required: true,
      enum: ["clinica", "cardiologia", "traumatologia", "pediatria", "dermatologia"],
      trim: true,
      lowercase: true,
    },
    active: {
      type: Boolean,
      default: true,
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

const Doctor = mongoose.model("Doctor", doctorSchema);
export default Doctor;
