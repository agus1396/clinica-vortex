const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    // Verificamos que el usuario exista y tenga un rol permitido
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).send({
        //Intentará acceder a req.user.role, pero solo si req.user existe. Si no existe, devolverá undefined y leeremos "desconocido"
        error: `Acceso denegado: tu rol "${req.user?.role || 'desconocido'}" no tiene permiso para esta acción` 
      });
    }

    next(); 
  };
};

export default checkRole;