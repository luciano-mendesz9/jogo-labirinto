'use client';
import { useEffect,useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Avatar } from '@/src/components/maker/Avatar';
import type { PublicCompetition, MyPlayer } from '@/src/lib/competition/shared';

type PlayerResponse={player:MyPlayer;competitionStatus:string;selectedStages:number[]};
export default function HomeClient({initialCompetition}:{initialCompetition:PublicCompetition|null}){
  const router=useRouter(); const [competition,setCompetition]=useState<PublicCompetition|null>(initialCompetition);
  const [me,setMe]=useState<PlayerResponse|null>(null); const [modal,setModal]=useState(false);
  const [name,setName]=useState(''),[avatar,setAvatar]=useState(0),[code,setCode]=useState('');
  const [error,setError]=useState(''),[busy,setBusy]=useState(false);
  useEffect(() => {
    let live = true;
    let inFlight = false;
    const poll = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const response = await fetch('/api/competition', { cache: 'no-store' });
        if (!response.ok) throw new Error('Placar indisponível');
        const data = await response.json();
        if (!live) return;
        setCompetition(data.competition ?? null);
        setError('');

        const token = localStorage.getItem('maker_player_token');
        if (!token) return;
        const playerResponse = await fetch(`/api/player?token=${encodeURIComponent(token)}`, { cache: 'no-store' });
        if (!live) return;
        if (!playerResponse.ok) {
          localStorage.removeItem('maker_player_token');
          setMe(null);
          return;
        }
        const playerData: PlayerResponse = await playerResponse.json();
        if (!live) return;
        setMe(playerData);
        if (playerData.competitionStatus === 'RUNNING' && playerData.player.status === 'APPROVED' && playerData.player.completedStages < playerData.selectedStages.length) {
          router.replace('/game');
        }
      } catch {
        if (live) setError('Conexão instável. Tentando novamente...');
      } finally {
        inFlight = false;
      }
    };
    void poll();
    const interval = setInterval(poll, 1200);
    return () => { live = false; clearInterval(interval); };
  }, [router]);
  async function join(e:React.FormEvent){e.preventDefault();setBusy(true);setError('');try{const res=await fetch('/api/player',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,avatar,code})});const data=await res.json();if(!res.ok)throw new Error(data.error);localStorage.setItem('maker_player_token',data.player.token);setMe({player:data.player,competitionStatus:data.competitionStatus,selectedStages:competition?.selectedStages??[1,2,3]});setModal(false)}catch(e){setError(e instanceof Error?e.message:'Não foi possível entrar.')}finally{setBusy(false)}}
  const pending=me?.player.status==='PENDING';const approved=me?.player.status==='APPROVED';
  return <main className="maker-bg flex items-center justify-center px-5 py-10"><div className="maker-content w-full max-w-5xl text-center">
    <div className="mx-auto mb-6 w-fit rounded-full border border-cyan-300/40 bg-cyan-300/10 px-5 py-2 text-sm font-black tracking-[.24em] text-cyan-200">⚡ DESAFIO DE ROBÓTICA • FLIM</div>
    <div className="float text-7xl md:text-8xl mb-5">🤖</div>
    <h1 className="neon-title text-6xl md:text-8xl font-black tracking-tight leading-tight">LABIRINTO<br/>MAKER</h1>
    <p className="mt-5 text-xl md:text-2xl text-slate-300">Programe o robô. Atravesse os labirintos. Chegue ao topo.</p>
    {me && competition && competition.status!=='FINISHED' && me.player.status!=='REJECTED' ? <div className="glass max-w-xl mx-auto mt-10 rounded-3xl p-7 slide-up"><Avatar index={me.player.avatar} size={88} className="mx-auto"/><h2 className="text-2xl font-black mt-3">{me.player.name}</h2><p className="text-cyan-200 mt-3">{pending?'Seu pedido foi enviado. Aguardando aprovação do admin…':approved&&competition.status==='RUNNING'?'Entrada aprovada! Abrindo o primeiro labirinto…':'Você está na sala! Aguardando o início da partida…'}</p><div className="mt-5 pulse-dot text-3xl">● ● ●</div></div> : <div className="grid sm:grid-cols-2 gap-5 max-w-2xl mx-auto mt-12"><button onClick={()=>{setError('');setModal(true)}} className="maker-btn bg-orange-500 text-slate-950 py-7 text-xl shadow-[0_0_38px_#ff8a3866]">🚀 NOVA PARTIDA</button><Link href="/tutoria" className="maker-btn bg-cyan-400 text-slate-950 py-7 text-xl shadow-[0_0_38px_#32ddff66]">🎮 APRENDER A JOGAR</Link></div>}
    <p className="mt-8 text-slate-400">{competition?.status==='WAITING'?`Sala aberta • código ${competition.code}`:competition?.status==='RUNNING'?'Competição em andamento':competition?.status==='FINISHED'?'A última competição terminou':'Aguardando o admin abrir uma sala'}</p>
    {error&&<p role="alert" className="mt-4 text-rose-300 font-bold">{error}</p>}
    {modal&&<div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"><form onSubmit={join} className="glass w-full max-w-2xl rounded-3xl p-6 md:p-9 text-left max-h-[95vh] overflow-auto"><div className="flex justify-between items-center"><h2 className="text-3xl font-black">Entrar no desafio</h2><button type="button" onClick={()=>setModal(false)} className="text-3xl">×</button></div><label className="block mt-6 font-bold">Nome do jogador<input required minLength={2} maxLength={32} value={name} onChange={e=>setName(e.target.value)} className="w-full mt-2 rounded-xl bg-slate-950 border border-cyan-300/30 p-4 text-xl" placeholder="Como devemos chamar você?"/></label><p className="mt-5 font-bold">Escolha seu avatar</p><div className="grid grid-cols-4 sm:grid-cols-8 gap-2 mt-3">{Array.from({length:16},(_,i)=><button type="button" key={i} onClick={()=>setAvatar(i)} className={`rounded-2xl p-1 ${avatar===i?'bg-orange-400 ring-2 ring-white':'bg-slate-800'}`} aria-label={`Avatar ${i+1}`}><Avatar index={i} size={90} className="w-full"/></button>)}</div><label className="block mt-5 font-bold">Código da partida<input required pattern="[0-9]{6}" inputMode="numeric" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,'').slice(0,6))} className="w-full mt-2 rounded-xl bg-slate-950 border border-cyan-300/30 p-4 text-3xl tracking-[.3em] text-center" placeholder="000000"/></label><button disabled={busy} className="maker-btn w-full mt-6 py-5 text-xl bg-orange-500 text-slate-950">{busy?'ENVIANDO…':'PEDIR PARA ENTRAR'}</button></form></div>}
  </div></main>
}
