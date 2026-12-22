-- V0.4 — Référentiel de compétences, certificats internes idempotents côté serveur,
-- vérification publique à données minimales et révocation traçable.

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Compétences
-- ---------------------------------------------------------------------------
create type public.competency_nature as enum ('knowledge', 'simulated_skill', 'field_required');
create type public.competency_status as enum ('not_started', 'in_progress', 'validated');
create type public.certificate_status as enum ('active', 'revoked');

create table public.competencies (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  description text not null default '',
  domain text not null default 'QHSSE',
  nature public.competency_nature not null default 'knowledge',
  is_critical boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.competency_prerequisites (
  competency_id uuid not null references public.competencies (id) on delete cascade,
  prerequisite_id uuid not null references public.competencies (id) on delete cascade,
  primary key (competency_id, prerequisite_id),
  check (competency_id <> prerequisite_id)
);

create table public.module_competencies (
  module_id uuid not null references public.modules (id) on delete cascade,
  competency_id uuid not null references public.competencies (id) on delete cascade,
  primary key (module_id, competency_id)
);

create table public.learner_competencies (
  user_id uuid not null references auth.users (id) on delete cascade,
  competency_id uuid not null references public.competencies (id) on delete cascade,
  mastery_ratio numeric(5, 4) not null default 0 check (mastery_ratio between 0 and 1),
  status public.competency_status not null default 'not_started',
  validated_at timestamptz,
  evidence_attempt_id uuid references public.assessment_attempts (id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (user_id, competency_id)
);

-- ---------------------------------------------------------------------------
-- Certificats internes, vérifications et révocations
-- ---------------------------------------------------------------------------
create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  scope_type text not null check (scope_type in ('module', 'level')),
  module_id uuid references public.modules (id) on delete restrict,
  scope_title text not null,
  learner_name text not null,
  public_code text not null unique,
  competencies_snapshot jsonb not null default '[]'::jsonb,
  score_ratio numeric(5, 4) not null,
  evidence_attempt_id uuid references public.assessment_attempts (id) on delete set null,
  show_learner_name_publicly boolean not null default false,
  status public.certificate_status not null default 'active',
  issued_at timestamptz not null default now()
);

-- Unicité idempotente : un seul certificat actif par utilisateur et par module
create unique index certificates_unique_active_module_idx
  on public.certificates (user_id, scope_type, module_id)
  where status = 'active';

create table public.certificate_verifications (
  id bigint generated always as identity primary key,
  certificate_id uuid not null references public.certificates (id) on delete cascade,
  result text not null,
  verified_at timestamptz not null default now()
);

create table public.certificate_revocations (
  id uuid primary key default gen_random_uuid(),
  certificate_id uuid not null references public.certificates (id) on delete cascade,
  revoked_by uuid references auth.users (id) on delete set null,
  reason text not null check (char_length(trim(reason)) >= 5),
  revoked_at timestamptz not null default now()
);

-- Activer le feature flag certificats (V0.4)
update public.feature_flags set enabled = true, updated_at = now() where key = 'certificates';

-- ---------------------------------------------------------------------------
-- Synchronisation des compétences d'un module à partir des réponses évaluées
-- ---------------------------------------------------------------------------
create or replace function public.sync_learner_competencies_for_module(p_module_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_comp record;
  v_ratio numeric;
  v_attempt_id uuid;
  v_status public.competency_status;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  for v_comp in
    select c.id, c.code, c.nature
    from public.module_competencies mc
    join public.competencies c on c.id = mc.competency_id
    where mc.module_id = p_module_id
  loop
    -- Les compétences de terrain (field_required) ne sont JAMAIS validées par la plateforme seule
    if v_comp.nature = 'field_required' then
      insert into public.learner_competencies (user_id, competency_id, mastery_ratio, status, updated_at)
      values (v_uid, v_comp.id, 0, 'not_started', now())
      on conflict (user_id, competency_id) do nothing;
      continue;
    end if;

    -- Calcul à partir des tentatives soumises sur les questions liées à cette compétence
    select
      case when sum(aa.points_max) > 0 then round(sum(aa.points_awarded) / sum(aa.points_max), 4) else 0 end,
      max(att.id::text)::uuid
    into v_ratio, v_attempt_id
    from public.assessment_answers aa
    join public.assessment_attempts att on att.id = aa.attempt_id
    join public.question_versions qv on qv.id = aa.question_version_id
    join public.questions q on q.id = qv.question_id
    where att.user_id = v_uid
      and att.status = 'submitted'
      and q.competency_code = v_comp.code;

    v_ratio := coalesce(v_ratio, 0);
    v_status := case
      when v_ratio >= 0.80 then 'validated'::public.competency_status
      when v_ratio > 0 then 'in_progress'::public.competency_status
      else 'not_started'::public.competency_status
    end;

    insert into public.learner_competencies (
      user_id, competency_id, mastery_ratio, status, validated_at, evidence_attempt_id, updated_at
    ) values (
      v_uid, v_comp.id, v_ratio, v_status,
      case when v_status = 'validated' then now() else null end,
      v_attempt_id, now()
    )
    on conflict (user_id, competency_id) do update set
      mastery_ratio = greatest(public.learner_competencies.mastery_ratio, excluded.mastery_ratio),
      status = case
        when public.learner_competencies.status = 'validated' or excluded.status = 'validated'
          then 'validated'::public.competency_status
        else excluded.status
      end,
      validated_at = coalesce(public.learner_competencies.validated_at, excluded.validated_at),
      evidence_attempt_id = coalesce(excluded.evidence_attempt_id, public.learner_competencies.evidence_attempt_id),
      updated_at = now();
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Émission idempotente d'un certificat interne de module (vérification serveur)
-- ---------------------------------------------------------------------------
create or replace function public.issue_module_certificate(
  p_module_id uuid,
  p_show_learner_name boolean default false
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_existing_id uuid;
  v_mod public.modules%rowtype;
  v_best_attempt public.assessment_attempts%rowtype;
  v_learner_name text;
  v_comp_snapshot jsonb;
  v_public_code text;
  v_cert_id uuid;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  select * into v_mod from public.modules where id = p_module_id and status = 'published';
  if not found then
    raise exception 'module not found' using errcode = 'P0002';
  end if;

  -- Vérifier qu'une tentative réussie de l'examen final du module existe côté serveur
  select att.* into v_best_attempt
  from public.assessment_attempts att
  join public.assessments a on a.id = att.assessment_id
  where att.user_id = v_uid
    and a.module_id = p_module_id
    and a.scope = 'module'
    and att.status = 'submitted'
    and att.passed = true
  order by att.score_ratio desc, att.submitted_at desc
  limit 1;

  if not found then
    raise exception 'module final exam not passed' using errcode = '42501';
  end if;

  -- Synchroniser les compétences évaluées
  perform public.sync_learner_competencies_for_module(p_module_id);

  -- Idempotence : si un certificat actif existe déjà pour ce module, le retourner
  select id into v_existing_id
  from public.certificates
  where user_id = v_uid and scope_type = 'module' and module_id = p_module_id and status = 'active'
  limit 1;

  if v_existing_id is not null then
    update public.certificates
    set show_learner_name_publicly = p_show_learner_name
    where id = v_existing_id;
    return v_existing_id;
  end if;

  select coalesce(nullif(trim(p.full_name), ''), u.email::text, 'Apprenant')
    into v_learner_name
  from auth.users u
  left join public.profiles p on p.id = u.id
  where u.id = v_uid;

  select coalesce(
    jsonb_agg(
      jsonb_build_object('code', c.code, 'title', c.title, 'nature', c.nature)
      order by c.code
    ),
    '[]'::jsonb
  ) into v_comp_snapshot
  from public.module_competencies mc
  join public.competencies c on c.id = mc.competency_id
  where mc.module_id = p_module_id and c.nature <> 'field_required';

  v_public_code := 'QMA-' || upper(encode(extensions.gen_random_bytes(10), 'hex'));

  insert into public.certificates (
    user_id, scope_type, module_id, scope_title, learner_name, public_code,
    competencies_snapshot, score_ratio, evidence_attempt_id, show_learner_name_publicly
  ) values (
    v_uid, 'module', p_module_id, v_mod.code || ' — ' || v_mod.title,
    v_learner_name, v_public_code, v_comp_snapshot,
    v_best_attempt.score_ratio, v_best_attempt.id, p_show_learner_name
  )
  returning id into v_cert_id;

  insert into public.audit_logs (actor_id, action, target_type, target_id, metadata)
  values (v_uid, 'certificate.issued', 'certificate', v_cert_id::text, jsonb_build_object('module_code', v_mod.code, 'public_code', v_public_code));

  return v_cert_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Révocation (admin uniquement, traçable)
-- ---------------------------------------------------------------------------
create or replace function public.revoke_certificate(p_certificate_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if char_length(trim(coalesce(p_reason, ''))) < 5 then
    raise exception 'reason too short' using errcode = '22023';
  end if;

  update public.certificates
  set status = 'revoked'
  where id = p_certificate_id and status = 'active';

  if not found then
    raise exception 'active certificate not found' using errcode = 'P0002';
  end if;

  insert into public.certificate_revocations (certificate_id, revoked_by, reason)
  values (p_certificate_id, v_uid, trim(p_reason));

  insert into public.audit_logs (actor_id, action, target_type, target_id, metadata)
  values (v_uid, 'certificate.revoked', 'certificate', p_certificate_id::text, jsonb_build_object('reason', trim(p_reason)));
end;
$$;

-- ---------------------------------------------------------------------------
-- Vérification publique (données minimales, callable par anon & authenticated)
-- ---------------------------------------------------------------------------
create or replace function public.verify_certificate_public(p_public_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_cert public.certificates%rowtype;
  v_rev public.certificate_revocations%rowtype;
begin
  select * into v_cert
  from public.certificates
  where public_code = upper(trim(coalesce(p_public_code, '')));

  if not found then
    return jsonb_build_object('found', false);
  end if;

  if v_cert.status = 'revoked' then
    select * into v_rev
    from public.certificate_revocations
    where certificate_id = v_cert.id
    order by revoked_at desc
    limit 1;
  end if;

  insert into public.certificate_verifications (certificate_id, result)
  values (v_cert.id, v_cert.status::text);

  return jsonb_build_object(
    'found', true,
    'public_code', v_cert.public_code,
    'status', v_cert.status,
    'scope_title', v_cert.scope_title,
    'issued_at', v_cert.issued_at,
    'learner_name', case when v_cert.show_learner_name_publicly then v_cert.learner_name else null end,
    'competencies', v_cert.competencies_snapshot,
    'revoked_at', v_rev.revoked_at,
    'revocation_reason', v_rev.reason,
    'issuer', 'QHSSE Mastery Academy',
    'disclaimer', 'Certificat interne de réussite attestant uniquement des résultats obtenus sur la plateforme. Ne constitue ni un diplôme universitaire ni une qualification NEBOSH, IOSH ou ISO.'
  );
end;
$$;

revoke execute on function public.sync_learner_competencies_for_module(uuid) from public, anon;
revoke execute on function public.issue_module_certificate(uuid, boolean) from public, anon;
revoke execute on function public.revoke_certificate(uuid, text) from public, anon;
grant execute on function public.sync_learner_competencies_for_module(uuid) to authenticated;
grant execute on function public.issue_module_certificate(uuid, boolean) to authenticated;
grant execute on function public.revoke_certificate(uuid, text) to authenticated;
grant execute on function public.verify_certificate_public(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.competencies enable row level security;
alter table public.competency_prerequisites enable row level security;
alter table public.module_competencies enable row level security;
alter table public.learner_competencies enable row level security;
alter table public.certificates enable row level security;
alter table public.certificate_verifications enable row level security;
alter table public.certificate_revocations enable row level security;

create policy "competencies readable" on public.competencies
  for select to anon, authenticated using (true);
create policy "competencies admin write" on public.competencies
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "competency_prerequisites readable" on public.competency_prerequisites
  for select to anon, authenticated using (true);
create policy "competency_prerequisites admin write" on public.competency_prerequisites
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "module_competencies readable" on public.module_competencies
  for select to anon, authenticated using (true);
create policy "module_competencies admin write" on public.module_competencies
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Compétences apprenant : lecture soi-même ou admin ; écriture uniquement via fonction serveur
create policy "learner_competencies self or admin read" on public.learner_competencies
  for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());

-- Certificats : lecture soi-même ou admin ; AUCUNE écriture directe par l'apprenant
create policy "certificates self or admin read" on public.certificates
  for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());

create policy "certificate_verifications admin read" on public.certificate_verifications
  for select to authenticated using (public.is_admin());

create policy "certificate_revocations admin read" on public.certificate_revocations
  for select to authenticated using (public.is_admin());
