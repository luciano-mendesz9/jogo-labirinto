import { randomInt } from 'node:crypto';
import { getCompetition, createCompetition, setCompetitionStatus, deleteCompetition, countApproved, getPlayerById, setPlayerStatus, deletePlayer } from '@/src/lib/competition/db';
import { currentCompetition, error, isAdmin } from '@/src/lib/competition/server';
import { normalizeSelectedStages } from '@/src/lib/competition/shared';

export async function GET(request: Request) {
  return Response.json({competition:await currentCompetition(isAdmin(request))},{headers:{'Cache-Control':'no-store'}});
}
export async function POST(request: Request) {
  if (!isAdmin(request)) return error('Acesso negado.',401);
  const body = await request.json().catch(()=>({}));
  const selectedStages = normalizeSelectedStages(body.selectedStages);
  if (!selectedStages) return error('Escolha de um a cinco labirintos diferentes.');
  const existing = await getCompetition();
  if (existing) return error('Já existe uma partida. Encerre ou exclua antes de criar outra.',409);
  const code = String(randomInt(0,1000000)).padStart(6,'0');
  try { await createCompetition(code,selectedStages); }
  catch { return error('Não foi possível criar a partida.',409); }
  return Response.json({competition:await currentCompetition(true)},{status:201});
}
export async function PATCH(request: Request) {
  if (!isAdmin(request)) return error('Acesso negado.',401);
  const {action,playerId} = await request.json().catch(()=>({}));
  const competition = await getCompetition();
  if (!competition) return error('Partida não encontrada.',404);
  if (action==='start') {
    if (competition.status!=='WAITING') return error('A partida já foi iniciada.',409);
    const count = await countApproved();
    if (count<2) return error('Aprove pelo menos dois jogadores.',409);
    await setCompetitionStatus('RUNNING');
  } else if (action==='end') {
    await setCompetitionStatus('FINISHED');
  } else if (action==='approve' || action==='reject' || action==='remove') {
    if (typeof playerId!=='string') return error('Jogador inválido.');
    const player = await getPlayerById(playerId);
    if (!player) return error('Jogador não encontrado.',404);
    if (action==='approve') {
      if (competition.status==='FINISHED' || player.status!=='PENDING') return error('Entrada encerrada.',409);
      await setPlayerStatus(playerId,'APPROVED');
    } else if (action==='reject') {
      await setPlayerStatus(playerId,'REJECTED');
    } else await deletePlayer(playerId);
  } else return error('Ação inválida.');
  return Response.json({competition:await currentCompetition(true)});
}
export async function DELETE(request: Request) {
  if (!isAdmin(request)) return error('Acesso negado.',401);
  await deleteCompetition();
  return Response.json({competition:null});
}
