import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Crée le token (contient l'id et le rôle)
const makeToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

const publicUser = (u) => ({ id: u._id, nom: u.nom, email: u.email, role: u.role });

// Inscription
export const signup = async (req, res) => {
  try {
    const { nom, email, password, role } = req.body;

    if (!nom || !email || !password) {
      return res.status(400).json({ message: "Tous les champs sont obligatoires." });
    }

    // Admin autorisé seulement si le .env le permet
    const wantsAdmin = role === "admin";
    if (wantsAdmin && process.env.ALLOW_ADMIN_SIGNUP !== "true") {
      return res.status(403).json({ message: "L'inscription admin est désactivée." });
    }

    const existe = await User.findOne({ email: email.toLowerCase() });
    if (existe) {
      return res.status(409).json({ message: "Cet e-mail est déjà utilisé." });
    }

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      nom,
      email,
      password: hash,
      role: wantsAdmin ? "admin" : "user",
    });

    res.status(201).json({ token: makeToken(user), user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};

// Connexion
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user || !(await bcrypt.compare(password || "", user.password))) {
      return res.status(401).json({ message: "E-mail ou mot de passe incorrect." });
    }

    res.json({ token: makeToken(user), user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur." });
  }
};