-- V0.5 — Couche IA indépendante du fournisseur, RAG vérifié, correction ouverte avec confiance,
-- répétition espacée (SM-2), recommandations adaptatives et maîtrise des coûts.

-- ---------------------------------------------------------------------------
-- Configuration IA, quotas, cache et journaux de consommation
-- ---------------------------------------------------------------------------
create table public.ai_provider_settings (
  id text primary key default 'default',
  ai_enabled boolean not null default true,
  preferred_provider text not null default 'local_fallback'
    check (preferred_provider in ('openai', 'gemini', 'anthropic', 'openai_compatible', 'local_fallback')),
  daily_requests_per_user integer not null default 30 check (daily_requests_per_user between 1 and 500),
  monthly_budget_usd numeric(8, 2) not null default 0.00 check (monthly_budget_usd >= 0),
  updated_at timestamptz not null default now()
);

insert into public.ai_provider_settings (id, ai_enabled, preferred_provider, daily_requests_per_user, monthly_budget_usd)
values ('default', true, 'local_fallback', 30, 0.00)
on conflict (id) do nothing;

create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  module_id uuid references public.modules (id) on delete set null,
  segment_id uuid references public.segments (id) on delete set null,
  title text not null default 'Session tuteur QHSSE',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index ai_conversations_user_idx on public.ai_conversations (user_id, updated_at desc);

create table public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  cited_sources jsonb not null default '[]'::jsonb,
  provider text not null default 'local_fallback',
  model text not null default 'deterministic-v1',
  prompt_tokens integer not null default 0,
  completion_tokens integer not null default 0,
  created_at timestamptz not null default now()
);
create index ai_messages_conv_idx on public.ai_messages (conversation_id, created_at asc);

create table public.ai_usage_logs (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete set null,
  task_type text not null check (task_type in ('tutor', 'rag', 'open_grading')),
  provider text not null,
  model text not null,
  prompt_tokens integer not null default 0,
  completion_tokens integer not null default 0,
  estimated_cost_usd numeric(10, 6) not null default 0,
  cached boolean not null default false,
  status text not null default 'ok',
  created_at timestamptz not null default now()
);
create index ai_usage_logs_user_day_idx on public.ai_usage_logs (user_id, created_at desc);

create table public.ai_response_cache (
  cache_key text primary key,
  task_type text not null,
  response_json jsonb not null,
  provider text not null,
  model text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Bibliothèque documentaire vérifiée (RAG)
-- ---------------------------------------------------------------------------
create table public.document_embeddings (
  id uuid primary key default gen_random_uuid(),
  chunk_code text not null unique,
  source_code text references public.source_references (code) on delete set null,
  module_code text,
  title text not null,
  issuer text not null,
  url text not null,
  license_note text not null,
  domain text not null default 'QHSSE',
  verification_status text not null default 'verified' check (verification_status in ('verified', 'archived')),
  content text not null,
  keywords text[] not null default '{}',
  created_at timestamptz not null default now()
);
create index document_embeddings_verified_idx on public.document_embeddings (verification_status, module_code);

-- ---------------------------------------------------------------------------
-- Correction des réponses ouvertes (grilles + niveau de confiance)
-- ---------------------------------------------------------------------------
create table public.grading_rubrics (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  module_id uuid not null references public.modules (id) on delete cascade,
  segment_id uuid references public.segments (id) on delete set null,
  title text not null,
  prompt text not null,
  criteria jsonb not null default '[]'::jsonb,
  reference_answer text not null,
  min_confidence numeric(4, 3) not null default 0.750 check (min_confidence between 0 and 1),
  status public.content_status not null default 'published',
  created_at timestamptz not null default now()
);

create table public.grading_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  rubric_id uuid not null references public.grading_rubrics (id) on delete cascade,
  submitted_text text not null check (char_length(submitted_text) between 10 and 6000),
  score_ratio numeric(5, 4) not null check (score_ratio between 0 and 1),
  confidence_score numeric(5, 4) not null check (confidence_score between 0 and 1),
  criteria_feedback jsonb not null default '[]'::jsonb,
  general_feedback text not null,
  status text not null check (status in ('accepted', 'low_confidence_review_needed')),
  provider text not null,
  second_pass_used boolean not null default false,
  created_at timestamptz not null default now()
);
create index grading_results_user_idx on public.grading_results (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Répétition espacée (SM-2) et cartes de mémorisation
-- ---------------------------------------------------------------------------
create table public.flashcards (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  module_id uuid not null references public.modules (id) on delete cascade,
  segment_id uuid references public.segments (id) on delete set null,
  front text not null,
  back text not null,
  source_code text references public.source_references (code) on delete set null,
  created_at timestamptz not null default now()
);

create table public.revision_schedules (
  user_id uuid not null references auth.users (id) on delete cascade,
  flashcard_id uuid not null references public.flashcards (id) on delete cascade,
  ease_factor numeric(4, 2) not null default 2.50 check (ease_factor >= 1.30),
  interval_days integer not null default 0 check (interval_days >= 0),
  repetitions integer not null default 0 check (repetitions >= 0),
  last_quality smallint check (last_quality between 0 and 5),
  next_review_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, flashcard_id)
);
create index revision_schedules_due_idx on public.revision_schedules (user_id, next_review_at asc);

create table public.learning_recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  title text not null,
  reason text not null,
  target_href text not null,
  priority smallint not null default 2,
  dismissed boolean not null default false,
  created_at timestamptz not null default now()
);

create trigger ai_conversations_updated_at before update on public.ai_conversations
  for each row execute function public.set_updated_at();

-- Activer le feature flag tuteur IA (V0.5)
update public.feature_flags set enabled = true, updated_at = now() where key = 'ai_tutor';

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.ai_provider_settings enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.ai_usage_logs enable row level security;
alter table public.ai_response_cache enable row level security;
alter table public.document_embeddings enable row level security;
alter table public.grading_rubrics enable row level security;
alter table public.grading_results enable row level security;
alter table public.flashcards enable row level security;
alter table public.revision_schedules enable row level security;
alter table public.learning_recommendations enable row level security;

create policy "ai_provider_settings readable" on public.ai_provider_settings
  for select to authenticated using (true);
create policy "ai_provider_settings admin write" on public.ai_provider_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "ai_conversations self all" on public.ai_conversations
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "ai_messages self all" on public.ai_messages
  for all to authenticated
  using (
    exists (
      select 1 from public.ai_conversations c
      where c.id = conversation_id and c.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.ai_conversations c
      where c.id = conversation_id and c.user_id = (select auth.uid())
    )
  );

create policy "ai_usage_logs self or admin read" on public.ai_usage_logs
  for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
create policy "ai_usage_logs self insert" on public.ai_usage_logs
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "ai_response_cache authenticated read" on public.ai_response_cache
  for select to authenticated using (true);
create policy "ai_response_cache authenticated insert" on public.ai_response_cache
  for insert to authenticated with check (true);

create policy "document_embeddings verified readable" on public.document_embeddings
  for select to authenticated using (verification_status = 'verified' or public.is_admin());
create policy "document_embeddings admin write" on public.document_embeddings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "grading_rubrics published readable" on public.grading_rubrics
  for select to authenticated using (status = 'published' or public.is_admin());
create policy "grading_rubrics admin write" on public.grading_rubrics
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "grading_results self read" on public.grading_results
  for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
create policy "grading_results self insert" on public.grading_results
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "flashcards readable" on public.flashcards
  for select to authenticated using (true);
create policy "flashcards admin write" on public.flashcards
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "revision_schedules self all" on public.revision_schedules
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "learning_recommendations self all" on public.learning_recommendations
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
