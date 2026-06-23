-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "StatusEscala" ADD VALUE 'EM_ANDAMENTO';
ALTER TYPE "StatusEscala" ADD VALUE 'CONCLUIDO';

-- AlterTable
ALTER TABLE "Escala" ADD COLUMN     "checkInAt" TIMESTAMP(3),
ADD COLUMN     "checkOutAt" TIMESTAMP(3);
