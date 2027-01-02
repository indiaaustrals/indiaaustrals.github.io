-- Queries: anyone logged in can ask the Organising Committee something, and
-- organisers work through them as tickets.
--   * The asker sees their own queries.
--   * 'queries.manage' (Super Admins) sees all of them, answers, and assigns them.
--   * Anyone with a role can be assigned one. They see that query and can answer
--     it, but not who asked: no email address is stored with the query.

create table public.queries (
  id uuid primary key default gen_random_uuid(),
  -- Shown as Q-001.
  number integer generated always as identity unique,
  asker_id uuid not null references public.profiles (id) on delete cascade,
  assignee_id uuid references public.profiles (id) on delete set null,
  -- open: waiting for us. answered: waiting for them. A reply from them opens it again.
  status text not null default 'open' check (status in ('open', 'answered', 'closed')),
  subject text not null check (length(subject) between 1 and 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.queries (asker_id);
create index on public.queries (assignee_id);

create table public.query_messages (
  id bigint generated always as identity primary key,
  query_id uuid not null references public.queries (id) on delete cascade,
  author_id uuid references public.profiles (id) on delete set null,
  from_staff boolean not null,
  body text not null check (length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index on public.query_messages (query_id);

insert into public.permissions (key, description) values
  ('queries.manage', 'See, answer and assign every query');
insert into public.role_permissions (role, permission) values ('super_admin', 'queries.manage');
update public.roles set description = 'Answers the queries assigned to them'
  where key in ('equity', 'language', 'ia_sa', 'content_admin');

-- ───────────────────────── Who may see them ─────────────────────────

-- Whether the person asking has any role. Losing the last one ends access at once.
create function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles where user_id = (select private.uid()))
$$;

alter table public.queries        enable row level security;
alter table public.query_messages enable row level security;
create policy "own, assigned or queries.manage" on public.queries for select to authenticated
  using (asker_id = (select private.uid())
    or (assignee_id = (select private.uid()) and (select private.is_staff()))
    or (select private.has_permission('queries.manage')));
-- Runs under the policy above: whoever sees a query sees its messages.
create policy "with the query" on public.query_messages for select to authenticated
  using (exists (select 1 from public.queries q where q.id = query_id));

-- The pages use 'staff' to offer the Queries tab to people who have no other permission.
create or replace function public.my_access() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_uid uuid := private.require_user();
begin
  return jsonb_build_object(
    'email', (select email from public.profiles where id = v_uid),
    'staff', private.is_staff(),
    'permissions', coalesce((
      select jsonb_agg(distinct rp.permission)
      from public.user_roles ur join public.role_permissions rp on rp.role = ur.role
      where ur.user_id = v_uid), '[]')
  );
end $$;

-- ───────────────────────────── Emails ─────────────────────────────
-- They say that something happened, never what was written: the text stays behind the login.

alter table public.emails alter column registration_id drop not null;
alter table public.emails
  add column query_id uuid references public.queries (id) on delete cascade,
  add constraint about_one_thing check (num_nonnulls(registration_id, query_id) = 1);
create index on public.emails (query_id);

alter policy "emails.manage" on public.emails
  using ((select private.has_permission('emails.manage'))
    and (query_id is null or (select private.has_permission('queries.manage'))));

insert into public.email_templates (kind, label, sort, subject, body) values
  ('query_answered', 'To the person who asked: query answered', 7,
   'We have answered your query ({{reference}})',
   E'Hello,\n\nThe Organising Committee has answered your query ({{reference}}). Log in to read the answer, or to reply:\n{{queries_url}}\n\nIndia Australs 2027'),
  ('query_assigned', 'To the organiser: query assigned to them', 8,
   'A query has been assigned to you ({{reference}})',
   E'Query {{reference}} has been assigned to you. Log in and open the Queries tab to answer it:\n{{admin_url}}');

create function private.queue_query_email(p_kind text, p_query public.queries, p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_subject text;
  v_body text;
  v_site text := (select site_url from public.settings);
  v record;
begin
  select subject, body into strict v_subject, v_body from public.email_templates where kind = p_kind;
  for v in select * from (values
    ('{{reference}}', 'Q-' || lpad(p_query.number::text, greatest(3, length(p_query.number::text)), '0')),
    ('{{queries_url}}', v_site || '/queries/'),
    ('{{admin_url}}', v_site || '/admin/')
  ) x (tag, val) loop
    v_subject := replace(v_subject, v.tag, v.val);
    v_body := replace(v_body, v.tag, v.val);
  end loop;
  insert into public.emails (query_id, kind, recipient, subject, body)
    select p_query.id, p_kind, email, v_subject, v_body from public.profiles where id = p_user;
end $$;

-- As before, except that each kind of email now has its own placeholders.
create or replace function public.save_email_template(p_kind text, p_subject text, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_unknown text;
  v_known text[] := case when p_kind like 'query\_%'
    then array['reference', 'queries_url', 'admin_url']
    else array['reference', 'portal_url', 'admin_url', 'contact_name', 'institution', 'message'] end;
begin
  perform private.require_permission('emails.manage');
  if coalesce(length(btrim(p_subject)), 0) not between 1 and 200 or coalesce(length(btrim(p_body)), 0) not between 1 and 5000 then
    raise exception 'Write a subject (up to 200 characters) and a body (up to 5000).' using errcode = '22023';
  end if;
  select m[1] into v_unknown from regexp_matches(p_subject || ' ' || p_body, '\{\{([^}]*)\}\}', 'g') m
    where m[1] <> all (v_known) limit 1;
  if v_unknown is not null then
    raise exception 'This email has no placeholder called {{%}}.', v_unknown using errcode = '22023';
  end if;
  update public.email_templates set subject = btrim(p_subject), body = btrim(p_body) where kind = p_kind;
  if not found then
    raise exception 'There is no such email.' using errcode = '22023';
  end if;
  perform private.log('email.template_edited', 'email_template', p_kind,
    jsonb_build_object('subject', btrim(p_subject), 'body', btrim(p_body)));
end $$;

-- ─────────────────────────── Asking ───────────────────────────

create function private.add_query_message(p_query uuid, p_author uuid, p_from_staff boolean, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_body text := btrim(coalesce(p_body, ''), E' \t\r\n');
begin
  if length(v_body) not between 1 and 5000 then
    raise exception 'Write a message of up to 5000 characters.' using errcode = '22023';
  end if;
  if not p_from_staff and (
    select count(*) from public.query_messages
    where author_id = p_author and not from_staff and created_at > now() - interval '1 hour') >= 20
  then
    raise exception 'That is a lot of messages in an hour. Try again later.' using errcode = '22023';
  end if;
  insert into public.query_messages (query_id, author_id, from_staff, body)
    values (p_query, p_author, p_from_staff, v_body);
end $$;

create function public.ask_query(p_subject text, p_body text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_subject text := btrim(regexp_replace(coalesce(p_subject, ''), '[[:cntrl:]]+', ' ', 'g'));
  v_id uuid;
begin
  if length(v_subject) not between 1 and 200 then
    raise exception 'Write a subject of up to 200 characters.' using errcode = '22023';
  end if;
  insert into public.queries (asker_id, subject) values (v_uid, v_subject) returning id into v_id;
  perform private.add_query_message(v_id, v_uid, false, p_body);
  return v_id;
end $$;

create function public.reply_to_query(p_id uuid, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := private.require_user();
begin
  update public.queries set status = 'open', updated_at = now() where id = p_id and asker_id = v_uid;
  if not found then
    raise exception 'There is no such query.' using errcode = '22023';
  end if;
  perform private.add_query_message(p_id, v_uid, false, p_body);
end $$;

-- ─────────────────────────── Answering ───────────────────────────

-- Locks and returns a query the caller may work on, or stops them.
create function private.query_to_handle(p_id uuid) returns public.queries
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v public.queries;
begin
  select * into v from public.queries where id = p_id for update;
  if not private.has_permission('queries.manage')
    and not (v.assignee_id is not distinct from v_uid and private.is_staff()) then
    raise exception 'You do not have permission to do that.' using errcode = '42501';
  end if;
  if v.id is null then
    raise exception 'There is no such query.' using errcode = '22023';
  end if;
  return v;
end $$;

create function public.answer_query(p_id uuid, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare v public.queries := private.query_to_handle(p_id);
begin
  perform private.add_query_message(p_id, private.uid(), true, p_body);
  update public.queries set status = 'answered', updated_at = now() where id = p_id;
  perform private.queue_query_email('query_answered', v, v.asker_id);
  perform private.log('query.answered', 'query', p_id::text);
end $$;

create function public.set_query_closed(p_id uuid, p_closed boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v public.queries := private.query_to_handle(p_id);
begin
  if (v.status = 'closed') = p_closed then
    return;
  end if;
  update public.queries set status = case when p_closed then 'closed' else 'open' end, updated_at = now() where id = p_id;
  perform private.log(case when p_closed then 'query.closed' else 'query.reopened' end, 'query', p_id::text);
end $$;

-- p_user null takes the assignment away.
create function public.assign_query(p_id uuid, p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_permission('queries.manage');
  v public.queries := private.query_to_handle(p_id);
begin
  if p_user is not null and not exists (select 1 from public.user_roles where user_id = p_user) then
    raise exception 'Queries can only be assigned to someone with a role.' using errcode = '22023';
  end if;
  if v.assignee_id is not distinct from p_user then
    return;
  end if;
  update public.queries set assignee_id = p_user, updated_at = now() where id = p_id;
  if p_user <> v_uid then
    perform private.queue_query_email('query_assigned', v, p_user);
  end if;
  perform private.log('query.assigned', 'query', p_id::text,
    jsonb_build_object('to', (select email from public.profiles where id = p_user)));
end $$;

-- ───────────────────────────── Grants ─────────────────────────────

revoke all on public.queries, public.query_messages from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
grant select on public.queries, public.query_messages to authenticated;

revoke all on function
  private.is_staff(), private.queue_query_email(text, public.queries, uuid),
  private.add_query_message(uuid, uuid, boolean, text), private.query_to_handle(uuid),
  public.ask_query(text, text), public.reply_to_query(uuid, text), public.answer_query(uuid, text),
  public.set_query_closed(uuid, boolean), public.assign_query(uuid, uuid)
from public, anon, authenticated;
grant execute on function
  private.is_staff(),
  public.ask_query(text, text), public.reply_to_query(uuid, text), public.answer_query(uuid, text),
  public.set_query_closed(uuid, boolean), public.assign_query(uuid, uuid)
to authenticated;
