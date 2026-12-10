import { isAdmin, adminConfigurado } from '@/lib/auth';
import { lerDados, temBlob } from '@/lib/store';
import { Nav } from '@/app/ui/Epoca';
import Login from './Login';
import AdminPanel from './AdminPanel';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Backoffice · Ranking Aroeira', robots: { index: false } };

export default async function Admin() {
  const nav = <Nav atual="admin" />;
  if (!adminConfigurado())
    return <>{nav}<main className="band"><div className="wrap"><h1>Backoffice</h1><p className="msg err">Falta definir a variável ADMIN_PASSWORD na Vercel (Settings → Environment Variables) e fazer redeploy.</p></div></main></>;
  if (!(await isAdmin())) return <>{nav}<Login /></>;
  const data = await lerDados();
  return <>{nav}<AdminPanel inicial={data} blob={temBlob() || !process.env.VERCEL} /></>;
}
