# Sorteio 🎯

Web app de reserva de números (1 a 100) no estilo cartela de bingo. Cada número
pertence a uma única pessoa (relação 1:1 imutável); apenas o administrador pode
liberar uma reserva. Atualizações em tempo real entre todos os participantes.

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
> A senha do admin **não** fica no `.env`: é guardada com hash no Supabase
> (tabela `admin_settings`) e verificada pela função `verify_admin_password`.

---

## Configurando o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No **SQL Editor**, rode o conteúdo de [`supabase/schema.sql`](supabase/schema.sql).
   Isso cria a tabela `numbers`, popula os 100 números, define as policies de RLS,
   as funções `claim_number` / `release_number`, a tabela `admin_settings` com a
   função `verify_admin_password` e habilita o Realtime.
3. Copie a **Project URL** e a **anon key** (Settings → API) para o seu `.env`.

A regra 1:1 imutável é garantida **no servidor** pela função `claim_number`
(só reserva números disponíveis), independente do cliente.

---

## Deploy (GitHub Pages)

1. Crie o repositório no GitHub e faça push da branch `main`.
2. Em **Settings → Secrets and variables → Actions**, cadastre:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Em **Settings → Pages**, defina **Source: GitHub Actions**.
4. O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builda
   e publica automaticamente a cada push em `main`.

---

## Rotas

| Rota      | Descrição                                            |
|-----------|------------------------------------------------------|
| `/`       | Cartela de bingo + toggle para a tabela de relações  |
| `/admin`  | Painel do administrador (sem link na Home; só por URL) |

> ⚠️ A rota `/admin` não tem link no site — o acesso é só por URL direta. A senha
> é verificada no servidor (`verify_admin_password`), mas isso **não** é
> autenticação real (a função é callable por anon). Adequado a contextos
> internos/de confiança. Para produção, migrar para Supabase Auth.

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
