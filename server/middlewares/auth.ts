import { storage } from "../storage";

const auth = async (req: any, res: any, next: any) => {
  console.log("🔐 Middleware auth: req.isAuthenticated()", req.isAuthenticated());
  console.log("🔐 req.user:", req.user);
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "No autorizado" });
  }

  try {
    // Obtener el usuario con suscriptor
    const userWithSuscriptor = await storage.getUserWithSuscriptor(req.user.id);
    if (!userWithSuscriptor || !userWithSuscriptor.suscriptor) {
      return res.status(403).json({ message: "Suscriptor no encontrado" });
    }

    // Agregar suscriptor_id al req.user
    req.user.suscriptor_id = userWithSuscriptor.suscriptor.id;
    console.log("🔐 suscriptor_id agregado:", req.user.suscriptor_id);
    next();
  } catch (error) {
    console.error("Error en middleware auth:", error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
};

export default auth;