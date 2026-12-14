BEGIN;

CREATE TABLE IF NOT EXISTS "HistoriaMedicaGuiada" (
  "pacienteId" TEXT PRIMARY KEY REFERENCES "Paciente"("id") ON DELETE CASCADE,
  "datos" JSONB NOT NULL,
  "actualizadoPor" TEXT NOT NULL,
  "actualizadoEn" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "EstudioMedicoPrivado" (
  "id" TEXT PRIMARY KEY,
  "pacienteId" TEXT NOT NULL REFERENCES "Paciente"("id") ON DELETE CASCADE,
  "nombre" TEXT NOT NULL,
  "tipo" TEXT NOT NULL CHECK ("tipo" IN ('application/pdf','image/jpeg','image/png')),
  "tamano" INTEGER NOT NULL CHECK ("tamano" BETWEEN 1 AND 2097152),
  "contenido" BYTEA NOT NULL CHECK (octet_length("contenido") = "tamano"),
  "cargadoPor" TEXT NOT NULL,
  "creadoEn" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "EstudioMedicoPrivado_pacienteId_creadoEn_idx" ON "EstudioMedicoPrivado" ("pacienteId","creadoEn");

COMMIT;
