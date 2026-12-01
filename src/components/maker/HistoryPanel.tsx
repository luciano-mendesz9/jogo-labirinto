'use client';

import { useEffect, useState } from 'react';
import type { CompetitionHistory } from '@/src/lib/competition/shared';
import { Avatar } from './Avatar';

const dateTime = (value:string) => new Intl.DateTimeFormat('pt-BR', {dateStyle:'short',timeStyle:'short'}).format(new Date(value));
const minutes = (value:number) => new Intl.NumberFormat('pt-BR', {minimumFractionDigits:1,maximumFractionDigits:1}).format(value);

export function HistoryPanel({onClose}:{onClose:()=>void}) {
  const [history,setHistory]=useState<CompetitionHistory[]>([]);
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    let live=true;
    fetch('/api/admin/history',{cache:'no-store'})
      .then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error);return data.history as CompetitionHistory[]})
      .then(items=>{if(live)setHistory(items)})
      .catch(cause=>{if(live)setError(cause instanceof Error?cause.message:'Não foi possível carregar o histórico.')})
      .finally(()=>{if(live)setLoading(false)});
    return()=>{live=false};
  },[]);
  return <div className="fixed inset-0 z-[110] overflow-y-auto bg-slate-950/95 p-4 md:p-8" role="dialog" aria-modal="true" aria-labelledby="history-title">
    <div className="glass mx-auto max-w-6xl rounded-3xl p-5 md:p-8">
      <header className="flex items-start justify-between gap-4"><div><h2 id="history-title" className="neon-title text-3xl md:text-5xl font-black">HISTÓRICO DE PARTIDAS</h2><p className="mt-2 text-slate-300">Tempo contado do início do desafio de cada jogador até a conclusão ou o encerramento da rodada.</p></div><button onClick={onClose} aria-label="Fechar histórico" className="maker-btn rounded-xl bg-slate-700 px-4 py-2 text-xl">×</button></header>
      {loading&&<p className="mt-8">Carregando histórico…</p>}
      {error&&<p role="alert" className="mt-8 text-rose-300">{error}</p>}
      {!loading&&!error&&history.length===0&&<p className="mt-8 text-slate-300">Nenhuma partida encerrada ainda.</p>}
      <div className="mt-7 space-y-6">{history.map(round=><section key={round.id} className="rounded-2xl border border-cyan-300/30 bg-slate-950/60 p-4 md:p-6">
        <div className="flex flex-wrap justify-between gap-3"><div><h3 className="text-2xl font-black">Partida {round.code}</h3><p className="text-cyan-200">Labirintos: {round.selectedStages.join(' → ')}</p></div><div className="text-sm text-slate-300">{round.startedAt&&<div>Início: {dateTime(round.startedAt)}</div>}<div>Encerramento: {dateTime(round.endedAt)}</div></div></div>
        {round.players.length===0?<p className="mt-5 text-slate-400">Nenhum jogador aprovado.</p>:<div className="mt-5 space-y-2">{round.players.map((player,index)=><div key={player.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-800/80 p-3"><strong className="w-8 text-center text-orange-300">{index+1}º</strong><Avatar index={player.avatar} size={44}/><div className="min-w-36 flex-1"><div className="font-bold">{player.name}</div><div className="text-sm text-slate-300">{player.completedStages}/{round.selectedStages.length} labirintos • {player.totalCommands} comandos • {player.completedStages>=round.selectedStages.length?'Concluiu':'Não concluiu'}</div></div><div className="text-right"><div className="text-xl font-black tabular-nums">{player.elapsedMinutes===null?'—':`${minutes(player.elapsedMinutes)} min`}</div><div className="text-xs text-slate-300">tempo total</div></div></div>)}</div>}
      </section>)}</div>
    </div>
  </div>;
}
