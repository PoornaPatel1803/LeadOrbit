import { SessionError } from "../models/index.js";

const SKIP_STATUSES = new Set([401, 403, 404]);

export function shouldLogSessionError(status) {
  return !SKIP_STATUSES.has(status);
}

export async function logSessionError(req, err, status) {
  if (!req.user || !shouldLogSessionError(status)) return;

  try {
    await SessionError.create({
      userId: req.user.id,
      route: req.originalUrl,
      method: req.method,
      message: err.message || "Unknown error",
      statusCode: status,
      details: err.details || null,
      stack: status >= 500 && err.stack ? err.stack : null,
      ip: req.ip
    });
  } catch (logError) {
    console.error("Failed to persist session error:", logError);
  }
}
