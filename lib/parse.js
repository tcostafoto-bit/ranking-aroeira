// Lê texto copiado das páginas da FPG (classificações e inscritos).
import { key } from './ranking';

const hcpNum = (s) => {
  const t = String(s).trim().replace(',', '.');
  if (!/^\+?\d+(\.\d+)?$/.test(t)) return null;
  return t.startsWith('+') ? -parseFloat(t.slice(1)) : parseFloat(t);
};
const cols = (l) => l.split(/\t+|\s{2,}/).map((x) => x.trim()).filter(Boolean);

// Classificação: "Pos Nome Clube ..." (stroke play) ou "Pos Nome Clube HCP Total" (stableford)
export function parseClassificacao(texto, formato) {
  const out = [];
  for (const l of texto.split(/\r?\n/)) {
    const c = cols(l);
    if (c.length < 3) continue;
    const p0 = /^[T=]?\d+[ºT]?$/i.test(c[0]) ? c[0].replace(/^[T=]/i, '').replace(/[ºT]$/i, '') : c[0]; // T3, =3, 3T, 3º -> 3
    let pos = null, estado = '';
    if (/^\d+$/.test(p0)) pos = +p0;
    else if (['-', 'ND', 'NS', 'DQ', 'RET'].includes(p0.toUpperCase())) estado = p0.toUpperCase();
    else continue;
    const nome = c[1], clube = c[2];
    let hcp = null;
    if (formato === 'stableford' && c[3] != null) hcp = hcpNum(c[3]);
    const last = c[c.length - 1].toUpperCase();
    if (!pos && ['NS', 'RET', 'DQ', 'ND'].includes(last)) estado = last;
    if (!pos && c.some((x) => ['NS', 'RET', 'DQ', 'ND'].includes(x.toUpperCase())))
      estado = c.find((x) => ['NS', 'RET', 'DQ', 'ND'].includes(x.toUpperCase())).toUpperCase();
    // stableford: Total na coluna 4; stroke play: último inteiro puro da linha (Par/R1/R2 variam)
    let res = '';
    if (pos) {
      if (formato === 'stableford') res = /^\d+$/.test(c[4] || '') ? c[4] : '';
      else for (let i = c.length - 1; i >= 3; i--) if (/^\d+$/.test(c[i])) { res = c[i]; break; }
    }
    out.push([nome, clube, hcp, pos, pos ? res : estado || 'NS']);
  }
  return out;
}

// Inscritos: "# NºFed Nome Clube HCP VAC-F Registo"
export function parseInscritos(texto) {
  const m = {};
  for (const l of texto.split(/\r?\n/)) {
    const c = cols(l);
    if (c.length < 5 || !/^\d+$/.test(c[0]) || !/^\d+$/.test(c[1])) continue;
    const h = hcpNum(c[4]);
    if (h != null) m[key(c[2])] = h;
  }
  return m;
}

export function juntarHcp(field, mapa) {
  return field.map((r) => (r[2] == null && mapa[key(r[0])] != null ? [r[0], r[1], mapa[key(r[0])], r[3], r[4]] : r));
}
