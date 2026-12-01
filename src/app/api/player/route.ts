import { createPlayer, getCompetition, getPlayerByToken } from '@/src/lib/competition/db';
import { error, publicPlayer } from '@/src/lib/competition/server';
import { isDirection, stagesFromDatabase } from '@/src/lib/competition/shared';
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get('token');
  if (!token) return error('Token obrigatório.',400);
  const [player,competition] = await Promise.all([getPlayerByToken(token),getCompetition()]);
  if (!player || !competition) return error('Jogador não encontrado.',404);
  const commands = Array.isArray(player.commands) ? player.commands.filter(isDirection) : [];
  return Response.json({player:{...publicPlayer(player),token:player.token,commands,revision:player.revision,testsLeft:player.testsLeft},competitionStatus:competition.status,selectedStages:stagesFromDatabase(competition.selectedStages)},{headers:{'Cache-Control':'no-store'}});
}
export async function POST(request: Request) {
  const {name,avatar,code} = await request.json().catch(()=>({}));
  if (typeof name!=='string' || name.trim().length<2 || name.trim().length>32 || !Number.isInteger(avatar) || avatar<0 || avatar>15 || !/^\d{6}$/.test(code)) return error('Informe nome, avatar e código de 6 dígitos.');
  const competition = await getCompetition();
  if (!competition || competition.status==='FINISHED' || competition.code!==code) return error('Código inválido ou inscrições encerradas.',404);
  const player = await createPlayer(name.trim(),avatar);
  return Response.json({player:{...publicPlayer(player),token:player.token,commands:[],revision:0,testsLeft:10},competitionStatus:competition.status},{status:201});
}
