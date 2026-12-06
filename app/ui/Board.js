'use client';
import { useState, Fragment } from 'react';
import { CATS, hfmt } from '@/lib/ranking';

const curto = (n) => n.replace(/^\d+[ºª]\s*(prova\s*)?/i, '').replace('Circuito ', '').replace('Torneio do ', '');

export default function Board({ r, compare }) {
  const [cat, setCat] = useState('geral');
  const [open, setOpen] = useState(null);
  const R = r.rankings[cat];
  const ts = R.torneios.map((id) => r.torneios.find((t) => t.id === id));
  const other = compare ? Object.fromEntries(compare.rankings[cat].rows.map((x) => [x.k, x.rank])) : null;
  return (
    <div className="panel">
      <div className="bar">
        <h2 style={{ margin: 0, fontSize: 28 }}>Ranking {CATS[cat]}</h2>
        <div className="seg" role="group" aria-label="Categoria">
          {Object.entries(CATS).map(([k, v]) => (
            <button key={k} aria-pressed={cat === k} onClick={() => { setCat(k); setOpen(null); }}>{v}</button>
          ))}
        </div>
      </div>
      <div className="scroll">
        <table>
          <thead><tr>
            <th>Pos</th><th className="l">Jogador</th>
            {ts.map((t) => <th key={t.id} title={t.nome}>{curto(t.nome)}</th>)}
            <th>Pontos</th>{other && <th>Outro método</th>}
          </tr></thead>
          <tbody>
            {R.rows.map((x, i) => {
              const d = other ? x.rank - (other[x.k] || 0) : 0;
              return (
                <Fragment key={x.k}>
                  <tr className={(x.rank <= R.equipa ? 'in' : '') + (i === R.equipa - 1 ? ' cut' : '')} onClick={() => setOpen(open === x.k ? null : x.k)} style={{ cursor: 'pointer' }}>
                    <td className="pos">{x.rank}</td>
                    <td className="l nm">{x.nome}<em>HCP {hfmt(x.hcp)}</em></td>
                    {x.res.map((s, j) => (
                      <td key={j} className={s && s.pts > 0 && !s.conta ? 'off' : s && s.pts === 0 ? 'zero' : ''}>{s ? <>{s.pts > 0 ? s.pts.toFixed(0) : '0'}<small>{s.tied ? 'T' : ''}{s.pos}º{s.sen ? ' sén' : ''}</small></> : ''}</td>
                    ))}
                    <td className="tot">{x.total.toFixed(0)}</td>
                    {other && <td style={{ color: d > 0 ? 'var(--green2)' : d < 0 ? 'var(--red)' : '' }}>{other[x.k] ? (d > 0 ? '▲' + d : d < 0 ? '▼' + -d : '=') : ''}</td>}
                  </tr>
                  {open === x.k && (
                    <tr><td colSpan={ts.length + 3 + (other ? 1 : 0)} className="l" style={{ whiteSpace: 'normal', background: 'var(--tint)' }}>
                      {x.res.map((s, j) => s && (
                        <div key={j}>{ts[j].nome}{s.sen ? ' (classificação sénior)' : ''}: {s.tied ? 'empatado em ' : ''}{s.pos}º lugar num field de força HCP {hfmt(s.sen ? ts[j].sen.heq : ts[j].heq)} → <b>{s.pts > 0 ? s.pts.toFixed(1) + ' pontos' : '0 pontos (abaixo dos lugares que pontuam)'}</b>{s.pts > 0 && !s.conta ? ' (não conta, fora dos melhores resultados)' : ''}</div>
                      ))}
                    </td></tr>
                  )}
                  {i === R.equipa - 1 && R.rows.length > R.equipa && (
                    <tr className="cutlbl"><td colSpan={ts.length + 3 + (other ? 1 : 0)}>Linha de corte: os {R.equipa} primeiros formam a equipa</td></tr>
                  )}
                </Fragment>
              );
            })}
            {R.rows.length === 0 && <tr><td className="l" colSpan={4}>Ainda não há resultados nesta categoria.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="note">Clica num jogador para ver de onde vêm os pontos. "T" = empatado. Valores riscados ficam fora dos melhores resultados que contam.{other ? ' ▲ / ▼ = lugares que o jogador ganharia ou perderia com o outro método.' : ''}</p>
    </div>
  );
}
