import { lerDados } from '@/lib/store';
import Epoca, { epoca2026 } from './ui/Epoca';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const data = await lerDados();
  return <Epoca data={data} exemplo={data.torneios.length ? null : epoca2026(data)} />;
}
