// Lee y valida las variables de entorno una sola vez al arrancar.
const required = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`Falta la variable de entorno ${name}`);
  return value;
};

const list = (value: string | undefined): string[] =>
  (value ?? "").split(",").map((s) => s.trim()).filter(Boolean);

export const config = {
  port: Number(process.env.PORT ?? 3000),
  isProd: process.env.NODE_ENV === "production",
  databaseUrl: required("DATABASE_URL"),
  corsOrigins: list(process.env.CORS_ORIGINS),
  // Dirección pública del sitio: logo y enlaces de los correos.
  siteUrl: (process.env.SITE_URL ?? "https://ingeglass-kinguard.vercel.app").replace(/\/+$/, ""),
  mail: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 465),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS?.replace(/\s+/g, ""),
    from: process.env.MAIL_FROM ?? "Especificador Kinguard <no-reply@localhost>",
    salesTo: list(process.env.SALES_TO)
  }
};
