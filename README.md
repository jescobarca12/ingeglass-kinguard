# Especificador Kinguard · INGEGLASS

Aplicación web del especificador de vidrio cortafuego INGEGLASS con tecnología Kinguard.
Cada solicitud de cotización se guarda en PostgreSQL y dispara dos correos: la ficha al
solicitante y el aviso del lead al equipo comercial.

## Estructura

```
web/     Frontend (Vite): index.html, src/main.js, src/styles.css, public/img/
server/  Backend (Express + TypeScript)
  src/routes/        rutas HTTP
  src/controllers/   orquestan cada petición
  src/services/      base de datos y correo
  src/schemas/       validación con Zod
  src/templates/     plantillas HTML de los correos
  src/db/            conexión, esquema SQL y migración
```

En Vercel, el frontend compilado (`web/dist`) se sirve como sitio estático y `/api/*` llega a la
función serverless `api/index.js`, que carga la app Express de `server/dist`.
Fuera de Vercel, `npm start` levanta un solo proceso Node que entrega ambos.

## Requisitos

- Node.js 20 o superior
- PostgreSQL 14 o superior (local, Neon o Supabase)

## Desarrollo local

```bash
npm install
cp server/.env.example server/.env   # completar DATABASE_URL como mínimo
npm run db:migrate
npm run dev:server             # API en http://localhost:3000
npm run dev:web                # Frontend en http://localhost:5173
```

Sin SMTP configurado, los correos no se envían: se muestran en la consola de la API.

## Variables de entorno (`server/.env` en local, panel de Vercel en producción)

| Variable | Para qué sirve |
| --- | --- |
| `DATABASE_URL` | Cadena de conexión de PostgreSQL (en Neon, la URL *pooled*) |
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

## Producción (Vercel + Neon)

1. Crear la base de datos en [Neon](https://neon.tech) y copiar la cadena de conexión **pooled**.
2. Crear la tabla una sola vez, desde un equipo con el repositorio:
   `DATABASE_URL="<url de Neon>" npm run db:migrate`
3. En [Vercel](https://vercel.com): **Add New → Project**, importar este repositorio.
   La configuración sale de `vercel.json`; no hay que cambiar nada en el formulario de Vercel.
4. En **Settings → Environment Variables**, cargar las variables de la tabla de arriba y volver a desplegar.
5. Dominio: **Settings → Domains**, agregar el subdominio y crear en el DNS el CNAME que indica Vercel.

Notas de serverless: cada función abre una sola conexión a la base de datos, y el límite de
10 solicitudes por IP es aproximado (cada instancia cuenta por separado).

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
