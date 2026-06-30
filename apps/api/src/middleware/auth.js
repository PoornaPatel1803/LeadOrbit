import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/index.js";

async function resolveUserFromRequest(req) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return null;

  try {
    const payload = jwt.verify(token, env.jwt.accessSecret);
    return User.findByPk(payload.sub);
  } catch {
    return null;
  }
}

export async function optionalAuth(req, res, next) {
  req.user = await resolveUserFromRequest(req);
  next();
}

export async function requireAuth(req, res, next) {
  const user = await resolveUserFromRequest(req);
  if (!user) {
    const header = req.headers.authorization || "";
    const hasToken = header.startsWith("Bearer ") && header.slice(7);
    return res.status(401).json({
      message: hasToken ? "Invalid or expired token" : "Authentication required"
    });
  }
  req.user = user;
  next();
}
