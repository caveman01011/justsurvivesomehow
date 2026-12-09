// Use after protect: a valid token whose role is not admin gets 403.
export const admin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Admin access only." });
  }
  return next();
};
