import User from "../models/user.js";
import jwt from "jsonwebtoken";
import sendRecoveryEmail from "../utils/sendRecoveryEmail.js";

// POST /auth/login - Iniciar sesión y generar tokens
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findByCredentials(email, password);
    const accessToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();

    res.send({
      message: "Login exitoso",
      user,
      accessToken,
      refreshToken,
    });
  } catch (error) {
    res.status(400).send({ error: "Credenciales inválidas" });
  }
};

// GET /auth/me - Obtener el usuario autenticado
export const getProfile = async (req, res) => {
  res.send(req.user); // El middleware auth ya agregó el usuario a req.user
};

// POST /auth/forgot-password - Solicitud de recuperación de contraseña
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).send({ error: "Debes ingresar un email" });
    }

    // Buscamos si el usuario existe en la BD
    const user = await User.findOne({ email });
    if (!user) {
      // No revelamos si el mail existe o no, por seguridad
      return res.status(200).send({
        message: "Si el email es válido, se enviará un enlace de recuperación",
      });
    }

    // Generamos un token JWT con expiración corta
    const token = jwt.sign(
      { _id: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    // Enviamos el correo con el link
    await sendRecoveryEmail(user.email, token);

    res.status(200).send({
      message: "Se ha enviado un email con el enlace de recuperación",
    });
  } catch (error) {
    console.error("Error en forgotPassword:", error.message);
    res
      .status(500)
      .send({ error: "Ocurrió un error al procesar la solicitud" });
  }
};

// POST /auth/reset-password - Actualizar contraseña con token válido
export const resetPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;
    const token = req.query.token;

    if (!token || !newPassword) {
      return res
        .status(400)
        .send({ error: "Token y nueva contraseña son requeridos" });
    }

    // Verificamos el token y extraemos el ID
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded._id);

    if (!user) {
      return res.status(404).send({ error: "Usuario no encontrado" });
    }

    // Validación defensiva: aseguramos que el campo exista como array, esto es porque hay usuarios creados anteriores a la modificacion del modelo
    //.isArray devuelve ture o false según corresponda.
    if (!Array.isArray(user.resetTokenUsed)) {
      user.resetTokenUsed = [];
    }

    // Verificamos si el token ya fue usado
    if (user.resetTokenUsed.includes(token)) {
      return res.status(400).send({ error: "Este enlace ya fue utilizado" });
    }

    // Asignamos la nueva contraseña (se hashea en el .pre-"save" del modelo)
    user.password = newPassword;

    // Limpiamos tokens expirados
    //.filter: Es un método de los arrays que crea un nuevo array y mantiene los elementos para los que la función de retorno da true
    user.resetTokenUsed = user.resetTokenUsed.filter((tkn) => {
      try {
        jwt.verify(tkn, process.env.JWT_SECRET);
        return true; // Aún válido
      } catch (e) {
        return false; // Expirado o inválido
      }
    });

    // Marcamos el token como usado (evita reuso dentro del tiempo de validez)
    user.resetTokenUsed.push(token); //.push: Su función es agregar un nuevo elemento al final del array, el token en este caso

    await user.save();

    res.status(200).send({ message: "Contraseña actualizada correctamente" });
  } catch (error) {
    console.error("Error en resetPassword:", error.message);

    if (error.name === "TokenExpiredError") {
      return res
        .status(400)
        .send({ error: "El enlace ha expirado, solicita uno nuevo" });
    }

    res.status(500).send({ error: "No se pudo restablecer la contraseña" });
  }
};
