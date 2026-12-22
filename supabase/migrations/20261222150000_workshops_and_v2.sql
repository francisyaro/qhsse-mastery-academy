-- V2.0 — Ateliers professionnels numériques persistants (V2.3) + support certificats N2/N3.

create table public.professional_workshops (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  workshop_type text not null check (workshop_type in (
    'risk_matrix',
    'cause_tree',
    'inspection_report',
    'action_plan',
    'qhsse_dashboard',
    'non_conformity',
    'internal_audit',
    'workstation_analysis',
    'capstone_n3'
  )),
  title text not null check (char_length(trim(title)) between 3 and 160),
  payload jsonb not null default '{}'::jsonb,
  summary_metrics jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index professional_workshops_user_idx
  on public.professional_workshops (user_id, updated_at desc);

create trigger professional_workshops_updated_at before update on public.professional_workshops
  for each row execute function public.set_updated_at();

alter table public.professional_workshops enable row level security;

create policy "professional_workshops self all" on public.professional_workshops
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
