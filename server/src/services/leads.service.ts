import { pool } from "../db/pool.js";
import type { CreateLeadInput } from "../schemas/lead.schema.js";

export interface LeadMeta {
  ip: string | null;
  userAgent: string | null;
}

export interface SavedLead {
  id: string;
  ref: string;
  createdAt: Date;
}

// Si el usuario reenvía la misma referencia (corrigió sus datos), se actualiza el registro.
export const saveLead = async (lead: CreateLeadInput, meta: LeadMeta): Promise<SavedLead> => {
  const { rows } = await pool.query<{ id: string; ref: string; created_at: Date }>(
    `INSERT INTO leads (ref, nombre, empresa, cargo, ciudad, correo, telefono, obra, cantidad, etapa,
                        comentarios, producto, marca, seleccion, ficha, autoriza_datos, ip, user_agent)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
     ON CONFLICT (ref) DO UPDATE SET
       nombre = EXCLUDED.nombre, empresa = EXCLUDED.empresa, cargo = EXCLUDED.cargo,
       ciudad = EXCLUDED.ciudad, correo = EXCLUDED.correo, telefono = EXCLUDED.telefono,
       obra = EXCLUDED.obra, cantidad = EXCLUDED.cantidad, etapa = EXCLUDED.etapa,
       comentarios = EXCLUDED.comentarios, producto = EXCLUDED.producto, marca = EXCLUDED.marca,
       seleccion = EXCLUDED.seleccion, ficha = EXCLUDED.ficha, autoriza_datos = EXCLUDED.autoriza_datos,
       ip = EXCLUDED.ip, user_agent = EXCLUDED.user_agent, updated_at = now()
     RETURNING id, ref, created_at`,
    [
      lead.ref, lead.nombre, lead.empresa, lead.cargo, lead.ciudad, lead.correo, lead.tel,
      lead.obra, lead.cant, lead.etapa, lead.coment, lead.producto, lead.marca,
      lead.seleccion, lead.ficha, lead.auth, meta.ip, meta.userAgent
    ]
  );
  const { id, ref, created_at } = rows[0];
  return { id, ref, createdAt: created_at };
};

export const markEmailsSent = async (id: string, cliente: boolean, comercial: boolean): Promise<void> => {
  await pool.query(
    `UPDATE leads SET correo_cliente_enviado = $2, correo_comercial_enviado = $3 WHERE id = $1`,
    [id, cliente, comercial]
  );
};
