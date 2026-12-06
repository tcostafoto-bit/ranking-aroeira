'use client';
import { useState } from 'react';
import { hfmt } from '@/lib/ranking';

const LO = -4, HI = 30; // eixo de handicap
const x = (h) => ((HI - Math.max(LO, Math.min(HI, h))) / (HI - LO)) * 100;
const hOf = (rt) => (2000 - rt) / 50;

export default function Explicacao({ r, params: P }) {
  const ts = [...r.torneios].sort((a, b) => b.sof - a.sof);
  const [id, setId] = useState(ts[0]?.id);
  const t = ts.find((z) => z.id === id) || ts[0];
  if (!t) return null;
  const bars = Array.from({ length: t.X }, (_, i) => Math.max(0, (t.X - i) / t.X) ** P.ex * t.p1.sof);
  // jogadores do clube neste torneio, para destacar na curva
  const doClube = [];
  for (const c of ['geral', 'sen']) {
    const R = r.rankings[c];
    const j = R.torneios.indexOf(t.id);
    if (j < 0) continue;
    for (const row of R.rows) if (row.res[j] && !doClube.find((d) => d.nome === row.nome)) doClube.push({ nome: row.nome, pos: row.res[j].pos, pts: row.res[j].pts });
  }
  doClube.sort((a, b) => a.pos - b.pos);
  const ex = doClube[0];
  const mx = Math.max(...bars, 1);
  return (
    <>
      <h2>Como funciona: a força do field (SOF)</h2>
      <p style={{ maxWidth: '72ch', marginTop: 0 }}>A ideia vem do iRacing. Não interessa só em que lugar ficaste, interessa contra quem jogaste. Escolhe um torneio e vê o cálculo passo a passo.</p>
      <div className="ctl">
        <label htmlFor="exT" style={{ fontWeight: 600 }}>Torneio</label>
        <select id="exT" value={t.id} onChange={(e) => setId(e.target.value)}>
          {ts.map((z) => <option key={z.id} value={z.id}>{z.nome}</option>)}
        </select>
      </div>
      <div className="steps">
        <div className="step">
          <span className="n">1</span>
          <h3>Olhamos para o handicap de todos os que jogaram</h3>
          <p>Cada bolinha é um jogador de {t.nome}. Mais à direita = handicap mais baixo = mais forte.</p>
          <div className="axis">
            {t.hcps.map((h, i) => <span key={i} className="d" style={{ left: x(h) + '%', bottom: 4 + (i % 4) * 11 + 'px' }} title={'HCP ' + hfmt(h)} />)}
            <span className="mk" style={{ left: x(hOf(t.all)) + '%', background: 'var(--sand)' }} />
            <span className="mk" style={{ left: x(hOf(t.top)) + '%', background: 'var(--green)' }} />
            <span className="mk" style={{ left: x(t.heq) + '%', background: 'var(--red)', width: 4 }} />
          </div>
          <div className="ticks">{[30, 20, 10, 5, 0, -3].map((h) => <span key={h} style={{ left: x(h) + '%' }}>{hfmt(h)}</span>)}</div>
          <div className="leg">
            <span style={{ '--c': 'var(--sand)' }}>média de todos: HCP {hfmt(hOf(t.all))}</span>
            <span style={{ '--c': 'var(--green)' }}>média dos 10 melhores: HCP {hfmt(hOf(t.top))}</span>
            <span style={{ '--c': 'var(--red)' }}><b>SOF do torneio: HCP {hfmt(t.heq)}</b></span>
          </div>
          <p>A força do field mistura a <b>frente</b> (os 10 melhores, quem pode ganhar) com a <b>profundidade</b> (todos, quão difícil é ficar a meio). Aqui a frente pesa {P.w}% e a profundidade {100 - P.w}%.</p>
        </div>
      </div>
      <div className="steps three">
        <div className="step">
          <span className="n">2</span>
          <h3>O field define os pontos em jogo</h3>
          <p>Convertemos handicaps em rating (HCP 0 = 2000, cada pancada vale 50). Este field tem SOF <b>{t.sof.toFixed(0)}</b>.</p>
          <div className="f">1.º lugar = {P.base} × 2<sup>({t.sof.toFixed(0)} − {P.ref}) / {P.dbl}</sup>{t.voltas < 2 ? ` × ${P.r1}` : ''} = <b>{t.p1.sof.toFixed(0)} pts</b></div>
          <p>A cada {P.dbl} de SOF a mais (cerca de {Math.round(P.dbl / 50)} pancadas de handicap médio), os pontos duplicam.{t.voltas < 2 ? ' Torneios de 1 volta levam um desconto.' : ''}</p>
        </div>
        <div className="step">
          <span className="n">3</span>
          <h3>A posição divide os pontos</h3>
          <p>Pontuam os primeiros {t.X} de {t.N} ({P.paid}%). A curva desce depressa para premiar o topo.</p>
          <div className="curve" aria-label="Pontos por posição">
            {bars.map((v, i) => <div key={i} className={doClube.some((d) => d.pos === i + 1) ? 'hl' : ''} style={{ height: (v / mx) * 100 + '%' }} title={i + 1 + 'º: ' + v.toFixed(0) + ' pts'} />)}
          </div>
          <p style={{ fontSize: 14, color: 'var(--mute)' }}>A vermelho, lugares de jogadores da Aroeira.</p>
        </div>
        <div className="step">
          <span className="n">4</span>
          <h3>Soma-se no ranking</h3>
          {ex ? <p><b>{ex.nome}</b> ficou em {ex.pos}º neste torneio e levou <b>{ex.pts.toFixed(0)} pontos</b>.</p> : <p>Nenhum jogador da Aroeira pontuou aqui.</p>}
          <p>Cada jogador soma os seus {P.best} melhores resultados da época. Os primeiros de cada categoria formam a equipa.</p>
          <p style={{ fontSize: 14, color: 'var(--mute)' }}>Assim, um 10º lugar num nacional forte pode valer tanto como ganhar uma prova de clube.</p>
        </div>
      </div>
    </>
  );
}
