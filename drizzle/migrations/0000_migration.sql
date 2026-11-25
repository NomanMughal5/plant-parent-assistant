create table public.plants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  nickname text not null,
  common_name text,
  scientific_name text,
  photo_url text,
  acquired_on date,
  location text,
  environment text not null default 'indoor',
  pot_size text,
  soil_type text,
  drainage boolean default true,
  sunlight text,
  last_watered date,
  health text not null default 'unassessed',
  notes text,
  flowering boolean default false,
  archived boolean not null default false,
  care jsonb,
  created_at timestamptz not null default now()
);
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  plant_id uuid references public.plants(id) on delete cascade,
  title text not null,
  type text not null default 'custom',
  priority text not null default 'normal',
  due_date date not null default current_date,
  recurrence_days int,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  plant_id uuid references public.plants(id) on delete cascade,
  type text not null,
  note text,
  created_at timestamptz not null default now()
);
create table public.scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  plant_id uuid references public.plants(id) on delete set null,
  mode text not null,
  image_url text,
  result jsonb not null,
  created_at timestamptz not null default now()
);
create table public.health_issues (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  plant_id uuid references public.plants(id) on delete cascade,
  title text not null,
  status text not null default 'active',
  treatment text,
  notes text,
  recheck_on date,
  created_at timestamptz not null default now()
);
create table public.growth_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  plant_id uuid not null references public.plants(id) on delete cascade,
  recorded_on date not null default current_date,
  height_cm numeric,
  leaf_count int,
  flower_count int,
  photo_url text,
  note text,
  created_at timestamptz not null default now()
);
create table public.settings (
  user_id uuid primary key default auth.uid(),
  city text,
  latitude numeric,
  longitude numeric,
  temp_unit text not null default 'C',
  length_unit text not null default 'cm',
  locations text[] not null default array['Living room','Bedroom','Balcony','Garden']
);
do $$ declare t text; begin
  foreach t in array array['plants','tasks','activities','scans','health_issues','growth_entries','settings'] loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "own rows" on public.%I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop; end $$;