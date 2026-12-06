'use server';
import { revalidatePath } from 'next/cache';
import { entrar, sair, isAdmin } from '@/lib/auth';
import { gravarDados } from '@/lib/store';
import { CATS, TIPOS } from '@/lib/ranking';

export async function login(_prev, form) {
  const ok = await entrar(form.get('senha'));
  if (!ok) return { erro: 'Palavra-passe errada.' };
  revalidatePath('/admin');
  return { ok: true };
}

export async function logout() {
  await sair();
  revalidatePath('/admin');
}

function validar(d) {
  if (!d || typeof d !== 'object' || !d.params || !Array.isArray(d.torneios)) throw new Error('Dados inválidos.');
  if (JSON.stringify(d).length > 3_000_000) throw new Error('Dados demasiado grandes.');
  for (const t of d.torneios) {
    if (typeof t.id !== 'string' || typeof t.nome !== 'string' || !Array.isArray(t.field)) throw new Error('Torneio inválido.');
    if (!TIPOS[t.tipo]) throw new Error('Tipo de torneio inválido em ' + t.nome);
    t.conta = (t.conta || []).filter((c) => CATS[c]);
    t.voltas = +t.voltas || 1;
  }
  return d;
}

export async function gravar(data) {
  if (!(await isAdmin())) return { erro: 'Sessão expirada. Entra outra vez.' };
  try {
    await gravarDados(validar(structuredClone(data)));
  } catch (e) {
    return { erro: e.message || 'Não foi possível gravar.' };
  }
  revalidatePath('/');
  revalidatePath('/admin');
  return { ok: true };
}
