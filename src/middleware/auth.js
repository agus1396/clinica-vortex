import jwt from "jsonwebtoken";
import User from "../models/user.js";

const auth = async (req, res, next) => {
  try {
    const authHeader = req.header("Authorization"); //Obtenemos el valor del encabezado 'Authorization' del request

    // Si no existe el header o no empieza con "Bearer" se devuelve error
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).send({ error: "Token no provisto" });
    }

    const token = authHeader.replace("Bearer ", ""); //Se le quita la palabra "Bearer" del encabezado
    const decoded = jwt.verify(token, process.env.JWT_SECRET); //Decodifica el token, si está vencido o manipulado va a tirar un error

    //Busca en la BD usando el id del token decodificado
    const user = await User.findById(decoded._id);
    if (!user || !user.active) {
      return res.status(401).send({ error: "Usuario no autorizado" });
    }

    // Adjuntamos el usuario autenticado al request
    req.user = user;
    req.token = token; // Adjuntamos también el token por si es necesario luego (logout, logs, etc.)
    next(); //Func de express para continuar con la ejecución del endpoint protegido
  } catch (error) {
    res.status(401).send({ error: "Token inválido o expirado" });
  }
};

export default auth;
