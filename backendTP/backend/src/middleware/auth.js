import jwt from "jsonwebtoken";
/** Verify the bearer token issued by the auth controller and attach its claims. */
export const protect = (req, res, next) => {
  const authorization = req.headers.authorization || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Authentification requise." });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ message: "La configuration JWT est manquante." });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ message: "Token invalide ou expiré." });
  }
};
