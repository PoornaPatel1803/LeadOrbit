import { z } from "zod";
import { Campaign, Lead } from "../models/index.js";

export async function listCampaigns(req, res) {
  const campaigns = await Campaign.findAll({ include: [Lead], order: [["updatedAt", "DESC"]] });
  res.json({ campaigns });
}

export async function createCampaign(req, res) {
  const payload = z.object({
    name: z.string().min(2),
    type: z.enum(["email", "sms", "whatsapp", "call"]),
    subject: z.string().optional(),
    body: z.string().optional(),
    leadIds: z.array(z.number()).optional()
  }).parse(req.body);
  const campaign = await Campaign.create({ ...payload, createdBy: req.user.id });
  if (payload.leadIds?.length) await campaign.setLeads(payload.leadIds);
  res.status(201).json({ campaign: await Campaign.findByPk(campaign.id, { include: [Lead] }) });
}

export async function updateCampaignStatus(req, res) {
  const { status } = z.object({ status: z.enum(["draft", "running", "paused", "done"]) }).parse(req.body);
  const campaign = await Campaign.findByPk(req.params.id);
  if (!campaign) return res.status(404).json({ message: "Campaign not found" });
  await campaign.update({ status });
  res.json({ campaign });
}
