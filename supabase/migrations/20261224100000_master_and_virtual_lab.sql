-- V3.0 — Laboratoire virtuel QHSSE (simulations sur scénarios structurés),
-- QHSSE Virtual Company et Projets de recherche appliquée.

create table public.simulations (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  category text not null check (category in ('inspection', 'hygiene_lab', 'audit', 'crisis', 'virtual_company')),
  title text not null,
  role_level text not null default 'Technicien QHSSE',
  difficulty smallint not null default 2 check (difficulty between 1 and 3),
  description text not null,
  briefing_data jsonb not null default '{}'::jsonb,
  status public.content_status not null default 'published',
  created_at timestamptz not null default now()
);

create table public.simulation_scenarios (
  id uuid primary key default gen_random_uuid(),
  simulation_id uuid not null references public.simulations (id) on delete cascade,
  step_order integer not null check (step_order >= 1),
  prompt text not null,
  data_sheet jsonb not null default '{}'::jsonb,
  options jsonb not null default '[]'::jsonb,
  unique (simulation_id, step_order)
);

-- Clés de décision isolées (inaccessibles aux apprenants avant soumission)
create table public.simulation_answer_keys (
  scenario_id uuid primary key references public.simulation_scenarios (id) on delete cascade,
  best_option_id text not null,
  rationale text not null
);

create table public.simulation_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  simulation_id uuid not null references public.simulations (id) on delete cascade,
  score_ratio numeric(5, 4) not null check (score_ratio between 0 and 1),
  passed boolean not null,
  decisions jsonb not null default '{}'::jsonb,
  feedback jsonb not null default '[]'::jsonb,
  completed_at timestamptz not null default now()
);
create index simulation_attempts_user_idx on public.simulation_attempts (user_id, completed_at desc);

create table public.professional_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  project_type text not null check (project_type in ('applied_research', 'virtual_company_mission')),
  title text not null check (char_length(trim(title)) between 3 and 180),
  problem_statement text not null default '',
  objectives text not null default '',
  methodology text not null default '',
  simulated_data_notes text not null default '',
  analysis_and_results text not null default '',
  conclusions text not null default '',
  status text not null default 'draft' check (status in ('draft', 'submitted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index professional_projects_user_idx on public.professional_projects (user_id, updated_at desc);

create trigger professional_projects_updated_at before update on public.professional_projects
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Soumission et évaluation côté serveur d'une simulation
-- ---------------------------------------------------------------------------
create or replace function public.submit_simulation_attempt(
  p_simulation_id uuid,
  p_decisions jsonb
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_sc record;
  v_total integer := 0;
  v_correct integer := 0;
  v_chosen text;
  v_ok boolean;
  v_feedback jsonb := '[]'::jsonb;
  v_ratio numeric := 0;
  v_passed boolean := false;
  v_attempt_id uuid;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  if not exists (select 1 from public.simulations where id = p_simulation_id and status = 'published') then
    raise exception 'simulation not found' using errcode = 'P0002';
  end if;

  for v_sc in
    select s.id, s.step_order, s.prompt, k.best_option_id, k.rationale
    from public.simulation_scenarios s
    join public.simulation_answer_keys k on k.scenario_id = s.id
    where s.simulation_id = p_simulation_id
    order by s.step_order asc
  loop
    v_total := v_total + 1;
    v_chosen := coalesce(p_decisions ->> v_sc.id::text, '');
    v_ok := lower(trim(v_chosen)) = lower(trim(v_sc.best_option_id));
    if v_ok then v_correct := v_correct + 1; end if;

    v_feedback := v_feedback || jsonb_build_array(
      jsonb_build_object(
        'step_order', v_sc.step_order,
        'prompt', v_sc.prompt,
        'chosen', v_chosen,
        'best_option_id', v_sc.best_option_id,
        'is_correct', v_ok,
        'rationale', v_sc.rationale
      )
    );
  end loop;

  if v_total > 0 then
    v_ratio := round(v_correct::numeric / v_total::numeric, 4);
  end if;
  v_passed := v_ratio >= 0.75;

  insert into public.simulation_attempts (
    user_id, simulation_id, score_ratio, passed, decisions, feedback
  ) values (
    v_uid, p_simulation_id, v_ratio, v_passed, coalesce(p_decisions, '{}'::jsonb), v_feedback
  )
  returning id into v_attempt_id;

  return jsonb_build_object(
    'attempt_id', v_attempt_id,
    'score_ratio', v_ratio,
    'passed', v_passed,
    'feedback', v_feedback
  );
end;
$$;

revoke execute on function public.submit_simulation_attempt(uuid, jsonb) from public, anon;
grant execute on function public.submit_simulation_attempt(uuid, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.simulations enable row level security;
alter table public.simulation_scenarios enable row level security;
alter table public.simulation_answer_keys enable row level security;
alter table public.simulation_attempts enable row level security;
alter table public.professional_projects enable row level security;

create policy "simulations published readable" on public.simulations
  for select to authenticated using (status = 'published' or public.is_admin());
create policy "simulations admin write" on public.simulations
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "simulation_scenarios readable" on public.simulation_scenarios
  for select to authenticated using (true);
create policy "simulation_scenarios admin write" on public.simulation_scenarios
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "simulation_answer_keys admin only" on public.simulation_answer_keys
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "simulation_attempts self or admin read" on public.simulation_attempts
  for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());

create policy "professional_projects self all" on public.professional_projects
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
