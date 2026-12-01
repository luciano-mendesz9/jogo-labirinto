import type { Direction } from '@/src/lib/game/game-engine';
export type CompetitionStatus = 'WAITING' | 'RUNNING' | 'FINISHED';
export type PlayerStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type PublicPlayer = {
  id: string; name: string; avatar: number; status: PlayerStatus;
  completedStages: number; totalCommands: number; commandCount: number; joinedAt: string;
};
export type MazeNumber = 1 | 2 | 3 | 4 | 5;
export function normalizeSelectedStages(value: unknown): MazeNumber[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > 5) return null;
  if (!value.every((stage) => Number.isInteger(stage) && [1, 2, 3, 4, 5].includes(stage))) return null;
  if (new Set(value).size !== value.length) return null;
  return [...value].sort((a, b) => a - b) as MazeNumber[];
}
export function stagesFromDatabase(value: unknown): MazeNumber[] {
  return normalizeSelectedStages(value) ?? [1, 2, 3];
}
export type PublicCompetition = { code: string; status: CompetitionStatus; selectedStages: MazeNumber[]; players: PublicPlayer[]; startedAt: string | null };
export type MyPlayer = PublicPlayer & { token: string; commands: Direction[]; revision: number; testsLeft: number };
export type HistoryPlayer = { id:string; name:string; avatar:number; completedStages:number; totalCommands:number; startedAt:string|null; finishedAt:string|null; elapsedMinutes:number|null };
export type CompetitionHistory = { id:string; code:string; selectedStages:MazeNumber[]; startedAt:string|null; endedAt:string; players:HistoryPlayer[] };
export const isDirection = (v: unknown): v is Direction => ['UP','DOWN','LEFT','RIGHT'].includes(String(v));
export const playerScore = (p: PublicPlayer) => p.totalCommands + p.commandCount;
export const sortedPlayers = (players: PublicPlayer[]) => [...players].sort((a,b) => b.completedStages-a.completedStages || playerScore(a)-playerScore(b) || a.joinedAt.localeCompare(b.joinedAt));
