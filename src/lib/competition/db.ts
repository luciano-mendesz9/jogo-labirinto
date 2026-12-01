import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { resolve } from 'node:path';
import type { Direction } from '@/src/lib/game/game-engine';
import { stagesFromDatabase, type CompetitionHistory, type MazeNumber } from './shared';

type SqlPlayer = {
  id:string; token:string; name:string; avatar:number; status:string;
  completedStages:number; totalCommands:number; commands:string;
  revision:number; testsLeft:number; joinedAt:string|number; startedAt:string|number|null;
  finishedAt:string|number|null; competitionId:string;
};
type SqlCompetition = {
  id:string; code:string; status:string; createdAt:string|number;
  startedAt:string|number|null; endedAt:string|number|null; selectedStages:string;
};
export type PlayerRow = Omit<SqlPlayer,'commands'|'joinedAt'|'startedAt'|'finishedAt'> & {commands:Direction[];joinedAt:Date;startedAt:Date|null;finishedAt:Date|null};
export type CompetitionRow = Omit<SqlCompetition,'createdAt'|'startedAt'|'endedAt'|'selectedStages'> & {
  createdAt:Date;startedAt:Date|null;endedAt:Date|null;selectedStages:MazeNumber[];
};

const globalDb = globalThis as typeof globalThis & { makerSqlite?:DatabaseSync };
const db = globalDb.makerSqlite ?? new DatabaseSync(resolve(process.cwd(),'data/labirinto-maker.db'));
if (!globalDb.makerSqlite) {
  db.exec('PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
  globalDb.makerSqlite = db;
}
const asDate = (value:string|number) => new Date(value);
const competition = (row:SqlCompetition):CompetitionRow => ({
  ...row,createdAt:asDate(row.createdAt),startedAt:row.startedAt==null?null:asDate(row.startedAt),endedAt:row.endedAt==null?null:asDate(row.endedAt),
  selectedStages:JSON.parse(row.selectedStages) as MazeNumber[],
});
const player = (row:SqlPlayer):PlayerRow => ({
  ...row,commands:JSON.parse(row.commands) as Direction[],joinedAt:asDate(row.joinedAt),startedAt:row.startedAt==null?null:asDate(row.startedAt),finishedAt:row.finishedAt==null?null:asDate(row.finishedAt),
});

export function getCompetition() {
  const row=db.prepare('SELECT * FROM Competition WHERE id = ?').get('active') as SqlCompetition|undefined;
  return row?competition(row):null;
}
export function getPlayers() {
  return (db.prepare('SELECT * FROM Player WHERE competitionId = ? ORDER BY joinedAt, id').all('active') as SqlPlayer[]).map(player);
}
export function createCompetition(code:string,selectedStages:MazeNumber[]) {
  db.prepare('INSERT INTO Competition (id,code,selectedStages) VALUES (?,?,?)').run('active',code,JSON.stringify(selectedStages));
}
export function setCompetitionStatus(status:'RUNNING'|'FINISHED') {
  const now=new Date().toISOString();
  if (status==='RUNNING') {
    db.prepare('UPDATE Competition SET status = ?, startedAt = ? WHERE id = ?').run(status,now,'active');
    db.prepare('UPDATE Player SET startedAt = ? WHERE competitionId = ? AND status = ? AND startedAt IS NULL').run(now,'active','APPROVED');
  } else {
    db.prepare('UPDATE Competition SET status = ?, endedAt = COALESCE(endedAt, ?) WHERE id = ?').run(status,now,'active');
    archiveCompetition();
  }
}
export function deleteCompetition() {
  archiveCompetition();
  db.prepare('DELETE FROM Competition WHERE id = ?').run('active');
}
function archiveCompetition() {
  const round=getCompetition();
  if (!round?.startedAt) return;
  const endedAt=round.endedAt ?? new Date();
  const players=getPlayers().filter(p=>p.status==='APPROVED')
    .sort((a,b)=>b.completedStages-a.completedStages || a.totalCommands+a.commands.length-b.totalCommands-b.commands.length || a.joinedAt.getTime()-b.joinedAt.getTime())
    .map(p=>{
    const startedAt=p.startedAt ?? round.startedAt;
    const finishedAt=p.finishedAt;
    const end=finishedAt ?? endedAt;
    return {id:p.id,name:p.name,avatar:p.avatar,completedStages:p.completedStages,totalCommands:p.totalCommands,
      startedAt:startedAt?.toISOString()??null,finishedAt:finishedAt?.toISOString()??null,
      elapsedMinutes:startedAt?Math.max(0,Math.round((end.getTime()-startedAt.getTime())/6000)/10):null};
  });
  const snapshot:CompetitionHistory={id:`${round.code}:${round.startedAt.toISOString()}`,code:round.code,selectedStages:stagesFromDatabase(round.selectedStages),
    startedAt:round.startedAt.toISOString(),endedAt:endedAt.toISOString(),players};
  db.prepare('INSERT INTO CompetitionHistory (id,code,endedAt,snapshot) VALUES (?,?,?,?) ON CONFLICT(id) DO NOTHING')
    .run(snapshot.id,snapshot.code,snapshot.endedAt,JSON.stringify(snapshot));
}
export function getCompetitionHistory():CompetitionHistory[] {
  return (db.prepare('SELECT snapshot FROM CompetitionHistory ORDER BY endedAt DESC').all() as {snapshot:string}[])
    .map(row=>JSON.parse(row.snapshot) as CompetitionHistory);
}
export function countApproved() {
  return (db.prepare('SELECT COUNT(*) AS amount FROM Player WHERE competitionId = ? AND status = ?').get('active','APPROVED') as {amount:number}).amount;
}
export function getPlayerById(id:string) {
  const row=db.prepare('SELECT * FROM Player WHERE id = ? AND competitionId = ?').get(id,'active') as SqlPlayer|undefined;
  return row?player(row):null;
}
export function getPlayerByToken(token:string) {
  const row=db.prepare('SELECT * FROM Player WHERE token = ?').get(token) as SqlPlayer|undefined;
  return row?player(row):null;
}
export function createPlayer(name:string,avatar:number) {
  const id=randomUUID(),token=randomUUID();
  db.prepare('INSERT INTO Player (id,token,name,avatar,competitionId) VALUES (?,?,?,?,?)').run(id,token,name,avatar,'active');
  return getPlayerById(id)!;
}
export function setPlayerStatus(id:string,status:'APPROVED'|'REJECTED') {
  const round=getCompetition();
  db.prepare('UPDATE Player SET status = ?, startedAt = CASE WHEN ? = ? THEN COALESCE(startedAt, ?) ELSE startedAt END WHERE id = ? AND competitionId = ?')
    .run(status,status,'APPROVED',round?.status==='RUNNING' ? new Date().toISOString() : null,id,'active');
}
export function deletePlayer(id:string) {
  db.prepare('DELETE FROM Player WHERE id = ? AND competitionId = ?').run(id,'active');
}
export function consumeTest(id:string,completedStages:number) {
  return db.prepare('UPDATE Player SET testsLeft = testsLeft - 1 WHERE id = ? AND completedStages = ? AND testsLeft > 0')
    .run(id,completedStages).changes > 0;
}
export function saveCommands(id:string,completedStages:number,commands:Direction[],revision:number) {
  db.prepare('UPDATE Player SET commands = ?, revision = ? WHERE id = ? AND completedStages = ? AND revision < ?')
    .run(JSON.stringify(commands),revision,id,completedStages,revision);
}
export function finishStage(id:string,completedStages:number,used:number,isLastStage:boolean) {
  return db.prepare('UPDATE Player SET completedStages = completedStages + 1, totalCommands = totalCommands + ?, commands = ?, revision = 0, testsLeft = 10, finishedAt = CASE WHEN ? THEN ? ELSE finishedAt END WHERE id = ? AND completedStages = ?')
    .run(used,'[]',isLastStage?1:0,new Date().toISOString(),id,completedStages).changes > 0;
}
