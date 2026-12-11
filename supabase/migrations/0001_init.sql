-- FLOWSAFE v2 Initial Schema (PostgreSQL / Supabase)
-- Menegakkan Black Box append-only di level database.

create extension if not exists pgcrypto;

create table if not exists stations (
  id text primary key,
  code text not null,
  name text not null,
  river_order integer not null,
  x double precision not null,
  y double precision not null,
  section text,
  active boolean not null default true
);

create table if not exists settlements (
  id text primary key,
  name text not null,
  population integer not null default 0,
  polygon jsonb not null,
  centroid jsonb
);

create table if not exists sirens (
  id text primary key,
  name text not null,
  settlement_id text not null references settlements(id),
  x double precision not null,
  y double precision not null,
  radius double precision not null default 140
);

create table if not exists posts (
  id text primary key,
  name text not null,
  x double precision not null,
  y double precision not null,
  capacity integer not null default 0,
  node_id text
);

create table if not exists road_nodes (
  id text primary key,
  x double precision not null,
  y double precision not null
);

create table if not exists road_edges (
  id text primary key,
  from_node text not null references road_nodes(id),
  to_node text not null references road_nodes(id),
  kind text not null default 'local',
  path jsonb,
  length double precision not null default 0
);

create table if not exists flood_zones (
  id text primary key,
  name text not null,
  station_ids text[] not null default '{}',
  lowland double precision not null default 1.0,
  reach jsonb not null default '[30, 60, 100]'::jsonb
);

create table if not exists readings (
  id bigserial primary key,
  ts timestamptz not null default now(),
  station_id text not null references stations(id),
  level double precision not null,
  rain double precision not null,
  rise double precision not null
);

create index if not exists idx_readings_station_ts on readings (station_id, ts desc);
create index if not exists idx_readings_ts on readings (ts);

create table if not exists alerts (
  id text primary key,
  ts timestamptz not null default now(),
  level text not null,
  from_level text,
  location text not null,
  description text,
  action text,
  source text not null default 'SIMULATION'
);

create table if not exists blackbox_logs (
  seq bigserial unique not null,
  id uuid primary key default gen_random_uuid(),
  ts timestamptz not null default now(),
  category text not null,
  code text,
  station_id text,
  entity_id text,
  title text not null,
  detail text,
  source text not null default 'SIMULATION'
);

create table if not exists app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists citizen_reports (
  id text primary key,
  ts timestamptz not null default now(),
  reporter text not null,
  settlement_id text references settlements(id),
  category text not null,
  description text not null,
  status text not null default 'QUEUED',
  source text not null default 'SIMULATION'
);

-- ============================================================
-- APPEND-ONLY TRIGGER UNTUK BLACK BOX
-- ============================================================
create or replace function blackbox_block_mutation() returns trigger
language plpgsql as $$
begin
  raise exception 'blackbox_logs bersifat append-only';
end
$$;

drop trigger if exists blackbox_no_update_delete on blackbox_logs;
create trigger blackbox_no_update_delete
  before update or delete on blackbox_logs
  for each row execute function blackbox_block_mutation();

drop trigger if exists blackbox_no_truncate on blackbox_logs;
create trigger blackbox_no_truncate
  before truncate on blackbox_logs
  for each statement execute function blackbox_block_mutation();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
alter table stations enable row level security;
alter table settlements enable row level security;
alter table sirens enable row level security;
alter table posts enable row level security;
alter table road_nodes enable row level security;
alter table road_edges enable row level security;
alter table flood_zones enable row level security;
alter table readings enable row level security;
alter table alerts enable row level security;
alter table blackbox_logs enable row level security;
alter table app_settings enable row level security;
alter table citizen_reports enable row level security;

-- Master data: SELECT saja
create policy "stations_select" on stations for select using (true);
create policy "settlements_select" on settlements for select using (true);
create policy "sirens_select" on sirens for select using (true);
create policy "posts_select" on posts for select using (true);
create policy "road_nodes_select" on road_nodes for select using (true);
create policy "road_edges_select" on road_edges for select using (true);
create policy "flood_zones_select" on flood_zones for select using (true);

-- Data operasional: SELECT dan INSERT saja
create policy "readings_select" on readings for select using (true);
create policy "readings_insert" on readings for insert with check (true);
create policy "alerts_select" on alerts for select using (true);
create policy "alerts_insert" on alerts for insert with check (true);
create policy "blackbox_select" on blackbox_logs for select using (true);
create policy "blackbox_insert" on blackbox_logs for insert with check (true);

-- Pengaturan & laporan warga
create policy "app_settings_select" on app_settings for select using (true);
create policy "app_settings_insert" on app_settings for insert with check (true);
create policy "app_settings_update" on app_settings for update using (true);
create policy "citizen_reports_select" on citizen_reports for select using (true);
create policy "citizen_reports_insert" on citizen_reports for insert with check (true);
create policy "citizen_reports_update" on citizen_reports for update using (true);
