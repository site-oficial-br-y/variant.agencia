CREATE TABLE IF NOT EXISTS presentes (
  id TEXT PRIMARY KEY,
  criado_em TEXT NOT NULL DEFAULT (datetime('now')),
  dados TEXT NOT NULL,
  email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'aguardando',
  pagamento_id TEXT,
  pago_em TEXT
);
CREATE INDEX IF NOT EXISTS presentes_pagamento ON presentes (pagamento_id);
CREATE TABLE IF NOT EXISTS fotos (
  key TEXT PRIMARY KEY,
  dados BLOB NOT NULL,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);
