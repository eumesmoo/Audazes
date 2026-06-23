-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'CLUBE', 'GUARDA_VIDAS');

-- CreateEnum
CREATE TYPE "TipoEscala" AS ENUM ('AVULSO', 'RECORRENTE');

-- CreateEnum
CREATE TYPE "StatusEscala" AS ENUM ('BUSCANDO_POOL', 'ESCALADO', 'RESERVA', 'RECUSADO', 'CANCELADO');

-- CreateEnum
CREATE TYPE "DiaSemana" AS ENUM ('SEGUNDA', 'TERCA', 'QUARTA', 'QUINTA', 'SEXTA', 'SABADO', 'DOMINGO');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClubeProfile" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "nomeFantasia" TEXT NOT NULL,
    "cnpj" TEXT NOT NULL,
    "endereco" TEXT NOT NULL,
    "contratoRecorrente" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "ClubeProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GuardaVidasProfile" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "numeroCertificado" TEXT NOT NULL,
    "dataEmissaoCertificado" DATE NOT NULL,
    "statusAprovacao" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "GuardaVidasProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Escala" (
    "id" UUID NOT NULL,
    "clubeId" UUID NOT NULL,
    "guardaVidasId" UUID,
    "data" DATE NOT NULL,
    "horarioInicio" TIME NOT NULL,
    "horarioTermino" TIME NOT NULL,
    "tipo" "TipoEscala" NOT NULL,
    "status" "StatusEscala" NOT NULL DEFAULT 'BUSCANDO_POOL',
    "checkInConfirmado" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Escala_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PoolDisponibilidadeSemanal" (
    "id" UUID NOT NULL,
    "guardaVidasId" UUID NOT NULL,
    "dataResposta" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "diasDisponiveis" "DiaSemana"[],
    "ordemChegada" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PoolDisponibilidadeSemanal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_ClubeFavoritos" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "ClubeProfile_userId_key" ON "ClubeProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "ClubeProfile_cnpj_key" ON "ClubeProfile"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "GuardaVidasProfile_userId_key" ON "GuardaVidasProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "GuardaVidasProfile_numeroCertificado_key" ON "GuardaVidasProfile"("numeroCertificado");

-- CreateIndex
CREATE INDEX "Escala_data_idx" ON "Escala"("data");

-- CreateIndex
CREATE INDEX "Escala_clubeId_idx" ON "Escala"("clubeId");

-- CreateIndex
CREATE INDEX "Escala_guardaVidasId_idx" ON "Escala"("guardaVidasId");

-- CreateIndex
CREATE INDEX "Escala_status_idx" ON "Escala"("status");

-- CreateIndex
CREATE INDEX "Escala_data_status_idx" ON "Escala"("data", "status");

-- CreateIndex
CREATE INDEX "PoolDisponibilidadeSemanal_dataResposta_idx" ON "PoolDisponibilidadeSemanal"("dataResposta");

-- CreateIndex
CREATE INDEX "PoolDisponibilidadeSemanal_ordemChegada_idx" ON "PoolDisponibilidadeSemanal"("ordemChegada");

-- CreateIndex
CREATE INDEX "PoolDisponibilidadeSemanal_guardaVidasId_idx" ON "PoolDisponibilidadeSemanal"("guardaVidasId");

-- CreateIndex
CREATE UNIQUE INDEX "_ClubeFavoritos_AB_unique" ON "_ClubeFavoritos"("A", "B");

-- CreateIndex
CREATE INDEX "_ClubeFavoritos_B_index" ON "_ClubeFavoritos"("B");

-- AddForeignKey
ALTER TABLE "ClubeProfile" ADD CONSTRAINT "ClubeProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GuardaVidasProfile" ADD CONSTRAINT "GuardaVidasProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Escala" ADD CONSTRAINT "Escala_clubeId_fkey" FOREIGN KEY ("clubeId") REFERENCES "ClubeProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Escala" ADD CONSTRAINT "Escala_guardaVidasId_fkey" FOREIGN KEY ("guardaVidasId") REFERENCES "GuardaVidasProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PoolDisponibilidadeSemanal" ADD CONSTRAINT "PoolDisponibilidadeSemanal_guardaVidasId_fkey" FOREIGN KEY ("guardaVidasId") REFERENCES "GuardaVidasProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ClubeFavoritos" ADD CONSTRAINT "_ClubeFavoritos_A_fkey" FOREIGN KEY ("A") REFERENCES "ClubeProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ClubeFavoritos" ADD CONSTRAINT "_ClubeFavoritos_B_fkey" FOREIGN KEY ("B") REFERENCES "GuardaVidasProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
