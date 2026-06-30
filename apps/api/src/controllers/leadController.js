import { z } from "zod";
import { Business, Lead, Note, Task, User } from "../models/index.js";
import { enqueueLeadVerification } from "../jobs/queues.js";
import { audit } from "../services/auditService.js";
import { extractPublicContacts } from "../services/websiteContactService.js";

export async function listLeads(req, res) {
  const leads = await Lead.findAll({
    include: [Business, { model: User, as: "assignee", attributes: ["id", "name", "email"] }],
    order: [["updatedAt", "DESC"]]
  });
  res.json({ leads });
}

export async function saveLead(req, res) {
  const payload = z.object({
    businessId: z.coerce.number(),
    email: z.string().email().optional().or(z.literal("")),
    contactName: z.string().optional(),
    assignedTo: z.coerce.number().optional(),
    value: z.coerce.number().optional()
  }).parse(req.body);
  const business = await Business.findByPk(payload.businessId);
  if (!business) return res.status(404).json({ message: "Business not found" });

  const extracted = !payload.email && business.website ? await extractPublicContacts(business.website) : {};
  const email = payload.email || extracted.emails?.[0] || null;

  if (!business.phone && extracted.phones?.[0]) {
    await business.update({ phone: extracted.phones[0], rawPayload: { ...(business.rawPayload || {}), extractedContacts: extracted } });
  } else if (extracted.socials?.length) {
    await business.update({ rawPayload: { ...(business.rawPayload || {}), extractedContacts: extracted } });
  }

  const lead = await Lead.create({
    ...payload,
    email,
    ownerId: req.user.id,
    verificationStatus: email ? "queued" : "no_email"
  });
  if (email) await enqueueLeadVerification(lead.id);
  await audit(req, "lead.saved", "lead", lead.id);
  res.status(201).json({ lead: await Lead.findByPk(lead.id, { include: [Business] }) });
}

export async function updateLead(req, res) {
  const payload = z.object({
    stage: z.enum(["new", "contacted", "qualified", "proposal", "won", "lost"]).optional(),
    assignedTo: z.coerce.number().nullable().optional(),
    value: z.coerce.number().optional(),
    contactName: z.string().optional(),
    email: z.string().email().optional().or(z.literal(""))
  }).parse(req.body);
  const lead = await Lead.findByPk(req.params.id);
  if (!lead) return res.status(404).json({ message: "Lead not found" });
  await lead.update({ ...payload, email: payload.email || lead.email });
  await audit(req, "lead.updated", "lead", lead.id, payload);
  res.json({ lead });
}

export async function addNote(req, res) {
  const { body } = z.object({ body: z.string().min(1) }).parse(req.body);
  const note = await Note.create({ leadId: req.params.id, authorId: req.user.id, body });
  await audit(req, "note.created", "lead", req.params.id);
  res.status(201).json({ note });
}

export async function addTask(req, res) {
  const payload = z.object({ title: z.string().min(1), dueAt: z.string().optional(), assignedTo: z.coerce.number().optional() }).parse(req.body);
  const task = await Task.create({ ...payload, leadId: req.params.id });
  await audit(req, "task.created", "lead", req.params.id);
  res.status(201).json({ task });
}
