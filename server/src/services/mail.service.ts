import nodemailer from "nodemailer";
import { config } from "../config.js";
import type { CreateLeadInput } from "../schemas/lead.schema.js";
import { clientEmail, salesEmail } from "../templates/lead-emails.js";

// Sin SMTP configurado (desarrollo), los correos se imprimen en consola en vez de enviarse.
const smtpReady = Boolean(config.mail.host && config.mail.user && config.mail.pass);

const transporter = smtpReady
  ? nodemailer.createTransport({
      host: config.mail.host,
      port: config.mail.port,
      secure: config.mail.port === 465,
      auth: { user: config.mail.user, pass: config.mail.pass }
    })
  : nodemailer.createTransport({ jsonTransport: true });

if (!smtpReady) console.warn("[mail] SMTP no configurado: los correos se mostrarán en consola.");

export interface EmailResult {
  cliente: boolean;
  comercial: boolean;
}

const send = async (to: string | string[], email: ReturnType<typeof clientEmail>, replyTo?: string) => {
  const info = await transporter.sendMail({ from: config.mail.from, to, replyTo, ...email });
  if (!smtpReady) console.log(`[mail] (simulado) para ${String(to)}: ${email.subject}`);
  return info;
};

// Un correo que falle no tumba al otro ni a la solicitud: se registra y se reporta.
export const sendLeadEmails = async (lead: CreateLeadInput, receivedAt: Date): Promise<EmailResult> => {
  const salesTo = config.mail.salesTo;
  const [cliente, comercial] = await Promise.allSettled([
    send(lead.correo, clientEmail(lead)),
    salesTo.length > 0
      ? send(salesTo, salesEmail(lead, receivedAt), lead.correo)
      : Promise.reject(new Error("SALES_TO vacío"))
  ]);
  for (const [name, result] of [["cliente", cliente], ["comercial", comercial]] as const) {
    if (result.status === "rejected") console.error(`[mail] Falló el correo ${name} de ${lead.ref}:`, result.reason);
  }
  return { cliente: cliente.status === "fulfilled", comercial: comercial.status === "fulfilled" };
};
