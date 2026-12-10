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
  const bars = t.tabela.sof;
  const doClube = t.clube.map((c) => ({ ...c, pts: bars[c.pos - 1] || 0 }));
  doClube.sort((a, b) => a.pos - b.pos);
  const ex = doClube.find((c) => c.pts > 0) || doClube[0];
  const mx = Math.max(...bars, 1);
  return (
    <>
      <p className="eyebrow dk">Método</p>
      <h2>Como funciona: a força do field (SOF)</h2>
      <p style={{ maxWidth: '72ch', marginTop: 0 }}>SOF é a força do field. Como num torneio do Tour, não conta só o lugar no leaderboard, conta contra quem o fizeste: um top 5 num field de handicaps baixos vale mais do que ganhar um torneio de clube, e quanto mais forte o field, mais lugares ficam acima do cut que dá pontos. Escolhe um torneio e vê o cálculo passo a passo.</p>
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
          <div className="f">Fator = 2<sup>({t.sof.toFixed(0)} − {P.ref}) / {P.dbl}</sup> = <b>×{t.fator.sof.toFixed(2).replace('.', ',')}</b></div>
          <div className="f">1.º lugar = {P.base} × {t.fator.sof.toFixed(2).replace('.', ',')}{t.voltas < 2 ? ` × ${P.r1}` : ''} = <b>{t.p1.sof.toFixed(0)} pts</b></div>
          <div className="f">Lugares = {P.lugares} × {t.fator.sof.toFixed(2).replace('.', ',')} = <b>{t.X.sof} lugares</b></div>
          <p>Um field padrão (HCP equivalente {hfmt((2000 - P.ref) / 50)}) tem fator ×1: {P.base} pontos ao 1.º e {P.lugares} lugares a pontuar. A cada {Math.round(P.dbl / 50)} pancadas de força a mais, os dois duplicam; a cada {Math.round(P.dbl / 50)} a menos, ficam a metade.{t.voltas < 2 ? ' Torneios de 1 volta levam um desconto nos pontos.' : ''}</p>
        </div>
        <div className="step">
          <span className="n">3</span>
          <h3>A posição divide os pontos</h3>
          <p>Só pontuam os primeiros {t.X.sof} de {t.N}. Do {t.X.sof + 1}º para baixo: zero pontos. A curva desce depressa para premiar o topo.</p>
          <div className="curve" aria-label="Pontos por posição">
            {bars.map((v, i) => <div key={i} className={doClube.some((d) => d.pos === i + 1) ? 'hl' : ''} style={{ height: (v / mx) * 100 + '%' }} title={i + 1 + 'º: ' + v.toFixed(0) + ' pts'} />)}
          </div>
          <p style={{ fontSize: 14, color: 'var(--mute)' }}>A vermelho, lugares de jogadores da Aroeira.</p>
        </div>
        <div className="step">
          <span className="n">4</span>
          <h3>Soma-se no ranking</h3>
          {ex ? <p><b>{ex.nome}</b> ficou em {ex.pos}º neste torneio e levou <b>{ex.pts.toFixed(0)} pontos</b>.{doClube.some((c) => c.pts === 0) ? ` ${doClube.filter((c) => c.pts === 0).length} jogadores da Aroeira ficaram abaixo do ${t.X.sof}º e não pontuaram.` : ''}</p> : <p>Nenhum jogador da Aroeira pontuou aqui.</p>}
          <p>O handicap do próprio jogador não conta para os pontos: só o lugar que fez. Empates no resultado repartem os pontos (o desempate da federação não conta). Cada jogador soma os seus {P.best} melhores resultados da época. Os primeiros de cada categoria qualificam-se para a equipa, menos um lugar que fica sempre para wildcard escolhido pela equipa técnica (Interclubes e Mid-Amador: 5 + 1; Sénior: 3 + 1). Quem tem índice acima de 19,0 não pode jogar pelo regulamento FPG e não ocupa lugar de qualificado.</p>
          <p style={{ fontSize: 14, color: 'var(--mute)' }}>Assim, um 10º lugar num nacional forte pode valer mais do que ganhar uma prova de clube, e um 30º num torneio fraco não vale nada.</p>
        </div>
      </div>
    </>
  );
}
