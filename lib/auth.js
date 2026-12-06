import 'server-only';
import { cookies } from 'next/headers';
import crypto from 'crypto';

const senha = () => process.env.ADMIN_PASSWORD || (process.env.VERCEL ? '' : 'aroeira');
const assinatura = () => crypto.createHmac('sha256', senha() || 'x').update('aroeira-admin').digest('hex');

export const adminConfigurado = () => !!senha();
export async function isAdmin() {
  if (!senha()) return false;
  const c = (await cookies()).get('aro_admin')?.value;
  return !!c && c.length === assinatura().length && crypto.timingSafeEqual(Buffer.from(c), Buffer.from(assinatura()));
}
export async function entrar(p) {
  if (!senha() || typeof p !== 'string') return false;
  const a = Buffer.from(p), b = Buffer.from(senha());
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  (await cookies()).set('aro_admin', assinatura(), { httpOnly: true, sameSite: 'lax', secure: !!process.env.VERCEL, path: '/', maxAge: 60 * 60 * 24 * 30 });
  return true;
}
export async function sair() {
  (await cookies()).delete('aro_admin');
}
