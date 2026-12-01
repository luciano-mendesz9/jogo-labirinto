ALTER TABLE "Competition" ADD COLUMN "endedAt" DATETIME;
ALTER TABLE "Player" ADD COLUMN "startedAt" DATETIME;
ALTER TABLE "Player" ADD COLUMN "finishedAt" DATETIME;

CREATE TABLE "CompetitionHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "endedAt" DATETIME NOT NULL,
    "snapshot" JSONB NOT NULL
);
CREATE INDEX "CompetitionHistory_endedAt_idx" ON "CompetitionHistory"("endedAt");
