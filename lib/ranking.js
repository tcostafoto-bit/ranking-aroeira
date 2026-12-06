// Cálculo do ranking: SOF (força do field) ou pesos fixos.
export const CATS = { geral: 'Interclubes', mid: 'Mid-Amador 25+', sen: 'Sénior 50+' };
export const TIPOS = {
  nacional: 'Nacional',
  midsen: 'Mid-Am / Sénior nacional',
  om: 'Ordem de Mérito Aroeira',
  omsen: 'OM / circuito sénior Aroeira',
};
export const ESC = { geral: 'Geral', mid: 'Mid 25+', sen: 'Sénior 50+', fora: 'Excluir' };

export const key = (s) =>
  String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
export const rating = (h) => 2000 - 50 * Math.max(-5, Math.min(30, h));
export const hfmt = (h) =>
  h == null || isNaN(h) ? '–' : h < 0 ? '+' + String(+(-h).toFixed(1)) : String(+(+h).toFixed(1));
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

// Uma linha do field: [nome, clube, hcp|null, posição|null, estado]
export function torneioInfo(t, P) {
  const st = t.field.filter((r) => r[2] != null && (r[3] || r[4] === 'RET' || r[4] === 'DQ'));
  const rs = st.map((r) => rating(r[2])).sort((a, b) => b - a);
  const top = mean(rs.slice(0, 10));
  const all = mean(rs);
  const sof = rs.length ? (P.w / 100) * top + (1 - P.w / 100) * all : 0;
  const fin = t.field.filter((r) => r[3]);
  const N = fin.length;
  const X = Math.max(1, Math.ceil((N * P.paid) / 100));
  const p1sof = rs.length ? P.base * 2 ** ((sof - P.ref) / P.dbl) * (t.voltas >= 2 ? 1 : P.r1) : 0;
  const p1fix = +(P.fixos?.[t.tipo] ?? 0);
  const frac = (pos) => {
    const tied = fin.filter((x) => x[3] === pos).length || 1;
    let v = 0;
    for (let q = pos; q < pos + tied; q++) v += Math.max(0, (X - q + 1) / X) ** P.ex;
    return { v: v / tied, tied: tied > 1 };
  };
  return {
    sof, top, all, heq: (2000 - sof) / 50, hcps: st.map((r) => r[2]).sort((a, b) => a - b),
    N, X, p1: { sof: p1sof, fix: p1fix }, frac,
  };
}

export function jogadoresDoClube(data) {
  const P = data.params;
  const out = {};
  const tours = [...data.torneios].sort((a, b) => (a.data < b.data ? -1 : 1));
  for (const t of tours)
    for (const [n, c, h] of t.field) {
      if (key(c) !== key(P.clube)) continue;
      const k = key(n);
      const o = out[k] || (out[k] = { k, nome: n, hcp: null, torneios: [] });
      if (h != null) o.hcp = h;
      o.torneios.push(t.id);
    }
  for (const o of Object.values(out)) {
    const set = data.jogadores?.[o.k]?.esc;
    o.escDeduzido = !set;
    o.esc = set || (o.torneios.some((id) => data.torneios.find((t) => t.id === id)?.tipo === 'omsen') ? 'sen'
      : o.torneios.some((id) => data.torneios.find((t) => t.id === id)?.tipo === 'midsen') ? 'mid' : 'geral');
  }
  return out;
}

export function calcular(data, metodo) {
  const P = data.params;
  const m = metodo || P.metodo || 'sof';
  const tours = [...data.torneios].sort((a, b) => (a.data < b.data ? -1 : 1));
  const info = {};
  for (const t of tours) info[t.id] = torneioInfo(t, P);
  const jog = jogadoresDoClube(data);
  const rankings = {};
  for (const c of Object.keys(CATS)) {
    const ok = (e) => (c === 'geral' ? e !== 'fora' : c === 'mid' ? e === 'mid' || e === 'sen' : e === 'sen');
    const ts = tours.filter((t) => t.conta.includes(c));
    const rows = [];
    for (const o of Object.values(jog)) {
      if (!ok(o.esc)) continue;
      const res = ts.map((t) => {
        const r = t.field.find((x) => x[3] && key(x[0]) === o.k && key(x[1]) === key(P.clube));
        if (!r) return null;
        const f = info[t.id].frac(r[3]);
        return { id: t.id, pos: r[3], tied: f.tied, pts: info[t.id].p1[m] * f.v };
      });
      const best = res.filter(Boolean).sort((a, b) => b.pts - a.pts).slice(0, P.best);
      const conta = new Set(best);
      const total = best.reduce((a, b) => a + b.pts, 0);
      if (total >= 0.5) rows.push({ k: o.k, nome: o.nome, hcp: o.hcp, esc: o.esc, escDeduzido: o.escDeduzido,
        res: res.map((r) => (r ? { ...r, conta: conta.has(r) } : null)), total });
    }
    rows.sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome));
    rows.forEach((r, i) => (r.rank = i && Math.abs(rows[i - 1].total - r.total) < 1e-9 ? rows[i - 1].rank : i + 1));
    rankings[c] = { torneios: ts.map((t) => t.id), rows, equipa: P.equipa?.[c] ?? 6 };
  }
  return {
    metodo: m,
    torneios: tours.map((t) => ({ id: t.id, nome: t.nome, campo: t.campo, data: t.data, tipo: t.tipo, formato: t.formato,
      voltas: t.voltas, conta: t.conta, sof: info[t.id].sof, top: info[t.id].top, all: info[t.id].all, heq: info[t.id].heq,
      hcps: info[t.id].hcps, N: info[t.id].N, X: info[t.id].X, p1: info[t.id].p1 })),
    rankings,
    jogadores: jog,
  };
}
