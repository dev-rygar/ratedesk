-- ============================================================
-- RateDesk — Initial schema, RLS policies, and triggers
-- ============================================================

-- ── Tables ──────────────────────────────────────────────────

create table profiles (
  id          uuid references auth.users primary key,
  full_name   text,
  role        text default 'viewer' check (role in ('admin','operator','viewer')),
  created_at  timestamptz default now()
);

create table properties (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid references profiles(id),
  name        text not null,
  location    text,
  type        text check (type in ('beach','city','mountain','luxury','rural')),
  rate        numeric(10,2) not null,
  occupancy   integer default 0 check (occupancy between 0 and 100),
  revenue_mtd numeric(12,2) default 0,
  status      text default 'active' check (status in ('active','needs-review','underpriced')),
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

create table audit_log (
  id           bigint generated always as identity primary key,
  actor_id     uuid,                -- nullable: graceful for system-level ops
  action       text not null,       -- 'insert' | 'update' | 'delete'
  table_name   text not null,
  record_id    uuid,
  old_data     jsonb,
  new_data     jsonb,
  created_at   timestamptz default now()
);

-- ── Row Level Security ───────────────────────────────────────

alter table profiles    enable row level security;
alter table properties  enable row level security;
alter table audit_log   enable row level security;

-- profiles: all authenticated users can read
create policy "profiles_read_all" on profiles
  for select using (auth.role() = 'authenticated');

-- profiles: users can update their own row
create policy "profiles_update_own" on profiles
  for update using (id = auth.uid());

-- profiles: admins can update any row (for role management)
create policy "profiles_admin_update" on profiles
  for update using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- properties: all authenticated users can read
create policy "properties_read_all" on properties
  for select using (auth.role() = 'authenticated');

-- properties: operators and admins can insert their own rows
create policy "properties_insert" on properties
  for insert with check (
    owner_id = auth.uid()
    and exists (
      select 1 from profiles where id = auth.uid() and role in ('operator','admin')
    )
  );

-- properties: operators update own; admins update any
create policy "properties_update" on properties
  for update using (
    owner_id = auth.uid()
    or exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- properties: operators delete own; admins delete any
create policy "properties_delete" on properties
  for delete using (
    owner_id = auth.uid()
    or exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- audit_log: admin read-only
create policy "audit_log_admin_read" on audit_log
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- ── Triggers ────────────────────────────────────────────────

-- Auto-audit: fires on every properties INSERT/UPDATE/DELETE
-- auth.uid() is unavailable in PL/pgSQL trigger bodies; actor is read
-- from the JWT claim via current_setting, which returns null gracefully
-- when called outside an HTTP context (e.g. during migrations).
create or replace function log_audit()
returns trigger language plpgsql security definer as $$
declare
  _actor_id uuid;
begin
  _actor_id := (
    current_setting('request.jwt.claims', true)::jsonb ->> 'sub'
  )::uuid;

  insert into audit_log (actor_id, action, table_name, record_id, old_data, new_data)
  values (
    _actor_id,
    lower(TG_OP),
    TG_TABLE_NAME,
    coalesce(NEW.id, OLD.id),
    case when TG_OP != 'INSERT' then to_jsonb(OLD) end,
    case when TG_OP != 'DELETE' then to_jsonb(NEW) end
  );
  return coalesce(NEW, OLD);
end;
$$;

create trigger properties_audit
after insert or update or delete on properties
for each row execute function log_audit();

-- First-user auto-admin: first signup becomes admin, all others get viewer
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
declare
  _role text;
begin
  select case when count(*) = 0 then 'admin' else 'viewer' end
  into _role
  from profiles;

  insert into profiles (id, full_name, role)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    _role
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function handle_new_user();
