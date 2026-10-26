# Especificador Kinguard · INGEGLASS

Aplicación web del especificador de vidrio cortafuego INGEGLASS con tecnología Kinguard.
Cada solicitud de cotización se guarda en PostgreSQL y dispara dos correos: la ficha al
solicitante y el aviso del lead al equipo comercial.

## Estructura

```
web/   Frontend (Vite): index.html, src/main.js, src/styles.css, public/img/
api/   Backend (Express + TypeScript)
  src/routes/        rutas HTTP
  src/controllers/   orquestan cada petición
  src/services/      base de datos y correo
  src/schemas/       validación con Zod
  src/templates/     plantillas HTML de los correos
  src/db/            conexión, esquema SQL y migración
```

En producción un solo proceso Node entrega el frontend compilado y la API (`/api/*`).

## Requisitos

- Node.js 20 o superior
- PostgreSQL 14 o superior (local, Neon o Supabase)

## Desarrollo local

```bash
npm install
cp api/.env.example api/.env   # completar DATABASE_URL como mínimo
npm run db:migrate
npm run dev:api                # API en http://localhost:3000
npm run dev:web                # Frontend en http://localhost:5173
```

Sin SMTP configurado, los correos no se envían: se muestran en la consola de la API.

## Variables de entorno (`api/.env`)

| Variable | Para qué sirve |
| --- | --- |
| `DATABASE_URL` | Cadena de conexión de PostgreSQL |
| `PORT` | Puerto de la API (por defecto 3000) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Servidor de correo saliente |
| `MAIL_FROM` | Remitente que ve el cliente |
| `SALES_TO` | Correos del equipo comercial, separados por coma |
| `CORS_ORIGINS` | Solo si el frontend se publica en otro dominio |

## API

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/health` | Verifica que la API y la base de datos respondan |
| `POST` | `/api/leads` | Registra una solicitud y envía los correos. Responde `201` con `{ ref, emails }` |

Límite: 10 solicitudes por IP cada 15 minutos. Si la API falla, el formulario ofrece el
envío manual (Gmail, WhatsApp o correo) como respaldo.

## Producción (Render + Neon)

1. Crear la base de datos en [Neon](https://neon.tech) y copiar la cadena de conexión.
2. En [Render](https://render.com): **New → Blueprint**, elegir este repositorio (usa `render.yaml`).
3. Completar las variables de entorno. La tabla se crea sola al arrancar.

## Consultar las solicitudes

```sql
SELECT ref, created_at, nombre, empresa, correo, telefono, producto,
       correo_cliente_enviado, correo_comercial_enviado
FROM leads
ORDER BY created_at DESC;
```

## Pruebas

```bash
npm test
```
