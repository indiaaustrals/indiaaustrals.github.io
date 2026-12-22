-- Who can see and do what. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(57);

-- ── People ──
-- Signs someone up the way Supabase Auth does: an account, then a proven address.
create function pg_temp.person(p_id uuid, p_email text) returns void language sql as $$
  insert into auth.users (id, instance_id, aud, role, email)
    values (p_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', p_email);
  update auth.users set email_confirmed_at = now() where id = p_id;
  insert into auth.sessions (id, user_id, created_at, updated_at) values (p_id, p_id, now(), now());
$$;
-- Acts as that person from here on. The session id is the user id, to keep this short.
create function pg_temp.act(p_id uuid, p_method text default 'otp') returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object(
    'sub', p_id, 'session_id', p_id, 'role', 'authenticated',
    'amr', json_build_array(json_build_object('method', p_method)))::text, true);
  perform set_config('role', 'authenticated', true);
end $$;
grant execute on all functions in schema pg_temp to public;

\set boss    '''00000000-0000-0000-0000-0000000000a1'''
\set comm    '''00000000-0000-0000-0000-0000000000a2'''
\set money   '''00000000-0000-0000-0000-0000000000a3'''
\set tabber  '''00000000-0000-0000-0000-0000000000a4'''
\set equity  '''00000000-0000-0000-0000-0000000000a5'''
\set ana     '''00000000-0000-0000-0000-0000000000b1'''
\set ben     '''00000000-0000-0000-0000-0000000000b2'''

update public.settings set registration_open = false;
delete from public.user_roles;
select private.assign_role('boss@test.example', 'super_admin');
select pg_temp.person(:boss, 'boss@test.example');
select is((select role from public.user_roles where user_id = :boss), 'super_admin', 'a waiting role arrives with the first login');
select is((select count(*) from public.role_invites where email = 'boss@test.example'), 0::bigint, 'and the invitation is used up');

select pg_temp.person(:comm, 'comm@test.example');
select pg_temp.person(:money, 'money@test.example');
select pg_temp.person(:tabber, 'tab@test.example');
select pg_temp.person(:equity, 'equity@test.example');
select pg_temp.person(:ana, 'ana@test.example');
select pg_temp.person(:ben, 'ben@test.example');

select private.assign_role('unproven@test.example', 'super_admin');
insert into auth.users (id, instance_id, email) values ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-000000000000', 'unproven@test.example');
select is((select count(*) from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000c1'), 0::bigint, 'signing up with an address without proving it gives no role');

-- ── Roles ──
select private.assign_role(' Comm@test.example ', 'org_comm');
select private.assign_role('money@test.example', 'finance');
select private.assign_role('tab@test.example', 'tab');
select private.assign_role('equity@test.example', 'equity');
select is((select role from public.user_roles where user_id = :comm), 'org_comm', 'the backend can give a role to someone who has logged in');
select throws_ok($$ select private.assign_role('nonsense', 'tab') $$, '22023', null, 'a role needs a real address');
select private.assign_role('ben@test.example', 'tab');
select private.remove_role('BEN@test.example', 'tab');
select is_empty($$ select 1 from private.members where email = 'ben@test.example' $$, 'and take it away');
select throws_ok($$ select private.remove_role('ben@test.example', 'tab') $$, '22023', null, 'taking away what is not there says so');
select pg_temp.act(:boss);
select throws_ok($$ select private.assign_role('ana@test.example', 'super_admin') $$, '42501', null, 'not even a super admin can give a role from the website');
select throws_ok($$ insert into role_invites (email, role) values ('x@test.example', 'super_admin') $$, '42501', null, 'nor leave one waiting');
select throws_ok($$ insert into role_permissions (role, permission) values ('equity', 'audit.read') $$, '42501', null, 'nor widen what a role can do');
select pg_temp.act(:comm);
select isnt_empty($$ select 1 from user_roles where role = 'finance' $$, 'org comm can see who has which role');
select is_empty($$ select 1 from audit_log $$, 'org comm cannot read the audit log');
select pg_temp.act(:ana);
select throws_ok($$ select private.assign_role('ana@test.example', 'super_admin') $$, '42501', null, 'a participant cannot promote themselves');
select throws_ok($$ insert into user_roles (user_id, role) values ('00000000-0000-0000-0000-0000000000b1', 'super_admin') $$, '42501', null, 'nor write to the table directly');
select throws_ok($$ select set_registration_open(true) $$, '42501', null, 'nor open registration');

-- ── Registering ──
create function pg_temp.form(p_tag text, p_teams int, p_judges int) returns jsonb language sql as $$
  select jsonb_build_object('institution', 'Uni ' || p_tag, 'country', 'India', 'contact_name', p_tag,
    'teams', coalesce((select jsonb_agg(jsonb_build_object('id', md5(p_tag || 't' || t)::uuid, 'name', 'Team ' || t, 'speakers',
      (select jsonb_agg(jsonb_build_object('id', md5(p_tag || 's' || t || s)::uuid, 'name', 'Speaker ' || s, 'email', '')) from generate_series(1, 3) s)))
      from generate_series(1, p_teams) t), '[]'),
    'judges', coalesce((select jsonb_agg(jsonb_build_object('id', md5(p_tag || 'j' || j)::uuid, 'name', 'Judge ' || j, 'email', ''))
      from generate_series(1, p_judges) j), '[]'))
$$;
grant execute on function pg_temp.form(text, int, int) to public;

select throws_ok($$ select save_registration(pg_temp.form('ana', 1, 0), true) $$, '22023', 'Registration is not open.', 'closed means closed');
select pg_temp.act(:comm);
select set_registration_open(true);
select pg_temp.act(:ana);
select lives_ok($$ select save_registration(pg_temp.form('ana', 3, 1), false) $$, 'a draft may be incomplete');
select throws_ok($$ select save_registration(pg_temp.form('ana', 3, 1), true) $$, '22023', 'You need one judge for every team after your first.', 'N-1 judges');
select throws_ok($$ select save_registration(pg_temp.form('ana', 0, 1), true) $$, '22023', 'Add at least one team.', 'at least one team');
select throws_ok($$ select save_registration(jsonb_set(pg_temp.form('ana', 1, 0), '{teams,0,speakers,2,name}', '" "'), true) $$, '22023', 'Every team needs three named speakers.', 'three named speakers');
select pg_temp.act(:comm);
select is_empty($$ select 1 from registrations $$, 'drafts are hidden from organisers');
select is_empty($$ select 1 from teams $$, 'and so are their teams');
select is_empty($$ select 1 from payments $$, 'and payments');
select pg_temp.act(:ana);
select lives_ok($$ select save_registration(pg_temp.form('ana', 2, 1), true) $$, 'a complete one can be submitted');
select is((select count(*) from teams), 2::bigint, 'a team taken off the form is gone');
select is((select count(*) from participants), 7::bigint, 'six speakers and a judge');
select throws_ok($$ select save_registration(pg_temp.form('ana', 1, 0), true) $$, '22023', null, 'no edits once submitted');
select throws_ok($$ update registrations set status = 'confirmed' $$, '42501', null, 'no confirming your own');
select throws_ok($$ update payments set status = 'verified' $$, '42501', null, 'no verifying your own payment');

select pg_temp.act(:ben);
select is_empty($$ select 1 from registrations $$, 'participants cannot see each other');
select is_empty($$ select 1 from participants $$, 'nor the people in them');
select is_empty($$ select 1 from payments $$, 'nor payments');
select is((select count(*) from profiles), 1::bigint, 'nor other accounts');
select throws_ok($$ select save_registration(pg_temp.form('ana', 1, 0), false) $$, '22023', 'The form is out of date. Reload the page.', 'cannot take over a team by its id');

reset role;
select set_config('test.reg', (select id::text from public.registrations where owner_id = :ana), true);

-- ── Committees see their part ──
select pg_temp.act(:money);
select isnt_empty($$ select 1 from payments $$, 'finance sees payments');
select is_empty($$ select 1 from participants $$, 'finance does not see the people');
select throws_ok($$ select review_registration(current_setting('test.reg')::uuid, 'rejected', 'x') $$, '42501', null, 'finance cannot decide');
select pg_temp.act(:tabber);
select isnt_empty($$ select 1 from participants $$, 'tab sees the people');
select is_empty($$ select 1 from payments $$, 'tab does not see payments');
select throws_ok($$ select record_payment(current_setting('test.reg')::uuid, 'verified', 1, 'INR', '') $$, '42501', null, 'tab cannot touch payments');
select pg_temp.act(:equity);
select is_empty($$ select 1 from registrations $$, 'equity sees no registrations');

-- ── Review ──
select pg_temp.act(:comm);
select throws_ok($$ select review_registration(current_setting('test.reg')::uuid, 'confirmed') $$, '22023', 'Verify the payment before confirming.', 'payment first');
select pg_temp.act(:money);
select lives_ok($$ select record_payment(current_setting('test.reg')::uuid, 'verified', 500, 'usd', 'TX1') $$, 'finance verifies the payment');
select pg_temp.act(:comm);
select lives_ok($$ select add_registration_note(current_setting('test.reg')::uuid, 'Called them') $$, 'org comm adds a note');
select lives_ok($$ select review_registration(current_setting('test.reg')::uuid, 'confirmed') $$, 'org comm confirms');
select throws_ok($$ select record_payment(current_setting('test.reg')::uuid, 'unpaid', null, null, '') $$, '22023', null, 'a confirmed place keeps its verified payment');
select throws_ok($$ select review_registration(current_setting('test.reg')::uuid, 'changes_requested') $$, '22023', null, 'reopening needs a reason');
select lives_ok($$ select review_registration(current_setting('test.reg')::uuid, 'changes_requested', 'Fix a name') $$, 'and can be done with one');
select set_registration_open(false);
select pg_temp.act(:ana);
select is_empty($$ select 1 from registration_notes $$, 'participants never see internal notes');
select lives_ok($$ select save_registration(pg_temp.form('ana', 2, 1), true) $$, 'a requested change can be made after closing');

-- ── Sessions ──
select pg_temp.act(:boss);
select isnt_empty($$ select 1 from audit_log where action = 'registration.confirmed' and actor_email = 'comm@test.example' $$, 'decisions are in the log, with who made them');
select throws_ok($$ delete from audit_log $$, '42501', null, 'which nobody can edit');
select pg_temp.act(:boss, 'password');
select is_empty($$ select 1 from registrations $$, 'a password login opens nothing, even for a super admin');
reset role;
update auth.users set email = 'thief@test.example' where id = :tabber;
select is_empty($$ select 1 from public.user_roles where role = 'tab' $$, 'an account that moves to another address loses its roles');
update auth.sessions set created_at = now() - interval '13 hours' where id = :boss;
select pg_temp.act(:boss);
select throws_ok($$ select my_access() $$, '28000', null, 'a session ends after 12 hours');
select set_config('role', 'anon', true), set_config('request.jwt.claims', '{"role":"anon"}', true);
select is((select count(*) from settings), 1::bigint, 'visitors can see whether registration is open');
select throws_ok($$ select 1 from registrations $$, '42501', null, 'and nothing else');

select * from finish();
rollback;
