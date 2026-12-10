import { CATS, FDS_FECHO, fechoDe } from '@/lib/ranking';
import { Nav, Marca } from '@/app/ui/Epoca';
import { ANO, GRUPOS, PROVAS, INCERTO, REGRAS, REGRAS_COMUNS } from '@/lib/calendario2027';

export const metadata = { title: `Calendário FPG ${ANO} · Aroeira Equipas` };

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const T0 = Date.UTC(ANO, 0, 1);
const DIAS = (Date.UTC(ANO + 1, 0, 1) - T0) / 864e5;
const dia = (s) => (Date.parse(s + 'T00:00:00Z') - T0) / 864e5;
const pos = (s) => (dia(s) / DIAS) * 100;
const dm = (s) => s.slice(8, 10) + '/' + s.slice(5, 7);
const intervalo = (p) => (p.ini === p.fim ? dm(p.ini) : p.ini.slice(5, 7) === p.fim.slice(5, 7) ? `${p.ini.slice(8, 10)}–${dm(p.fim)}` : `${dm(p.ini)}–${dm(p.fim)}`);
const DSEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const dsem = (s) => DSEM[new Date(s + 'T12:00:00Z').getUTCDay()];

export default function Calendario() {
  const equipas = PROVAS.filter((p) => p.g === 'equipa');
  const fechos = Object.fromEntries(equipas.map((p) => [p.cat, fechoDe({ data: p.ini })]));
  const contaPara = (p) => (GRUPOS[p.g].conta ? Object.keys(CATS).filter((c) => fechos[c] && p.fim <= fechos[c]) : []);
  const porMes = MESES.map((_, m) => PROVAS.filter((p) => +p.ini.slice(5, 7) === m + 1));
  const nConta = Object.fromEntries(Object.keys(CATS).map((c) => [c, PROVAS.filter((p) => contaPara(p).includes(c)).length]));

  return (
    <>
      <Nav atual="cal" />
      <header className="hero band"><div className="wrap">
        <p className="eyebrow">FPG · {ANO}</p>
        <h1>Calendário FPG {ANO}</h1>
        <p className="lead">As provas da Federação que interessam às equipas da Aroeira: as três provas de equipa, os circuitos que contam para o ranking e os campeonatos nacionais. Cada ranking fecha no fim do {FDS_FECHO}.º fim de semana antes da sua prova de equipa.</p>
        <div className="kpis">
          {equipas.map((p) => (
            <div className="kpi" key={p.cat}><b>{intervalo(p)}</b><span>{CATS[p.cat]}: {p.nome}, {p.campo}. Ranking fecha a {dm(fechos[p.cat])} ({nConta[p.cat]} provas FPG contam)</span></div>
          ))}
        </div>
      </div></header>

      <section className="band alt" id="equipas"><div className="wrap">
        <p className="eyebrow dk">Convocatória</p>
        <h2>As três provas de equipa</h2>
        <p style={{ maxWidth: '75ch', marginTop: 0 }}>{REGRAS_COMUNS} A Aroeira reserva 1 lugar de cada equipa para wildcard da equipa técnica; os restantes vão para os primeiros do ranking.</p>
        <div className="eq3">
          {equipas.map((p) => {
            const R = REGRAS[p.cat];
            return (
              <div className="panel eq3c" key={p.cat}>
                <small>{CATS[p.cat]}</small>
                <h3>{p.nome}</h3>
                <div className="eq3d">{intervalo(p)}/{ANO} · {p.campo}</div>
                <div className="eq3n"><b>{R.equipa - 1}</b><span>pelo ranking</span><b>+1</b><span>wildcard</span><b>= {R.equipa}</b><span>jogadores (+{R.suplente} suplente)</span></div>
                <ul>
                  <li>Idade: {R.idade}{R.mista ? '; equipas podem ser mistas' : ''}</li>
                  <li>Formato: {R.formato}</li>
                  <li>Ranking fecha a {dm(fechos[p.cat])}/{ANO}</li>
                </ul>
                <a href={R.url} className="note" style={{ padding: 0 }}>Regulamento FPG 2026 (PDF)</a>
              </div>
            );
          })}
        </div>
      </div></section>

      <section className="band"><div className="wrap">
        <p className="eyebrow dk">Calendário</p>
        <h2>O ano numa linha</h2>
        <div className="leg">{Object.entries(GRUPOS).map(([k, g]) => <span key={k} style={{ '--c': g.cor }}>{g.nome}</span>)}</div>
        <div className="panel scroll" style={{ marginTop: 14 }}>
          <div className="tl">
            <div className="tl-row tl-head">
              <div className="tl-lbl" />
              <div className="tl-track">
                {MESES.map((m, i) => <span key={i} className="tl-mes" style={{ left: pos(`${ANO}-${String(i + 1).padStart(2, '0')}-01`) + '%' }}>{m.slice(0, 3)}</span>)}
              </div>
            </div>
            {Object.entries(GRUPOS).map(([k, g]) => (
              <div className="tl-row" key={k}>
                <div className="tl-lbl">{g.nome}</div>
                <div className="tl-track">
                  {MESES.map((_, i) => <i key={i} className="tl-grid" style={{ left: pos(`${ANO}-${String(i + 1).padStart(2, '0')}-01`) + '%' }} />)}
                  {equipas.map((p) => <i key={p.cat} className="tl-fecho" style={{ left: pos(fechos[p.cat]) + '%' }} />)}
                  {PROVAS.filter((p) => p.g === k).map((p, i) => (
                    <span key={i} className="tl-ev" title={`${intervalo(p)} · ${p.nome}${p.campo ? ' · ' + p.campo : ''}`}
                      style={{ left: pos(p.ini) + '%', width: `max(8px, ${((dia(p.fim) - dia(p.ini) + 1) / DIAS) * 100}%)`, background: g.cor }}>
                      {k === 'equipa' && <b>{CATS[p.cat]}</b>}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            <div className="tl-row">
              <div className="tl-lbl" style={{ color: 'var(--mute)' }}>Fecho dos rankings</div>
              <div className="tl-track">
                {equipas.map((p) => <span key={p.cat} className="tl-flbl" style={{ left: pos(fechos[p.cat]) + '%' }}>{CATS[p.cat].split(' ')[0]} {dm(fechos[p.cat])}</span>)}
              </div>
            </div>
          </div>
          <p className="note">As linhas tracejadas marcam o fecho de cada ranking: o que se joga depois já não conta para essa equipa. Passe o rato por cima de cada barra para ver a prova.</p>
        </div>
      </div></section>

      <section className="band alt"><div className="wrap">
        <p className="eyebrow dk">Calendário</p>
        <h2>Mês a mês</h2>
        <div className="cal-meses">
          {porMes.map((ps, m) => (
            <div className="panel cal-mes" key={m}>
              <h3>{MESES[m]}</h3>
              {ps.length === 0 && <p className="note" style={{ padding: '6px 0' }}>Sem provas FPG relevantes.</p>}
              {ps.map((p, i) => {
                const cp = contaPara(p);
                return (
                  <div className={'cal-ev' + (p.g === 'equipa' ? ' eq' : '')} key={i} style={{ '--c': GRUPOS[p.g].cor }}>
                    <div className="cal-d"><b>{intervalo(p)}</b><small>{dsem(p.ini)}</small></div>
                    <div>
                      <b>{p.nome}</b>
                      <small>{[p.campo, GRUPOS[p.g].nome].filter(Boolean).join(' · ')}</small>
                      {p.g === 'equipa' && <small className="cal-tag">Equipa {CATS[p.cat]} · ranking fecha a {dm(fechos[p.cat])}</small>}
                      {GRUPOS[p.g].conta && <small className="cal-tag">{cp.length ? 'Conta para: ' + cp.map((c) => CATS[c]).join(', ') : 'Depois de todos os fechos'}</small>}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div></section>

      <section className="band"><div className="wrap">
        <p className="eyebrow dk">Em aberto</p>
        <h2>O que ainda está por confirmar</h2>
        <ul style={{ maxWidth: '75ch', paddingLeft: 20 }}>{INCERTO.map((t, i) => <li key={i} style={{ marginBottom: 8 }}>{t}</li>)}</ul>
        <p className="note" style={{ padding: 0 }}>Fonte: calendário de competições da FPG (competicoes.fpg.pt), lido a 10/12/2026. Ficam de fora as provas de jovens, femininas, Drive e Pitch &amp; Putt. O ranking no site já é o de 2027, com as datas destas provas nas Convocatórias.</p>
      </div></section>
    <footer className="foot"><div className="wrap"><Marca /><span><b>Aroeira · Equipas</b> Calendário de competições da FPG.</span></div></footer>
    </>
  );
}
