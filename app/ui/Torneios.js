import { Fragment } from 'react';
import { hfmt, TIPOS, CATS } from '@/lib/ranking';

const pct = (heq) => Math.max(0, Math.min(100, ((20 - heq) / 22) * 100)); // escala de HCP 20 a +2
const cor = (h) => (h < 5 ? 'var(--green)' : h < 12 ? 'var(--green2)' : h < 20 ? 'var(--sand)' : 'var(--taupe)');
const n0 = (v) => (v == null ? '–' : v.toFixed(0));
const dec = (v) => v.toFixed(2).replace('.', ',');

function Pontos({ i, m, titulo }) {
  const tab = i.tabela[m];
  const porPos = {};
  for (const c of i.clube) (porPos[c.pos] ||= []).push(c.nome);
  const pontuaram = i.clube.filter((c) => c.pos <= tab.length);
  const fora = i.clube.filter((c) => c.pos > tab.length);
  return (
    <div style={{ marginTop: 12 }}>
      <b style={{ fontSize: 15 }}>{titulo}: pontuam {tab.length} de {i.N} classificados</b>
      <div className="chips">
        {tab.map((v, q) => (
          <span key={q} className={porPos[q + 1] ? 'hl' : ''} title={porPos[q + 1]?.join(', ')}>
            <small>{q + 1}º</small>{n0(v)}
          </span>
        ))}
        {tab.length < i.N && <span className="zero"><small>{tab.length + 1}º–{i.N}º</small>0</span>}
      </div>
      {i.clube.length > 0 && (
        <p className="note" style={{ padding: '6px 0 0' }}>
          Aroeira: {pontuaram.map((c) => `${c.nome} ${c.pos}º`).join(', ') || 'ninguém nos lugares que pontuam'}
          {fora.length > 0 && <> · sem pontos: {fora.length} jogador{fora.length > 1 ? 'es' : ''} abaixo do {tab.length}º lugar</>}
        </p>
      )}
    </div>
  );
}

export default function Torneios({ r }) {
  const m = r.metodo;
  const ts = [...r.torneios].sort((a, b) => b.sof - a.sof);
  const linhas = [];
  for (const t of ts) {
    linhas.push({ t, i: t, nome: t.nome, sub: '' });
    if (t.sen) linhas.push({ t, i: t.sen, nome: t.nome, sub: 'classificação sénior (só para o ranking Sénior)' });
  }
  const at = (i, q) => i.tabela[m][q - 1];
  return (
    <>
      <div className="panel scroll" style={{ marginBottom: 22 }}>
        <table>
          <thead><tr>
            <th className="l">Torneio</th><th>Força do field<br />(HCP equiv.)</th><th>Fator</th><th>Pontos<br />ao 1.º</th>
            <th>5.º</th><th>10.º</th><th>20.º</th><th>Lugares que<br />pontuam</th>
          </tr></thead>
          <tbody>
            {linhas.map(({ t, i, nome, sub }, k) => (
              <tr key={k}>
                <td className="l nm">{nome}{sub && <em style={{ display: 'block', marginLeft: 0 }}>↳ {sub}</em>}</td>
                <td>{hfmt(i.heq)}</td><td>×{dec(i.fator[m])}</td>
                <td className="tot">{n0(i.p1[m])}</td>
                <td>{n0(at(i, 5) ?? 0)}</td><td>{n0(at(i, 10) ?? 0)}</td><td>{n0(at(i, 20) ?? 0)}</td>
                <td><b>{i.X[m]}</b> <small>de {i.N}</small></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="note">Fator ×1,00 = field padrão (HCP equivalente {hfmt((2000 - r.params.ref) / 50)}): {r.params.base} pontos ao 1.º e {r.params.lugares} lugares a pontuar. A cada {Math.round(r.params.dbl / 50)} pancadas de força a mais, pontos e lugares duplicam; a cada {Math.round(r.params.dbl / 50)} a menos, ficam a metade. Por isso uma vitória num field fraco vale bem menos do que um bom lugar num field forte.</p>
      </div>
      <div className="panel">
        {ts.map((t) => (
          <div className="tcard" key={t.id}>
            <h3>{t.nome}</h3>
            <div className="meta">{t.data.split('-').reverse().join('/')} · {t.campo} · {t.formato} · {TIPOS[t.tipo]} · conta para {t.conta.map((c) => CATS[c]).join(', ')}</div>
            <div className="gauge" aria-label={'Força do field: HCP equivalente ' + hfmt(t.heq)}>
              <i style={{ left: pct(t.heq) + '%' }} />
              <span style={pct(t.heq) > 60 ? { right: 100 - pct(t.heq) + 1 + '%' } : { left: pct(t.heq) + 1 + '%', color: 'var(--ink)' }}>HCP {hfmt(t.heq)}</span>
            </div>
            <div className="gscale"><span>field fraco (HCP 20)</span><span>HCP 10</span><span>forte (HCP +2)</span></div>
            <div className="dots">{t.hcps.map((h, k) => <span key={k} title={'HCP ' + hfmt(h)} style={{ background: cor(h) }} />)}</div>
            <Pontos i={t} m={m} titulo={t.sen ? 'Classificação geral' : 'Pontos por lugar'} />
            {t.sen && <Pontos i={t.sen} m={m} titulo={'Classificação sénior (HCP equiv. ' + hfmt(t.sen.heq) + ')'} />}
          </div>
        ))}
      </div>
    </>
  );
}
