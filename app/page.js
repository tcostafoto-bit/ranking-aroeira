import { lerDados } from '@/lib/store';
import { calcular, hfmt, convocatoria, CATS } from '@/lib/ranking';
import Board from './ui/Board';
import Torneios from './ui/Torneios';
import Explicacao from './ui/Explicacao';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const data = await lerDados();
  const r = calcular(data);
  const conv = Object.fromEntries(Object.keys(CATS).map((c) => [c, convocatoria(data, r, c)]));
  const ts = [...r.torneios].sort((a, b) => b.sof - a.sof);
  const nJog = Object.keys(r.jogadores).length;
  const upd = new Date(data.atualizado || Date.now()).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <>
      <nav className="nav"><div className="wrap">
        <b>Aroeira · Equipas</b>
        <a href="#ranking">Ranking</a><a href="#torneios">Torneios</a><a href="/calendario">Calendário 2027</a><a href="#como">Como funciona</a><a href="/admin">Backoffice</a>
      </div></nav>
      <header className="hero band"><div className="wrap">
        <h1>Quem merece vestir a camisola da Aroeira</h1>
        <p>Ranking de seleção para os Interclubes Nacional, Mid-Amador e Sénior. Cada torneio vale tanto quanto a força de quem lá jogou: ganhar contra handicaps baixos dá mais pontos do que ganhar contra um field fraco.</p>
        <div className="kpis">
          <div className="kpi"><b>{r.torneios.length}</b><span>torneios na época</span></div>
          <div className="kpi"><b>{nJog}</b><span>jogadores da Aroeira com resultados</span></div>
          {ts.length > 0 && <div className="kpi"><b>HCP {hfmt(ts[0].heq)}</b><span>field mais forte ({ts[0].nome})</span></div>}
          <div className="kpi"><b>{upd}</b><span>última atualização</span></div>
        </div>
      </div></header>
      <section className="band" id="ranking"><div className="wrap">
        <Board r={r} conv={conv} />
      </div></section>
      <section className="band alt" id="torneios"><div className="wrap">
        <h2>Quantos pontos dá cada torneio</h2>
        <p style={{ maxWidth: '70ch', marginTop: 0 }}>Cada torneio tem uma força (SOF), medida pelos handicaps de quem jogou e lida como um handicap médio. Essa força decide quantos pontos ganha o 1.º e até que lugar se pontua. Os lugares a vermelho são de jogadores da Aroeira.</p>
        <Torneios r={r} />
      </div></section>
      <section className="band" id="como"><div className="wrap">
        <Explicacao r={r} params={data.params} />
      </div></section>
      <footer className="band"><div className="wrap">Dados das classificações e listas de inscritos da FPG. Atualizado a {upd}.</div></footer>
    </>
  );
}
