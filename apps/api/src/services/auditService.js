import { ActivityLog } from "../models/index.js";

export async function audit(req, action, targetType, targetId, metadata = {}) {
  if (!req.user) return;
  await ActivityLog.create({
    userId: req.user.id,
    action,
    targetType,
    targetId,
    ip: req.ip,
    metadata
  });
}
