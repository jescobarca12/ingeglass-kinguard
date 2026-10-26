import { z } from "zod";

// Mensajes en español para los campos que no llegan.
z.setErrorMap((issue, ctx) =>
  issue.code === "invalid_type" && issue.received === "undefined"
    ? { message: "Campo obligatorio" }
    : { message: ctx.defaultError }
);

const text = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) => text(max).optional().transform((v) => v || null);

// Estado del especificador (objeto S del frontend).
const seleccionSchema = z.object({
  mk: z.enum(["co", "us"]),
  sector: text(20),
  ess: z.boolean(),
  app: text(20),
  rating: z.coerce.number().int().positive().max(240),
  crit: text(10),
  w: z.coerce.number().positive().max(10000),
  h: z.coerce.number().positive().max(10000),
  n: z.coerce.number().int().positive().max(10000)
});

export const createLeadSchema = z.object({
  ref: z.string().regex(/^KG-\d{6}-[A-Z0-9]{4}$/, "Referencia inválida"),
  nombre: text(120).min(1, "El nombre es obligatorio"),
  empresa: text(160).min(1, "La empresa es obligatoria"),
  cargo: text(80).min(1),
  ciudad: optionalText(80),
  correo: z.string().trim().toLowerCase().email("Correo inválido").max(160),
  tel: text(40).refine((v) => v.replace(/\D/g, "").length >= 7, "Celular inválido"),
  obra: optionalText(160),
  cant: optionalText(120),
  etapa: text(60).min(1),
  coment: optionalText(2000),
  auth: z.literal(true, { errorMap: () => ({ message: "Debe autorizar el tratamiento de datos" }) }),
  producto: text(120).min(1),
  marca: optionalText(120),
  ficha: text(8000).min(1),
  seleccion: seleccionSchema,
  // Campo trampa para bots: los humanos no lo ven, así que debe llegar vacío.
  website: z.string().max(0).optional()
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
