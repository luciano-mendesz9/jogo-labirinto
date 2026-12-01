import { getCompetition, getPlayerById, getPlayerByToken, consumeTest, saveCommands, finishStage } from '@/src/lib/competition/db';
import { error, publicPlayer } from '@/src/lib/competition/server';
import { isDirection, stagesFromDatabase } from '@/src/lib/competition/shared';
import { simulateMaze, movePosition, isExit } from '@/src/lib/game/game-engine';
import { MAZES, type GameStage } from '@/src/lib/game/mazes';

const stages: GameStage[]=['LABIRINTO_1','LABIRINTO_2','LABIRINTO_3','LABIRINTO_4','LABIRINTO_5'];
export async function POST(request: Request) {
  const {token,action,stage,commands,revision} = await request.json().catch(()=>({}));
  if (typeof token!=='string') return error('Jogador inválido.',401);
  const [player,competition] = await Promise.all([getPlayerByToken(token),getCompetition()]);
  if (!player || !competition || player.status!=='APPROVED' || competition.status!=='RUNNING') return error('Partida indisponível.',409);
  const selectedStages = stagesFromDatabase(competition.selectedStages);
  if (player.completedStages>=selectedStages.length || stage!==player.completedStages+1) return error('Fase desatualizada.',409);
  if (action==='test') {
    if (!await consumeTest(player.id,stage-1)) return error('Testes esgotados.',409);
  } else if (action==='save') {
    if (!Array.isArray(commands) || commands.length>150 || !commands.every(isDirection) || !Number.isInteger(revision) || revision<1) return error('Comandos inválidos.');
    await saveCommands(player.id,stage-1,commands,revision);
  } else if (action==='finish') {
    if (!Array.isArray(commands) || !commands.length || commands.length>150 || !commands.every(isDirection)) return error('Comandos inválidos.');
    const mazeNumber=selectedStages[stage-1];
    if (![1,2,3,4,5].includes(mazeNumber)) return error('Labirinto inválido.',409);
    const maze=MAZES[stages[mazeNumber-1]];
    if (!simulateMaze(maze.maze,maze.start,commands).success) return error('O robô não chegou à saída.',422);
    let position=maze.start; let used=0;
    for (const command of commands) { position=movePosition(position,command); used++; if (isExit(maze.maze,position)) break; }
    if (!await finishStage(player.id,stage-1,used,stage===selectedStages.length)) return error('Fase já concluída.',409);
  } else return error('Ação inválida.');
  const updated=(await getPlayerById(player.id))!;
  return Response.json({player:{...publicPlayer(updated),token:updated.token,commands:updated.commands,revision:updated.revision,testsLeft:updated.testsLeft}});
}
