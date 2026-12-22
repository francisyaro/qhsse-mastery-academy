-- V0.2 — Structure académique, contenus structurés, progression, notes, favoris, glossaire, bibliographie.
-- Voir docs/DATABASE.md et docs/CURRICULUM.md. RLS activée sur toutes les tables.

-- ---------------------------------------------------------------------------
-- Enums de gouvernance scientifique
-- ---------------------------------------------------------------------------
create type public.content_status as enum (
  'draft',
  'in_review',
  'verified',
  'published',
  'needs_revision',
  'archived',
  'quarantined'
);

create type public.confidence_level as enum ('A', 'B', 'C', 'D');
create type public.production_mode as enum ('human', 'ai_assisted', 'ai_generated');
create type public.progress_status as enum ('not_started', 'in_progress', 'read', 'mastered');

-- ---------------------------------------------------------------------------
-- Structure académique
-- ---------------------------------------------------------------------------
create table public.learning_paths (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  description text not null,
  estimated_hours integer not null default 0 check (estimated_hours >= 0),
  version integer not null default 1 check (version >= 1),
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.academic_levels (
  id uuid primary key default gen_random_uuid(),
  learning_path_id uuid not null references public.learning_paths (id) on delete cascade,
  code text not null unique,
  title text not null,
  internal_reference text not null,
  description text not null,
  sort_order integer not null default 1,
  estimated_hours integer not null default 0 check (estimated_hours >= 0),
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.semesters (
  id uuid primary key default gen_random_uuid(),
  level_id uuid not null references public.academic_levels (id) on delete cascade,
  code text not null unique,
  title text not null,
  sort_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.teaching_units (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references public.semesters (id) on delete cascade,
  code text not null unique,
  title text not null,
  description text not null default '',
  sort_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  teaching_unit_id uuid not null references public.teaching_units (id) on delete cascade,
  code text not null unique,
  title text not null,
  summary text not null,
  prerequisites text[] not null default '{}',
  learning_objectives jsonb not null default '[]'::jsonb,
  expected_competencies jsonb not null default '[]'::jsonb,
  estimated_hours numeric(5, 1) not null default 10 check (estimated_hours > 0),
  sort_order integer not null default 1,
  version integer not null default 1 check (version >= 1),
  status public.content_status not null default 'draft',
  confidence_level public.confidence_level not null default 'B',
  production_mode public.production_mode not null default 'ai_assisted',
  author_label text not null default 'Équipe pédagogique QHSSE Mastery Academy',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  code text not null unique,
  title text not null,
  summary text not null default '',
  sort_order integer not null default 1,
  version integer not null default 1 check (version >= 1),
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.segments (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters (id) on delete cascade,
  code text not null unique,
  title text not null,
  objective text not null,
  bloom_level smallint not null default 2 check (bloom_level between 1 and 6),
  estimated_minutes integer not null default 15 check (estimated_minutes between 5 and 90),
  content_blocks jsonb not null default '[]'::jsonb,
  synthesis text not null default '',
  sort_order integer not null default 1,
  version integer not null default 1 check (version >= 1),
  status public.content_status not null default 'draft',
  confidence_level public.confidence_level not null default 'B',
  production_mode public.production_mode not null default 'ai_assisted',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Ressources, références documentaires et glossaire
-- ---------------------------------------------------------------------------
create table public.source_references (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  issuer text not null,
  url text not null,
  published_year text,
  document_version text,
  license_note text not null,
  confidence_level public.confidence_level not null default 'A',
  consulted_at date not null default current_date,
  created_at timestamptz not null default now()
);

create table public.module_references (
  module_id uuid not null references public.modules (id) on delete cascade,
  reference_id uuid not null references public.source_references (id) on delete cascade,
  primary key (module_id, reference_id)
);

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  module_id uuid references public.modules (id) on delete cascade,
  title text not null,
  resource_type text not null check (resource_type in ('guide', 'norme_ref', 'reglementation', 'outil', 'article')),
  issuer text not null,
  url text not null,
  description text not null default '',
  license_note text not null default 'Consulter la source officielle',
  created_at timestamptz not null default now()
);

create table public.glossary_terms (
  id uuid primary key default gen_random_uuid(),
  term text not null unique,
  english_term text,
  definition text not null,
  domain text not null default 'QHSSE',
  source_code text references public.source_references (code) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.content_versions (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('module', 'chapter', 'segment')),
  entity_id uuid not null,
  version integer not null,
  change_summary text not null,
  snapshot jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.content_reviews (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('module', 'chapter', 'segment')),
  entity_id uuid not null,
  reviewer_id uuid references auth.users (id) on delete set null,
  from_status public.content_status not null,
  to_status public.content_status not null,
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Apprentissage : inscriptions, progression, notes, favoris
-- ---------------------------------------------------------------------------
create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  module_id uuid not null references public.modules (id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  last_segment_id uuid references public.segments (id) on delete set null,
  last_accessed_at timestamptz not null default now(),
  unique (user_id, module_id)
);
create index enrollments_user_idx on public.enrollments (user_id);

create table public.learner_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  segment_id uuid not null references public.segments (id) on delete cascade,
  status public.progress_status not null default 'in_progress',
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  last_accessed_at timestamptz not null default now(),
  unique (user_id, segment_id)
);
create index learner_progress_user_idx on public.learner_progress (user_id);

create table public.learner_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  segment_id uuid not null references public.segments (id) on delete cascade,
  content text not null default '' check (char_length(content) <= 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, segment_id)
);
create index learner_notes_user_idx on public.learner_notes (user_id);

create table public.bookmarks (
  user_id uuid not null references auth.users (id) on delete cascade,
  segment_id uuid not null references public.segments (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, segment_id)
);

-- Triggers updated_at
create trigger learning_paths_updated_at before update on public.learning_paths
  for each row execute function public.set_updated_at();
create trigger academic_levels_updated_at before update on public.academic_levels
  for each row execute function public.set_updated_at();
create trigger modules_updated_at before update on public.modules
  for each row execute function public.set_updated_at();
create trigger chapters_updated_at before update on public.chapters
  for each row execute function public.set_updated_at();
create trigger segments_updated_at before update on public.segments
  for each row execute function public.set_updated_at();
create trigger glossary_terms_updated_at before update on public.glossary_terms
  for each row execute function public.set_updated_at();
create trigger learner_notes_updated_at before update on public.learner_notes
  for each row execute function public.set_updated_at();

-- Autoriser la journalisation des changements de contenu
create or replace function public.log_audit_event(
  p_action text, p_target_type text default null, p_target_id text default null,
  p_metadata jsonb default '{}'::jsonb
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  if p_action not in (
    'auth.sign_in', 'auth.sign_out', 'auth.password_reset',
    'profile.updated', 'onboarding.completed', 'admin.user_viewed',
    'content.status_changed', 'content.updated'
  ) then
    raise exception 'action not allowed' using errcode = '22023';
  end if;
  insert into public.audit_logs (actor_id, action, target_type, target_id, metadata)
  values ((select auth.uid()), p_action, p_target_type, p_target_id, coalesce(p_metadata, '{}'::jsonb));
end;
$$;

-- Activer le feature flag catalogue (V0.2)
update public.feature_flags set enabled = true, updated_at = now() where key = 'catalog';

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.learning_paths enable row level security;
alter table public.academic_levels enable row level security;
alter table public.semesters enable row level security;
alter table public.teaching_units enable row level security;
alter table public.modules enable row level security;
alter table public.chapters enable row level security;
alter table public.segments enable row level security;
alter table public.source_references enable row level security;
alter table public.module_references enable row level security;
alter table public.resources enable row level security;
alter table public.glossary_terms enable row level security;
alter table public.content_versions enable row level security;
alter table public.content_reviews enable row level security;
alter table public.enrollments enable row level security;
alter table public.learner_progress enable row level security;
alter table public.learner_notes enable row level security;
alter table public.bookmarks enable row level security;

-- Contenus publiés lisibles publiquement (catalogue) ; brouillons réservés aux admins
create policy "learning_paths published or admin" on public.learning_paths
  for select to anon, authenticated using (status = 'published' or public.is_admin());
create policy "learning_paths admin write" on public.learning_paths
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "academic_levels published or admin" on public.academic_levels
  for select to anon, authenticated using (status = 'published' or public.is_admin());
create policy "academic_levels admin write" on public.academic_levels
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "semesters readable" on public.semesters
  for select to anon, authenticated using (true);
create policy "semesters admin write" on public.semesters
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "teaching_units readable" on public.teaching_units
  for select to anon, authenticated using (true);
create policy "teaching_units admin write" on public.teaching_units
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "modules published or admin" on public.modules
  for select to anon, authenticated using (status = 'published' or public.is_admin());
create policy "modules admin write" on public.modules
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "chapters published or admin" on public.chapters
  for select to authenticated using (status = 'published' or public.is_admin());
create policy "chapters admin write" on public.chapters
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "segments published or admin" on public.segments
  for select to authenticated using (status = 'published' or public.is_admin());
create policy "segments admin write" on public.segments
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "source_references readable" on public.source_references
  for select to anon, authenticated using (true);
create policy "source_references admin write" on public.source_references
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "module_references readable" on public.module_references
  for select to anon, authenticated using (true);
create policy "module_references admin write" on public.module_references
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "resources readable" on public.resources
  for select to authenticated using (true);
create policy "resources admin write" on public.resources
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "glossary readable" on public.glossary_terms
  for select to anon, authenticated using (true);
create policy "glossary admin write" on public.glossary_terms
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "content_versions admin read" on public.content_versions
  for select to authenticated using (public.is_admin());
create policy "content_versions admin write" on public.content_versions
  for insert to authenticated with check (public.is_admin());

create policy "content_reviews admin read" on public.content_reviews
  for select to authenticated using (public.is_admin());
create policy "content_reviews admin write" on public.content_reviews
  for insert to authenticated with check (public.is_admin());

-- Données personnelles d'apprentissage : isolation stricte par utilisateur
create policy "enrollments self all" on public.enrollments
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "learner_progress self all" on public.learner_progress
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "learner_notes self all" on public.learner_notes
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "bookmarks self all" on public.bookmarks
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
