import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcrypt";
import { storage } from "./storage";

// Configure Passport Local Strategy
passport.use(
  new LocalStrategy(
    {
      usernameField: "nitUsuario",
      passwordField: "password",
      passReqToCallback: true,
    },
    async (req, nitUsuario, password, done) => {
      try {
        // Get nitCopropiedad from request body
        const nitCopropiedad = req.body?.nitCopropiedad;

        if (!nitCopropiedad) {
          return done(null, false, { message: "NIT de copropiedad requerido" });
        }

        const user = await storage.getUserByNitAndCopropiedad(nitUsuario, nitCopropiedad);

        if (!user) {
          return done(null, false, { message: "Usuario no encontrado" });
        }

        if (!user.activo) {
          return done(null, false, { message: "Usuario inactivo" });
        }

        // For now, we'll do plain text comparison
        // TODO: Implement proper password hashing with bcrypt
        const isValidPassword = password === user.password;

        if (!isValidPassword) {
          return done(null, false, { message: "Contraseña incorrecta" });
        }

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }
  )
);

// Serialize user for session
passport.serializeUser((user: any, done) => {
  // Ensure id is a string for session storage
  let id: string;
  if (Buffer.isBuffer(user.id)) {
    // Convert buffer to UUID string
    const hex = user.id.toString('hex');
    id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
  } else if (typeof user.id === 'string') {
    id = user.id;
  } else {
    return done(new Error('Invalid user id type'));
  }
  done(null, id);
});

// Deserialize user from session
passport.deserializeUser(async (id: any, done) => {
  try {
    // Handle case where id might be a buffer (from session store)
    let userId: string;
    if (Buffer.isBuffer(id)) {
      // Convert buffer to UUID string
      const hex = id.toString('hex');
      userId = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
    } else if (typeof id === 'string') {
      userId = id;
    } else if (id && typeof id === 'object' && id.type === 'Buffer' && Array.isArray(id.data)) {
      // Handle buffer serialized as JSON object
      const buffer = Buffer.from(id.data);
      const hex = buffer.toString('hex');
      userId = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
    } else if (id && typeof id === 'object' && id.id) {
      // If id is an object with id property (e.g., user object)
      userId = id.id;
    } else {
      throw new Error('Invalid user id type in session');
    }
    
    const user = await storage.getUser(userId);
    done(null, user);
  } catch (error) {
    done(error);
  }
});

export default passport;