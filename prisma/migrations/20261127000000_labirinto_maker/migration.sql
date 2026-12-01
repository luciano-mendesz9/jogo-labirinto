-- New stand competition data model. Removes all old CMT students and teams.
DROP TABLE IF EXISTS "Studant" CASCADE;
DROP TABLE IF EXISTS "Team" CASCADE;
DROP TYPE IF EXISTS "GAME_STAGE";

CREATE TABLE "Competition" (
  "id" TEXT NOT NULL DEFAULT 'active',
  "code" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'WAITING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "startedAt" TIMESTAMP(3),
  CONSTRAINT "Competition_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Competition_code_key" ON "Competition"("code");
CREATE TABLE "Player" (
  "id" TEXT NOT NULL,
  "token" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "avatar" INTEGER NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "completedStages" INTEGER NOT NULL DEFAULT 0,
  "totalCommands" INTEGER NOT NULL DEFAULT 0,
  "commands" JSONB NOT NULL DEFAULT '[]',
  "revision" INTEGER NOT NULL DEFAULT 0,
  "testsLeft" INTEGER NOT NULL DEFAULT 10,
  "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "competitionId" TEXT NOT NULL,
  CONSTRAINT "Player_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Player_token_key" ON "Player"("token");
CREATE INDEX "Player_competitionId_status_idx" ON "Player"("competitionId", "status");
ALTER TABLE "Player" ADD CONSTRAINT "Player_competitionId_fkey" FOREIGN KEY ("competitionId") REFERENCES "Competition"("id") ON DELETE CASCADE ON UPDATE CASCADE;
