CREATE TABLE IF NOT EXISTS leads (
  id                        BIGSERIAL PRIMARY KEY,
  ref                       TEXT        NOT NULL UNIQUE,
  nombre                    TEXT        NOT NULL,
  empresa                   TEXT        NOT NULL,
  cargo                     TEXT        NOT NULL,
  ciudad                    TEXT,
  correo                    TEXT        NOT NULL,
  telefono                  TEXT        NOT NULL,
  obra                      TEXT,
  cantidad                  TEXT,
  etapa                     TEXT        NOT NULL,
  comentarios               TEXT,
  producto                  TEXT        NOT NULL,
  marca                     TEXT,
  seleccion                 JSONB       NOT NULL,
  ficha                     TEXT        NOT NULL,
  autoriza_datos            BOOLEAN     NOT NULL,
  correo_cliente_enviado    BOOLEAN     NOT NULL DEFAULT false,
  correo_comercial_enviado  BOOLEAN     NOT NULL DEFAULT false,
  ip                        TEXT,
  user_agent                TEXT,
  created_at                TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at DESC);
CREATE INDEX IF NOT EXISTS leads_empresa_idx ON leads (empresa);
