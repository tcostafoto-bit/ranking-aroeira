import { lerDados } from '@/lib/store';
import Epoca, { epoca2026 } from '../ui/Epoca';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Época 2026 · Aroeira Equipas' };

export default async function Epoca2026() {
  const d = epoca2026(await lerDados());
  if (!d) return <p className="band">Sem arquivo da época 2026.</p>;
  return <Epoca data={d} arquivo />;
}
