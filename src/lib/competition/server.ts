import { getCompetition, getPlayers, type PlayerRow } from './db';
import { isDirection, sortedPlayers, stagesFromDatabase, type CompetitionStatus, type PublicCompetition, type PublicPlayer } from './shared';
export { isAdmin, adminCookie, clearAdminCookie } from './admin-auth';
export function error(message: string, status=400) { return Response.json({error:message},{status}); }
export function publicPlayer(p: PlayerRow): PublicPlayer {
  const commands = Array.isArray(p.commands) ? p.commands.filter(isDirection) : [];
  return { id:p.id, name:p.name, avatar:p.avatar, status:p.status as PublicPlayer['status'], completedStages:p.completedStages,
    totalCommands:p.totalCommands, commandCount:commands.length, joinedAt:p.joinedAt.toISOString() };
}
export async function currentCompetition(admin=false): Promise<PublicCompetition | null> {
  const round = await getCompetition();
  if (!round) return null;
  const players = (await getPlayers()).filter(p=>admin || p.status==='APPROVED').map(publicPlayer);
  return {code:round.code,status:round.status as CompetitionStatus,selectedStages:stagesFromDatabase(round.selectedStages),startedAt:round.startedAt?.toISOString()??null,
    players:sortedPlayers(players)};
}
