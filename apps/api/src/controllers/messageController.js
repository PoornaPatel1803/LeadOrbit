import { z } from "zod";
import { Message, User } from "../models/index.js";

export async function listMessages(req, res) {
  const messages = await Message.findAll({
    include: [{ model: User, as: "sender", attributes: ["id", "name"] }],
    order: [["createdAt", "DESC"]],
    limit: 50
  });
  res.json({ messages });
}

export async function sendMessage(req, res) {
  const payload = z.object({
    receiverId: z.coerce.number().optional(),
    leadId: z.coerce.number().optional(),
    context: z.enum(["internal", "outreach"]).default("internal"),
    channel: z.enum(["chat", "email", "sms", "whatsapp"]).default("chat"),
    body: z.string().min(1)
  }).parse(req.body);
  const message = await Message.create({ ...payload, senderId: req.user.id });
  req.app.get("io")?.emit("message:new", message);
  res.status(201).json({ message });
}
