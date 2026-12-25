-- Automatic emails about registrations.
--
-- A trigger writes each email to public.emails in the same transaction as the change
-- it is about, so neither can happen without the other. Every minute pg_cron
-- wakes the send-emails function, which sends what is due and records the result.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Where links in emails point. No slash at the end.
alter table public.settings add column site_url text not null default 'https://indiaaustrals.github.io';

create table public.email_templates (
  kind text primary key,
  label text not null,
  sort smallint not null,
  subject text not null check (length(btrim(subject)) between 1 and 200),
  body text not null check (length(btrim(body)) between 1 and 5000)
);

create table public.emails (
  id bigint generated always as identity primary key,
  registration_id uuid not null references public.registrations (id) on delete cascade,
  kind text not null references public.email_templates (kind),
  recipient text not null,
  subject text not null,
  body text not null,
  status text not null default 'pending' check (status in ('pending', 'sending', 'sent', 'failed')),
  attempts smallint not null default 0,
  due_at timestamptz not null default now(),
  claimed_at timestamptz,
  last_error text not null default '',
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index on public.emails (registration_id);
create index on public.emails (due_at) where status in ('pending', 'sending');

insert into public.email_templates (kind, label, sort, subject, body) values
  ('submitted', 'To the university: registration submitted', 1,
   'We have your India Australs registration ({{reference}})',
   E'Hello {{contact_name}},\n\nWe have received the registration for {{institution}}. Your reference is {{reference}}.\n\nWe confirm your place once your payment arrives and is checked. You can see where things stand at any time:\n{{portal_url}}\n\nIndia Australs 2027'),
  ('confirmed', 'To the university: place confirmed', 2,
   'Your place at India Australs 2027 is confirmed ({{reference}})',
   E'Hello {{contact_name}},\n\nThe place for {{institution}} at India Australs 2027 is confirmed. Your reference is {{reference}}.\n\n{{message}}\n\nYour registration:\n{{portal_url}}\n\nSee you in Delhi,\nIndia Australs 2027'),
  ('changes_requested', 'To the university: changes needed', 3,
   'Your India Australs registration needs a change ({{reference}})',
   E'Hello {{contact_name}},\n\nWe need you to change something in the registration for {{institution}} ({{reference}}):\n\n{{message}}\n\nPlease edit the form and submit it again:\n{{portal_url}}\n\nIndia Australs 2027'),
  ('rejected', 'To the university: registration rejected', 4,
   'About your India Australs registration ({{reference}})',
   E'Hello {{contact_name}},\n\nWe could not accept the registration for {{institution}} ({{reference}}):\n\n{{message}}\n\nIf you think this is a mistake, reply to this email.\n\nIndia Australs 2027'),
  ('organisers_submitted', 'To Org Comm: new registration', 5,
   'New registration: {{institution}} ({{reference}})',
   E'{{institution}} has submitted a registration ({{reference}}).\n\nReview it here:\n{{admin_url}}'),
  ('organisers_payment', 'To Org Comm and Finance: payment to check', 6,
   'Payment to check: {{institution}} ({{reference}})',
   E'A payment from {{institution}} ({{reference}}) is marked as received and needs checking:\n{{admin_url}}');

insert into public.permissions (key, description) values
  ('emails.manage', 'See automatic emails, retry failed ones and edit the wording');
insert into public.role_permissions (role, permission) values
  ('super_admin', 'emails.manage'), ('org_comm', 'emails.manage');

-- ───────────────────────────── Queueing ─────────────────────────────

create function private.queue_email(p_kind text, p_registration public.registrations, p_recipient text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_subject text;
  v_body text;
  v_site text;
  v record;
begin
  select subject, body into strict v_subject, v_body from public.email_templates where kind = p_kind;
  select site_url into v_site from public.settings;
  for v in select * from (values
    ('{{reference}}', 'IA27-' || lpad(p_registration.number::text, greatest(3, length(p_registration.number::text)), '0')),
    ('{{portal_url}}', v_site || '/portal/'),
    ('{{admin_url}}', v_site || '/admin/'),
    ('{{contact_name}}', p_registration.contact_name),
    ('{{institution}}', p_registration.institution),
    ('{{message}}', p_registration.review_message)
  ) x (tag, val) loop
    v_subject := replace(v_subject, v.tag, v.val);
    v_body := replace(v_body, v.tag, v.val);
  end loop;
  insert into public.emails (registration_id, kind, recipient, subject, body) values (
    p_registration.id, p_kind, p_recipient,
    regexp_replace(v_subject, '[[:cntrl:]]+', ' ', 'g'),
    -- An empty message leaves a gap; close it.
    regexp_replace(v_body, E'\n{3,}', E'\n\n', 'g'));
end $$;

-- Everyone who holds a permission, except the person who just acted.
create function private.queue_organiser_emails(p_kind text, p_registration public.registrations, p_permission text)
returns void language sql security definer set search_path = '' as $$
  select private.queue_email(p_kind, p_registration, h.email)
  from (
    select distinct p.email
    from public.profiles p
    join public.user_roles ur on ur.user_id = p.id
    join public.role_permissions rp on rp.role = ur.role
    where rp.permission = p_permission and p.id is distinct from private.uid()
  ) h
$$;

create function private.email_on_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.queue_email(new.status, new, new.contact_email);
  if new.status = 'submitted' then
    perform private.queue_organiser_emails('organisers_submitted', new, 'registrations.review');
  end if;
  return null;
end $$;

create trigger email_on_status after update of status on public.registrations
  for each row when (new.status is distinct from old.status and new.status <> 'draft')
  execute function private.email_on_status();

create function private.email_on_payment() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_reg public.registrations;
begin
  select * into strict v_reg from public.registrations where id = new.registration_id;
  perform private.queue_organiser_emails('organisers_payment', v_reg, 'payments.write');
  return null;
end $$;

create trigger email_on_payment after update of status on public.payments
  for each row when (new.status is distinct from old.status and new.status = 'received')
  execute function private.email_on_payment();

-- ───────────────────────────── Sending ─────────────────────────────
-- Only the send-emails function uses these, over its own database connection.

-- Hands out what is due. An email whose sender died is offered again after ten
-- minutes, so in rare cases someone gets one twice rather than never.
create function private.claim_emails(p_limit integer)
returns table (id bigint, recipient text, subject text, body text)
language plpgsql security definer set search_path = '' as $$
begin
  update public.emails e set status = 'failed', last_error = 'The sender stopped before finishing.'
    where e.status = 'sending' and e.claimed_at < now() - interval '10 minutes' and e.attempts >= 5;
  return query
    update public.emails e set status = 'sending', claimed_at = now(), attempts = e.attempts + 1
    where e.id in (
      select d.id from public.emails d
      where (d.status = 'pending' and d.due_at <= now())
         or (d.status = 'sending' and d.claimed_at < now() - interval '10 minutes')
      order by d.id limit p_limit for update skip locked
    )
    returning e.id, e.recipient, e.subject, e.body;
end $$;

-- p_error null means it was sent. Five tries, 2, 4, 8 and 16 minutes apart.
create function private.finish_email(p_id bigint, p_error text) returns void
language sql security definer set search_path = '' as $$
  update public.emails set
    status = case when p_error is null then 'sent' when attempts >= 5 then 'failed' else 'pending' end,
    sent_at = case when p_error is null then now() end,
    due_at = now() + (2 ^ attempts) * interval '1 minute',
    last_error = left(coalesce(p_error, ''), 500)
  where id = p_id and status = 'sending'
$$;

-- Wakes the function, only when there is something to send. Its address and
-- password are in Supabase Vault; until they are set, emails simply wait.
create function private.wake_sender() returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_url text;
  v_secret text;
begin
  if not exists (
    select 1 from public.emails
    where (status = 'pending' and due_at <= now())
       or (status = 'sending' and claimed_at < now() - interval '10 minutes')
  ) then
    return;
  end if;
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'send_emails_url';
  select decrypted_secret into v_secret from vault.decrypted_secrets where name = 'send_emails_secret';
  if v_url is null or v_secret is null then
    return;
  end if;
  perform net.http_post(
    url := v_url,
    headers := jsonb_build_object('content-type', 'application/json', 'x-send-secret', v_secret),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
end $$;

select cron.schedule('send-emails', '* * * * *', 'select private.wake_sender()');

-- ───────────────────────────── Admin ─────────────────────────────

create function public.retry_email(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_permission('emails.manage');
  update public.emails set status = 'pending', attempts = 0, due_at = now()
    where id = p_id and status = 'failed';
  if not found then
    raise exception 'Only a failed email can be sent again.' using errcode = '22023';
  end if;
  perform private.log('email.retried', 'email', p_id::text);
end $$;

create function public.save_email_template(p_kind text, p_subject text, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_unknown text;
begin
  perform private.require_permission('emails.manage');
  if coalesce(length(btrim(p_subject)), 0) not between 1 and 200 or coalesce(length(btrim(p_body)), 0) not between 1 and 5000 then
    raise exception 'Write a subject (up to 200 characters) and a body (up to 5000).' using errcode = '22023';
  end if;
  select m[1] into v_unknown from regexp_matches(p_subject || ' ' || p_body, '\{\{([^}]*)\}\}', 'g') m
    where m[1] not in ('reference', 'portal_url', 'admin_url', 'contact_name', 'institution', 'message') limit 1;
  if v_unknown is not null then
    raise exception 'There is no placeholder called {{%}}.', v_unknown using errcode = '22023';
  end if;
  update public.email_templates set subject = btrim(p_subject), body = btrim(p_body) where kind = p_kind;
  if not found then
    raise exception 'There is no such email.' using errcode = '22023';
  end if;
  perform private.log('email.template_edited', 'email_template', p_kind,
    jsonb_build_object('subject', btrim(p_subject), 'body', btrim(p_body)));
end $$;

-- ───────────────────────── Access and grants ─────────────────────────

alter table public.emails          enable row level security;
alter table public.email_templates enable row level security;
create policy "emails.manage" on public.emails for select to authenticated
  using ((select private.has_permission('emails.manage')));
create policy "emails.manage" on public.email_templates for select to authenticated
  using ((select private.has_permission('emails.manage')));

revoke all on public.emails, public.email_templates from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
grant select on public.emails, public.email_templates to authenticated;

revoke all on function
  public.retry_email(bigint), public.save_email_template(text, text, text),
  private.queue_email(text, public.registrations, text),
  private.queue_organiser_emails(text, public.registrations, text),
  private.email_on_status(), private.email_on_payment(),
  private.claim_emails(integer), private.finish_email(bigint, text), private.wake_sender()
from public, anon, authenticated;
grant execute on function public.retry_email(bigint), public.save_email_template(text, text, text) to authenticated;
