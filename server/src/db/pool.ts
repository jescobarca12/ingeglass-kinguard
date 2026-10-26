import pg from "pg";
import { config } from "../config.js";

// Neon y Supabase exigen SSL; en local (localhost) no.
const isLocal = /@(localhost|127\.0\.0\.1)[:/]/.test(config.databaseUrl);

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  ssl: isLocal ? false : { rejectUnauthorized: false },
  // En Vercel cada función es una instancia aparte: una conexión por instancia
  // (con la URL "pooled" de Neon) evita agotar las conexiones de la base de datos.
  max: process.env.VERCEL ? 1 : 5,
  idleTimeoutMillis: 10_000
});
