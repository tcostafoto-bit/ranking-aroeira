import 'server-only';
import { promises as fs } from 'fs';
import path from 'path';
import seed from '@/data/seed.json';

const BLOB_PATH = 'ranking-aroeira/data.json';
const LOCAL = path.join(process.cwd(), '.data', 'data.json');
export const temBlob = () => !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

// Atualiza dados gravados com versões antigas do site.
function migrar(d) {
  if (!d) return d;
  if ((d.versao || 1) < 2) migrarV2(d);
  if (d.versao < 3) {
    // lista de jogadores com idades (dez 2026) e pontuação mais apertada
    for (const [k, v] of Object.entries(seed.jogadores)) if (v.lista) d.jogadores[k] = { ...(d.jogadores[k] || {}), ...v };
    d.params.lugares = seed.params.lugares; d.params.ex = seed.params.ex; d.params.maxPct = seed.params.maxPct;
    d.versao = 3;
  }
  if (d.versao < 4) {
    d.provas ||= structuredClone(seed.provas);
    d.versao = 4;
  }
  if (d.versao < 5) {
    // provas da OM e do Circuito Sénior CCA 2026 (scoring do clube, classificação gross)
    const ids = new Set(d.torneios.map((t) => t.id));
    for (const t of seed.torneios) if (/^(om26|sen26)-/.test(t.id) && !ids.has(t.id)) d.torneios.push(structuredClone(t));
    d.versao = 5;
  }
  if (d.versao < 6) {
    // 1.º, 3.º e 5.º torneios do Circuito Mid-Amateur & Sénior FPG 2026 (o 2.º não tem resultados na FPG)
    const ids = new Set(d.torneios.map((t) => t.id));
    for (const t of seed.torneios) if (/^mid26-/.test(t.id) && !ids.has(t.id)) d.torneios.push(structuredClone(t));
    d.versao = 6;
  }
  if (d.versao < 7) {
    // 1.º a 5.º torneios do Circuito Aquapor FPG 2026 (o 6.º, Belas, já existia como 'aqua')
    const ids = new Set(d.torneios.map((t) => t.id));
    for (const t of seed.torneios) if (/^aqua26-/.test(t.id) && !ids.has(t.id)) d.torneios.push(structuredClone(t));
    d.versao = 7;
  }
  if (d.versao < 8) {
    // datas das provas 2027 (calendário FPG): Clubes Seniores 24-25/04 (Estela), Clubes Mid-Amateur 5-6/06 (Penina).
    // A classificação fecha 3 fins de semana antes (fechoDe). Interclubes geral: data por confirmar.
    d.provas ||= structuredClone(seed.provas);
    for (const c of ['mid', 'sen']) {
      d.provas[c] ||= structuredClone(seed.provas[c]);
      if (!d.provas[c].data) d.provas[c].data = seed.provas[c].data;
    }
    d.versao = 8;
  }
  if (d.versao < 9) {
    // Campeonato Nacional de Clubes (Solverde) 2027: 8 a 11/09 no Oporto -> fecho 22/08
    d.provas.geral ||= structuredClone(seed.provas.geral);
    if (!d.provas.geral.data) d.provas.geral.data = seed.provas.geral.data;
    d.versao = 9;
  }
  if (d.versao < 10) {
    // Simulação da época 2026 (pedido do Tiago): datas das provas de 2026.
    // Para voltar a 2027, mudar as datas no backoffice (Convocatórias): Sénior 2027-04-24, Mid 2027-06-05, Geral 2027-09-08.
    for (const c of ['geral', 'mid', 'sen']) {
      d.provas[c] ||= structuredClone(seed.provas[c]);
      d.provas[c].data = seed.provas[c].data;
      d.provas[c].nome = seed.provas[c].nome;
      delete d.provas[c].fecho;
    }
    d.versao = 10;
  }
  if (d.versao < 11) {
    // Tiago: mais distância entre fields fortes e fracos. Fator duplica a cada 4 pancadas (era 6)
    // e o field padrão (fator x1) passa de HCP equiv. 10 para 8.
    d.params.dbl = seed.params.dbl; d.params.ref = seed.params.ref;
    d.versao = 11;
  }
  if (d.versao < 12) {
    // Regulamentos FPG: equipas de 6 (Interclubes), 6 (Mid) e 4 (Sénior), índice WHS máx. 19,0.
    // Tiago: 1 lugar de cada equipa fica reservado para wildcard (5+1, 5+1, 3+1).
    d.params.equipa = { ...seed.params.equipa };
    d.params.wild = { ...seed.params.wild };
    d.params.hcpMax ??= seed.params.hcpMax;
    d.versao = 12;
  }
  if (d.versao < 13) {
    // Tiago (10/12/2026): reset dos pontos, a época 2027 começa em janeiro.
    // Os torneios e convocatórias de 2026 ficam arquivados em d.arquivo['2026'] (página /epoca-2026).
    d.arquivo ||= {};
    if (!d.arquivo['2026']) d.arquivo['2026'] = { torneios: d.torneios || [], provas: d.provas };
    d.torneios = [];
    d.provas = structuredClone(seed.provas);
    d.epoca = 2027;
    d.versao = 13;
  }
  return d;
}

function migrarV2(d) {
  d.params = { ...seed.params, ...d.params, fixos: { ...seed.params.fixos, ...(d.params?.fixos || {}) } };
  delete d.params.paid;
  d.params.lugares ??= 12; d.params.minLug ??= 3; d.params.maxPct ??= 60;
  d.params.equipa = { ...seed.params.equipa, ...(d.params.equipa || {}), sen: 4 };
  for (const t of d.torneios) {
    const s = seed.torneios.find((x) => x.id === t.id);
    if (s?.fieldSen && !t.fieldSen) t.fieldSen = s.fieldSen;
  }
  d.jogadores ||= {};
  for (const [k, v] of Object.entries(seed.jogadores)) if (v.sexo) d.jogadores[k] = { ...(d.jogadores[k] || {}), sexo: v.sexo };
  d.versao = 2;
  return d;
}

export async function lerDados() {
  return migrar(await lerBruto());
}

async function lerBruto() {
  if (temBlob()) {
    try {
      const { get } = await import('@vercel/blob');
      const r = await get(BLOB_PATH, { access: 'private', useCache: false });
      if (r?.stream) return await new Response(r.stream).json();
    } catch (e) {
      console.error('Erro a ler Blob', e);
    }
    return structuredClone(seed);
  }
  try {
    return JSON.parse(await fs.readFile(LOCAL, 'utf8'));
  } catch {
    return structuredClone(seed);
  }
}

export async function gravarDados(data) {
  data.atualizado = new Date().toISOString();
  const json = JSON.stringify(data);
  if (temBlob()) {
    const { put } = await import('@vercel/blob');
    await put(BLOB_PATH, json, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
    return;
  }
  if (process.env.VERCEL) throw new Error('Falta ligar um Blob store na Vercel (Storage → Blob) para gravar alterações.');
  await fs.mkdir(path.dirname(LOCAL), { recursive: true });
  await fs.writeFile(LOCAL, json);
}
