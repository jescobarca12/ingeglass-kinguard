// Función serverless de Vercel: todas las rutas /api/* llegan aquí (ver vercel.json)
// y las atiende la app Express ya compilada en server/dist.
import { app } from "../server/dist/app.js";

export default app;
