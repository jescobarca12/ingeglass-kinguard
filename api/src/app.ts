import express from "express";
import helmet from "helmet";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";
import { pool } from "./db/pool.js";
import { NotFoundError } from "./errors/app-error.js";
import { errorHandler } from "./middlewares/error-handler.js";
import { leadsRouter } from "./routes/leads.routes.js";

export const app = express();

// Render y similares ponen un proxy delante: así req.ip es la IP real del visitante.
app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "default-src": ["'self'"],
        "script-src": ["'self'"],
        "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        "font-src": ["'self'", "https://fonts.gstatic.com"],
        "img-src": ["'self'", "data:"],
        "connect-src": ["'self'"]
      }
    }
  })
);

// CORS solo si el frontend vive en otro dominio (CORS_ORIGINS).
app.use("/api", (req, res, next) => {
  const origin = req.get("origin");
  if (origin && config.corsOrigins.includes(origin)) {
    res.set({ "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" });
    if (req.method === "OPTIONS") {
      res.set("Access-Control-Allow-Methods", "POST, GET").sendStatus(204);
      return;
    }
  }
  next();
});

app.use(express.json({ limit: "64kb" }));

app.get("/api/health", async (_req, res) => {
  await pool.query("SELECT 1");
  res.json({ status: "ok" });
});

app.use("/api/leads", leadsRouter);

app.use("/api", () => {
  throw new NotFoundError("Ruta de la API no encontrada");
});

// En producción el mismo servidor entrega el frontend ya compilado.
const webDist = fileURLToPath(new URL("../../web/dist", import.meta.url));
if (existsSync(webDist)) {
  app.use(express.static(webDist, { maxAge: "7d", index: "index.html" }));
}

app.use(errorHandler);
