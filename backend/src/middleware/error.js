// Unknown route: placed after every router.
export const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// Central error handler: placed last, Express knows it by its 4 arguments.
export const errorHandler = (err, _req, res, _next) => {
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors).map((e) => e.message).join(" ");
    return res.status(400).json({ message });
  }
  if (err.name === "CastError") {
    const message = err.path === "_id" ? "Invalid id." : `Invalid value for ${err.path}.`;
    return res.status(400).json({ message });
  }
  if (err.code === 11000) {
    const fields = Object.keys(err.keyValue || {}).join(", ");
    return res.status(400).json({ message: `This ${fields} is already used.` });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "The request body is not valid JSON." });
  }

  console.error(err);
  res.status(err.status || 500).json({ message: "Server error." });
};
