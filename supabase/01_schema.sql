-- Execute no SQL Editor de um projeto Supabase NOVO, dedicado a esta aplicação.
-- Não contém marcas, usuários, seeds ou dados privados. Não executa limpeza de dados.
begin;
create table if not exists public.app_members (
 user_id uuid primary key references auth.users(id),
 email text not null unique,
 display_name text not null default '',
 active integer not null default 1 check(active in (0,1))
);
create table if not exists public.records (
 id text primary key,
 type text not null check(type in ('brand','creator','invite','goal','product','niche','commission')),
 unique_key text,
 data text not null check(jsonb_typeof(data::jsonb)='object'),
 archived integer not null default 0 check(archived in (0,1)),
 revision integer not null default 1 check(revision>0),
 created_at timestamptz not null,
 updated_at timestamptz not null
);
create unique index if not exists records_type_key on public.records(type,unique_key);
create index if not exists records_type_date on public.records(type,created_at);
create table if not exists public.audit (
 id text primary key, operation_id text not null, actor text not null,
 at timestamptz not null, record_id text not null, type text not null,
 action text not null, changes text not null check(jsonb_typeof(changes::jsonb)='array')
);
create index if not exists audit_cursor on public.audit(at desc,id desc);
create index if not exists audit_operation on public.audit(operation_id);
create table if not exists public.operations (
 id text primary key, actor text not null, result text not null,
 at timestamptz not null
);
create table if not exists public.documents (
 key text primary key,value text not null,revision integer not null default 1,
 updated_at timestamptz not null
);
-- A API do navegador NÃO lê ou escreve tabelas diretamente.
-- Toda consulta passa pelo backend Next.js: ele valida a sessão Supabase e app_members.
-- DATABASE_URL é uma credencial exclusivamente de servidor.
alter table public.app_members enable row level security;
alter table public.records enable row level security;
alter table public.audit enable row level security;
alter table public.operations enable row level security;
alter table public.documents enable row level security;
revoke all on public.app_members,public.records,public.audit,public.operations,public.documents from anon,authenticated;
-- Sem políticas permissivas: acesso direto com publishable key/JWT não libera dados.
commit;
