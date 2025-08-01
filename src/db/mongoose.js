import mongoose from "mongoose";
import dotenv from "dotenv";

// Cargar las variables de entorno desde .env
dotenv.config();

// Función de conexión reutilizable
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL);
    console.log("✅ Conectado a MongoDB Atlas");
  } catch (error) {
    console.error("❌ Error al conectar a MongoDB:", error.message);
    process.exit(1); // Salir si la conexión falla
  }
};

export default connectDB;
