import { readFile } from "node:fs/promises";
import { pool } from "./pool.js";

// El esquema es idempotente (IF NOT EXISTS): se puede correr en cada arranque.
// La ruta funciona igual desde src/ (tsx) y desde dist/ (node).
export const migrate = async (): Promise<void> => {
  const sql = await readFile(new URL("../../src/db/schema.sql", import.meta.url), "utf8");
  await pool.query(sql);
};
