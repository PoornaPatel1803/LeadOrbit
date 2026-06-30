import { z } from "zod";
import { Call } from "../models/index.js";

export async function logCall(req, res) {
  const payload = z.object({
    leadId: z.coerce.number(),
    durationSeconds: z.coerce.number().default(0),
    status: z.enum(["completed", "no_answer", "voicemail", "failed"]),
    notes: z.string().optional(),
    recordingUrl: z.string().url().optional().or(z.literal(""))
  }).parse(req.body);
  const call = await Call.create({ ...payload, callerId: req.user.id, recordingUrl: payload.recordingUrl || null });
  res.status(201).json({ call });
}
