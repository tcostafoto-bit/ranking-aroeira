// Cálculo do ranking: SOF (força do field) ou pesos fixos.
export const CATS = { geral: 'Interclubes', mid: 'Mid-Amador 25+', sen: 'Sénior 50+' };
export const TIPOS = {
  nacional: 'Circuito nacional FPG (Aquapor / Portugal Golf)',
  midsen: 'Circuito Mid-Amador / Sénior (FPG)',
  om: 'Ordem de Mérito Aroeira',
  omsen: 'Circuito sénior Aroeira',
};
export const CONTA_TIPO = { nacional: ['geral', 'mid', 'sen'], midsen: ['geral', 'mid', 'sen'], om: ['geral', 'mid', 'sen'], omsen: ['sen'] };
export const ESC = { geral: 'Geral', mid: 'Mid 25+', sen: 'Sénior 50+', fora: 'Excluir' };

export const key = (s) =>
  String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
export const rating = (h) => 2000 - 50 * Math.max(-5, Math.min(30, h));
export const hfmt = (h) =>
  h == null || isNaN(h) ? '–' : h < 0 ? '+' + String(+(-h).toFixed(1)) : String(+(+h).toFixed(1));
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

// Uma linha do field: [nome, clube, hcp|null, posição|null, estado]
// Força do field (SOF) -> fator -> pontos ao 1.º E número de lugares que pontuam.
export function torneioInfo(t, P, field = t.field) {
  const st = field.filter((r) => r[2] != null && (r[3] || r[4] === 'RET' || r[4] === 'DQ'));
  const rs = st.map((r) => rating(r[2])).sort((a, b) => b - a);
  const top = mean(rs.slice(0, 10));
  const all = mean(rs);
  const sof = rs.length ? (P.w / 100) * top + (1 - P.w / 100) * all : 0;
  const fin = field.filter((r) => r[3]);
  const N = fin.length;
  const fator = { sof: rs.length ? 2 ** ((sof - P.ref) / P.dbl) : 0, fix: (+(P.fixos?.[t.tipo] ?? 0)) / P.base };
  const p1 = { sof: P.base * fator.sof * (t.voltas >= 2 ? 1 : P.r1), fix: +(P.fixos?.[t.tipo] ?? 0) };
  const teto = Math.ceil((N * (P.maxPct ?? 60)) / 100);
  const lug = (f) => Math.max(0, Math.min(N, teto, Math.max(P.minLug ?? 3, Math.round((P.lugares ?? 12) * f))));
  const X = { sof: lug(fator.sof), fix: lug(fator.fix) };
  const val = (q, m) => (q <= X[m] ? p1[m] * ((X[m] - q + 1) / X[m]) ** P.ex : 0);
  const pontos = (pos, m) => {
    const tied = fin.filter((x) => x[3] === pos).length || 1;
    let v = 0;
    for (let q = pos; q < pos + tied; q++) v += val(q, m);
    return { pts: v / tied, tied: tied > 1 };
  };
  const tabela = (m) => Array.from({ length: X[m] }, (_, i) => val(i + 1, m));
  return { sof, top, all, heq: (2000 - sof) / 50, hcps: st.map((r) => r[2]).sort((a, b) => a - b), N, X, fator, p1, pontos, tabela };
}

const resumo = (i, m) => ({ sof: i.sof, top: i.top, all: i.all, heq: i.heq, hcps: i.hcps, N: i.N, X: i.X, fator: i.fator, p1: i.p1,
  tabela: { sof: i.tabela('sof'), fix: i.tabela('fix') } });

// Escalão pela idade (a idade que se passa deve ser a de 31 de dezembro da época).
export const escPorIdade = (idade) => (idade == null ? null : idade >= 50 ? 'sen' : idade >= 25 ? 'mid' : 'geral');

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
    o.sexo = data.jogadores?.[o.k]?.sexo || 'M';
    if (data.jogadores?.[o.k]?.hcpAtual != null) o.hcp = data.jogadores[o.k].hcpAtual;
    const J = data.jogadores?.[o.k] || {};
    o.idade = J.idade ?? null;
    // Idade a 31 de dezembro da época (regra FPG): a idade da lista vale no ano em que foi gravada (idadeAno).
    const idadeEpoca = J.idade != null ? J.idade + ((data.epoca || 2027) - (J.idadeAno || 2026)) : null;
    o.idadeEpoca = idadeEpoca;
    o.escDeduzido = !J.esc && J.idade == null;
    const deduzido = o.torneios.some((id) => data.torneios.find((t) => t.id === id)?.tipo === 'omsen') ? 'sen'
      : o.torneios.some((id) => data.torneios.find((t) => t.id === id)?.tipo === 'midsen') ? 'mid' : 'geral';
    if (J.esc === 'fora') o.esc = 'fora';
    else if (J.idade != null && (!J.esc || J.esc === escPorIdade(J.idade))) o.esc = escPorIdade(idadeEpoca); // escalão vinha da idade: recalcula para a época
    else o.esc = J.esc || deduzido;
  }
  return out;
}

// A posição vem só do resultado (pancadas ou pontos stableford). Empates no resultado
// ficam empatados e repartem os pontos: o desempate da federação (que pode usar o handicap)
// não conta. O handicap do jogador serve apenas para a força do field.
export function posicoes(field, formato) {
  const fin = field.filter((r) => r[3]);
  if (!fin.length || !fin.every((r) => /^\d+$/.test(String(r[4])))) return field;
  const maior = /stableford/i.test(formato || '');
  return field.map((r) => {
    if (!r[3]) return r;
    const v = +r[4];
    const melhores = fin.filter((x) => (maior ? +x[4] > v : +x[4] < v)).length;
    return [r[0], r[1], r[2], melhores + 1, r[4]];
  });
}

// Fecho da classificação de cada prova: fim do FDS_FECHO.º fim de semana antes da prova (Tiago: 2).
export const FDS_FECHO = 2;
// Ex. (2 fds): prova a sáb. 24/04 -> fins de semana 17-18 e 10-11/04 -> fecha dom. 11/04.
// Pode ser fixado à mão em provas[c].fecho. Sem data da prova, contam todos os torneios.
export function fechoDe(pv) {
  if (pv?.fecho) return pv.fecho;
  if (!pv?.data) return null;
  const d = new Date(pv.data + 'T12:00:00Z');
  const dow = d.getUTCDay(); // 0 dom ... 6 sáb
  // sábado do fim de semana da prova; se a prova começa a meio da semana, conta o fim de semana seguinte
  const sab = new Date(d); sab.setUTCDate(d.getUTCDate() + (dow === 0 ? -1 : 6 - dow));
  const dom = new Date(sab); dom.setUTCDate(sab.getUTCDate() - 7 * FDS_FECHO + 1);
  return dom.toISOString().slice(0, 10);
}

export function calcular(data, metodo) {
  const P = data.params;
  const m = metodo || P.metodo || 'sof';
  const tours = [...data.torneios].sort((a, b) => (a.data < b.data ? -1 : 1))
    .map((t) => ({ ...t, field: posicoes(t.field, t.formato), fieldSen: t.fieldSen && posicoes(t.fieldSen, t.formato) }));
  const info = {};
  for (const t of tours) {
    info[t.id] = torneioInfo(t, P);
    if (t.fieldSen?.length) info[t.id + ':sen'] = torneioInfo(t, P, t.fieldSen);
  }
  const jog = jogadoresDoClube(data);
  const rankings = {};
  for (const c of Object.keys(CATS)) {
    const ok = (e) => (c === 'geral' ? e !== 'fora' : c === 'mid' ? e === 'mid' || e === 'sen' : e === 'sen');
    const fecho = fechoDe(data.provas?.[c]);
    const ts = tours.filter((t) => t.conta.includes(c) && (!fecho || t.data <= fecho));
    const depois = tours.filter((t) => t.conta.includes(c) && fecho && t.data > fecho).map((t) => t.id);
    const rows = [];
    for (const o of Object.values(jog)) {
      if (o.sexo === 'F' || !ok(o.esc)) continue;
      const res = ts.map((t) => {
        const usaSen = c === 'sen' && info[t.id + ':sen'];
        const I = usaSen ? info[t.id + ':sen'] : info[t.id];
        const r = (usaSen ? t.fieldSen : t.field).find((x) => x[3] && key(x[0]) === o.k && key(x[1]) === key(P.clube));
        if (!r) return null;
        const f = I.pontos(r[3], m);
        return { id: t.id, pos: r[3], tied: f.tied, pts: f.pts, sen: !!usaSen };
      });
      const best = res.filter((x) => x && x.pts > 0).sort((a, b) => b.pts - a.pts).slice(0, P.best);
      const conta = new Set(best);
      const total = best.reduce((a, b) => a + b.pts, 0);
      if (total >= 0.5) rows.push({ k: o.k, nome: o.nome, hcp: o.hcp, esc: o.esc, escDeduzido: o.escDeduzido,
        res: res.map((r) => (r ? { ...r, conta: conta.has(r) } : null)), total });
    }
    rows.sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome));
    rows.forEach((r, i) => (r.rank = i && Math.abs(rows[i - 1].total - r.total) < 1e-9 ? rows[i - 1].rank : i + 1));
    // Regulamento FPG: índice WHS máximo 19,0. Quem passa não ocupa lugar de qualificado (o lugar segue para o próximo elegível).
    const hcpMax = P.hcpMax ?? 19;
    for (const r of rows) r.hcpAlto = r.hcp != null && r.hcp > hcpMax;
    const equipa = P.equipa?.[c] ?? 6;
    const wild = Math.min(equipa, P.wild?.[c] ?? 0);
    const qual = equipa - wild; // lugares pelo ranking; os restantes são wildcards da equipa técnica
    const corte = rows.filter((r) => !r.hcpAlto).slice(0, qual).map((r) => r.k);
    rankings[c] = { torneios: ts.map((t) => t.id), rows, equipa, wild, qual, corte, hcpMax, fecho, depois };
  }
  // jogadores do clube em cada torneio (para destacar nas tabelas)
  const doClube = (field) => field.filter((r) => r[3] && key(r[1]) === key(P.clube) && jog[key(r[0])]?.sexo !== 'F').map((r) => ({ nome: r[0], pos: r[3] }));
  return {
    metodo: m,
    params: { ref: P.ref, dbl: P.dbl, base: P.base, lugares: P.lugares },
    torneios: tours.map((t) => ({ id: t.id, nome: t.nome, campo: t.campo, data: t.data, tipo: t.tipo, formato: t.formato,
      voltas: t.voltas, conta: t.conta, ...resumo(info[t.id]), clube: doClube(t.field),
      sen: info[t.id + ':sen'] ? { ...resumo(info[t.id + ':sen']), clube: doClube(t.fieldSen) } : null })),
    rankings,
    jogadores: jog,
  };
}

// Lista de jogadores da FPG (CSV com ; ): Nome;Federado;HCP;Escalao;Idade;Sexo;...
export function parseListaJogadores(texto) {
  const linhas = texto.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (!linhas.length) return [];
  const cel = (l) => l.split(/;|\t/).map((x) => x.trim().replace(/^"|"$/g, ''));
  const cab = cel(linhas[0]).map((c) => key(c));
  const idx = (n) => cab.findIndex((c) => c.startsWith(n));
  const iN = idx('nome'), iH = idx('hcp'), iI = idx('idade'), iS = idx('sexo'), iF = idx('federado');
  if (iN < 0 || iI < 0) return [];
  return linhas.slice(1).map(cel).filter((c) => c[iN]).map((c) => {
    const idade = parseInt(c[iI], 10);
    const h = iH >= 0 ? parseFloat(String(c[iH]).replace(',', '.')) : NaN;
    return { k: key(c[iN]), nome: c[iN], idade: isNaN(idade) ? null : idade, hcpAtual: isNaN(h) ? null : h,
      sexo: iS >= 0 && /^f/i.test(c[iS]) ? 'F' : 'M', fed: iF >= 0 ? c[iF] : undefined };
  });
}

export const PROVAS = { geral: 'Interclubes Nacional', mid: 'Interclubes Mid-Amador', sen: 'Interclubes Sénior' };
const elegivel = (c, e) => (c === 'geral' ? e !== 'fora' : c === 'mid' ? e === 'mid' || e === 'sen' : e === 'sen');

// Equipa de uma prova: os N primeiros do ranking jogam. Se um deles estiver indisponível,
// o lugar NÃO passa ao seguinte: fica uma vaga wildcard, escolhida pela equipa técnica.
export function convocatoria(data, r, c) {
  const pv = data.provas?.[c] || {};
  const indisp = new Set(pv.indisp || []);
  const R = r.rankings[c];
  const top = R.rows.filter((x) => R.corte.includes(x.k));
  const vagas = [];
  for (const x of top) if (!indisp.has(x.k)) vagas.push({ tipo: 'ranking', k: x.k, nome: x.nome, rank: x.rank, total: x.total });
  const nWild = R.equipa - vagas.length; // wildcards fixos + vagas de indisponíveis + lugares sem qualificado
  const naEquipa = new Set(vagas.map((v) => v.k));
  const escolhidos = (pv.wild || []).filter((k) => k && !naEquipa.has(k) && !indisp.has(k) && r.jogadores[k] && !(r.jogadores[k].hcp != null && r.jogadores[k].hcp > R.hcpMax)).slice(0, nWild);
  for (let i = 0; i < nWild; i++) {
    const k = escolhidos[i];
    const row = k && R.rows.find((x) => x.k === k);
    vagas.push(k ? { tipo: 'wildcard', k, nome: r.jogadores[k].nome, rank: row?.rank ?? null, total: row?.total ?? 0 } : { tipo: 'wildcard', k: null });
  }
  for (const v of vagas) if (v.k) naEquipa.add(v.k);
  const sugestoes = nWild > escolhidos.length
    ? R.rows.filter((x) => !naEquipa.has(x.k) && !indisp.has(x.k) && !x.hcpAlto).slice(0, 4).map((x) => ({ k: x.k, nome: x.nome, rank: x.rank, total: x.total }))
    : [];
  const candidatos = Object.values(r.jogadores)
    .filter((o) => o.sexo !== 'F' && elegivel(c, o.esc) && !indisp.has(o.k) && !(o.hcp != null && o.hcp > R.hcpMax))
    .map((o) => ({ k: o.k, nome: o.nome, rank: R.rows.find((x) => x.k === o.k)?.rank ?? null }))
    .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999) || a.nome.localeCompare(b.nome));
  return { prova: pv.nome || PROVAS[c], data: pv.data || '', vagas, nWild, sugestoes, indisp: [...indisp], candidatos, top };
}
