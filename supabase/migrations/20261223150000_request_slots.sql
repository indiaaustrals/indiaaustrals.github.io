-- Institutional registration asks how many teams, adjudicators and observers an
-- institution wants to send, not who they are. The teams and participants tables
-- stay for individual registration, which comes later; nothing writes to them now.

alter table public.registrations
  add column teams_requested smallint not null default 0 check (teams_requested between 0 and 100),
  add column adjudicators_requested smallint not null default 0 check (adjudicators_requested between 0 and 200),
  add column observers_requested smallint not null default 0 check (observers_requested between 0 and 200);

-- Carry over anything already filled in on the old form.
update public.registrations r set
  teams_requested = (select count(*) from public.teams t where t.registration_id = r.id),
  adjudicators_requested = (select count(*) from public.participants p where p.registration_id = r.id and p.kind = 'judge');

-- Saves the caller's own registration, and with p_submit hands it to the organisers.
-- p: { institution, country, contact_name, contact_phone, teams, adjudicators, observers }
create or replace function public.save_registration(p jsonb, p_submit boolean) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_reg public.registrations;
  v_teams integer := coalesce((p ->> 'teams')::integer, 0);
  v_adjudicators integer := coalesce((p ->> 'adjudicators')::integer, 0);
  v_observers integer := coalesce((p ->> 'observers')::integer, 0);
begin
  if v_teams not between 0 and 100 or v_adjudicators not between 0 and 200 or v_observers not between 0 and 200 then
    raise exception 'The form takes up to 100 teams, 200 adjudicators and 200 observers. Write to us if you need more.' using errcode = '22023';
  end if;

  select * into v_reg from public.registrations where owner_id = v_uid for update;
  if v_reg.id is not null and v_reg.status not in ('draft', 'changes_requested') then
    raise exception 'This registration is with the organisers and cannot be edited.' using errcode = '22023';
  end if;
  -- Someone asked to correct theirs can still do so after registration closes.
  if not (select registration_open from public.settings) and v_reg.status is distinct from 'changes_requested' then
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
    teams_requested = v_teams,
    adjudicators_requested = v_adjudicators,
    observers_requested = v_observers,
    updated_at = now()
  where id = v_reg.id
  returning * into v_reg;

  if p_submit then
    if v_reg.institution = '' or v_reg.country = '' or v_reg.contact_name = '' then
      raise exception 'Fill in your institution, its country and your name.' using errcode = '22023';
    end if;
    if v_teams = 0 then
      raise exception 'Request at least one team.' using errcode = '22023';
    end if;
    -- The N-1 rule: one adjudicator for every team after the first.
    if v_adjudicators < v_teams - 1 then
      raise exception 'You need one adjudicator for every team after your first.' using errcode = '22023';
    end if;
    update public.registrations set status = 'submitted', submitted_at = now(), review_message = ''
      where id = v_reg.id;
    perform private.log('registration.submitted', 'registration', v_reg.id::text,
      jsonb_build_object('teams', v_teams, 'adjudicators', v_adjudicators, 'observers', v_observers));
  end if;
  return v_reg.id;
end $$;

update public.roles set description = 'Sees registrations, and records and verifies payments' where key = 'finance';
update public.roles set description = 'Sees registrations, but not payments' where key = 'tab';

-- Submitting is now a request, so the email must not promise a place. Wording
-- that Org Comm has already rewritten is left alone.
update public.email_templates set body = replace(body,
  'We confirm your place once your payment arrives and is checked. You can see',
  E'This is a request for slots, not an allocation yet. We will email you your allocation and an invoice; the dates are on the Register page of our website.\n\nYou can see')
  where kind = 'submitted';
