# Sorteio — CLAUDE.md

## Visão geral do projeto

Web app de **reserva de números de 1 a 100** no estilo cartela de bingo.
Cada número pode ser associado a exatamente uma pessoa (relação 1:1 imutável pelo usuário).
Apenas o administrador da plataforma pode desvincular um número, tornando-o disponível novamente.

---

## Stack

| Camada | Tecnologia |
|---|---|
| UI | React 18 (Vite) — JavaScript puro, sem TypeScript |
| Estilização | Tailwind CSS v3 |
| Backend / DB | Supabase (PostgreSQL + Realtime) |
| Roteamento | React Router v6 |
| Estado global | Context API + useReducer (sem Redux) |
| Versionamento | GitHub |
| Deploy | GitHub Pages via GitHub Actions |

> Nenhum TypeScript. Stack 100% JavaScript.

---

## Estrutura de pastas

```
sorteio/
├── public/
├── src/
│   ├── components/
│   │   ├── BingoCard/          # Grade de 100 números (círculos)
│   │   ├── NumberCircle/       # Círculo individual com estado visual
│   │   ├── ClaimModal/         # Modal de inserção de nome ao clicar num número
│   │   ├── TableView/          # Tabela número ↔ pessoa
│   │   └── AdminPanel/         # Painel admin para desvincular números
│   ├── contexts/
│   │   └── NumbersContext.jsx  # Estado global dos números
│   ├── hooks/
│   │   └── useNumbers.js       # Hook para ler/escrever no Supabase
│   ├── lib/
│   │   └── supabase.js         # Instância do cliente Supabase
│   ├── pages/
│   │   ├── Home.jsx            # Página principal (cartela + toggle)
│   │   └── Admin.jsx           # Página de administração protegida por senha
│   ├── App.jsx
│   └── main.jsx
├── .github/
│   └── workflows/
│       └── deploy.yml          # Build + deploy automático no GitHub Pages
├── .env.example
├── index.html
├── vite.config.js
└── CLAUDE.md
```

---

## Banco de dados — Supabase

### Tabela `numbers`

```sql
create table public.numbers (
  id          smallint primary key,          -- 1 a 100
  owner_name  text     default null,         -- null = disponível
  claimed_at  timestamptz default null,
  created_at  timestamptz default now()
);

-- Popula os 100 números vazios
insert into public.numbers (id)
select generate_series(1, 100);

-- RLS: leitura pública, escrita apenas via service_role (admin) ou função específica
alter table public.numbers enable row level security;

create policy "Leitura pública"
  on public.numbers for select using (true);

create policy "Sem escrita direta"
  on public.numbers for update using (false);  -- escrita só via funções RPC
```

> O script completo e versionado está em [`supabase/schema.sql`](supabase/schema.sql).
> A escrita não ocorre direto na tabela: é feita pelas funções `security definer`
> **`claim_number(p_id, p_name)`** (reserva apenas números disponíveis — garante a
> regra 1:1 imutável no servidor) e **`release_number(p_id)`** (libera — ação de
> admin). Rode o `schema.sql` no SQL Editor do Supabase.

### Variáveis de ambiente

```
VITE_SUPABASE_URL=https://<projeto>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
# A senha do admin NÃO fica no .env: é armazenada com hash no Supabase
# (tabela admin_settings) e verificada via RPC verify_admin_password.
```

O arquivo `.env` **nunca** deve ser commitado. Sempre usar `.env.example` com valores vazios.

---

## Regras de negócio

1. **Reserva de número**
   - Usuário clica em um número disponível → modal abre pedindo o nome.
   - Nome é obrigatório (mínimo 2 caracteres, máximo 60).
   - Ao confirmar, `owner_name` e `claimed_at` são gravados no Supabase.
   - A operação é **irreversível pelo usuário**. O número muda de visual imediatamente (Realtime).

2. **Números ocupados**
   - Números com `owner_name != null` exibem estado visual diferente (cor + cursor bloqueado).
   - Clicar em número ocupado não abre modal — nenhuma ação.

3. **Painel Admin**
   - Rota `/admin`, **sem link no site** — acessível apenas por URL direta.
   - Protegida por senha verificada no servidor (RPC `verify_admin_password`);
     a senha fica com hash bcrypt na tabela `admin_settings` (RLS sem policies).
   - O flag de sessão (`sessionStorage`) só evita repetir o login na aba.
   - Exibe a tabela completa de números e seus donos.
   - Permite desvincular qualquer número (zera `owner_name` e `claimed_at`).
   - **Não é autenticação real** (a RPC é callable por anon); para produção,
     migrar para Supabase Auth.

4. **Toggle de tabela**
   - Na Home, abaixo da cartela, há um toggle que alterna entre a cartela e a tabela de relações.
   - A tabela lista: Número | Nome | Data de reserva.

---

## Design e UX

### Cartela de bingo

- Grade responsiva de 10×10, números 1–100 organizados em ordem crescente.
- Cada número é um **círculo**.
- **Disponível:** fundo sutil (ex.: `bg-emerald-50 border-emerald-200 text-emerald-700`).
- **Ocupado:** fundo distinto (ex.: `bg-slate-200 border-slate-300 text-slate-400`), cursor `not-allowed`.
- Hover em disponível: leve elevação + brilho para indicar interatividade.

### Modal de reserva

- Abre centralizado com overlay escuro e animação suave (fade + scale).
- Mostra o número selecionado em destaque.
- Campo de texto para nome com foco automático.
- Botões: **Confirmar** (primário) e **Cancelar**.
- Estado de loading durante a gravação no Supabase.
- Feedback de sucesso (número some do grid como disponível) ou erro (toast).

### Toggle tabela / cartela

- Switch simples (toggle pill) abaixo da cartela.
- Transição suave entre as duas visualizações.

### Paleta de cores sugerida

| Token | Cor |
|---|---|
| Fundo da página | `#F8FAFC` (slate-50) |
| Disponível (círculo) | `#ECFDF5` fundo / `#10B981` borda |
| Ocupado (círculo) | `#F1F5F9` fundo / `#94A3B8` borda |
| Primário (botões) | `#10B981` (emerald-500) |
| Destaque modal | `#0F172A` (slate-900) |

---

## GitHub Actions — deploy.yml

O deploy usa o fluxo **oficial** do GitHub Pages (`actions/upload-pages-artifact`
+ `actions/deploy-pages`), que dispensa a branch `gh-pages`. O arquivo completo
está em [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

Configuração necessária no repositório:

- **Settings → Pages → Source: GitHub Actions**.
- **Settings → Secrets and variables → Actions** — cadastrar:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`

O workflow builda em cada push na `main` (injetando os secrets no build do Vite)
e publica o conteúdo de `./dist`.

---

## Comandos de desenvolvimento

```bash
# Instalar dependências
npm install

# Rodar localmente (porta 5173)
npm run dev

# Build de produção
npm run build

# Pré-visualizar o build
npm run preview
```

---

## Decisões e restrições

- **Sem TypeScript** — todo código é `.js` / `.jsx`.
- **Sem Redux** — Context API + useReducer é suficiente para este escopo.
- **Sem autenticação real de usuário** — o sistema é baseado em confiança (nome inserido livremente). Adequado para contextos internos/informais.
- **Admin por senha no servidor** — hash bcrypt em `admin_settings`, verificado via RPC `verify_admin_password`; rota `/admin` sem link, só por URL. Suficiente para o escopo; se o app crescer, migrar para Supabase Auth.
- **Realtime habilitado** — múltiplos usuários veem atualizações instantaneamente via Supabase Realtime.
- **Sem testes automatizados inicialmente** — adicionar Vitest + Testing Library apenas se o escopo expandir.
- **Vite** em vez de CRA — mais rápido, suporte nativo a ESModules.

---

## Próximos passos para iniciar

1. `npm create vite@latest sorteio -- --template react`
2. Instalar deps: `npm install @supabase/supabase-js react-router-dom tailwindcss`
3. Criar tabela no Supabase conforme SQL acima.
4. Configurar `.env` com as credenciais do Supabase.
5. Criar repositório no GitHub, adicionar secrets, e habilitar GitHub Pages (branch `gh-pages`).
6. Implementar componentes na ordem: `NumbersContext` → `useNumbers` → `NumberCircle` → `BingoCard` → `ClaimModal` → `TableView` → `AdminPanel`.
