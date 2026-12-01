import type { CSSProperties } from 'react';
import { Avatar } from './Avatar';
import type { PublicPlayer } from '@/src/lib/competition/shared';

export type Celebration = { id: string; player: PublicPlayer; position: number; preview?: boolean };

const confetti = Array.from({ length: 64 }, (_, index) => ({
  left: `${(index * 73 + 11) % 100}%`,
  delay: `${-((index * 17) % 48) / 10}s`,
  duration: `${3.4 + ((index * 13) % 20) / 10}s`,
  color: ['#22d3ee', '#fb923c', '#facc15', '#a78bfa', '#34d399', '#f472b6'][index % 6],
  shape: index % 3 === 0 ? '50%' : '2px',
}));

export function CelebrationOverlay({ celebration }: { celebration: Celebration }) {
  return (
    <div className="celebration-overlay" role="status" aria-live="assertive" aria-label={`${celebration.player.name} concluiu em ${celebration.position}º lugar`}>
      <div className="celebration-rays" aria-hidden="true" />
      <div className="celebration-confetti-layer" aria-hidden="true">
        {confetti.map((piece, index) => (
          <i key={index} className="celebration-confetti" style={{
            '--confetti-left': piece.left,
            '--confetti-delay': piece.delay,
            '--confetti-duration': piece.duration,
            '--confetti-color': piece.color,
            '--confetti-radius': piece.shape,
          } as CSSProperties} />
        ))}
      </div>
      <div className="celebration-content">
        {celebration.preview && <div className="celebration-preview">PRÉVIA • MODO DE TESTE</div>}
        <div className="celebration-eyebrow">🏁 LABIRINTO MAKER • FLIM 🏁</div>
        <div className="celebration-avatar"><Avatar index={celebration.player.avatar} size={210} /></div>
        <div className="celebration-medal" aria-hidden="true">🏆</div>
        <p className="celebration-done">CONCLUIU A RODADA!</p>
        <h2 className="celebration-name">{celebration.player.name}</h2>
        <p className="celebration-position">{celebration.position}º LUGAR <span>NO PLACAR</span></p>
        <p className="celebration-score">{celebration.player.totalCommands} comandos utilizados</p>
        <div className="celebration-timer" aria-hidden="true"><span /></div>
      </div>
    </div>
  );
}
