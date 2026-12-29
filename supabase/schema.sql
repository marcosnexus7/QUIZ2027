-- Persistência das sessões do quiz 2027 (Supabase).
--
-- A tabela já foi aplicada via MCP neste projeto; este arquivo serve como referência
-- versionada do schema. O app usa o Supabase automaticamente quando as variáveis
-- NEXT_PUBLIC_SUPABASE_URL (ou SUPABASE_URL) e SUPABASE_SERVICE_ROLE_KEY existem.
-- Para forçar outro driver localmente: QUIZ_STORAGE_DRIVER=file ou QUIZ_STORAGE_DRIVER=memory.
--
-- Privacidade: a coluna payload guarda as respostas abertas da sessão. O acesso é
-- exclusivo do service_role no servidor; nunca exponha esta tabela ao cliente nem
-- envie o payload para ferramentas de analytics.

begin;

create table if not exists public.quiz_sessions (
  id text primary key,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.quiz_sessions enable row level security;

-- Sem login: nenhuma política para anon/authenticated. Apenas o servidor (service_role) acessa.
revoke all on table public.quiz_sessions from public, anon, authenticated;
grant select, insert, update, delete on table public.quiz_sessions to service_role;

comment on table public.quiz_sessions is
  'Sessoes do quiz 2027: perguntas sorteadas, respostas privadas, resultado, recompensa e conclusao. Acesso apenas via service_role no servidor.';

commit;

-- A aplicação remove sessões com mais de 30 dias em verificações periódicas autenticadas via service_role.
