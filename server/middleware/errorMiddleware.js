export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.name === "ValidationError") {
    const message = Object.values(error.errors)
      .map((item) => item.message)
      .join(" ");
    return res.status(400).json({ message });
  }

  if (error.name === "CastError") {
    return res.status(400).json({ message: "The supplied ID or value is invalid." });
  }

  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern ?? {})[0];
    return res.status(409).json({
      message: field === "email" ? "An account with this email already exists." : "This record already exists.",
    });
  }

  console.error(error);
  return res.status(500).json({ message: "An unexpected server error occurred." });
}
