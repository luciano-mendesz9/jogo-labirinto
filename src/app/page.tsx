import HomeClient from './HomeClient';
import { currentCompetition } from '@/src/lib/competition/server';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const competition = await currentCompetition();
  return <HomeClient initialCompetition={competition} />;
}
