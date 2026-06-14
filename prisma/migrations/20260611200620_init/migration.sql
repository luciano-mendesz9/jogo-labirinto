-- CreateEnum
CREATE TYPE "GAME_STAGE" AS ENUM ('LABIRINTO_1', 'LABIRINTO_2', 'LABIRINTO_3');

-- CreateTable
CREATE TABLE "Studant" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "teamId" TEXT,

    CONSTRAINT "Studant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Team" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "gameStage" "GAME_STAGE" NOT NULL DEFAULT 'LABIRINTO_1',
    "numberOfCommands" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Team_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Studant" ADD CONSTRAINT "Studant_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE SET NULL ON UPDATE CASCADE;
