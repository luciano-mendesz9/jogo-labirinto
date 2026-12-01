import { randomUUID } from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import type { Direction } from '@/src/lib/game/game-engine';
import { stagesFromDatabase, type CompetitionHistory, type MazeNumber } from './shared';

type SqlPlayer = {
  id: string; token: string; name: string; avatar: number; status: string;
  completedStages: number; totalCommands: number; commands: string | Direction[];
  revision: number; testsLeft: number; joinedAt: string | Date; startedAt: string | Date | null;
  finishedAt: string | Date | null; competitionId: string;
};
type SqlCompetition = {
  id: string; code: string; status: string; createdAt: string | Date;
  startedAt: string | Date | null; endedAt: string | Date | null;
  selectedStages: string | MazeNumber[];
};
export type PlayerRow = Omit<SqlPlayer, 'commands' | 'joinedAt' | 'startedAt' | 'finishedAt'> & {
  commands: Direction[]; joinedAt: Date; startedAt: Date | null; finishedAt: Date | null;
};
export type CompetitionRow = Omit<SqlCompetition, 'createdAt' | 'startedAt' | 'endedAt' | 'selectedStages'> & {
  createdAt: Date; startedAt: Date | null; endedAt: Date | null; selectedStages: MazeNumber[];
};

type Parameter = string | number | boolean | null;
let client: ReturnType<typeof neon> | undefined;
function sql() {
  if (client) return client;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL não configurada.');
  client = neon(url);
  return client;
}
async function rows<T>(statement: string, parameters: Parameter[] = []): Promise<T[]> {
  return await sql().query(statement, parameters) as T[];
}
const asDate = (value: string | Date) => value instanceof Date ? value : new Date(value);
const fromJson = <T>(value: string | T): T => typeof value === 'string' ? JSON.parse(value) as T : value;
const competition = (row: SqlCompetition): CompetitionRow => ({
  ...row,
  createdAt: asDate(row.createdAt),
  startedAt: row.startedAt == null ? null : asDate(row.startedAt),
  endedAt: row.endedAt == null ? null : asDate(row.endedAt),
  selectedStages: fromJson(row.selectedStages),
});
const player = (row: SqlPlayer): PlayerRow => ({
  ...row,
  commands: fromJson(row.commands),
  joinedAt: asDate(row.joinedAt),
  startedAt: row.startedAt == null ? null : asDate(row.startedAt),
  finishedAt: row.finishedAt == null ? null : asDate(row.finishedAt),
});

export async function getCompetition() {
  const [row] = await rows<SqlCompetition>('SELECT * FROM "Competition" WHERE "id" = $1', ['active']);
  return row ? competition(row) : null;
}
export async function getPlayers() {
  return (await rows<SqlPlayer>('SELECT * FROM "Player" WHERE "competitionId" = $1 ORDER BY "joinedAt", "id"', ['active'])).map(player);
}
export async function createCompetition(code: string, selectedStages: MazeNumber[]) {
  await rows('INSERT INTO "Competition" ("id", "code", "selectedStages") VALUES ($1, $2, $3::jsonb)', ['active', code, JSON.stringify(selectedStages)]);
}
export async function setCompetitionStatus(status: 'RUNNING' | 'FINISHED') {
  const now = new Date().toISOString();
  if (status === 'RUNNING') {
    await sql().transaction([
      sql()`UPDATE "Competition" SET "status" = ${status}, "startedAt" = ${now} WHERE "id" = 'active'`,
      sql()`UPDATE "Player" SET "startedAt" = ${now} WHERE "competitionId" = 'active' AND "status" = 'APPROVED' AND "startedAt" IS NULL`,
    ]);
  } else {
    await rows('UPDATE "Competition" SET "status" = $1, "endedAt" = COALESCE("endedAt", $2::timestamptz) WHERE "id" = $3', [status, now, 'active']);
    await archiveCompetition();
  }
}
export async function deleteCompetition() {
  await archiveCompetition();
  await rows('DELETE FROM "Competition" WHERE "id" = $1', ['active']);
}
async function archiveCompetition() {
  const round = await getCompetition();
  if (!round?.startedAt) return;
  const roundStartedAt = round.startedAt;
  const endedAt = round.endedAt ?? new Date();
  const players = (await getPlayers()).filter(p => p.status === 'APPROVED')
    .sort((a, b) => b.completedStages - a.completedStages || a.totalCommands + a.commands.length - b.totalCommands - b.commands.length || a.joinedAt.getTime() - b.joinedAt.getTime())
    .map(p => {
      const startedAt = p.startedAt ?? roundStartedAt;
      const end = p.finishedAt ?? endedAt;
      return {
        id: p.id, name: p.name, avatar: p.avatar, completedStages: p.completedStages, totalCommands: p.totalCommands,
        startedAt: startedAt.toISOString(), finishedAt: p.finishedAt?.toISOString() ?? null,
        elapsedMinutes: Math.max(0, Math.round((end.getTime() - startedAt.getTime()) / 6000) / 10),
      };
    });
  const snapshot: CompetitionHistory = {
    id: `${round.code}:${round.startedAt.toISOString()}`,
    code: round.code,
    selectedStages: stagesFromDatabase(round.selectedStages),
    startedAt: round.startedAt.toISOString(),
    endedAt: endedAt.toISOString(),
    players,
  };
  await rows('INSERT INTO "CompetitionHistory" ("id", "code", "endedAt", "snapshot") VALUES ($1, $2, $3::timestamptz, $4::jsonb) ON CONFLICT ("id") DO NOTHING',
    [snapshot.id, snapshot.code, snapshot.endedAt, JSON.stringify(snapshot)]);
}
export async function getCompetitionHistory(): Promise<CompetitionHistory[]> {
  const history = await rows<{ snapshot: string | CompetitionHistory }>('SELECT "snapshot" FROM "CompetitionHistory" ORDER BY "endedAt" DESC');
  return history.map(row => fromJson(row.snapshot));
}
export async function countApproved() {
  const [row] = await rows<{ amount: number }>('SELECT COUNT(*)::int AS amount FROM "Player" WHERE "competitionId" = $1 AND "status" = $2', ['active', 'APPROVED']);
  return row.amount;
}
export async function getPlayerById(id: string) {
  const [row] = await rows<SqlPlayer>('SELECT * FROM "Player" WHERE "id" = $1 AND "competitionId" = $2', [id, 'active']);
  return row ? player(row) : null;
}
export async function getPlayerByToken(token: string) {
  const [row] = await rows<SqlPlayer>('SELECT * FROM "Player" WHERE "token" = $1', [token]);
  return row ? player(row) : null;
}
export async function createPlayer(name: string, avatar: number) {
  const id = randomUUID(), token = randomUUID();
  await rows('INSERT INTO "Player" ("id", "token", "name", "avatar", "competitionId") VALUES ($1, $2, $3, $4, $5)', [id, token, name, avatar, 'active']);
  return (await getPlayerById(id))!;
}
export async function setPlayerStatus(id: string, status: 'APPROVED' | 'REJECTED') {
  const round = await getCompetition();
  const start = round?.status === 'RUNNING' ? new Date().toISOString() : null;
  await rows('UPDATE "Player" SET "status" = $1, "startedAt" = CASE WHEN $1 = $2 THEN COALESCE("startedAt", $3::timestamptz) ELSE "startedAt" END WHERE "id" = $4 AND "competitionId" = $5',
    [status, 'APPROVED', start, id, 'active']);
}
export async function deletePlayer(id: string) {
  await rows('DELETE FROM "Player" WHERE "id" = $1 AND "competitionId" = $2', [id, 'active']);
}
export async function consumeTest(id: string, completedStages: number) {
  const changed = await rows<{ id: string }>('UPDATE "Player" SET "testsLeft" = "testsLeft" - 1 WHERE "id" = $1 AND "completedStages" = $2 AND "testsLeft" > 0 RETURNING "id"', [id, completedStages]);
  return changed.length > 0;
}
export async function saveCommands(id: string, completedStages: number, commands: Direction[], revision: number) {
  await rows('UPDATE "Player" SET "commands" = $1::jsonb, "revision" = $2 WHERE "id" = $3 AND "completedStages" = $4 AND "revision" < $2',
    [JSON.stringify(commands), revision, id, completedStages]);
}
export async function finishStage(id: string, completedStages: number, used: number, isLastStage: boolean) {
  const changed = await rows<{ id: string }>('UPDATE "Player" SET "completedStages" = "completedStages" + 1, "totalCommands" = "totalCommands" + $1, "commands" = $2::jsonb, "revision" = 0, "testsLeft" = 10, "finishedAt" = CASE WHEN $3::boolean THEN $4::timestamptz ELSE "finishedAt" END WHERE "id" = $5 AND "completedStages" = $6 RETURNING "id"',
    [used, '[]', isLastStage, new Date().toISOString(), id, completedStages]);
  return changed.length > 0;
}
