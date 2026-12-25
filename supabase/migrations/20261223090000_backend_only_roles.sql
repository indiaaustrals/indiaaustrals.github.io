-- Roles are given and taken away here in the database, and nowhere else. The
-- website has no function that can do it, so not even a stolen Super Admin login
-- can make another admin. From the Supabase SQL editor:
--   select private.assign_role('someone@example.com', 'org_comm');
--   select private.remove_role('someone@example.com', 'org_comm');
--   select * from private.members;

drop function public.grant_role(text, text);
drop function public.revoke_role(text, text);
delete from public.permissions where key = 'roles.manage';
update public.roles set description = 'Everything the other roles can do, and the audit log' where key = 'super_admin';

create function private.remove_role(p_email text, p_role text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_email text := lower(btrim(p_email));
begin
  delete from public.role_invites where email = v_email and role = p_role;
  if not found then
    delete from public.user_roles ur using public.profiles p
      where p.id = ur.user_id and p.email = v_email and ur.role = p_role;
    if not found then
      raise exception '% does not have the role %.', v_email, p_role using errcode = '22023';
    end if;
  end if;
  perform private.log('role.revoked', 'member', v_email, jsonb_build_object('role', p_role));
end $$;

create view private.members as
  select p.email, ur.role, true as has_logged_in
    from public.user_roles ur join public.profiles p on p.id = ur.user_id
  union all
  select email, role, false from public.role_invites
  order by 1, 2;

-- A role belongs to the address it was given to. If an account moves to another
-- address its roles are dropped, so nobody can carry one off.
create or replace function private.sync_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_role text;
begin
  if tg_op = 'UPDATE' and lower(new.email) is distinct from lower(old.email) then
    for v_role in delete from public.user_roles where user_id = new.id returning role loop
      perform private.log('role.dropped_on_email_change', 'member', coalesce(lower(old.email), ''),
        jsonb_build_object('role', v_role, 'new_email', lower(new.email)));
    end loop;
  end if;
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

revoke all on function private.remove_role(text, text) from public, anon, authenticated;
revoke all on private.members from public, anon, authenticated;

-- From now on, anything new starts closed instead of open to the API.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated;
alter default privileges for role postgres revoke execute on functions from public;
