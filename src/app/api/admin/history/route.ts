import { getCompetitionHistory } from '@/src/lib/competition/db';
import { error, isAdmin } from '@/src/lib/competition/server';

export async function GET(request:Request) {
  if (!isAdmin(request)) return error('Acesso negado.',401);
  return Response.json({history:await getCompetitionHistory()},{headers:{'Cache-Control':'no-store'}});
}
