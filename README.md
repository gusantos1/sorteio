# Sorteio 🎯

Web app de reserva de números (1 a 100) no estilo cartela de bingo. Cada número
pertence a uma única pessoa numa relação 1:1 que o usuário não desfaz; só o
administrador libera uma reserva. Todos os participantes veem as reservas em
tempo real.

**Stack:** React 18 + Vite · JavaScript puro · Tailwind CSS · Supabase · GitHub Pages

---

## Rodando localmente

```bash
npm install
cp .env.example .env   # preencha as credenciais (veja abaixo)
npm run dev            # http://localhost:5173
```

### Variáveis de ambiente (`.env`)

```
VITE_SUPABASE_URL=https://<projeto>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
```

> O `.env` é ignorado pelo git. Nunca o commite.
>
> A senha do admin não fica no `.env`. O Supabase a guarda com hash (tabela
> `admin_settings`) e a função `verify_admin_password` a confere.

---

## Configurando o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No **SQL Editor**, rode o conteúdo de [`supabase/schema.sql`](supabase/schema.sql).
   Isso cria a tabela `numbers`, popula os 100 números, define as policies de RLS,
   as funções `claim_number` / `release_number`, a tabela `admin_settings` com a
   função `verify_admin_password` e habilita o Realtime.
3. Copie a **Project URL** e a **anon key** (Settings → API) para o seu `.env`.

A função `claim_number` aplica a regra 1:1 no próprio servidor: ela só reserva
números livres, não importa o que o cliente envie.

---

## Deploy (GitHub Pages)

1. Crie o repositório no GitHub e faça push da branch `main`.
2. Em **Settings → Secrets and variables → Actions**, cadastre:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Em **Settings → Pages**, defina **Source: GitHub Actions**.
4. O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builda
   e publica a cada push em `main`.

---

## Rotas

| Rota      | Descrição                                            |
|-----------|------------------------------------------------------|
| `/`       | Cartela de bingo + toggle para a tabela de relações  |
| `/admin`  | Painel do administrador (sem link na Home; só por URL) |

> ⚠️ A rota `/admin` não tem link no site; você chega nela só pela URL direta.
> O servidor confere a senha (`verify_admin_password`), mas isso não é
> autenticação real, já que a função aceita chamadas anon. Serve para contextos
> internos ou de confiança. Em produção, troque por Supabase Auth.

---

## Estrutura

```
src/
├── components/   BingoCard · NumberCircle · ClaimModal · TableView · AdminPanel
├── contexts/     NumbersContext (estado global + Realtime)
├── hooks/        useNumbers (ações claim/release)
├── lib/          supabase (cliente)
└── pages/        Home · Admin
```

Detalhes de arquitetura, regras e design em [`CLAUDE.md`](CLAUDE.md).
