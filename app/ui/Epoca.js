import { calcular, hfmt, convocatoria, CATS } from '@/lib/ranking';
import Board from './Board';
import Torneios from './Torneios';
import Explicacao from './Explicacao';

export const epoca2026 = (data) => {
  const a = data.arquivo?.['2026'];
  return a ? { ...data, torneios: a.torneios, provas: a.provas, epoca: 2026 } : null;
};

export function Marca({ h = 36 }) {
  return <img className="marca" src="/logo-pga-aroeira.png" alt="PGA Aroeira Lisboa" width={Math.round(h * 3.6)} height={h} />;
}

export function Nav({ atual }) {
  const l = (href, txt, k) => <a href={href} aria-current={atual === k ? 'page' : undefined}>{txt}</a>;
  return (
    <nav className="nav" aria-label="Principal"><div className="wrap">
      <a href="/" className="brand">
        <Marca />
        <span><b>Equipas</b><i>Ranking de seleção</i></span>
      </a>
      <div className="links">
        {l('/#ranking', 'Ranking 2027', 'home')}{l('/calendario', 'Calendário 2027', 'cal')}{l('/epoca-2026', 'Época 2026', '2026')}{l('/#como', 'Como funciona')}{l('/admin', 'Backoffice', 'admin')}
      </div>
    </div></nav>
  );
}

// 3 torneios de exemplo: o field mais forte, um médio e o mais fraco
const tres = (rr) => {
  const o = [...rr.torneios].sort((a, b) => b.sof - a.sof);
  const sel = o.length <= 3 ? o : [o[0], o[Math.floor(o.length / 2)], o[o.length - 1]];
  return { ...rr, torneios: sel };
};

export default function Epoca({ data, arquivo, exemplo }) {
  const r = calcular(data);
  const conv = Object.fromEntries(Object.keys(CATS).map((c) => [c, convocatoria(data, r, c)]));
  const ts = [...r.torneios].sort((a, b) => b.sof - a.sof);
  const nJog = Object.values(r.rankings).reduce((s, R) => { for (const x of R.rows) s.add(x.k); return s; }, new Set()).size;
  const upd = new Date(data.atualizado || Date.now()).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
  const ano = data.epoca || 2027;
  const rex = exemplo ? tres(calcular(exemplo)) : r;
  return (
    <>
      <Nav atual={arquivo ? '2026' : 'home'} />
      <header className="hero band"><div className="wrap">
        <p className="eyebrow">{arquivo ? `Arquivo · Época ${ano}` : `Época ${ano} · Interclubes · Mid-Amador · Sénior`}</p>
        <h1>{arquivo ? `Época ${ano} (arquivo)` : 'Quem merece vestir a camisola da Aroeira'}</h1>
        <p className="lead">{arquivo
          ? `Ranking final da época ${ano}, só para consulta. Os pontos foram repostos a zero para a época ${ano + 1}.`
          : `Ranking de seleção ${ano} para os Interclubes Nacional, Mid-Amador e Sénior. Cada torneio vale tanto quanto a força de quem lá jogou: ganhar contra handicaps baixos dá mais pontos do que ganhar contra um field fraco.`}</p>
        <div className="kpis">
          <div className="kpi"><b>{r.torneios.length}</b><span>torneios na época {ano}</span></div>
          <div className="kpi"><b>{nJog}</b><span>jogadores da Aroeira com pontos</span></div>
          {ts.length > 0 && <div className="kpi"><b>HCP {hfmt(ts[0].heq)}</b><span>field mais forte ({ts[0].nome})</span></div>}
          {!arquivo && r.torneios.length === 0 && <div className="kpi"><b>janeiro</b><span>primeiros torneios: 9–10/01 (Mid&amp;Sénior e Portugal Golf)</span></div>}
          <div className="kpi d"><b>{upd}</b><span>última atualização</span></div>
        </div>
      </div></header>
      <section className="band" id="ranking"><div className="wrap">
        <p className="eyebrow dk">Leaderboard</p>
        <Board r={r} conv={conv} />
      </div></section>
      {r.torneios.length > 0 && (
        <section className="band alt" id="torneios"><div className="wrap">
          <p className="eyebrow dk">Torneios</p>
          <h2>Quantos pontos dá cada torneio</h2>
          <p style={{ maxWidth: '70ch', marginTop: 0 }}>Cada torneio tem uma força (SOF), medida pelos handicaps de quem jogou e lida como um handicap médio. Essa força decide quantos pontos ganha o 1.º e até que lugar se pontua. Os lugares a vermelho são de jogadores da Aroeira.</p>
          <Torneios r={r} />
        </div></section>
      )}
      <section className="band" id="como"><div className="wrap">
        {exemplo && <p className="note" style={{ padding: '0 0 10px' }}>Ainda não há torneios em {ano}: os exemplos abaixo usam três torneios de 2026: um field forte, um médio e um fraco.</p>}
        <Explicacao r={rex} params={data.params} />
      </div></section>
      <footer className="foot"><div className="wrap"><Marca /><span><b>Aroeira · Equipas</b> Dados das classificações e listas de inscritos da FPG. Atualizado a {upd}.</span></div></footer>
    </>
  );
}
