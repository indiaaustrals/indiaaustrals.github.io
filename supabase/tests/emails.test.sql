-- Automatic emails: who gets what, and what happens when sending fails.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(21);

create function pg_temp.person(p_id uuid, p_email text) returns void language sql as $$
  insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at)
    values (p_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', p_email, now());
  insert into auth.sessions (id, user_id, created_at, updated_at) values (p_id, p_id, now(), now());
$$;
create function pg_temp.act(p_id uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_id, 'session_id', p_id,
    'role', 'authenticated', 'amr', json_build_array(json_build_object('method', 'otp')))::text, true);
  perform set_config('role', 'authenticated', true);
end $$;
grant execute on all functions in schema pg_temp to public;

\set comm  '''00000000-0000-0000-0000-0000000000a2'''
\set money '''00000000-0000-0000-0000-0000000000a3'''
\set ana   '''00000000-0000-0000-0000-0000000000b1'''

delete from public.emails;
delete from public.user_roles;
update public.settings set registration_open = true, site_url = 'https://site.test';
select pg_temp.person(:comm, 'comm@test.example');
select pg_temp.person(:money, 'money@test.example');
select pg_temp.person(:ana, 'ana@test.example');
select private.assign_role('comm@test.example', 'org_comm');
select private.assign_role('money@test.example', 'finance');

select pg_temp.act(:ana);
select set_config('test.form', jsonb_build_object('institution', E'Uni\nAna', 'country', 'India', 'contact_name', 'Ana',
  'teams', jsonb_build_array(jsonb_build_object('id', gen_random_uuid(), 'name', 'T', 'speakers',
    (select jsonb_agg(jsonb_build_object('id', gen_random_uuid(), 'name', 'S')) from generate_series(1, 3)))))::text, true);
select set_config('test.reg', save_registration(current_setting('test.form')::jsonb, false)::text, true);
reset role;
select is_empty('select 1 from public.emails', 'saving a draft emails nobody');

select pg_temp.act(:ana);
select save_registration(current_setting('test.form')::jsonb, true);
select is_empty('select 1 from emails', 'a participant cannot read the queue');
select throws_ok($$ select save_email_template('confirmed', 'x', 'x') $$, '42501', null, 'or change the wording');
reset role;
select results_eq('select kind, recipient from public.emails order by id',
  $$ values ('submitted', 'ana@test.example'), ('organisers_submitted', 'comm@test.example') $$,
  'submitting emails the university and Org Comm, not Finance');
select matches((select body from public.emails where kind = 'submitted'), 'Hello Ana,.*IA27-\d{3,}.*https://site\.test/portal/', 'the placeholders are filled in');
select is_empty($$ select 1 from public.emails where subject ~ '[[:cntrl:]]' $$, 'a line break in a name cannot reach the subject');

select pg_temp.act(:money);
select record_payment(current_setting('test.reg')::uuid, 'received', 10, 'INR', '');
select is_empty('select 1 from emails', 'Finance cannot read the queue');
reset role;
select results_eq($$ select recipient from public.emails where kind = 'organisers_payment' $$,
  $$ values ('comm@test.example') $$, 'a received payment emails the others who check payments, not the one who recorded it');

select pg_temp.act(:comm);
select throws_ok($$ select save_email_template('confirmed', 'Hi', 'Hello {{nmae}}') $$, '22023', 'There is no placeholder called {{nmae}}.', 'a mistyped placeholder is refused');
select lives_ok($$ select save_email_template('confirmed', 'In: {{institution}}', 'Welcome') $$, 'Org Comm can change the wording');
select record_payment(current_setting('test.reg')::uuid, 'verified', 10, 'INR', '');
select review_registration(current_setting('test.reg')::uuid, 'confirmed');
select is((select subject || '|' || body from emails where kind = 'confirmed'), 'In: Uni Ana|Welcome', 'confirming sends the new wording');
select review_registration(current_setting('test.reg')::uuid, 'changes_requested', 'Fix a name');
select matches((select body from emails where kind = 'changes_requested'), 'Fix a name', 'the organiser''s message is in the email');
reset role;

select is((select count(*) from private.claim_emails(100)), 5::bigint, 'the sender is given everything due');
select is((select count(*) from private.claim_emails(100)), 0::bigint, 'and nothing twice');
select private.finish_email(id, null) from public.emails where kind = 'submitted';
select private.finish_email(id, 'no such mailbox') from public.emails where kind = 'confirmed';
select is((select status from public.emails where kind = 'submitted'), 'sent', 'a sent email is marked sent');
select ok((select status = 'pending' and due_at > now() and last_error = 'no such mailbox' from public.emails where kind = 'confirmed'), 'a failed one waits for another try');
update public.emails set status = 'sending', attempts = 5 where kind = 'confirmed';
select private.finish_email(id, 'no such mailbox') from public.emails where kind = 'confirmed';
select is((select status from public.emails where kind = 'confirmed'), 'failed', 'and gives up after five');
select is((select status from public.registrations where id = current_setting('test.reg')::uuid), 'changes_requested', 'which leaves the registration alone');
update public.emails set claimed_at = now() - interval '11 minutes' where kind = 'changes_requested';
select is((select count(*) from private.claim_emails(100)), 1::bigint, 'an email whose sender died is offered again');

select pg_temp.act(:comm);
select lives_ok($$ select retry_email((select id from emails where kind = 'confirmed')) $$, 'Org Comm can retry a failed email');
select throws_ok($$ select retry_email((select id from emails where kind = 'submitted')) $$, '22023', null, 'but not resend one that arrived');

select * from finish();
rollback;
