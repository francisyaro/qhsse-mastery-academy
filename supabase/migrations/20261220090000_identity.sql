-- V0.1 — Identité, rôles, préférences, journal d'audit, paramètres.
-- Voir docs/DATABASE.md. RLS activée sur toutes les tables.

-- ---------------------------------------------------------------------------
-- Utilitaires
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.roles (
  code text primary key,
  label text not null,
  created_at timestamptz not null default now()
);

insert into public.roles (code, label) values
  ('learner', 'Apprenant'),
  ('admin', 'Administrateur'),
  ('super_admin', 'Super administrateur');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (char_length(full_name) <= 120),
  display_name text check (char_length(display_name) <= 60),
  locale text not null default 'fr' check (locale in ('fr', 'en')),
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role_code text not null references public.roles (code),
  granted_by uuid references auth.users (id) on delete set null,
  granted_at timestamptz not null default now(),
  primary key (user_id, role_code)
);

create table public.learner_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  academic_level text not null,
  professional_experience_years integer not null default 0
    check (professional_experience_years between 0 and 60),
  prior_knowledge text[] not null default '{}',
  goals text[] not null default '{}',
  interest_domains text[] not null default '{}',
  weekly_hours numeric(4, 1) not null check (weekly_hours > 0 and weekly_hours <= 80),
  preferred_language text not null default 'fr' check (preferred_language in ('fr', 'en')),
  target_qualifications text[] not null default '{}',
  target_date date,
  total_plan_hours integer not null default 2400 check (total_plan_hours between 1 and 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  target_type text,
  target_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_created_at_idx on public.audit_logs (created_at desc);

create table public.system_settings (
  key text primary key,
  value jsonb not null,
  description text,
  updated_at timestamptz not null default now()
);

insert into public.system_settings (key, value, description) values
  ('pass_threshold_segment', '0.8', 'Seuil interne de réussite — évaluation de segment (non officiel)'),
  ('pass_threshold_module', '0.8', 'Seuil interne de réussite — évaluation de module (non officiel)'),
  ('pass_threshold_level', '0.8', 'Seuil interne de réussite — évaluation de niveau (non officiel)');

create table public.feature_flags (
  key text primary key,
  enabled boolean not null default false,
  description text,
  updated_at timestamptz not null default now()
);

insert into public.feature_flags (key, enabled, description) values
  ('catalog', false, 'Catalogue dynamique (V0.2)'),
  ('assessments', false, 'Moteur d''évaluation (V0.3)'),
  ('certificates', false, 'Certificats internes (V0.4)'),
  ('ai_tutor', false, 'Tuteur IA (V0.5)');

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger learner_preferences_updated_at before update on public.learner_preferences
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Fonctions d'autorisation
-- ---------------------------------------------------------------------------
create or replace function public.has_role(p_role text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role_code = p_role
  );
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role_code in ('admin', 'super_admin')
  );
$$;

-- ---------------------------------------------------------------------------
-- Création automatique du profil et du rôle apprenant
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 120));
  insert into public.user_roles (user_id, role_code) values (new.id, 'learner');
  insert into public.audit_logs (actor_id, action, target_type, target_id)
  values (new.id, 'auth.sign_up', 'user', new.id::text);
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Gestion des rôles (super_admin uniquement, journalisée)
-- ---------------------------------------------------------------------------
create or replace function public.grant_role(p_user_id uuid, p_role text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_role('super_admin') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if not exists (select 1 from public.roles where code = p_role) then
    raise exception 'unknown role %', p_role using errcode = '22023';
  end if;
  insert into public.user_roles (user_id, role_code, granted_by)
  values (p_user_id, p_role, (select auth.uid()))
  on conflict do nothing;
  insert into public.audit_logs (actor_id, action, target_type, target_id, metadata)
  values ((select auth.uid()), 'role.granted', 'user', p_user_id::text, jsonb_build_object('role', p_role));
end;
$$;

create or replace function public.revoke_role(p_user_id uuid, p_role text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_role('super_admin') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_role = 'learner' then
    raise exception 'the learner role cannot be revoked' using errcode = '22023';
  end if;
  if p_role = 'super_admin' and p_user_id = (select auth.uid()) then
    raise exception 'cannot revoke your own super_admin role' using errcode = '22023';
  end if;
  delete from public.user_roles where user_id = p_user_id and role_code = p_role;
  insert into public.audit_logs (actor_id, action, target_type, target_id, metadata)
  values ((select auth.uid()), 'role.revoked', 'user', p_user_id::text, jsonb_build_object('role', p_role));
end;
$$;

-- ---------------------------------------------------------------------------
-- Liste des utilisateurs (admins uniquement)
-- ---------------------------------------------------------------------------
create or replace function public.admin_list_users()
returns table (
  id uuid,
  email text,
  full_name text,
  created_at timestamptz,
  email_confirmed_at timestamptz,
  last_sign_in_at timestamptz,
  onboarding_completed_at timestamptz,
  roles text[]
) language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
    select u.id, u.email::text, p.full_name, u.created_at, u.email_confirmed_at,
           u.last_sign_in_at, p.onboarding_completed_at,
           coalesce(array_agg(r.role_code order by r.role_code) filter (where r.role_code is not null), '{}')
    from auth.users u
    left join public.profiles p on p.id = u.id
    left join public.user_roles r on r.user_id = u.id
    group by u.id, p.full_name, p.onboarding_completed_at
    order by u.created_at desc;
end;
$$;

-- ---------------------------------------------------------------------------
-- Journalisation applicative (actions autorisées seulement)
-- ---------------------------------------------------------------------------
create or replace function public.log_audit_event(
  p_action text, p_target_type text default null, p_target_id text default null,
  p_metadata jsonb default '{}'::jsonb
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  if p_action not in ('auth.sign_in', 'auth.sign_out', 'auth.password_reset',
                      'profile.updated', 'onboarding.completed', 'admin.user_viewed') then
    raise exception 'action not allowed' using errcode = '22023';
  end if;
  insert into public.audit_logs (actor_id, action, target_type, target_id, metadata)
  values ((select auth.uid()), p_action, p_target_type, p_target_id, coalesce(p_metadata, '{}'::jsonb));
end;
$$;

revoke execute on function public.grant_role(uuid, text) from public, anon;
revoke execute on function public.revoke_role(uuid, text) from public, anon;
revoke execute on function public.admin_list_users() from public, anon;
revoke execute on function public.log_audit_event(text, text, text, jsonb) from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.grant_role(uuid, text) to authenticated;
grant execute on function public.revoke_role(uuid, text) to authenticated;
grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.log_audit_event(text, text, text, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.roles enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.learner_preferences enable row level security;
alter table public.audit_logs enable row level security;
alter table public.system_settings enable row level security;
alter table public.feature_flags enable row level security;

create policy "roles readable by authenticated" on public.roles
  for select to authenticated using (true);

create policy "profiles self or admin read" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or public.is_admin());
create policy "profiles self update" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Aucune policy d'écriture : modification uniquement via grant_role / revoke_role.
create policy "user_roles self or admin read" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());

create policy "preferences self read" on public.learner_preferences
  for select to authenticated using (user_id = (select auth.uid()));
create policy "preferences self insert" on public.learner_preferences
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "preferences self update" on public.learner_preferences
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Lecture admin ; écriture uniquement via fonctions security definer ; jamais d'update/delete.
create policy "audit_logs admin read" on public.audit_logs
  for select to authenticated using (public.is_admin());

create policy "settings readable" on public.system_settings
  for select to authenticated using (true);
create policy "settings super_admin write" on public.system_settings
  for update to authenticated
  using (public.has_role('super_admin')) with check (public.has_role('super_admin'));

create policy "flags readable" on public.feature_flags
  for select to anon, authenticated using (true);
create policy "flags super_admin write" on public.feature_flags
  for update to authenticated
  using (public.has_role('super_admin')) with check (public.has_role('super_admin'));

-- Colonnes de profil modifiables par l'utilisateur (défense en profondeur).
revoke update on public.profiles from authenticated;
grant update (full_name, display_name, locale, onboarding_completed_at) on public.profiles to authenticated;
