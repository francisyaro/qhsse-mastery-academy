-- V1.0 — Examens semestriels, examen final de niveau et certificat interne de niveau 1.

alter type public.assessment_scope add value if not exists 'semester';
alter type public.assessment_scope add value if not exists 'level';

alter table public.assessments
  alter column module_id drop not null,
  add column if not exists semester_id uuid references public.semesters (id) on delete cascade,
  add column if not exists level_id uuid references public.academic_levels (id) on delete cascade;

alter table public.certificates
  add column if not exists level_id uuid references public.academic_levels (id) on delete restrict;

create unique index if not exists certificates_unique_active_level_idx
  on public.certificates (user_id, scope_type, level_id)
  where status = 'active' and scope_type = 'level';

-- ---------------------------------------------------------------------------
-- Émission idempotente d'un certificat interne de Niveau (vérification serveur)
-- ---------------------------------------------------------------------------
create or replace function public.issue_level_certificate(
  p_level_id uuid,
  p_show_learner_name boolean default false
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_existing_id uuid;
  v_lvl public.academic_levels%rowtype;
  v_best_attempt public.assessment_attempts%rowtype;
  v_learner_name text;
  v_comp_snapshot jsonb;
  v_public_code text;
  v_cert_id uuid;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  select * into v_lvl from public.academic_levels where id = p_level_id and status = 'published';
  if not found then
    raise exception 'level not found' using errcode = 'P0002';
  end if;

  -- Vérifier qu'une tentative réussie de l'examen final de niveau existe côté serveur
  select att.* into v_best_attempt
  from public.assessment_attempts att
  join public.assessments a on a.id = att.assessment_id
  where att.user_id = v_uid
    and a.level_id = p_level_id
    and a.scope = 'level'
    and att.status = 'submitted'
    and att.passed = true
  order by att.score_ratio desc, att.submitted_at desc
  limit 1;

  if not found then
    raise exception 'level final exam not passed' using errcode = '42501';
  end if;

  -- Idempotence : retourner le certificat actif existant s'il existe
  select id into v_existing_id
  from public.certificates
  where user_id = v_uid and scope_type = 'level' and level_id = p_level_id and status = 'active'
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
  from public.competencies c
  where c.nature <> 'field_required';

  v_public_code := 'QMA-N1-' || upper(encode(extensions.gen_random_bytes(8), 'hex'));

  insert into public.certificates (
    user_id, scope_type, level_id, scope_title, learner_name, public_code,
    competencies_snapshot, score_ratio, evidence_attempt_id, show_learner_name_publicly
  ) values (
    v_uid, 'level', p_level_id, v_lvl.code || ' — ' || v_lvl.title || ' (Parcours complet)',
    v_learner_name, v_public_code, v_comp_snapshot,
    v_best_attempt.score_ratio, v_best_attempt.id, p_show_learner_name
  )
  returning id into v_cert_id;

  insert into public.audit_logs (actor_id, action, target_type, target_id, metadata)
  values (v_uid, 'certificate.level_issued', 'certificate', v_cert_id::text, jsonb_build_object('level_code', v_lvl.code, 'public_code', v_public_code));

  return v_cert_id;
end;
$$;

revoke execute on function public.issue_level_certificate(uuid, boolean) from public, anon;
grant execute on function public.issue_level_certificate(uuid, boolean) to authenticated;
