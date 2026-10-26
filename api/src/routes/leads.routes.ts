import { Router } from "express";
import rateLimit from "express-rate-limit";
import { createLead } from "../controllers/leads.controller.js";

// Máximo 10 solicitudes por IP cada 15 minutos, contra spam.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Demasiadas solicitudes. Intente de nuevo en unos minutos." }
});

export const leadsRouter = Router();
leadsRouter.post("/", limiter, createLead);
