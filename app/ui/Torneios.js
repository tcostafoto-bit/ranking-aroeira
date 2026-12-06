import { hfmt, TIPOS, CATS } from '@/lib/ranking';

const pct = (heq) => Math.max(0, Math.min(100, ((20 - heq) / 22) * 100)); // escala de HCP 20 a +2
const cor = (h) => (h < 5 ? 'var(--green)' : h < 12 ? 'var(--green2)' : h < 20 ? 'var(--sand)' : '#9aa59f');

export default function Torneios({ r }) {
  const ts = [...r.torneios].sort((a, b) => b.sof - a.sof);
  const mx = Math.max(1, ...ts.map((t) => Math.max(t.p1.sof, t.p1.fix)));
  return (
    <div className="panel">
      {ts.map((t) => (
        <div className="tcard" key={t.id}>
          <h3>{t.nome}</h3>
          <div className="meta">{t.data.split('-').reverse().join('/')} · {t.campo} · {t.formato} · {TIPOS[t.tipo]} · {t.N} classificados · conta para {t.conta.map((c) => CATS[c]).join(', ')}</div>
          <div className="gauge" aria-label={'Força do field: HCP equivalente ' + hfmt(t.heq)}>
            <i style={{ left: pct(t.heq) + '%' }} />
            <span style={pct(t.heq) > 60 ? { right: 100 - pct(t.heq) + 1 + '%' } : { left: pct(t.heq) + 1 + '%', color: 'var(--ink)' }}>HCP {hfmt(t.heq)}</span>
          </div>
          <div className="gscale"><span>field fraco (HCP 20)</span><span>HCP 10</span><span>forte (HCP +2)</span></div>
          <div className="meter"><span>1.º lugar</span><i style={{ width: (t.p1[r.metodo] / mx) * 100 + '%' }} className={r.metodo === 'fix' ? 'f' : ''} /><b>{t.p1[r.metodo].toFixed(0)}</b></div>
          <div className="dots">{t.hcps.map((h, i) => <span key={i} title={'HCP ' + hfmt(h)} style={{ background: cor(h) }} />)}</div>
        </div>
      ))}
    </div>
  );
}
