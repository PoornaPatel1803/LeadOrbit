import { promises as dns } from "dns";
import { Business, Lead } from "../models/index.js";

const disposableDomains = new Set([
  "10minutemail.com",
  "guerrillamail.com",
  "mailinator.com",
  "tempmail.com",
  "yopmail.com"
]);

export async function verifyEmailAddress(email) {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, reason: "invalid_syntax" };
  }

  const domain = email.split("@").pop().toLowerCase();
  if (disposableDomains.has(domain)) {
    return { ok: false, reason: "disposable_domain" };
  }

  try {
    const mxRecords = await dns.resolveMx(domain);
    if (!mxRecords.length) return { ok: false, reason: "no_mx_records" };
    return { ok: true, reason: "mx_found" };
  } catch {
    return { ok: false, reason: "mx_lookup_failed" };
  }
}

export async function verifyLead(leadId) {
  const lead = await Lead.findByPk(leadId, { include: [Business] });
  if (!lead) return null;

  const emailResult = await verifyEmailAddress(lead.email);

  lead.verifiedEmail = emailResult.ok;
  lead.verifiedPhone = Boolean(lead.business?.phone);
  lead.verificationStatus = emailResult.reason;
  await lead.save();
  return lead;
}
