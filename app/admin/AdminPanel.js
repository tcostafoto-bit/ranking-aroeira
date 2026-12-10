'use client';
import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { calcular, jogadoresDoClube, CATS, TIPOS, ESC, CONTA_TIPO, hfmt, key, parseListaJogadores, escPorIdade, convocatoria, PROVAS, fechoDe, FDS_FECHO } from '@/lib/ranking';
import { parseClassificacao, parseInscritos, juntarHcp } from '@/lib/parse';
import Board, { Equipa } from '../ui/Board';
import Torneios from '../ui/Torneios';
import { gravar, logout } from './actions';

const TABS = { conv: 'Convocatórias', prev: 'Pré-visualizar', par: 'Parâmetros', jog: 'Jogadores', tor: 'Torneios', novo: 'Adicionar torneio' };

export default function AdminPanel({ inicial, blob }) {
  const router = useRouter();
  const [data, setData] = useState(inicial);
  const [tab, setTab] = useState('conv');
  const [sujo, setSujo] = useState(false);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const upd = (fn) => { setData((d) => { const n = structuredClone(d); fn(n); return n; }); setSujo(true); setMsg(null); };
  const r = useMemo(() => calcular(data), [data]);
  const conv = useMemo(() => Object.fromEntries(Object.keys(CATS).map((c) => [c, convocatoria(data, r, c)])), [data, r]);
  const rOutro = useMemo(() => calcular(data, data.params.metodo === 'sof' ? 'fix' : 'sof'), [data]);

  async function onGravar() {
    setBusy(true);
    const res = await gravar(data);
    setBusy(false);
    if (res?.erro) setMsg({ err: true, t: res.erro });
    else { setSujo(false); setMsg({ t: 'Gravado. A página pública já mostra as alterações.' }); router.refresh(); }
  }

  return (
    <main className="band"><div className="wrap">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <h1>Backoffice</h1>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn" onClick={onGravar} disabled={!sujo || busy}>{busy ? 'A gravar…' : sujo ? 'Gravar e publicar' : 'Tudo gravado'}</button>
          <button className="btn sec" onClick={() => { setData(inicial); setSujo(false); }} disabled={!sujo}>Desfazer alterações</button>
          <form action={logout}><button className="btn sec">Sair</button></form>
        </div>
      </div>
      {!blob && <p className="msg err">Ainda não há armazenamento ligado: podes experimentar aqui, mas para gravar tens de criar um Blob store na Vercel (Storage → Create → Blob) e ligá-lo a este projeto.</p>}
      {msg && <p className={'msg' + (msg.err ? ' err' : '')}>{msg.t}</p>}
      {sujo && !msg && <p className="msg">Tens alterações por gravar. A pré-visualização já as mostra.</p>}
      <div className="seg tabs" role="tablist">
        {Object.entries(TABS).map(([k, v]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{v}</button>)}
      </div>
      {tab === 'conv' && <Convocatorias data={data} r={r} conv={conv} upd={upd} />}
      {tab === 'prev' && <Prev data={data} r={r} rOutro={rOutro} upd={upd} conv={conv} />}
      {tab === 'par' && <Params P={data.params} upd={upd} />}
      {tab === 'jog' && <Jogadores data={data} upd={upd} />}
      {tab === 'tor' && <ListaTorneios data={data} upd={upd} r={r} />}
      {tab === 'novo' && <Novo data={data} upd={upd} done={() => setTab('tor')} />}
    </div></main>
  );
}

function Prev({ data, r, rOutro, upd, conv }) {
  return (
    <>
      <div className="ctl" style={{ marginBottom: 14 }}>
        <span style={{ fontWeight: 600 }}>Método oficial na página pública:</span>
        <div className="seg">
          {[['sof', 'SOF (força do field)'], ['fix', 'Pesos fixos']].map(([k, v]) => (
            <button key={k} aria-pressed={data.params.metodo === k} onClick={() => upd((d) => (d.params.metodo = k))}>{v}</button>
          ))}
        </div>
      </div>
      <div className="grid2">
        <Board r={r} compare={rOutro} conv={conv} />
        <Torneios r={r} />
      </div>
    </>
  );
}

function Convocatorias({ data, r, conv, upd }) {
  const pv = (c, fn) => upd((d) => { d.provas ||= {}; d.provas[c] ||= { nome: PROVAS[c], data: '', indisp: [], wild: [] }; fn(d.provas[c]); });
  return (
    <>
      <p style={{ maxWidth: '75ch', marginTop: 0 }}>Os primeiros do ranking de cada categoria jogam a prova. Se um deles não puder jogar, marca-o como indisponível: a vaga dele <b>não passa ao seguinte</b>, fica uma vaga wildcard que escolhes aqui. As sugestões seguem a ordem do ranking.</p>
      {Object.entries(CATS).map(([c, nome]) => {
        const cv = conv[c]; const P = data.provas?.[c] || {};
        const lista = r.rankings[c].rows.slice(0, r.rankings[c].equipa + 4);
        return (
          <div className="panel" key={c} style={{ marginBottom: 20 }}>
            <div className="bar"><h3>{nome}</h3><span className="note" style={{ padding: 0 }}>{r.rankings[c].equipa} lugares: {r.rankings[c].qual} pelo ranking + {r.rankings[c].wild} wildcard (muda em Parâmetros)</span></div>
            <div style={{ padding: 14 }}>
              <div className="form">
                <div><label htmlFor={'pn' + c}>Nome da prova</label><input id={'pn' + c} type="text" value={P.nome ?? PROVAS[c]} onChange={(e) => pv(c, (x) => (x.nome = e.target.value))} /></div>
                <div><label htmlFor={'pd' + c}>Data</label><input id={'pd' + c} type="date" value={P.data || ''} onChange={(e) => pv(c, (x) => (x.data = e.target.value))} /></div>
                <div><label htmlFor={'pf' + c}>Fecho da classificação <span className="hint">· vazio = {FDS_FECHO} fins de semana antes ({fechoDe({ data: P.data }) ? fechoDe({ data: P.data }).split('-').reverse().join('/') : 'sem data'})</span></label><input id={'pf' + c} type="date" value={P.fecho || ''} onChange={(e) => pv(c, (x) => (x.fecho = e.target.value))} /></div>
              </div>
              <div className="scroll" style={{ marginTop: 12 }}><table>
                <thead><tr><th>Pos</th><th className="l">Jogador</th><th>Pontos</th><th className="l">Pode jogar?</th></tr></thead>
                <tbody>{lista.map((x, i) => (
                  <tr key={x.k} className={x.k === r.rankings[c].corte.at(-1) ? 'cut' : ''}>
                    <td>{x.rank}</td><td className="l nm">{x.nome}{x.hcpAlto && <span className="tag">índice &gt; {r.rankings[c].hcpMax}</span>}</td><td>{x.total.toFixed(0)}</td>
                    <td className="l"><label style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                      <input type="checkbox" checked={!(P.indisp || []).includes(x.k)} onChange={(e) => pv(c, (p) => { p.indisp = (p.indisp || []).filter((k) => k !== x.k); if (!e.target.checked) p.indisp.push(x.k); })} />
                      {(P.indisp || []).includes(x.k) ? 'Indisponível' : 'Disponível'}</label></td>
                  </tr>))}</tbody>
              </table></div>
              {cv.nWild > 0 && (
                <div style={{ marginTop: 14 }}>
                  <b>Wildcards ({cv.nWild})</b>
                  {cv.sugestoes.length > 0 && <p className="note" style={{ padding: '4px 0' }}>Sugestões pelo ranking: {cv.sugestoes.map((x) => `${x.nome} (${x.rank}º)`).join(', ')}</p>}
                  <div className="form" style={{ marginTop: 6 }}>
                    {Array.from({ length: cv.nWild }, (_, i) => (
                      <div key={i}><label htmlFor={'w' + c + i}>Wildcard {i + 1}</label>
                        <select id={'w' + c + i} value={(P.wild || [])[i] || ''} onChange={(e) => pv(c, (p) => { p.wild = [...(p.wild || [])]; p.wild[i] = e.target.value; })}>
                          <option value="">Por escolher</option>
                          {cv.candidatos.filter((o) => !cv.vagas.some((v) => v.tipo === 'ranking' && v.k === o.k)).map((o) => <option key={o.k} value={o.k}>{o.nome}{o.rank ? ` (${o.rank}º)` : ''}</option>)}
                        </select></div>))}
                  </div>
                </div>
              )}
            </div>
            <Equipa cv={cv} equipa={r.rankings[c].equipa} wild={r.rankings[c].wild} />
          </div>
        );
      })}
    </>
  );
}

function Num({ label, hint, value, onChange, step = 1, min, max }) {
  const id = 'p-' + label.replace(/\W+/g, '-');
  return (
    <div>
      <label htmlFor={id}>{label} {hint && <span className="hint">· {hint}</span>}</label>
      <input id={id} type="number" step={step} min={min} max={max} value={value} onChange={(e) => e.target.value !== '' && onChange(+e.target.value)} />
    </div>
  );
}

function Params({ P, upd }) {
  const s = (k) => (v) => upd((d) => (d.params[k] = v));
  return (
    <div className="panel" style={{ padding: 18 }}>
      <h3 style={{ marginBottom: 12 }}>Método SOF</h3>
      <div className="form">
        <Num label="Peso da frente do field (%)" hint="média dos 10 melhores; o resto é a média de todos" value={P.w} onChange={s('w')} min={0} max={100} />
        <Num label="SOF de referência" hint="nesta força o vencedor leva os pontos base" value={P.ref} onChange={s('ref')} step={50} />
        <Num label="Pontos base ao vencedor" value={P.base} onChange={s('base')} step={10} />
        <Num label="SOF para duplicar pontos" hint="200 = 4 pancadas de handicap" value={P.dbl} onChange={s('dbl')} step={25} min={50} />
        <Num label="Fator torneio de 1 volta" value={P.r1} onChange={s('r1')} step={0.05} min={0} max={1} />
      </div>
      <h3 style={{ margin: '22px 0 12px' }}>Pesos fixos (pontos ao vencedor)</h3>
      <div className="form">
        {Object.entries(TIPOS).map(([k, v]) => (
          <Num key={k} label={v} value={P.fixos[k] ?? 0} onChange={(x) => upd((d) => (d.params.fixos[k] = x))} step={5} min={0} />
        ))}
      </div>
      <h3 style={{ margin: '22px 0 12px' }}>Pontos por posição e ranking</h3>
      <div className="form">
        <Num label="Lugares que pontuam num field padrão" hint="multiplicado pelo fator de força" value={P.lugares} onChange={s('lugares')} min={1} max={100} />
        <Num label="Mínimo de lugares que pontuam" value={P.minLug} onChange={s('minLug')} min={1} max={20} />
        <Num label="Máximo de lugares (% do field)" value={P.maxPct} onChange={s('maxPct')} min={10} max={100} step={5} />
        <Num label="Inclinação da curva" hint="1 = reta; maior = mais prémio ao topo" value={P.ex} onChange={s('ex')} step={0.1} min={0.5} max={4} />
        <Num label="Melhores resultados que contam" value={P.best} onChange={s('best')} min={1} max={50} />
        <div>
          <label htmlFor="clube">Clube</label>
          <input id="clube" type="text" value={P.clube} onChange={(e) => upd((d) => (d.params.clube = e.target.value))} />
        </div>
        {Object.entries(CATS).map(([k, v]) => (
          <Num key={k} label={'Tamanho da equipa ' + v} value={P.equipa[k]} onChange={(x) => upd((d) => (d.params.equipa[k] = x))} min={1} max={30} />
        ))}
        {Object.entries(CATS).map(([k, v]) => (
          <Num key={'w' + k} label={'Wildcards reservados ' + v} value={P.wild?.[k] ?? 0} onChange={(x) => upd((d) => ((d.params.wild ||= {})[k] = x))} min={0} max={P.equipa[k]} />
        ))}
        <Num label="Índice WHS máximo (regulamento FPG)" step={0.1} value={P.hcpMax ?? 19} onChange={(x) => upd((d) => (d.params.hcpMax = x))} min={0} max={54} />
      </div>
    </div>
  );
}

function Importar({ upd }) {
  const [txt, setTxt] = useState('');
  const [res, setRes] = useState(null);
  const lista = useMemo(() => parseListaJogadores(txt), [txt]);
  return (
    <details style={{ padding: '0 14px 14px' }}>
      <summary style={{ cursor: 'pointer', fontWeight: 600, minHeight: 32 }}>Importar lista de jogadores (CSV com Nome;Federado;HCP;Escalao;Idade;Sexo)</summary>
      <textarea aria-label="Lista de jogadores" value={txt} onChange={(e) => { setTxt(e.target.value); setRes(null); }} placeholder={'"Nome";"Federado";"HCP";"Escalao";"Idade";"Sexo"\n"Tiago Costa";"5451";"0,4";"MidAmateur";"39";"M"'} />
      <p className="note" style={{ padding: '6px 0' }}>{lista.length} jogadores lidos. O escalão é calculado pela idade a 31 de dezembro da época (regra FPG): 50+ Sénior, 25+ Mid, abaixo Geral. O HCP da lista passa a ser o HCP mostrado.</p>
      <button className="btn" disabled={!lista.length} onClick={() => { upd((d) => { d.jogadores ||= {}; for (const j of lista) d.jogadores[j.k] = { ...(d.jogadores[j.k] || {}), idade: j.idade, idadeAno: new Date().getFullYear(), sexo: j.sexo, hcpAtual: j.hcpAtual, fed: j.fed, lista: true, ...(escPorIdade(j.idade) ? { esc: escPorIdade(j.idade) } : {}) }; }); setRes(lista.length); setTxt(''); }}>Aplicar lista</button>
      {res != null && <p className="msg">Lista aplicada a {res} jogadores. Carrega em "Gravar e publicar".</p>}
    </details>
  );
}

function Jogadores({ data, upd }) {
  const [q, setQ] = useState('');
  const jog = Object.values(jogadoresDoClube(data)).filter((o) => key(o.nome).includes(key(q))).sort((a, b) => a.nome.localeCompare(b.nome));
  return (
    <div className="panel">
      <div className="bar">
        <h3>{jog.length} jogadores do clube</h3>
        <input type="text" aria-label="Procurar jogador" placeholder="Procurar…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <Importar upd={upd} />
      <p className="note">Por agora as equipas são masculinas: jogadoras marcadas com F ficam fora dos rankings. Só entram jogadores cujo clube na classificação é a Aroeira (home club). O escalão define em que rankings o jogador entra: Sénior entra nos três, Mid entra em Mid e Interclubes. "Deduzido" quer dizer que ainda ninguém o confirmou (foi tirado dos torneios jogados).</p>
      <div className="scroll"><table>
        <thead><tr><th className="l">Jogador</th><th>HCP</th><th>Torneios</th><th className="l">Sexo</th><th className="l">Escalão</th><th className="l">Idade</th></tr></thead>
        <tbody>{jog.map((o) => (
          <tr key={o.k}>
            <td className="l nm">{o.nome}</td><td>{hfmt(o.hcp)}</td><td>{o.torneios.length}</td>
            <td className="l"><select aria-label={'Sexo de ' + o.nome} value={o.sexo} onChange={(e) => upd((d) => { d.jogadores ||= {}; d.jogadores[o.k] = { ...(d.jogadores[o.k] || {}), sexo: e.target.value }; })}><option value="M">M</option><option value="F">F</option></select></td>
            <td className="l">
              <select aria-label={'Escalão de ' + o.nome} value={o.esc} onChange={(e) => upd((d) => { d.jogadores ||= {}; d.jogadores[o.k] = { ...(d.jogadores[o.k] || {}), esc: e.target.value }; })}>
                {Object.entries(ESC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>{o.escDeduzido && <small style={{ color: 'var(--mute)', marginLeft: 6 }}>deduzido</small>}
            </td>
            <td className="l"><input type="number" aria-label={'Idade de ' + o.nome} style={{ width: '5.5em' }} value={data.jogadores?.[o.k]?.idade ?? ''} placeholder="idade"
              onChange={(e) => upd((d) => {
                d.jogadores ||= {}; const idade = e.target.value ? +e.target.value : undefined; const cur = d.jogadores[o.k] || {};
                d.jogadores[o.k] = { ...cur, idade, idadeAno: new Date().getFullYear(), ...(idade && idade >= 10 && cur.esc !== 'fora' ? { esc: escPorIdade(idade) } : {}) };
              })} /></td>
          </tr>))}</tbody>
      </table></div>
    </div>
  );
}

function ListaTorneios({ data, upd }) {
  const ts = [...data.torneios].sort((a, b) => (a.data < b.data ? 1 : -1));
  const set = (id, fn) => upd((d) => fn(d.torneios.find((t) => t.id === id)));
  return (
    <div className="panel">
      {ts.map((t) => (
        <div className="tcard" key={t.id}>
          <div className="form">
            <div><label htmlFor={'n' + t.id}>Nome</label><input id={'n' + t.id} type="text" value={t.nome} onChange={(e) => set(t.id, (x) => (x.nome = e.target.value))} /></div>
            <div><label htmlFor={'c' + t.id}>Campo</label><input id={'c' + t.id} type="text" value={t.campo || ''} onChange={(e) => set(t.id, (x) => (x.campo = e.target.value))} /></div>
            <div><label htmlFor={'d' + t.id}>Data</label><input id={'d' + t.id} type="date" value={t.data} onChange={(e) => set(t.id, (x) => (x.data = e.target.value))} /></div>
            <div><label htmlFor={'t' + t.id}>Tipo</label><select id={'t' + t.id} value={t.tipo} onChange={(e) => set(t.id, (x) => (x.tipo = e.target.value))}>{Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
            <div><label htmlFor={'v' + t.id}>Voltas</label><select id={'v' + t.id} value={t.voltas} onChange={(e) => set(t.id, (x) => (x.voltas = +e.target.value))}><option value={1}>1 volta</option><option value={2}>2 voltas ou mais</option></select></div>
            <div><span style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Conta para</span>
              {Object.entries(CATS).map(([k, v]) => (
                <label key={k} style={{ display: 'inline-flex', gap: 6, marginRight: 12, fontWeight: 400, alignItems: 'center' }}>
                  <input type="checkbox" checked={t.conta.includes(k)} onChange={(e) => set(t.id, (x) => (x.conta = e.target.checked ? [...x.conta, k] : x.conta.filter((c) => c !== k)))} />{v}
                </label>))}
            </div>
          </div>
          <p className="note" style={{ padding: '8px 0' }}>{t.fieldSen ? `Tem classificação sénior (${t.fieldSen.filter((r) => r[3]).length} classificados), usada no ranking Sénior · ` : ''}{t.field.length} no field · {t.field.filter((r) => r[3]).length} classificados · {t.field.filter((r) => r[2] == null).length} sem handicap (não contam para a força)</p>
          <details><summary style={{ cursor: 'pointer' }}>Ver e corrigir handicaps do field</summary>
            <div className="scroll" style={{ maxHeight: 360, overflowY: 'auto' }}><table>
              <thead><tr><th>Pos</th><th className="l">Nome</th><th className="l">Clube</th><th>HCP</th></tr></thead>
              <tbody>{t.field.map((r, i) => (
                <tr key={i}><td>{r[3] ?? r[4]}</td><td className="l">{r[0]}</td><td className="l">{r[1]}</td>
                  <td><input type="text" aria-label={'HCP de ' + r[0]} style={{ width: '5em', minHeight: 32 }} defaultValue={r[2] == null ? '' : hfmt(r[2])}
                    onBlur={(e) => { const v = e.target.value.trim().replace(',', '.'); const h = v === '' ? null : v.startsWith('+') ? -parseFloat(v.slice(1)) : parseFloat(v); if (v === '' || !isNaN(h)) set(t.id, (x) => (x.field[i][2] = h)); }} /></td></tr>))}</tbody>
            </table></div>
          </details>
          <p style={{ marginBottom: 0 }}><button className="btn dan" onClick={() => upd((d) => (d.torneios = d.torneios.filter((x) => x.id !== t.id)))}>Apagar torneio</button></p>
        </div>
      ))}
    </div>
  );
}

function Novo({ data, upd, done }) {
  const [m, setM] = useState({ nome: '', campo: '', data: '', tipo: 'om', voltas: 1, conta: ['geral', 'mid', 'sen'], formato: 'stableford', clas: '', insc: '', sen: '' });
  const field = useMemo(() => {
    const f = parseClassificacao(m.clas, m.formato);
    return m.insc.trim() ? juntarHcp(f, parseInscritos(m.insc)) : f;
  }, [m.clas, m.insc, m.formato]);
  const fieldSen = useMemo(() => {
    if (!m.sen.trim()) return null;
    const f = parseClassificacao(m.sen, m.formato);
    const mapa = { ...Object.fromEntries(field.filter((r) => r[2] != null).map((r) => [key(r[0]), r[2]])), ...(m.insc.trim() ? parseInscritos(m.insc) : {}) };
    return juntarHcp(f, mapa);
  }, [m.sen, m.insc, m.formato, field]);
  const semH = field.filter((r) => r[2] == null).length;
  const set = (k) => (e) => setM({ ...m, [k]: e.target.value });
  function adicionar() {
    const id = (key(m.nome).replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 't') + '-' + Date.now().toString(36);
    upd((d) => d.torneios.push({ id, nome: m.nome, campo: m.campo, data: m.data, tipo: m.tipo, voltas: +m.voltas,
      formato: m.formato === 'stableford' ? 'Stableford gross' : 'Stroke play', conta: m.conta, field, ...(fieldSen?.length ? { fieldSen } : {}) }));
    done();
  }
  return (
    <div className="panel" style={{ padding: 18 }}>
      <div className="form">
        <div><label htmlFor="nn">Nome do torneio</label><input id="nn" type="text" value={m.nome} onChange={set('nome')} /></div>
        <div><label htmlFor="nc">Campo</label><input id="nc" type="text" value={m.campo} onChange={set('campo')} /></div>
        <div><label htmlFor="nd">Data</label><input id="nd" type="date" value={m.data} onChange={set('data')} /></div>
        <div><label htmlFor="nt">Tipo</label><select id="nt" value={m.tipo} onChange={(e) => setM({ ...m, tipo: e.target.value, conta: CONTA_TIPO[e.target.value] })}>{Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div><label htmlFor="nv">Voltas</label><select id="nv" value={m.voltas} onChange={set('voltas')}><option value={1}>1 volta</option><option value={2}>2 voltas ou mais</option></select></div>
        <div><label htmlFor="nf">Formato da classificação</label><select id="nf" value={m.formato} onChange={set('formato')}><option value="stableford">Stableford (Pos, Nome, Clube, HCP, Total)</option><option value="stroke">Stroke play (Pos, Nome, Clube, Par, Total…)</option></select></div>
      </div>
      <p style={{ margin: '14px 0 4px' }}><b>Conta para:</b>{' '}
        {Object.entries(CATS).map(([k, v]) => (
          <label key={k} style={{ display: 'inline-flex', gap: 6, marginRight: 12, alignItems: 'center' }}>
            <input type="checkbox" checked={m.conta.includes(k)} onChange={(e) => setM({ ...m, conta: e.target.checked ? [...m.conta, k] : m.conta.filter((c) => c !== k) })} />{v}</label>))}
      </p>
      <div className="form" style={{ marginTop: 14 }}>
        <div><label htmlFor="ncl">Classificação <span className="hint">· copia a tabela da página de resultados da FPG e cola aqui</span></label>
          <textarea id="ncl" value={m.clas} onChange={set('clas')} placeholder={'1\tSérgio Pereira\tAroeira\t2\t30\n2\tJoao Neto Santos\tTróia\t5\t25'} /></div>
        <div><label htmlFor="nin">Inscritos com handicap <span className="hint">· opcional, necessário em stroke play (a classificação não traz HCP)</span></label>
          <textarea id="nin" value={m.insc} onChange={set('insc')} placeholder={'1\t26526\tAndré Nunes\tQuinta do Peru\t0.8\t71.6\t2026/06/25'} /></div>
        <div><label htmlFor="nse">Classificação sénior <span className="hint">· opcional, quando o torneio tem classificação sénior à parte (o ranking Sénior usa esta)</span></label>
          <textarea id="nse" value={m.sen} onChange={set('sen')} /></div>
      </div>
      <p className="note" style={{ padding: '10px 0' }}>{fieldSen ? `Classificação sénior: ${fieldSen.length} jogadores. ` : ''}Li {field.length} jogadores, {field.filter((r) => r[3]).length} classificados, {semH} sem handicap.{semH > 0 && ' Os que não têm handicap não entram na força do field; podes corrigi-los depois em Torneios.'}</p>
      {field.length > 0 && <div className="scroll" style={{ maxHeight: 300, overflowY: 'auto' }}><table>
        <thead><tr><th>Pos</th><th className="l">Nome</th><th className="l">Clube</th><th>HCP</th></tr></thead>
        <tbody>{field.slice(0, 200).map((r, i) => <tr key={i}><td>{r[3] ?? r[4]}</td><td className="l">{r[0]}</td><td className="l">{r[1]}</td><td>{hfmt(r[2])}</td></tr>)}</tbody>
      </table></div>}
      <p><button className="btn" disabled={!m.nome || !m.data || !field.some((r) => r[3])} onClick={adicionar}>Adicionar torneio</button></p>
      <p className="note" style={{ padding: 0 }}>Depois de adicionar, carrega em "Gravar e publicar" para aparecer na página pública.</p>
    </div>
  );
}
