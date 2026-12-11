-- FLOWSAFE v2 Migration 0002: Tabel profiles, Role-Based Access, & Pengetatan RLS

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'warga' check (role in ('admin', 'petugas', 'warga')),
  phone text,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

-- Helper untuk mengecek role admin tanpa rekursi RLS tak terbatas
create or replace function is_admin(uid uuid) returns boolean
language sql security definer stable as $$
  select exists (
    select 1 from profiles where id = uid and role = 'admin'
  );
$$;

-- Pengguna dapat membaca profilnya sendiri; Admin dapat membaca seluruh profil
drop policy if exists "profiles_select_own_or_admin" on profiles;
create policy "profiles_select_own_or_admin"
  on profiles for select
  to authenticated
  using (auth.uid() = id or is_admin(auth.uid()));

-- Hanya Admin yang dapat menambah atau mengubah profil/role
drop policy if exists "profiles_insert_admin" on profiles;
create policy "profiles_insert_admin"
  on profiles for insert
  to authenticated
  with check (is_admin(auth.uid()));

drop policy if exists "profiles_update_admin" on profiles;
create policy "profiles_update_admin"
  on profiles for update
  to authenticated
  using (is_admin(auth.uid()))
  with check (is_admin(auth.uid()));

-- Pengetatan RLS tabel operasional untuk authenticated users
drop policy if exists "readings_insert" on readings;
create policy "readings_insert"
  on readings for insert
  to authenticated
  with check (true);

drop policy if exists "alerts_insert" on alerts;
create policy "alerts_insert"
  on alerts for insert
  to authenticated
  with check (true);

drop policy if exists "blackbox_insert" on blackbox_logs;
create policy "blackbox_insert"
  on blackbox_logs for insert
  to authenticated
  with check (true);

drop policy if exists "app_settings_insert" on app_settings;
create policy "app_settings_insert"
  on app_settings for insert
  to authenticated
  with check (true);

drop policy if exists "app_settings_update" on app_settings;
create policy "app_settings_update"
  on app_settings for update
  to authenticated
  using (true);

drop policy if exists "citizen_reports_insert" on citizen_reports;
create policy "citizen_reports_insert"
  on citizen_reports for insert
  to authenticated
  with check (true);

drop policy if exists "citizen_reports_update" on citizen_reports;
create policy "citizen_reports_update"
  on citizen_reports for update
  to authenticated
  using (true);
