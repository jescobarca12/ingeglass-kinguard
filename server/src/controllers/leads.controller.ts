import type { Request, Response } from "express";
import { ValidationError } from "../errors/app-error.js";
import { createLeadSchema } from "../schemas/lead.schema.js";
import { sendLeadEmails } from "../services/mail.service.js";
import { markEmailsSent, saveLead } from "../services/leads.service.js";

export const createLead = async (req: Request, res: Response): Promise<void> => {
  const parsed = createLeadSchema.safeParse(req.body);
  if (!parsed.success) throw new ValidationError(parsed.error.flatten().fieldErrors);

  const lead = parsed.data;
  const saved = await saveLead(lead, { ip: req.ip ?? null, userAgent: req.get("user-agent") ?? null });
  const emails = await sendLeadEmails(lead, saved.createdAt);
  await markEmailsSent(saved.id, emails.cliente, emails.comercial);

  res.status(201).json({ ref: saved.ref, emails });
};
