'use client';
import { useActionState } from 'react';
import { login } from './actions';

export default function Login() {
  const [st, act, pending] = useActionState(login, null);
  return (
    <main className="band"><div className="wrap" style={{ maxWidth: 420 }}>
      <h1>Entrar</h1>
      <form action={act} style={{ display: 'grid', gap: 12, marginTop: 18 }}>
        <label htmlFor="senha" style={{ fontWeight: 600 }}>Palavra-passe do backoffice</label>
        <input id="senha" name="senha" type="password" autoComplete="current-password" required />
        <button className="btn" disabled={pending}>{pending ? 'A entrar…' : 'Entrar'}</button>
        {st?.erro && <p className="msg err">{st.erro}</p>}
      </form>
    </div></main>
  );
}
