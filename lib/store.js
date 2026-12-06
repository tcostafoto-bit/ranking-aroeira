import 'server-only';
import { promises as fs } from 'fs';
import path from 'path';
import seed from '@/data/seed.json';

const BLOB_PATH = 'ranking-aroeira/data.json';
const LOCAL = path.join(process.cwd(), '.data', 'data.json');
export const temBlob = () => !!process.env.BLOB_READ_WRITE_TOKEN;

export async function lerDados() {
  if (temBlob()) {
    try {
      const { list } = await import('@vercel/blob');
      const { blobs } = await list({ prefix: BLOB_PATH, limit: 1 });
      if (blobs[0]) {
        const r = await fetch(blobs[0].url + '?t=' + Date.now(), { cache: 'no-store' });
        if (r.ok) return await r.json();
      }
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
    await put(BLOB_PATH, json, { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 });
    return;
  }
  if (process.env.VERCEL) throw new Error('Falta ligar um Blob store na Vercel (Storage → Blob) para gravar alterações.');
  await fs.mkdir(path.dirname(LOCAL), { recursive: true });
  await fs.writeFile(LOCAL, json);
}
