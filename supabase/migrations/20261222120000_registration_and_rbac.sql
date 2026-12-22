-- India Australs 2027: registration, members and role-based access.
--
-- The website is static, so the browser talks to this database directly. That
-- makes this file the security boundary, not the pages:
--   * row-level security decides which rows a person can read;
--   * nobody has INSERT, UPDATE or DELETE on any table. Every change goes
--     through a function below, which checks a permission and writes the audit log.
-- Access is checked against permissions, never role names. To change what a role
-- can do, change role_permissions.

create schema if not exists private;
revoke all on schema private from public;

-- ───────────────────────────── Tables ─────────────────────────────

create table public.settings (
  id boolean primary key default true check (id),
  registration_open boolean not null default false
);
insert into public.settings default values;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table public.roles (
  key text primary key,
  label text not null,
  description text not null,
  sort smallint not null
);

create table public.permissions (
  key text primary key,
  description text not null
);

create table public.role_permissions (
  role text not null references public.roles (key) on delete cascade,
  permission text not null references public.permissions (key) on delete cascade,
  primary key (role, permission)
);

create table public.user_roles (
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null references public.roles (key),
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

-- Roles given to an address that has not logged in yet. They turn into
-- user_roles the first time its owner proves the address with a code.
create table public.role_invites (
  email text not null check (email = lower(btrim(email))),
  role text not null references public.roles (key),
  created_at timestamptz not null default now(),
  primary key (email, role)
);

create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  -- The human-readable reference, shown as IA27-001.
  number integer generated always as identity unique,
  owner_id uuid not null unique references public.profiles (id) on delete restrict,
  status text not null default 'draft'
    check (status in ('draft', 'submitted', 'changes_requested', 'confirmed', 'rejected')),
  institution text not null default '' check (length(institution) <= 200),
  country text not null default '' check (length(country) <= 100),
  contact_name text not null default '' check (length(contact_name) <= 200),
  contact_email text not null,
  contact_phone text not null default '' check (length(contact_phone) <= 40),
  -- What the organisers told the representative. Internal remarks go in registration_notes.
  review_message text not null default '' check (length(review_message) <= 2000),
  submitted_at timestamptz,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.teams (
  id uuid primary key,
  registration_id uuid not null references public.registrations (id) on delete cascade,
  position smallint not null,
  name text not null default '' check (length(name) <= 120),
  unique (id, registration_id)
);
create index on public.teams (registration_id);

create table public.participants (
  id uuid primary key,
  registration_id uuid not null references public.registrations (id) on delete cascade,
  kind text not null check (kind in ('speaker', 'judge')),
  team_id uuid,
  position smallint not null,
  name text not null default '' check (length(name) <= 200),
  email text not null default '' check (length(email) <= 254),
  check ((kind = 'speaker') = (team_id is not null)),
  foreign key (team_id, registration_id) references public.teams (id, registration_id) on delete cascade
);
create index on public.participants (registration_id);
create index on public.participants (team_id);

create table public.payments (
  registration_id uuid primary key references public.registrations (id) on delete cascade,
  status text not null default 'unpaid' check (status in ('unpaid', 'received', 'verified')),
  amount numeric(12, 2) check (amount > 0),
  currency text check (currency ~ '^[A-Z]{3}$'),
  reference text not null default '' check (length(reference) <= 200),
  updated_at timestamptz not null default now()
);

create table public.registration_notes (
  id bigint generated always as identity primary key,
  registration_id uuid not null references public.registrations (id) on delete cascade,
  author_email text not null,
  body text not null check (length(btrim(body)) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index on public.registration_notes (registration_id);

create table public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor_id uuid,
  actor_email text not null,
  action text not null,
  object_type text not null,
  object_id text not null,
  detail jsonb not null default '{}'
);

-- ─────────────────────── Roles and permissions ───────────────────────

insert into public.roles (key, label, description, sort) values
  ('super_admin',   'Super Admin',        'Everything, including who has which role',             1),
  ('org_comm',      'Org Comm',           'Reviews registrations and payments, opens and closes registration', 2),
  ('finance',       'Finance',            'Records and verifies payments; does not see team lists', 3),
  ('tab',           'Tab Team',           'Reads registrations, teams and judges; no payments',   4),
  ('equity',        'Equity Committee',   'No access yet: the equity module is not built',        5),
  ('language',      'Language Committee', 'No access yet: the language module is not built',      6),
  ('ia_sa',         'IA/SA Committee',    'No access yet: the IA/SA module is not built',         7),
  ('content_admin', 'Content Admin',      'No access yet: the content module is not built',       8);

insert into public.permissions (key, description) values
  ('registrations.read',   'See every submitted registration'),
  ('participants.read',    'See the teams, speakers and judges in a registration'),
  ('registrations.review', 'Confirm, reject or send back a registration, and keep internal notes'),
  ('payments.read',        'See payment records'),
  ('payments.write',       'Record and verify payments'),
  ('settings.manage',      'Open and close registration'),
  ('members.read',         'See who has which role'),
  ('roles.manage',         'Give and take away roles'),
  ('audit.read',           'Read the audit log');

insert into public.role_permissions (role, permission)
  select 'super_admin', key from public.permissions;
insert into public.role_permissions (role, permission) values
  ('org_comm', 'registrations.read'),
  ('org_comm', 'participants.read'),
  ('org_comm', 'registrations.review'),
  ('org_comm', 'payments.read'),
  ('org_comm', 'payments.write'),
  ('org_comm', 'settings.manage'),
  ('org_comm', 'members.read'),
  ('finance',  'registrations.read'),
  ('finance',  'payments.read'),
  ('finance',  'payments.write'),
  ('tab',      'registrations.read'),
  ('tab',      'participants.read');

-- ───────────────────────── Who is asking? ─────────────────────────

-- The logged-in person, or null. A session only counts if it was started with an
-- emailed code (not a password) within the last 12 hours and has not been logged
-- out. Everything below uses this instead of auth.uid().
create function private.uid() returns uuid
language sql stable security definer set search_path = '' as $$
  select s.user_id
  from auth.sessions s
  where s.id = nullif(auth.jwt() ->> 'session_id', '')::uuid
    and s.user_id = auth.uid()
    and s.created_at > now() - interval '12 hours'
    and auth.jwt() -> 'amr' @> '[{"method": "otp"}]'
$$;

create function private.has_permission(p_permission text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.role_permissions rp on rp.role = ur.role
    where ur.user_id = (select private.uid()) and rp.permission = p_permission
  )
$$;

create function private.owns_registration(p_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.registrations
    where id = p_id and owner_id = (select private.uid())
  )
$$;

create function private.require_user() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare v uuid := private.uid();
begin
  if v is null then
    raise exception 'Your session has ended. Log in again.' using errcode = '28000';
  end if;
  return v;
end $$;

create function private.require_permission(p_permission text) returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare v uuid := private.require_user();
begin
  if not private.has_permission(p_permission) then
    raise exception 'You do not have permission to do that.' using errcode = '42501';
  end if;
  return v;
end $$;

create function private.log(p_action text, p_type text, p_id text, p_detail jsonb default '{}')
returns void language sql security definer set search_path = '' as $$
  insert into public.audit_log (actor_id, actor_email, action, object_type, object_id, detail)
  values (
    private.uid(),
    coalesce((select email from public.profiles where id = private.uid()), 'database'),
    p_action, p_type, p_id, p_detail
  )
$$;

-- ─────────────────── Accounts, created by the first code ───────────────────

create function private.sync_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email is null or new.email_confirmed_at is null then
    return new;
  end if;
  insert into public.profiles (id, email) values (new.id, lower(new.email))
    on conflict (id) do update set email = excluded.email;
  with claimed as (
    delete from public.role_invites where email = lower(new.email) returning role
  )
  insert into public.user_roles (user_id, role) select new.id, role from claimed
    on conflict do nothing;
  return new;
end $$;

create trigger sync_profile
  after insert or update of email, email_confirmed_at on auth.users
  for each row execute function private.sync_profile();

-- ───────────────────────────── Members ─────────────────────────────

-- Also how the first Super Admin is made, from the SQL editor:
--   select private.assign_role('someone@example.com', 'super_admin');
create function private.assign_role(p_email text, p_role text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_email text := lower(btrim(p_email));
  v_user uuid;
begin
  if v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'That is not a valid email address.' using errcode = '22023';
  end if;
  if not exists (select 1 from public.roles where key = p_role) then
    raise exception 'There is no such role.' using errcode = '22023';
  end if;
  select id into v_user from public.profiles where email = v_email;
  if v_user is null then
    insert into public.role_invites (email, role) values (v_email, p_role) on conflict do nothing;
  else
    insert into public.user_roles (user_id, role) values (v_user, p_role) on conflict do nothing;
  end if;
  if found then
    perform private.log('role.granted', 'member', v_email, jsonb_build_object('role', p_role));
  end if;
end $$;

create function public.grant_role(p_email text, p_role text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_permission('roles.manage');
  perform private.assign_role(p_email, p_role);
end $$;

create function public.revoke_role(p_email text, p_role text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_email text := lower(btrim(p_email));
  v_removed integer;
  v_removed_invite integer;
begin
  perform private.require_permission('roles.manage');
  -- One at a time, so two admins cannot remove each other and leave nobody.
  lock table public.user_roles in share row exclusive mode;
  delete from public.user_roles ur using public.profiles p
    where p.id = ur.user_id and p.email = v_email and ur.role = p_role;
  get diagnostics v_removed = row_count;
  delete from public.role_invites where email = v_email and role = p_role;
  get diagnostics v_removed_invite = row_count;
  if not exists (select 1 from public.user_roles where role = 'super_admin') then
    raise exception 'This is the last Super Admin. Make someone else one first.' using errcode = '22023';
  end if;
  if v_removed + v_removed_invite > 0 then
    perform private.log('role.revoked', 'member', v_email, jsonb_build_object('role', p_role));
  end if;
end $$;

-- What the pages use to decide which screens to offer. Hiding a screen is a
-- courtesy; the policies and functions here are what enforce it.
create function public.my_access() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_uid uuid := private.require_user();
begin
  return jsonb_build_object(
    'email', (select email from public.profiles where id = v_uid),
    'permissions', coalesce((
      select jsonb_agg(distinct rp.permission)
      from public.user_roles ur join public.role_permissions rp on rp.role = ur.role
      where ur.user_id = v_uid), '[]')
  );
end $$;

-- ─────────────────────────── Registration ───────────────────────────

create function public.set_registration_open(p_open boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_permission('settings.manage');
  update public.settings set registration_open = p_open where registration_open is distinct from p_open;
  if found then
    perform private.log(case when p_open then 'registration.opened' else 'registration.closed' end, 'settings', 'registration');
  end if;
end $$;

-- Saves the caller's own registration, and with p_submit hands it to the organisers.
-- p: { institution, country, contact_name, contact_phone,
--      teams:  [{ id, name, speakers: [{ id, name, email }] }],
--      judges: [{ id, name, email }] }
-- The page makes the ids, so a team or person keeps theirs through every edit.
create function public.save_registration(p jsonb, p_submit boolean) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_reg public.registrations;
  v_open boolean := (select registration_open from public.settings);
  v_teams jsonb := coalesce(p -> 'teams', '[]');
  v_judges jsonb := coalesce(p -> 'judges', '[]');
  v_people jsonb;
  v_count integer;
begin
  if jsonb_array_length(v_teams) > 100 or jsonb_array_length(v_judges) > 200 then
    raise exception 'That is more teams or judges than the form can take. Write to us.' using errcode = '22023';
  end if;

  select * into v_reg from public.registrations where owner_id = v_uid for update;
  if v_reg.id is not null and v_reg.status not in ('draft', 'changes_requested') then
    raise exception 'This registration is with the organisers and cannot be edited.' using errcode = '22023';
  end if;
  -- Someone asked to correct theirs can still do so after registration closes.
  if not v_open and v_reg.status is distinct from 'changes_requested' then
    raise exception 'Registration is not open.' using errcode = '22023';
  end if;

  if v_reg.id is null then
    insert into public.registrations (owner_id, contact_email)
      select v_uid, email from public.profiles where id = v_uid
      returning * into v_reg;
    insert into public.payments (registration_id) values (v_reg.id);
  end if;

  update public.registrations set
    institution = btrim(coalesce(p ->> 'institution', '')),
    country = btrim(coalesce(p ->> 'country', '')),
    contact_name = btrim(coalesce(p ->> 'contact_name', '')),
    contact_phone = btrim(coalesce(p ->> 'contact_phone', '')),
    contact_email = (select email from public.profiles where id = v_uid),
    updated_at = now()
  where id = v_reg.id
  returning * into v_reg;

  -- Teams: drop the ones taken off the form, then add or update the rest. An id
  -- that belongs to another registration is not updated, and the count gives it away.
  delete from public.teams where registration_id = v_reg.id
    and id not in (select (t ->> 'id')::uuid from jsonb_array_elements(v_teams) t);
  insert into public.teams (id, registration_id, position, name)
    select (t ->> 'id')::uuid, v_reg.id, n, btrim(coalesce(t ->> 'name', ''))
    from jsonb_array_elements(v_teams) with ordinality x (t, n)
    on conflict (id) do update set position = excluded.position, name = excluded.name
      where teams.registration_id = excluded.registration_id;
  get diagnostics v_count = row_count;
  if v_count <> jsonb_array_length(v_teams) then
    raise exception 'The form is out of date. Reload the page.' using errcode = '22023';
  end if;

  select coalesce(jsonb_agg(x), '[]') into v_people from (
    select s ->> 'id' as id, 'speaker' as kind, t ->> 'id' as team_id, n as position,
           btrim(coalesce(s ->> 'name', '')) as name, lower(btrim(coalesce(s ->> 'email', ''))) as email
    from jsonb_array_elements(v_teams) t,
         jsonb_array_elements(coalesce(t -> 'speakers', '[]')) with ordinality y (s, n)
    union all
    select j ->> 'id', 'judge', null, n,
           btrim(coalesce(j ->> 'name', '')), lower(btrim(coalesce(j ->> 'email', '')))
    from jsonb_array_elements(v_judges) with ordinality z (j, n)
  ) x;
  if exists (
    select 1 from jsonb_array_elements(v_teams) t where jsonb_array_length(coalesce(t -> 'speakers', '[]')) > 3
  ) then
    raise exception 'A team has three speakers.' using errcode = '22023';
  end if;

  delete from public.participants where registration_id = v_reg.id
    and id not in (select (x ->> 'id')::uuid from jsonb_array_elements(v_people) x);
  insert into public.participants (id, registration_id, kind, team_id, position, name, email)
    select r.id, v_reg.id, r.kind, r.team_id, r.position, r.name, r.email
    from jsonb_to_recordset(v_people)
      as r (id uuid, kind text, team_id uuid, position smallint, name text, email text)
    on conflict (id) do update set kind = excluded.kind, team_id = excluded.team_id,
      position = excluded.position, name = excluded.name, email = excluded.email
      where participants.registration_id = excluded.registration_id;
  get diagnostics v_count = row_count;
  if v_count <> jsonb_array_length(v_people) then
    raise exception 'The form is out of date. Reload the page.' using errcode = '22023';
  end if;

  if p_submit then
    if v_reg.institution = '' or v_reg.country = '' or v_reg.contact_name = '' then
      raise exception 'Fill in your university, its country and your name.' using errcode = '22023';
    end if;
    if jsonb_array_length(v_teams) = 0 then
      raise exception 'Add at least one team.' using errcode = '22023';
    end if;
    if exists (select 1 from public.teams where registration_id = v_reg.id and name = '') then
      raise exception 'Give every team a name.' using errcode = '22023';
    end if;
    if exists (
      select 1 from public.teams t where t.registration_id = v_reg.id
        and (select count(*) from public.participants s where s.team_id = t.id and s.name <> '') <> 3
    ) then
      raise exception 'Every team needs three named speakers.' using errcode = '22023';
    end if;
    if exists (select 1 from public.participants where registration_id = v_reg.id and kind = 'judge' and name = '') then
      raise exception 'Name every judge, or take the empty ones off.' using errcode = '22023';
    end if;
    -- The N-1 rule: one judge for every team after the first.
    if jsonb_array_length(v_judges) < jsonb_array_length(v_teams) - 1 then
      raise exception 'You need one judge for every team after your first.' using errcode = '22023';
    end if;
    update public.registrations set status = 'submitted', submitted_at = now(), review_message = ''
      where id = v_reg.id;
    perform private.log('registration.submitted', 'registration', v_reg.id::text);
  end if;
  return v_reg.id;
end $$;

create function public.review_registration(p_id uuid, p_decision text, p_message text default '') returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_status text;
  v_message text := btrim(coalesce(p_message, ''));
begin
  perform private.require_permission('registrations.review');
  select status into v_status from public.registrations where id = p_id for update;
  if v_status is null or v_status = 'draft' then
    raise exception 'There is no such registration.' using errcode = '22023';
  end if;
  if not (
    (v_status = 'submitted' and p_decision in ('confirmed', 'changes_requested', 'rejected'))
    or (v_status in ('confirmed', 'rejected') and p_decision = 'changes_requested')
  ) then
    raise exception 'A registration that is "%" cannot become "%".', v_status, p_decision using errcode = '22023';
  end if;
  if p_decision = 'confirmed' and not exists (
    select 1 from public.payments where registration_id = p_id and status = 'verified' for share
  ) then
    raise exception 'Verify the payment before confirming.' using errcode = '22023';
  end if;
  if p_decision <> 'confirmed' and v_message = '' then
    raise exception 'Write a message telling the university why.' using errcode = '22023';
  end if;
  update public.registrations
    set status = p_decision, review_message = v_message, decided_at = now(), updated_at = now()
    where id = p_id;
  perform private.log('registration.' || p_decision, 'registration', p_id::text,
    jsonb_build_object('from', v_status, 'message', v_message));
end $$;

create function public.record_payment(
  p_id uuid, p_status text, p_amount numeric, p_currency text, p_reference text
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_status text;
  v_old public.payments;
  v_new public.payments;
begin
  perform private.require_permission('payments.write');
  select status into v_status from public.registrations where id = p_id for update;
  if v_status is null or v_status = 'draft' then
    raise exception 'There is no such registration.' using errcode = '22023';
  end if;
  if v_status = 'confirmed' and p_status is distinct from 'verified' then
    raise exception 'This registration is confirmed. Reopen it before changing the payment status.' using errcode = '22023';
  end if;
  if p_status is distinct from 'unpaid' and (p_amount is null or coalesce(btrim(p_currency), '') = '') then
    raise exception 'Enter the amount and currency.' using errcode = '22023';
  end if;
  select * into v_old from public.payments where registration_id = p_id;
  update public.payments set
    status = p_status, amount = p_amount, currency = nullif(upper(btrim(p_currency)), ''),
    reference = btrim(coalesce(p_reference, '')), updated_at = now()
  where registration_id = p_id returning * into v_new;
  perform private.log('payment.' || p_status, 'registration', p_id::text,
    jsonb_build_object('before', to_jsonb(v_old) - 'registration_id', 'after', to_jsonb(v_new) - 'registration_id'));
end $$;

create function public.add_registration_note(p_id uuid, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := private.require_permission('registrations.review');
begin
  if not exists (select 1 from public.registrations where id = p_id and status <> 'draft') then
    raise exception 'There is no such registration.' using errcode = '22023';
  end if;
  insert into public.registration_notes (registration_id, author_email, body)
    select p_id, email, btrim(p_body) from public.profiles where id = v_uid;
  perform private.log('registration.note_added', 'registration', p_id::text);
end $$;

-- ───────────────────────── Row-level security ─────────────────────────

alter table public.settings           enable row level security;
alter table public.profiles           enable row level security;
alter table public.roles              enable row level security;
alter table public.permissions        enable row level security;
alter table public.role_permissions   enable row level security;
alter table public.user_roles         enable row level security;
alter table public.role_invites       enable row level security;
alter table public.registrations      enable row level security;
alter table public.teams              enable row level security;
alter table public.participants       enable row level security;
alter table public.payments           enable row level security;
alter table public.registration_notes enable row level security;
alter table public.audit_log          enable row level security;

-- Whether registration is open is public: the Register page shows it.
create policy "anyone" on public.settings for select to anon, authenticated using (true);

create policy "logged in" on public.roles            for select to authenticated using ((select private.uid()) is not null);
create policy "logged in" on public.permissions      for select to authenticated using ((select private.uid()) is not null);
create policy "logged in" on public.role_permissions for select to authenticated using ((select private.uid()) is not null);

create policy "own or members.read" on public.profiles for select to authenticated
  using (id = (select private.uid()) or (select private.has_permission('members.read')));
create policy "own or members.read" on public.user_roles for select to authenticated
  using (user_id = (select private.uid()) or (select private.has_permission('members.read')));
create policy "members.read" on public.role_invites for select to authenticated
  using ((select private.has_permission('members.read')));

-- Drafts are private to the person writing them.
create policy "own or registrations.read" on public.registrations for select to authenticated
  using (owner_id = (select private.uid())
    or (status <> 'draft' and (select private.has_permission('registrations.read'))));

-- Each "exists" runs under the policy above, so drafts stay hidden here too.
create policy "own or participants.read" on public.teams for select to authenticated
  using (private.owns_registration(registration_id) or ((select private.has_permission('participants.read'))
    and exists (select 1 from public.registrations r where r.id = registration_id)));
create policy "own or participants.read" on public.participants for select to authenticated
  using (private.owns_registration(registration_id) or ((select private.has_permission('participants.read'))
    and exists (select 1 from public.registrations r where r.id = registration_id)));
create policy "own or payments.read" on public.payments for select to authenticated
  using (private.owns_registration(registration_id) or ((select private.has_permission('payments.read'))
    and exists (select 1 from public.registrations r where r.id = registration_id)));

create policy "registrations.review" on public.registration_notes for select to authenticated
  using ((select private.has_permission('registrations.review')));
create policy "audit.read" on public.audit_log for select to authenticated
  using ((select private.has_permission('audit.read')));

-- ───────────────────────────── Grants ─────────────────────────────
-- Supabase opens new tables and functions to the API by default. Close
-- everything, then open exactly what the pages use.

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;

grant select on public.settings to anon;
grant select on all tables in schema public to authenticated;

grant execute on function
  public.my_access(),
  public.save_registration(jsonb, boolean),
  public.review_registration(uuid, text, text),
  public.record_payment(uuid, text, numeric, text, text),
  public.add_registration_note(uuid, text),
  public.set_registration_open(boolean),
  public.grant_role(text, text),
  public.revoke_role(text, text)
to authenticated;

-- The policies call these as the person asking.
grant usage on schema private to authenticated;
grant execute on function private.uid(), private.has_permission(text), private.owns_registration(uuid) to authenticated;
