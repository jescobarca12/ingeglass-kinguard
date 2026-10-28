import { config } from "../config.js";
import type { CreateLeadInput } from "../schemas/lead.schema.js";

export interface Email {
  subject: string;
  html: string;
  text: string;
}

const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const dash = (v: string | null): string => v ?? "—";

// Mismo sistema del sitio ("Vidrio claro"). Los correos no cargan IBM Plex: se usa Segoe UI / Arial.
const C = {
  bg: "#F3F5F7", ink: "#0B1F33", ink2: "#3D4E60", muted: "#6A7887",
  line: "#DDE2E7", brand: "#153E76", navy: "#0B1F33", onNavy: "#C9D3DD"
};
const SANS = "'Segoe UI',Arial,Helvetica,sans-serif";
const MONO = "Consolas,'Courier New',monospace";

const layout = (title: string, intro: string, body: string): string => `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:${C.bg};font-family:${SANS};color:${C.ink}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};padding:24px 12px">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#FFFFFF;border:1px solid ${C.line};border-top:4px solid ${C.brand};border-radius:2px">
<tr><td style="padding:24px 32px 20px;border-bottom:1px solid ${C.line}">
  <img src="${config.siteUrl}/img/ingeglass-templados-461e1a.png" width="186" height="28" alt="INGEGLASS" style="display:block;border:0;height:28px;width:186px">
</td></tr>
<tr><td style="padding:28px 32px 8px">
  <h1 style="margin:0 0 8px;font-size:22px;line-height:1.3;font-weight:600;color:${C.ink}">${esc(title)}</h1>
  <p style="margin:0;font-size:15px;line-height:1.55;color:${C.ink2}">${intro}</p>
</td></tr>
<tr><td style="padding:12px 32px 32px;font-size:15px;line-height:1.55;color:${C.ink}">${body}</td></tr>
<tr><td style="padding:20px 32px;background:${C.navy};font-size:12.5px;line-height:1.6;color:${C.onNavy}">
  Vidrio cortafuego INGEGLASS con tecnología KINGUARD · Fabricado en Barranquilla<br>
  Consultor comercializador: MCV Consulting S.A.S.
</td></tr>
</table></td></tr></table></body></html>`;

const refBlock = (ref: string, label: string): string =>
  `<p style="margin:16px 0 4px;font-size:13px;color:${C.muted}">${esc(label)}</p>` +
  `<p style="margin:0 0 20px;font-family:${MONO};font-size:22px;font-weight:600;color:${C.brand};letter-spacing:.02em">${esc(ref)}</p>`;

const section = (title: string): string =>
  `<p style="margin:24px 0 8px;font-size:15px;font-weight:600;color:${C.ink}">${esc(title)}</p>`;

const row = (label: string, value: string): string =>
  `<tr><td style="padding:9px 16px 9px 0;border-top:1px solid ${C.line};color:${C.muted};font-size:14px;vertical-align:top;width:42%">${esc(label)}</td>` +
  `<td style="padding:9px 0;border-top:1px solid ${C.line};font-size:14px;color:${C.ink};vertical-align:top">${esc(value)}</td></tr>`;

const rows = (items: [string, string][]): string =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-bottom:1px solid ${C.line}">${items.map(([l, v]) => row(l, v)).join("")}</table>`;

const fichaBlock = (ficha: string): string =>
  `<pre style="margin:0;background:${C.bg};border:1px solid ${C.line};border-radius:2px;padding:16px;font-family:${MONO};font-size:12.5px;line-height:1.5;color:${C.ink};white-space:pre-wrap;word-break:break-word">${esc(ficha)}</pre>`;

const button = (href: string, label: string, primary: boolean): string =>
  `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:11px 20px;border-radius:2px;font-size:14px;font-weight:600;text-decoration:none;` +
  (primary ? `background:${C.brand};color:#FFFFFF;border:1px solid ${C.brand}` : `background:#FFFFFF;color:${C.brand};border:1px solid ${C.brand}`) +
  `">${esc(label)}</a>`;

// Celular colombiano de 10 dígitos → se antepone el indicativo 57 para el enlace de WhatsApp.
const whatsappUrl = (tel: string): string => {
  const digits = tel.replace(/\D/g, "");
  return `https://wa.me/${digits.length === 10 ? `57${digits}` : digits}`;
};

// Correo para quien llenó el formulario: confirma y le entrega su ficha.
export const clientEmail = (lead: CreateLeadInput): Email => {
  const subject = `Recibimos su solicitud de cotización · ${lead.ref}`;
  const html = layout(
    "Recibimos su solicitud",
    `Hola, ${esc(lead.nombre)}. Un asesor de INGEGLASS revisará su especificación y le enviará la cotización con la validación técnica.`,
    `${refBlock(lead.ref, "Código de referencia")}
    ${rows([["Producto", lead.producto], ["Obra", dash(lead.obra)], ["Cantidad", dash(lead.cant)]])}
    ${section("Su ficha de especificación")}
    ${fichaBlock(lead.ficha)}
    <p style="margin:20px 0 0;font-size:13.5px;line-height:1.55;color:${C.ink2}">Conserve este correo: con el código de referencia hacemos seguimiento a su cotización. Si necesita corregir algo, responda a este mensaje.</p>`
  );
  const text = [
    `Hola, ${lead.nombre}:`, "",
    "Recibimos su solicitud de cotización de vidrio cortafuego INGEGLASS con tecnología KINGUARD.",
    "Un asesor revisará su especificación y le enviará la cotización con la validación técnica.", "",
    `Referencia: ${lead.ref}`, "",
    "--- FICHA DE ESPECIFICACIÓN ---", lead.ficha
  ].join("\n");
  return { subject, html, text };
};

// Correo para el equipo comercial: el lead completo, listo para cotizar.
export const salesEmail = (lead: CreateLeadInput, receivedAt: Date): Email => {
  const subject = `Nueva solicitud Kinguard · ${lead.ref} · ${lead.empresa}`;
  const fecha = receivedAt.toLocaleString("es-CO", { timeZone: "America/Bogota" });
  const html = layout(
    "Nueva solicitud de cotización",
    `${esc(lead.nombre)} · ${esc(lead.empresa)} · recibida el ${esc(fecha)}`,
    `${refBlock(lead.ref, "Referencia")}
    <div>${button(`mailto:${lead.correo}?subject=${encodeURIComponent(`Cotización ${lead.ref}`)}`, "Responder por correo", true)}${button(whatsappUrl(lead.tel), "Escribir por WhatsApp", false)}</div>
    ${section("Contacto")}
    ${rows([
      ["Nombre", lead.nombre], ["Empresa", lead.empresa], ["Cargo", lead.cargo],
      ["Ciudad", dash(lead.ciudad)], ["Correo", lead.correo], ["Celular / WhatsApp", lead.tel]
    ])}
    ${section("Proyecto")}
    ${rows([
      ["Obra", dash(lead.obra)], ["Cantidad aproximada", dash(lead.cant)], ["Etapa", lead.etapa],
      ["Producto", lead.producto], ["Marca / clasificación", dash(lead.marca)], ["Comentarios", dash(lead.coment)],
      ["Tratamiento de datos", "Autorizado (Ley 1581 de 2012)"]
    ])}
    ${section("Ficha técnica")}
    ${fichaBlock(lead.ficha)}
    <p style="margin:20px 0 0;font-size:13.5px;color:${C.ink2}">Al responder este correo le escribe directamente al cliente.</p>`
  );
  const text = [
    `NUEVA SOLICITUD ${lead.ref} · ${fecha}`, "",
    `Nombre: ${lead.nombre}`, `Empresa: ${lead.empresa}`, `Cargo: ${lead.cargo}`,
    `Ciudad: ${dash(lead.ciudad)}`, `Correo: ${lead.correo}`, `Celular: ${lead.tel}`,
    `WhatsApp: ${whatsappUrl(lead.tel)}`, "",
    `Obra: ${dash(lead.obra)}`, `Cantidad: ${dash(lead.cant)}`, `Etapa: ${lead.etapa}`,
    `Producto: ${lead.producto}`, `Comentarios: ${dash(lead.coment)}`, "",
    "--- FICHA TÉCNICA ---", lead.ficha
  ].join("\n");
  return { subject, html, text };
};
