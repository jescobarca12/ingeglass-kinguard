import type { CreateLeadInput } from "../schemas/lead.schema.js";

export interface Email {
  subject: string;
  html: string;
  text: string;
}

const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const dash = (v: string | null): string => v ?? "—";

const NAVY = "#0E2340";
const AMBER = "#E8782A";

const layout = (title: string, body: string): string => `<!doctype html>
<html lang="es"><body style="margin:0;background:#F4F6F9;font-family:Segoe UI,Arial,sans-serif;color:#0E2340">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F6F9;padding:24px 0">
<tr><td align="center">
<table role="presentation" width="640" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;background:#fff;border-radius:12px;overflow:hidden">
<tr><td style="background:${NAVY};padding:20px 28px;color:#fff">
  <div style="font-size:12px;letter-spacing:.12em;color:${AMBER};font-weight:700">INGEGLASS · KINGUARD</div>
  <div style="font-size:20px;font-weight:700;margin-top:4px">${esc(title)}</div>
</td></tr>
<tr><td style="padding:24px 28px;font-size:15px;line-height:1.5">${body}</td></tr>
<tr><td style="padding:16px 28px;background:#F4F6F9;font-size:12px;color:#4A5A70">
  Vidrio cortafuego INGEGLASS con tecnología Kinguard · Consultor comercializador: MCV Consulting S.A.S.
</td></tr>
</table></td></tr></table></body></html>`;

const row = (label: string, value: string): string =>
  `<tr><td style="padding:6px 12px 6px 0;color:#4A5A70;white-space:nowrap;vertical-align:top">${esc(label)}</td>` +
  `<td style="padding:6px 0;font-weight:600">${esc(value)}</td></tr>`;

const fichaBlock = (ficha: string): string =>
  `<pre style="background:#F4F6F9;border-radius:8px;padding:16px;font-size:12.5px;line-height:1.45;white-space:pre-wrap;font-family:Consolas,monospace">${esc(ficha)}</pre>`;

// Correo para quien llenó el formulario: confirma y le entrega su ficha.
export const clientEmail = (lead: CreateLeadInput): Email => {
  const subject = `Recibimos su solicitud de cotización · ${lead.ref}`;
  const html = layout("Recibimos su solicitud", `
    <p>Hola, ${esc(lead.nombre)}:</p>
    <p>Gracias por especificar con INGEGLASS + Kinguard. Recibimos su solicitud de cotización y un asesor le responderá con la cotización y la validación técnica.</p>
    <p style="font-size:13px;color:#4A5A70;margin-bottom:4px">Código de referencia</p>
    <p style="font-size:22px;font-weight:700;color:${NAVY};margin-top:0">${esc(lead.ref)}</p>
    <table role="presentation" cellpadding="0" cellspacing="0" style="font-size:14px;margin:8px 0 16px">
      ${row("Producto", lead.producto)}
      ${row("Obra", dash(lead.obra))}
      ${row("Cantidad", dash(lead.cant))}
    </table>
    <p style="font-weight:700;margin-bottom:6px">Su ficha de especificación</p>
    ${fichaBlock(lead.ficha)}
    <p style="font-size:13px;color:#4A5A70">Conserve este correo: con el código de referencia hacemos seguimiento a su cotización. Si necesita corregir algo, responda a este mensaje.</p>`);
  const text = [
    `Hola, ${lead.nombre}:`, "",
    "Recibimos su solicitud de cotización de vidrio cortafuego INGEGLASS con tecnología Kinguard.",
    `Referencia: ${lead.ref}`, "",
    "--- FICHA DE ESPECIFICACIÓN ---", lead.ficha
  ].join("\n");
  return { subject, html, text };
};

// Correo para el equipo comercial: el lead completo, listo para cotizar.
export const salesEmail = (lead: CreateLeadInput, receivedAt: Date): Email => {
  const subject = `Nueva solicitud Kinguard · ${lead.ref} · ${lead.empresa}`;
  const fecha = receivedAt.toLocaleString("es-CO", { timeZone: "America/Bogota" });
  const html = layout("Nueva solicitud de cotización", `
    <p style="font-size:13px;color:#4A5A70;margin-bottom:4px">Referencia · ${esc(fecha)}</p>
    <p style="font-size:22px;font-weight:700;color:${NAVY};margin-top:0">${esc(lead.ref)}</p>
    <p style="font-weight:700;margin-bottom:4px">Contacto</p>
    <table role="presentation" cellpadding="0" cellspacing="0" style="font-size:14px;margin-bottom:16px">
      ${row("Nombre", lead.nombre)}
      ${row("Empresa", lead.empresa)}
      ${row("Cargo", lead.cargo)}
      ${row("Ciudad", dash(lead.ciudad))}
      ${row("Correo", lead.correo)}
      ${row("Celular / WhatsApp", lead.tel)}
    </table>
    <p style="font-weight:700;margin-bottom:4px">Proyecto</p>
    <table role="presentation" cellpadding="0" cellspacing="0" style="font-size:14px;margin-bottom:16px">
      ${row("Obra", dash(lead.obra))}
      ${row("Cantidad aproximada", dash(lead.cant))}
      ${row("Etapa", lead.etapa)}
      ${row("Producto", lead.producto)}
      ${row("Marca / clasificación", dash(lead.marca))}
      ${row("Comentarios", dash(lead.coment))}
      ${row("Autorizó tratamiento de datos", "Sí (Ley 1581 de 2012)")}
    </table>
    <p style="font-weight:700;margin-bottom:6px">Ficha técnica</p>
    ${fichaBlock(lead.ficha)}
    <p style="font-size:13px;color:#4A5A70">Responda este correo para escribirle directamente al cliente.</p>`);
  const text = [
    `NUEVA SOLICITUD ${lead.ref} · ${fecha}`, "",
    `Nombre: ${lead.nombre}`, `Empresa: ${lead.empresa}`, `Cargo: ${lead.cargo}`,
    `Ciudad: ${dash(lead.ciudad)}`, `Correo: ${lead.correo}`, `Celular: ${lead.tel}`, "",
    `Obra: ${dash(lead.obra)}`, `Cantidad: ${dash(lead.cant)}`, `Etapa: ${lead.etapa}`,
    `Producto: ${lead.producto}`, `Comentarios: ${dash(lead.coment)}`, "",
    "--- FICHA TÉCNICA ---", lead.ficha
  ].join("\n");
  return { subject, html, text };
};
