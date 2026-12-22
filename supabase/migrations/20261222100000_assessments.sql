-- V0.3 — Moteur d'évaluation autonome côté serveur, banques de questions versionnées,
-- remédiation et journalisation des événements de sécurité.
-- Règle critique : les réponses correctes ne sont JAMAIS exposées au navigateur avant soumission.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.question_type as enum (
  'single_choice',
  'multiple_choice',
  'true_false',
  'matching',
  'ordering',
  'fill_blank',
  'numeric',
  'hazard_identification',
  'risk_matrix'
);

create type public.assessment_scope as enum ('segment', 'chapter', 'module');
create type public.attempt_status as enum ('in_progress', 'submitted', 'expired');

-- ---------------------------------------------------------------------------
-- Banques et questions versionnées
-- ---------------------------------------------------------------------------
create table public.question_banks (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  module_id uuid not null references public.modules (id) on delete cascade,
  title text not null,
  description text not null default '',
  created_at timestamptz not null default now()
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  bank_id uuid not null references public.question_banks (id) on delete cascade,
  segment_id uuid references public.segments (id) on delete set null,
  code text not null unique,
  question_type public.question_type not null,
  objective_code text not null,
  competency_code text not null,
  bloom_level smallint not null default 2 check (bloom_level between 1 and 6),
  difficulty smallint not null default 2 check (difficulty between 1 and 3),
  points numeric(5, 2) not null default 1 check (points > 0),
  source_code text references public.source_references (code) on delete set null,
  status public.content_status not null default 'published',
  current_version integer not null default 1 check (current_version >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Version immuable du contenu PUBLIC de la question (jamais de réponse correcte ici)
create table public.question_versions (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  version integer not null check (version >= 1),
  prompt text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (question_id, version)
);

-- Table séparée pour les clés de correction : AUCUNE policy SELECT pour les apprenants !
create table public.question_answer_keys (
  question_version_id uuid primary key references public.question_versions (id) on delete cascade,
  correct_answer jsonb not null,
  tolerance numeric(10, 4) not null default 0,
  explanation text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Évaluations et tentatives
-- ---------------------------------------------------------------------------
create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  scope public.assessment_scope not null,
  module_id uuid not null references public.modules (id) on delete cascade,
  chapter_id uuid references public.chapters (id) on delete cascade,
  segment_id uuid references public.segments (id) on delete cascade,
  title text not null,
  description text not null default '',
  question_count integer not null default 5 check (question_count between 1 and 50),
  time_limit_minutes integer check (time_limit_minutes is null or time_limit_minutes between 1 and 240),
  pass_threshold numeric(4, 3) not null default 0.800 check (pass_threshold > 0 and pass_threshold <= 1),
  status public.content_status not null default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.assessment_questions (
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  primary key (assessment_id, question_id)
);

create table public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  attempt_number integer not null check (attempt_number >= 1),
  status public.attempt_status not null default 'in_progress',
  question_version_ids uuid[] not null default '{}',
  started_at timestamptz not null default now(),
  expires_at timestamptz,
  submitted_at timestamptz,
  score_raw numeric(6, 2),
  score_max numeric(6, 2),
  score_ratio numeric(5, 4),
  passed boolean,
  remediation_plan jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index assessment_attempts_user_idx on public.assessment_attempts (user_id, assessment_id);

create table public.assessment_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.assessment_attempts (id) on delete cascade,
  question_version_id uuid not null references public.question_versions (id) on delete restrict,
  submitted_answer jsonb not null,
  reference_answer jsonb not null,
  is_correct boolean not null,
  points_awarded numeric(5, 2) not null default 0,
  points_max numeric(5, 2) not null default 1,
  explanation text not null,
  objective_code text not null,
  segment_id uuid references public.segments (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (attempt_id, question_version_id)
);
create index assessment_answers_attempt_idx on public.assessment_answers (attempt_id);

create table public.security_events (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete set null,
  event_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index security_events_created_idx on public.security_events (created_at desc);

create trigger questions_updated_at before update on public.questions
  for each row execute function public.set_updated_at();
create trigger assessments_updated_at before update on public.assessments
  for each row execute function public.set_updated_at();

-- Activer le feature flag évaluations (V0.3)
update public.feature_flags set enabled = true, updated_at = now() where key = 'assessments';

-- ---------------------------------------------------------------------------
-- Fonction de correction déterministe par type de question (serveur uniquement)
-- ---------------------------------------------------------------------------
create or replace function public.grade_question_answer(
  p_type public.question_type,
  p_submitted jsonb,
  p_correct jsonb,
  p_tolerance numeric default 0
) returns boolean language plpgsql immutable set search_path = '' as $$
declare
  v_sub_num numeric;
  v_cor_num numeric;
  v_sub_arr text[];
  v_cor_arr text[];
  v_sub_str text;
  v_cor_str text;
  v_key text;
begin
  if p_submitted is null then
    return false;
  end if;

  if p_type in ('single_choice', 'true_false') then
    return lower(trim(coalesce(p_submitted #>> '{}', ''))) =
           lower(trim(coalesce(p_correct #>> '{}', '')));
  end if;

  if p_type in ('multiple_choice', 'hazard_identification') then
    if jsonb_typeof(p_submitted) <> 'array' or jsonb_typeof(p_correct) <> 'array' then
      return false;
    end if;
    select array_agg(lower(trim(v)) order by lower(trim(v)))
      into v_sub_arr
      from jsonb_array_elements_text(p_submitted) as t(v);
    select array_agg(lower(trim(v)) order by lower(trim(v)))
      into v_cor_arr
      from jsonb_array_elements_text(p_correct) as t(v);
    return coalesce(v_sub_arr, '{}') = coalesce(v_cor_arr, '{}');
  end if;

  if p_type = 'ordering' then
    if jsonb_typeof(p_submitted) <> 'array' or jsonb_typeof(p_correct) <> 'array' then
      return false;
    end if;
    select array_agg(lower(trim(v))) into v_sub_arr from jsonb_array_elements_text(p_submitted) as t(v);
    select array_agg(lower(trim(v))) into v_cor_arr from jsonb_array_elements_text(p_correct) as t(v);
    return coalesce(v_sub_arr, '{}') = coalesce(v_cor_arr, '{}');
  end if;

  if p_type = 'matching' then
    if jsonb_typeof(p_submitted) <> 'object' or jsonb_typeof(p_correct) <> 'object' then
      return false;
    end if;
    for v_key in select key from jsonb_object_keys(p_correct) as k(key) loop
      if lower(trim(coalesce(p_submitted ->> v_key, ''))) <>
         lower(trim(coalesce(p_correct ->> v_key, ''))) then
        return false;
      end if;
    end loop;
    return (select count(*) from jsonb_object_keys(p_submitted)) =
           (select count(*) from jsonb_object_keys(p_correct));
  end if;

  if p_type = 'fill_blank' then
    v_sub_str := lower(trim(coalesce(p_submitted #>> '{}', '')));
    if jsonb_typeof(p_correct) = 'array' then
      return exists (
        select 1 from jsonb_array_elements_text(p_correct) as t(v)
        where lower(trim(v)) = v_sub_str
      );
    end if;
    v_cor_str := lower(trim(coalesce(p_correct #>> '{}', '')));
    return v_sub_str = v_cor_str;
  end if;

  if p_type = 'numeric' then
    begin
      v_sub_num := replace(trim(coalesce(p_submitted #>> '{}', '')), ',', '.')::numeric;
      v_cor_num := (p_correct #>> '{}')::numeric;
    exception when others then
      return false;
    end;
    return abs(v_sub_num - v_cor_num) <= coalesce(p_tolerance, 0);
  end if;

  if p_type = 'risk_matrix' then
    if jsonb_typeof(p_submitted) <> 'object' or jsonb_typeof(p_correct) <> 'object' then
      return false;
    end if;
    return coalesce((p_submitted ->> 'probability')::int, -1) = coalesce((p_correct ->> 'probability')::int, -2)
       and coalesce((p_submitted ->> 'severity')::int, -1) = coalesce((p_correct ->> 'severity')::int, -2)
       and lower(trim(coalesce(p_submitted ->> 'level', ''))) = lower(trim(coalesce(p_correct ->> 'level', '')));
  end if;

  return false;
end;
$$;

-- ---------------------------------------------------------------------------
-- Démarrer une tentative (sélection équilibrée évitant les répétitions mécaniques)
-- ---------------------------------------------------------------------------
create or replace function public.start_assessment_attempt(p_assessment_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_assess public.assessments%rowtype;
  v_existing uuid;
  v_next_num integer;
  v_seen_qids uuid[];
  v_selected_vids uuid[];
  v_attempt_id uuid;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  select * into v_assess from public.assessments
  where id = p_assessment_id and status = 'published';
  if not found then
    raise exception 'assessment not found' using errcode = 'P0002';
  end if;

  -- Si une tentative en cours non expirée existe déjà, la reprendre
  select id into v_existing from public.assessment_attempts
  where user_id = v_uid
    and assessment_id = p_assessment_id
    and status = 'in_progress'
    and (expires_at is null or expires_at > now())
  order by started_at desc
  limit 1;

  if v_existing is not null then
    return v_existing;
  end if;

  -- Expirer les éventuelles tentatives dépassées
  update public.assessment_attempts
  set status = 'expired'
  where user_id = v_uid
    and assessment_id = p_assessment_id
    and status = 'in_progress'
    and expires_at is not null
    and expires_at <= now();

  select coalesce(max(attempt_number), 0) + 1 into v_next_num
  from public.assessment_attempts
  where user_id = v_uid and assessment_id = p_assessment_id;

  -- Questions déjà vues lors de la tentative précédente (pour prioriser les inédites)
  select coalesce(array_agg(distinct qv.question_id), '{}')
    into v_seen_qids
  from public.assessment_attempts att
  join lateral unnest(att.question_version_ids) as vid on true
  join public.question_versions qv on qv.id = vid
  where att.user_id = v_uid
    and att.assessment_id = p_assessment_id
    and att.attempt_number = v_next_num - 1;

  -- Sélection équilibrée : priorité aux questions non vues, puis ordre aléatoire
  select coalesce(array_agg(qv_id), '{}') into v_selected_vids
  from (
    select qv.id as qv_id
    from public.assessment_questions aq
    join public.questions q on q.id = aq.question_id and q.status = 'published'
    join public.question_versions qv on qv.question_id = q.id and qv.version = q.current_version
    where aq.assessment_id = p_assessment_id
    order by
      case when q.id = any(v_seen_qids) then 1 else 0 end asc,
      random()
    limit v_assess.question_count
  ) picked;

  if coalesce(array_length(v_selected_vids, 1), 0) = 0 then
    raise exception 'no published questions available' using errcode = 'P0002';
  end if;

  insert into public.assessment_attempts (
    user_id, assessment_id, attempt_number, status, question_version_ids, expires_at
  ) values (
    v_uid,
    p_assessment_id,
    v_next_num,
    'in_progress',
    v_selected_vids,
    case when v_assess.time_limit_minutes is not null
      then now() + make_interval(mins => v_assess.time_limit_minutes)
      else null
    end
  )
  returning id into v_attempt_id;

  return v_attempt_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Soumettre et corriger une tentative (transactionnel, anti double-soumission)
-- ---------------------------------------------------------------------------
create or replace function public.submit_assessment_attempt(
  p_attempt_id uuid,
  p_answers jsonb
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_att public.assessment_attempts%rowtype;
  v_assess public.assessments%rowtype;
  v_vid uuid;
  v_q public.questions%rowtype;
  v_key public.question_answer_keys%rowtype;
  v_sub jsonb;
  v_ok boolean;
  v_raw numeric := 0;
  v_max numeric := 0;
  v_ratio numeric := 0;
  v_passed boolean := false;
  v_remediation jsonb := '[]'::jsonb;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  -- Verrou exclusif sur la tentative (empêche toute double soumission concurrente)
  select * into v_att from public.assessment_attempts
  where id = p_attempt_id
  for update;

  if not found or v_att.user_id <> v_uid then
    insert into public.security_events (user_id, event_type, metadata)
    values (v_uid, 'assessment.unauthorized_submit', jsonb_build_object('attempt_id', p_attempt_id));
    raise exception 'forbidden' using errcode = '42501';
  end if;

  if v_att.status <> 'in_progress' then
    insert into public.security_events (user_id, event_type, metadata)
    values (v_uid, 'assessment.duplicate_submit', jsonb_build_object('attempt_id', p_attempt_id, 'status', v_att.status));
    raise exception 'attempt already submitted or expired' using errcode = '22023';
  end if;

  select * into v_assess from public.assessments where id = v_att.assessment_id;

  if v_att.expires_at is not null and now() > v_att.expires_at + interval '30 seconds' then
    update public.assessment_attempts set status = 'expired' where id = p_attempt_id;
    insert into public.security_events (user_id, event_type, metadata)
    values (v_uid, 'assessment.expired_submit', jsonb_build_object('attempt_id', p_attempt_id));
    raise exception 'attempt expired' using errcode = '22023';
  end if;

  foreach v_vid in array v_att.question_version_ids loop
    select q.* into v_q
    from public.question_versions qv
    join public.questions q on q.id = qv.question_id
    where qv.id = v_vid;

    select * into v_key from public.question_answer_keys where question_version_id = v_vid;

    v_sub := coalesce(p_answers -> v_vid::text, 'null'::jsonb);
    v_ok := public.grade_question_answer(v_q.question_type, v_sub, v_key.correct_answer, v_key.tolerance);

    v_max := v_max + v_q.points;
    if v_ok then
      v_raw := v_raw + v_q.points;
    end if;

    insert into public.assessment_answers (
      attempt_id, question_version_id, submitted_answer, reference_answer,
      is_correct, points_awarded, points_max, explanation, objective_code, segment_id
    ) values (
      p_attempt_id, v_vid, v_sub, v_key.correct_answer,
      v_ok, case when v_ok then v_q.points else 0 end, v_q.points,
      v_key.explanation, v_q.objective_code, v_q.segment_id
    );
  end loop;

  if v_max > 0 then
    v_ratio := round(v_raw / v_max, 4);
  end if;
  v_passed := v_ratio >= v_assess.pass_threshold;

  -- Construction du plan de remédiation si échec (objectifs échoués + segments recommandés)
  if not v_passed then
    select coalesce(jsonb_agg(item), '[]'::jsonb) into v_remediation
    from (
      select jsonb_build_object(
        'objective_code', aa.objective_code,
        'segment_code', s.code,
        'segment_title', s.title,
        'failed_count', count(*)
      ) as item
      from public.assessment_answers aa
      left join public.segments s on s.id = aa.segment_id
      where aa.attempt_id = p_attempt_id and aa.is_correct = false
      group by aa.objective_code, s.code, s.title
    ) rem;
  end if;

  update public.assessment_attempts
  set status = 'submitted',
      submitted_at = now(),
      score_raw = v_raw,
      score_max = v_max,
      score_ratio = v_ratio,
      passed = v_passed,
      remediation_plan = v_remediation
  where id = p_attempt_id;

  -- Si évaluation de segment réussie -> marquer le segment comme 'mastered'
  if v_passed and v_assess.scope = 'segment' and v_assess.segment_id is not null then
    insert into public.learner_progress (user_id, segment_id, status, completed_at, last_accessed_at)
    values (v_uid, v_assess.segment_id, 'mastered', now(), now())
    on conflict (user_id, segment_id) do update
      set status = 'mastered', completed_at = now(), last_accessed_at = now();
  end if;

  return jsonb_build_object(
    'attempt_id', p_attempt_id,
    'score_raw', v_raw,
    'score_max', v_max,
    'score_ratio', v_ratio,
    'passed', v_passed,
    'remediation_plan', v_remediation
  );
end;
$$;

revoke execute on function public.start_assessment_attempt(uuid) from public, anon;
revoke execute on function public.submit_assessment_attempt(uuid, jsonb) from public, anon;
revoke execute on function public.grade_question_answer(public.question_type, jsonb, jsonb, numeric) from public, anon, authenticated;
grant execute on function public.start_assessment_attempt(uuid) to authenticated;
grant execute on function public.submit_assessment_attempt(uuid, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.question_banks enable row level security;
alter table public.questions enable row level security;
alter table public.question_versions enable row level security;
alter table public.question_answer_keys enable row level security;
alter table public.assessments enable row level security;
alter table public.assessment_questions enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.assessment_answers enable row level security;
alter table public.security_events enable row level security;

create policy "question_banks readable by authenticated" on public.question_banks
  for select to authenticated using (true);
create policy "question_banks admin write" on public.question_banks
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "questions published or admin" on public.questions
  for select to authenticated using (status = 'published' or public.is_admin());
create policy "questions admin write" on public.questions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "question_versions readable" on public.question_versions
  for select to authenticated using (true);
create policy "question_versions admin write" on public.question_versions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- CRITIQUE : question_answer_keys UNIQUEMENT accessible aux admins (et fonctions security definer)
create policy "question_answer_keys admin only" on public.question_answer_keys
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "assessments published or admin" on public.assessments
  for select to authenticated using (status = 'published' or public.is_admin());
create policy "assessments admin write" on public.assessments
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "assessment_questions readable" on public.assessment_questions
  for select to authenticated using (true);
create policy "assessment_questions admin write" on public.assessment_questions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Tentatives : lecture soi-même ou admin ; AUCUNE écriture directe par l'apprenant !
create policy "assessment_attempts self or admin read" on public.assessment_attempts
  for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());

create policy "assessment_answers self or admin read" on public.assessment_answers
  for select to authenticated using (
    exists (
      select 1 from public.assessment_attempts a
      where a.id = attempt_id and (a.user_id = (select auth.uid()) or public.is_admin())
    )
  );

create policy "security_events admin read" on public.security_events
  for select to authenticated using (public.is_admin());
