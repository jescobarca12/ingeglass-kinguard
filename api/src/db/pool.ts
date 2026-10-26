import pg from "pg";
import { config } from "../config.js";

// Neon y Supabase exigen SSL; en local (localhost) no.
const isLocal = /@(localhost|127\.0\.0\.1)[:/]/.test(config.databaseUrl);

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  ssl: isLocal ? false : { rejectUnauthorized: false },
  max: 5
});
