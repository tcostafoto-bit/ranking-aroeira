'use client';
import { useState, Fragment } from 'react';
import { CATS, hfmt, FDS_FECHO } from '@/lib/ranking';
import { objetivo, REGRAS } from '@/lib/calendario2027';

const dmy = (s) => s.split('-').reverse().join('/');

const curto = (n) => {
  const m = n.match(/^(\d+)[ºª]\s*(?:prova\s*)?(.*)$/i);
  if (m && /ordem de m/i.test(m[2])) return 'OM ' + m[1];
  if (m && /mid-am/i.test(m[2])) return 'Mid&Sén ' + m[1];
  if (m && /aquapor/i.test(m[2])) return 'Aquapor ' + m[1];
  if (m && /s[ée]nior aroeira|cca/i.test(m[2])) return 'Sén ' + m[1];
  return n.replace(/^\d+[ºª]\s*(prova\s*)?/i, '').replace('Circuito ', '').replace('Torneio do ', '');
};

export function Equipa({ cv, equipa, wild = 0 }) {
  if (!cv) return null;
  const abertas = cv.vagas.filter((v) => v.tipo === 'wildcard' && !v.k).length;
  return (
    <div className="equipa">
      <div className="eq-h">
        <h3>{cv.prova}{cv.data ? ' · ' + cv.data.split('-').reverse().join('/') : ''}</h3>
        <span>{equipa} lugares: {cv.vagas.filter((v) => v.tipo === 'ranking').length} pelo ranking{cv.nWild ? ` + ${cv.nWild} wildcard` : ''}{wild ? ` (${wild} reservado${wild > 1 ? 's' : ''} à equipa técnica)` : ''}</span>
      </div>
      <div className="slots">
        {cv.vagas.map((v, i) => (
          <div key={i} className={'slot ' + (v.tipo === 'wildcard' ? (v.k ? 'wc' : 'wc open') : '')}>
            <small>{v.tipo === 'ranking' ? `${v.rank}º do ranking` : 'Wildcard'}</small>
            <b>{v.k ? v.nome : 'Por escolher'}</b>
            {v.tipo === 'wildcard' && v.k && <small>escolha da equipa técnica{v.rank ? ` · ${v.rank}º do ranking` : ''}</small>}
          </div>
        ))}
      </div>
      {cv.indisp.length > 0 && (
        <p className="note" style={{ padding: '8px 0 0' }}>
          Indisponíveis: {cv.top.filter((x) => cv.indisp.includes(x.k)).map((x) => `${x.nome} (${x.rank}º)`).join(', ') || cv.indisp.length + ' jogador(es)'}. A vaga de quem não pode jogar não passa ao seguinte do ranking: fica wildcard.
        </p>
      )}
      {abertas > 0 && cv.sugestoes.length > 0 && (
        <p className="note" style={{ padding: '4px 0 0' }}>Sugestões pela ordem do ranking (não automáticas): {cv.sugestoes.map((x) => `${x.nome} (${x.rank}º)`).join(', ')}.</p>
      )}
    </div>
  );
}

export default function Board({ r, compare, conv }) {
  const [cat, setCat] = useState('geral');
  const [open, setOpen] = useState(null);
  const R = r.rankings[cat];
  const ultimo = R.rows.findLastIndex((x) => R.corte.includes(x.k));
  const ts = R.torneios.map((id) => r.torneios.find((t) => t.id === id));
  const other = compare ? Object.fromEntries(compare.rankings[cat].rows.map((x) => [x.k, x.rank])) : null;
  return (
    <div className="panel">
      <div className="bar">
        <h2>Ranking {CATS[cat]}</h2>
        <div className="seg" role="group" aria-label="Categoria">
          {Object.entries(CATS).map(([k, v]) => (
            <button key={k} aria-pressed={cat === k} onClick={() => { setCat(k); setOpen(null); }}>{v}</button>
          ))}
        </div>
      </div>
      {R.fecho && (
        <p className="note" style={{ padding: '10px 16px 4px' }}>
          Classificação fechada a {R.fecho.split('-').reverse().join('/')} ({FDS_FECHO} fins de semana antes da prova): só contam torneios até essa data.
          {R.depois?.length ? ` ${R.depois.length} torneio(s) posteriores ficam para a próxima prova.` : ''}
        </p>
      )}
      {objetivo(cat) && (
        <p className="note obj">
          <b>Objetivo 2027:</b> {objetivo(cat).nome} · {objetivo(cat).ini === objetivo(cat).fim ? dmy(objetivo(cat).ini) : `${objetivo(cat).ini.slice(8)}–${dmy(objetivo(cat).fim)}`} · {objetivo(cat).campo}.
          {' '}Equipa de {REGRAS[cat].equipa} ({R.qual} pelo ranking + {R.wild} wildcard){REGRAS[cat].idade !== 'sem limite de idade' ? `, ${REGRAS[cat].idade}` : ''}, índice máx. {R.hcpMax}. <a href="/calendario">Calendário 2027</a>
        </p>
      )}
      {R.rows.length > 0 ? <Equipa cv={conv?.[cat]} equipa={R.equipa} wild={R.wild} />
        : <p className="note">Ainda sem pontos nesta época. A equipa de {R.equipa} sai daqui: {R.qual} pelo ranking + {R.wild} wildcard.</p>}
      <div className="scroll">
        <table>
          <thead><tr>
            <th>Pos</th><th className="l">Jogador</th>
            <th className="l rcs">Resultados que contam</th><th className="jg">Jogados</th>
            <th>Pontos</th>{other && <th>Outro método</th>}
          </tr></thead>
          <tbody>
            {R.rows.map((x, i) => {
              const d = other ? x.rank - (other[x.k] || 0) : 0;
              return (
                <Fragment key={x.k}>
                  <tr className={(R.corte.includes(x.k) ? 'in' : '') + (i === ultimo ? ' cut' : '')} onClick={() => setOpen(open === x.k ? null : x.k)} style={{ cursor: 'pointer' }}>
                    <td className="pos">{x.rank}</td>
                    <td className="l nm">{x.nome}{x.hcpAlto && <span className="tag">índice &gt; {R.hcpMax}: não elegível</span>}{conv?.[cat]?.indisp.includes(x.k) && <span className="tag">indisponível</span>}{conv?.[cat]?.vagas.some((v) => v.tipo === 'wildcard' && v.k === x.k) && <span className="tag wc">wildcard</span>}</td>
                    <td className="l rcs">{x.res.map((s, j) => ({ s, t: ts[j] })).filter(({ s }) => s && s.pts > 0 && s.conta).sort((a, b) => b.s.pts - a.s.pts).map(({ s, t }) => (
                      <span key={t.id} className="rc" title={t.nome}><b>{s.pts.toFixed(0)}</b>{curto(t.nome)} · {s.tied ? 'T' : ''}{s.pos}º{s.sen ? ' sén' : ''}</span>
                    ))}</td>
                    <td className="jg">{x.res.filter(Boolean).length}</td>
                    <td className="tot">{x.total.toFixed(0)}</td>
                    {other && <td style={{ color: d > 0 ? 'var(--green2)' : d < 0 ? 'var(--red)' : '' }}>{other[x.k] ? (d > 0 ? '▲' + d : d < 0 ? '▼' + -d : '=') : ''}</td>}
                  </tr>
                  {open === x.k && (
                    <tr className="open-d"><td colSpan={5 + (other ? 1 : 0)} className="l" style={{ whiteSpace: 'normal', background: 'var(--tint)' }}>
                      {x.res.map((s, j) => s && (
                        <div key={j}>{ts[j].nome}{s.sen ? ' (classificação sénior)' : ''}: {s.tied ? 'empatado em ' : ''}{s.pos}º lugar num field de força HCP {hfmt(s.sen ? ts[j].sen.heq : ts[j].heq)} → <b>{s.pts > 0 ? s.pts.toFixed(1) + ' pontos' : '0 pontos (abaixo dos lugares que pontuam)'}</b>{s.pts > 0 && !s.conta ? ' (não conta, fora dos melhores resultados)' : ''}</div>
                      ))}
                    </td></tr>
                  )}
                  {i === ultimo && R.rows.length > i + 1 && (
                    <tr className="cutlbl"><td colSpan={5 + (other ? 1 : 0)}>Linha de corte: os {R.qual} primeiros qualificam-se; {R.wild ? `${R.wild} lugar${R.wild > 1 ? 'es' : ''} da equipa de ${R.equipa} fica${R.wild > 1 ? 'm' : ''} para wildcard` : `equipa de ${R.equipa}`}</td></tr>
                  )}
                </Fragment>
              );
            })}
            {R.rows.length === 0 && <tr><td className="l" colSpan={5}>Ainda não há resultados nesta categoria.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="note">Os pontos dependem só do lugar em cada torneio e da força desse torneio; o handicap do jogador não dá nem tira pontos. Em cada jogador aparecem só os resultados que contam (os melhores da época); clica no nome para ver todos os torneios que jogou. "T" = empatado (mesmo resultado reparte os pontos).{other ? ' ▲ / ▼ = lugares que o jogador ganharia ou perderia com o outro método.' : ''}</p>
    </div>
  );
}
