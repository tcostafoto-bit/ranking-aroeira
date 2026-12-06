# Ranking Aroeira Equipas

Site com o ranking de seleção das equipas da Aroeira (Interclubes, Mid-Amador 25+, Sénior 50+), com pontos pela força do field (SOF) e um backoffice para gerir torneios, jogadores e parâmetros.

- `/`: página pública (ranking, força de cada torneio, explicação do SOF)
- `/admin`: backoffice (palavra-passe)

## Publicar na Vercel

1. Na Vercel: **Add New → Project**, importar este repositório (Framework: Next.js, sem mudar nada).
2. **Settings → Environment Variables**: criar `ADMIN_PASSWORD` com a palavra-passe do backoffice.
3. **Storage → Create → Blob**, acesso **Private**, ligar ao projeto (cria `BLOB_STORE_ID`; o token read-write é opcional). É aqui que ficam gravadas as alterações feitas no backoffice.
4. **Deployments → Redeploy** para as variáveis entrarem.

Sem Blob o site funciona com os dados iniciais (`data/seed.json`), mas o backoffice não grava.

## Desenvolvimento

```
npm install
npm run dev
```
Localmente a palavra-passe é `aroeira` (se não definires `ADMIN_PASSWORD`) e os dados gravam em `.data/data.json`.
