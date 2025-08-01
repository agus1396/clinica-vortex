import User from "../models/user.js";

// POST /users - Registrar nuevo usuario (admin)
export const registerUser = async (req, res) => {
  try {
    const allowedFields = ["name", "email", "password", "role"];
    const receivedFields = Object.keys(req.body);

    const isValid = receivedFields.every((field) =>
      allowedFields.includes(field)
    );

    if (!isValid) {
      return res
        .status(400)
        .send({ error: "Campos inválidos en la solicitud" });
    }

    const user = new User(req.body);
    await user.save();

    res.status(201).send({
      message: "Usuario creado correctamente",
      user,
    });
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
};

// GET /users - Listar todos los usuarios dados de alta
export const getAllUsers = async (req, res) => {
  const match = {}; //Para filtrar
  const sort = {}; //Para ordenar

  // Filtro por rol (ej: /users?role=recepcion)
  if (req.query.role) {
    match.role = req.query.role.toLowerCase(); // Aseguramos minúscula
  }

  // Filtro por estado activo/inactivo (ej: /users?active=true)
  if (req.query.active) {
    match.active = req.query.active === "true"; // Convierte el string a booleano
  }

  // Ordenamiento (ej: /users?sortBy=name:desc)
  if (req.query.sortBy) {
    const parts = req.query.sortBy.split(":");
    sort[parts[0]] = parts[1] === "desc" ? -1 : 1;
  }

  // Paginación (ej: /users?limit=5&skip=10)
  const limit = parseInt(req.query.limit);
  const skip = parseInt(req.query.skip);

  try {
    const users = await User.find(match)
      .limit(limit)
      .skip(skip)
      .sort(sort)
      .select("-password"); // Ocultamos el campo password

    res.status(200).send(users);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// GET /users/:id - Obtener un usuario por ID (solo admin)
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).send({ error: "Usuario no encontrado" });
    }

    res.status(200).send(user);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// PATCH /users/:id - Editar un usuario (solo admin)
export const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).send({ error: "Usuario no encontrado" });
    }

    // Campos permitidos para editar
    const allowedFields = ["name", "role", "email"];
    const receivedFields = Object.keys(req.body);

    const isValid = receivedFields.every((field) =>
      allowedFields.includes(field)
    );

    if (!isValid) {
      return res
        .status(400)
        .send({ error: "Campos inválidos en la solicitud" });
    }

    // Validar que el nuevo email no exista en otro usuario
    if (req.body.email && req.body.email !== user.email) {
      const existingEmail = await User.findOne({ email: req.body.email });
      if (existingEmail) {
        return res.status(400).send({ error: "Este email ya está registrado" });
      }
    }

    // Actualiza los campos permitidos
    receivedFields.forEach((field) => {
      user[field] = req.body[field];
    });

    await user.save();
    res
      .status(200)
      .send({ message: "Usuario actualizado correctamente", user });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// DELETE /users/:id - Baja de un usuario (solo admin), no se elimina.
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).send({ error: "Usuario no encontrado" });
    }

    // Baja lógica: lo marcamos como inactivo
    user.active = false;
    await user.save();

    res
      .status(200)
      .send({ message: "Usuario dado de baja correctamente", user });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// PATCH /users/:id/reactivate - Reactiva un usuario dado de baja (solo admin)
export const reactivateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).send({ error: "Usuario no encontrado" });
    }

    if (user.active) {
      return res.status(400).send({ error: "El usuario ya está activo" });
    }

    user.active = true;
    await user.save();

    res.status(200).send({ message: "Usuario reactivado correctamente", user });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// DELETE /users/:id/permanent - Eliminación definitiva de un usuario (solo si está inactivo)
export const deleteUserPermanent = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).send({ error: "Usuario no encontrado" });
    }

    if (user.active) {
      return res
        .status(400)
        .send({ error: "El usuario debe estar inactivo para eliminarlo definitivamente" });
    }

    await user.deleteOne(); // Elimina el documento de la base de datos de forma permanente 
    res
      .status(200)
      .send({ message: "Usuario eliminado de forma permanente", user });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};
