-- 1. Creación de tablas
CREATE TABLE IF NOT EXISTS usuario (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  rol VARCHAR(20) NOT NULL CHECK (rol IN ('comprador', 'cooperativa')),
  localidad VARCHAR(100),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cooperativa (
  id UUID PRIMARY KEY,
  usuario_id UUID UNIQUE NOT NULL REFERENCES usuario(id),
  nombre VARCHAR(150) NOT NULL,
  localidad VARCHAR(100),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS producto (
  id UUID PRIMARY KEY,
  cooperativa_id UUID NOT NULL REFERENCES cooperativa(id),
  nombre VARCHAR(150) NOT NULL,
  descripcion TEXT,
  precio NUMERIC(12, 2) NOT NULL CHECK (precio > 0),
  stock INTEGER NOT NULL CHECK (stock >= 0),
  imagen_url TEXT,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pedido (
  id UUID PRIMARY KEY,
  comprador_id UUID NOT NULL REFERENCES usuario(id),
  cooperativa_id UUID NOT NULL REFERENCES cooperativa(id),
  estado VARCHAR(20) NOT NULL CHECK (estado IN ('recibido', 'preparado', 'entregado', 'cancelado')),
  total NUMERIC(12, 2) NOT NULL CHECK (total >= 0),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS detalle_pedido (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id UUID NOT NULL REFERENCES pedido(id) ON DELETE CASCADE,
  producto_id UUID NOT NULL REFERENCES producto(id),
  cantidad INTEGER NOT NULL CHECK (cantidad >= 1),
  precio_unitario NUMERIC(12, 2) NOT NULL CHECK (precio_unitario > 0)
);
