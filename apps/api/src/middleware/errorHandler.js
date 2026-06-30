export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

import { logSessionError } from "../services/sessionErrorService.js";

export function errorHandler(err, req, res, next) {
  if (err.name === "ZodError") {
    return res.status(400).json({ message: "Invalid request payload", details: err.errors });
  }
  const status = err.status || 500;
  const message = status === 500 ? "Internal server error" : err.message;
  if (status === 500) console.error(err);
  void logSessionError(req, err, status);
  res.status(status).json({ message, details: err.details });
}
