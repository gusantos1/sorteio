-- ============================================================
-- Sorteio — Schema Supabase
-- Execute este script no SQL Editor do Supabase (uma vez).
-- ============================================================

-- 1. Tabela principal ----------------------------------------
create table if not exists public.numbers (
  id          smallint primary key,          -- 1 a 100
  owner_name  text        default null,      -- null = disponível
  claimed_at  timestamptz default null,
  created_at  timestamptz default now()
);

-- Popula os 100 números (idempotente)
insert into public.numbers (id)
select generate_series(1, 100)
on conflict (id) do nothing;

-- 2. Row Level Security --------------------------------------
alter table public.numbers enable row level security;

-- Leitura pública
drop policy if exists "Leitura pública" on public.numbers;
create policy "Leitura pública"
  on public.numbers for select using (true);

-- Bloqueia escrita direta via anon. Toda escrita passa pelas
-- funções security definer abaixo (claim_number / release_number),
-- que centralizam as regras de negócio.
drop policy if exists "Sem escrita direta" on public.numbers;
create policy "Sem escrita direta"
  on public.numbers for update using (false);

-- 3. Função de reserva (regra 1:1 imutável) ------------------
-- Só reserva se o número estiver disponível. Se já tiver dono,
-- levanta exceção — garantindo a imutabilidade no servidor,
-- independente do cliente.
create or replace function public.claim_number(p_id smallint, p_name text)
returns public.numbers
language plpgsql
security definer
set search_path = public
as $$
declare
  result public.numbers;
begin
  if p_name is null or length(trim(p_name)) < 2 then
    raise exception 'Nome inválido';
  end if;

  update public.numbers
     set owner_name = trim(p_name),
         claimed_at = now()
   where id = p_id
     and owner_name is null
  returning * into result;

  if not found then
    raise exception 'Número % indisponível', p_id;
  end if;

  return result;
end;
$$;

-- 4. Função de liberação (somente "admin") -------------------
-- ATENÇÃO: não há autenticação real neste escopo. O gating do
-- admin é feito por senha (verify_admin_password — ver seção 7).
-- Esta função é callable por anon — adequada apenas a contextos
-- internos/de confiança. Para produção real, migrar para Supabase
-- Auth e checar auth.role()/uid() aqui dentro.
create or replace function public.release_number(p_id smallint)
returns public.numbers
language plpgsql
security definer
set search_path = public
as $$
declare
  result public.numbers;
begin
  update public.numbers
     set owner_name = null,
         claimed_at = null
   where id = p_id
  returning * into result;

  if not found then
    raise exception 'Número % não encontrado', p_id;
  end if;

  return result;
end;
$$;

-- 5. Permissões de execução ----------------------------------
grant execute on function public.claim_number(smallint, text) to anon, authenticated;
grant execute on function public.release_number(smallint) to anon, authenticated;

-- 6. Realtime ------------------------------------------------
-- Habilite Realtime para a tabela em: Database > Replication,
-- ou via:
alter publication supabase_realtime add table public.numbers;

-- 7. Senha do admin (armazenada com hash) --------------------
-- A senha do admin NÃO fica no cliente. É guardada com hash
-- bcrypt nesta tabela e verificada pela função abaixo, que
-- retorna apenas boolean — o hash nunca trafega para o cliente.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.admin_settings (
  id            smallint primary key default 1,
  password_hash text not null,
  updated_at    timestamptz default now(),
  constraint admin_settings_singleton check (id = 1)
);

-- RLS ativo e SEM policies: anon não lê nem escreve (o hash não vaza).
alter table public.admin_settings enable row level security;

-- Define a senha inicial. Troque o texto abaixo pela senha desejada
-- ao rodar pela primeira vez (o valor é convertido em hash, não
-- fica em texto puro na tabela).
insert into public.admin_settings (id, password_hash, updated_at)
values (1, extensions.crypt('troque-esta-senha', extensions.gen_salt('bf')), now())
on conflict (id) do nothing;

-- Verifica a senha no servidor. Retorna apenas true/false.
create or replace function public.verify_admin_password(p_password text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  stored text;
begin
  select password_hash into stored from public.admin_settings where id = 1;
  if stored is null then
    return false;
  end if;
  return extensions.crypt(p_password, stored) = stored;
end;
$$;

grant execute on function public.verify_admin_password(text) to anon, authenticated;

-- Para trocar a senha depois:
-- update public.admin_settings
--    set password_hash = extensions.crypt('NOVA_SENHA', extensions.gen_salt('bf')),
--        updated_at = now()
--  where id = 1;
