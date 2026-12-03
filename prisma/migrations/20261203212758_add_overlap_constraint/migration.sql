-- CreateIndex
CREATE INDEX "Availability_professionalId_endAt_idx" ON "Availability"("professionalId", "endAt");

-- Habilita a extensão necessária para combinar igualdade (=) com intervalos (&&)
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "Appointment"
ADD CONSTRAINT prevent_double_booking
EXCLUDE USING GIST (
  "professionalId" WITH =,
  tsrange("startAt", "endAt", '[)') WITH &&
)
WHERE ("status" = 'SCHEDULED');