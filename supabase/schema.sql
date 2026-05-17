create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role text not null default 'member' check (role in ('member', 'admin')),
  weekly_goal integer not null default 4,
  favorite_case_slugs text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.scenarios (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  profession text not null,
  profession_slug text not null,
  title text not null,
  summary text not null,
  duration text not null,
  difficulty text not null,
  format text not null,
  track_key text not null,
  level integer not null default 1,
  primary_competency text not null,
  secondary_competencies text[] not null default '{}',
  estimated_depth text not null default 'orta' check (estimated_depth in ('kisa', 'orta', 'derin')),
  current_version_id uuid null,
  published_at timestamptz null,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.scenario_versions (
  id uuid primary key default gen_random_uuid(),
  scenario_id uuid not null references public.scenarios (id) on delete cascade,
  version_number integer not null,
  status text not null check (status in ('draft', 'ready', 'published', 'archived')),
  content_json jsonb not null default '{}'::jsonb,
  change_note text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (scenario_id, version_number)
);

do $$
begin
  if not exists (
    select 1
    from information_schema.table_constraints
    where constraint_name = 'scenarios_current_version_id_fkey'
      and table_name = 'scenarios'
  ) then
    alter table public.scenarios
      add constraint scenarios_current_version_id_fkey
      foreign key (current_version_id) references public.scenario_versions (id) on delete set null;
  end if;
end $$;

create table if not exists public.scenario_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  scenario_id uuid null references public.scenarios (id) on delete set null,
  scenario_version_id uuid null references public.scenario_versions (id) on delete set null,
  case_slug text not null,
  case_title text not null,
  profession text not null,
  percentage integer not null,
  total_score integer not null,
  max_score integer not null,
  summary_tone text not null,
  competency_scores jsonb not null default '[]'::jsonb,
  ai_feedback jsonb,
  completed_at timestamptz not null default now()
);

create table if not exists public.attempt_steps (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.scenario_attempts (id) on delete cascade,
  step_id text not null,
  step_type text not null check (step_type in ('choice', 'open')),
  selected_option_id text null,
  free_text text null,
  score_delta integer not null default 0,
  created_at timestamptz not null default now()
);

create or replace view public.published_scenarios
with (security_invoker = true) as
select
  s.id as scenario_id,
  s.current_version_id as scenario_version_id,
  sv.version_number,
  sv.change_note,
  s.published_at,
  s.slug,
  s.profession,
  s.profession_slug,
  s.title,
  s.summary,
  s.duration,
  s.difficulty,
  s.format,
  coalesce(sv.content_json->>'hedef', '') as hedef,
  coalesce(sv.content_json->>'surprise', '') as surprise,
  coalesce(
    array(select jsonb_array_elements_text(coalesce(sv.content_json->'kazanimlar', '[]'::jsonb))),
    '{}'::text[]
  ) as kazanimlar,
  coalesce(sv.content_json->>'briefing', '') as briefing,
  coalesce(
    array(select jsonb_array_elements_text(coalesce(sv.content_json->'ilkAdimlar', '[]'::jsonb))),
    '{}'::text[]
  ) as ilk_adimlar,
  coalesce(
    array(select jsonb_array_elements_text(coalesce(sv.content_json->'degerlendirmeBasliklari', '[]'::jsonb))),
    '{}'::text[]
  ) as degerlendirme_basliklari,
  coalesce(sv.content_json->'sessionSteps', '[]'::jsonb) as session_steps,
  coalesce(sv.content_json->>'finalCoaching', '') as final_coaching,
  coalesce(sv.content_json->>'trackKey', s.track_key) as track_key,
  coalesce((sv.content_json->>'level')::integer, s.level) as level,
  coalesce(sv.content_json->>'primaryCompetency', s.primary_competency) as primary_competency,
  coalesce(
    array(select jsonb_array_elements_text(coalesce(sv.content_json->'secondaryCompetencies', '[]'::jsonb))),
    s.secondary_competencies
  ) as secondary_competencies,
  coalesce((sv.content_json->>'estimatedDepth')::text, s.estimated_depth) as estimated_depth
from public.scenarios s
join public.scenario_versions sv on sv.id = s.current_version_id
where sv.status = 'published';

alter table public.profiles enable row level security;
alter table public.scenarios enable row level security;
alter table public.scenario_versions enable row level security;
alter table public.scenario_attempts enable row level security;
alter table public.attempt_steps enable row level security;

create policy "Users can view own profile"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

create policy "Users can update own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id);

create policy "Users can insert own profile"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

create policy "Authenticated users can view published scenarios"
on public.scenarios
for select
to authenticated
using (current_version_id is not null);

create policy "Authenticated users can view published scenario versions"
on public.scenario_versions
for select
to authenticated
using (status = 'published');

create policy "Users can view own attempts"
on public.scenario_attempts
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can insert own attempts"
on public.scenario_attempts
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can view own attempt steps"
on public.attempt_steps
for select
to authenticated
using (
  exists (
    select 1
    from public.scenario_attempts
    where scenario_attempts.id = attempt_steps.attempt_id
      and scenario_attempts.user_id = auth.uid()
  )
);

create policy "Users can insert own attempt steps"
on public.attempt_steps
for insert
to authenticated
with check (
  exists (
    select 1
    from public.scenario_attempts
    where scenario_attempts.id = attempt_steps.attempt_id
      and scenario_attempts.user_id = auth.uid()
  )
);

create policy "Admin users can view all scenarios"
on public.scenarios
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
);

create policy "Admin users can insert scenarios"
on public.scenarios
for insert
to authenticated
with check (
  exists (
    select 1
    from public.profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
);

create policy "Admin users can update scenarios"
on public.scenarios
for update
to authenticated
using (
  exists (
    select 1
    from public.profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
)
with check (
  exists (
    select 1
    from public.profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
);

create policy "Admin users can delete scenarios"
on public.scenarios
for delete
to authenticated
using (
  exists (
    select 1
    from public.profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
);

create policy "Admin users can view all scenario versions"
on public.scenario_versions
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
);

create policy "Admin users can insert scenario versions"
on public.scenario_versions
for insert
to authenticated
with check (
  exists (
    select 1
    from public.profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
);

create policy "Admin users can update scenario versions"
on public.scenario_versions
for update
to authenticated
using (
  exists (
    select 1
    from public.profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
)
with check (
  exists (
    select 1
    from public.profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
);

create policy "Admin users can delete scenario versions"
on public.scenario_versions
for delete
to authenticated
using (
  exists (
    select 1
    from public.profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
);
