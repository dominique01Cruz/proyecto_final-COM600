CREATE TABLE IF NOT EXISTS clientes (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(120) NOT NULL,
    rol VARCHAR(20) NOT NULL DEFAULT 'cliente',
    direccion VARCHAR(240),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_clientes_rol ON clientes(rol);
CREATE INDEX IF NOT EXISTS idx_clientes_email ON clientes(email);
