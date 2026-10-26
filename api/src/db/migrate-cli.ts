import { migrate } from "./migrate.js";
import { pool } from "./pool.js";

await migrate();
console.log("Migración aplicada: tabla leads lista.");
await pool.end();
