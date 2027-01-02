-- What the outside world can reach. If a later change opens a table or function,
-- this fails until someone adds it here on purpose.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(8);

select is_empty($$ select tablename from pg_tables where schemaname = 'public' and not rowsecurity $$,
  'every table has row-level security');
select is_empty($$
  select table_name, grantee, privilege_type from information_schema.role_table_grants
  where table_schema = 'public' and grantee in ('anon', 'authenticated', 'PUBLIC') and privilege_type <> 'SELECT' $$,
  'nobody can write to a table directly');
select is((
  select string_agg(table_name::text, ' ') from information_schema.role_table_grants
  where table_schema = 'public' and grantee in ('anon', 'PUBLIC')),
  'settings', 'visitors can read one table: whether registration is open');
select is_empty($$ select viewname from pg_views where schemaname = 'public' $$, 'no views, which would skip row-level security');
select is_empty($$
  select p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and has_function_privilege('anon', p.oid, 'execute') $$,
  'visitors can call no functions');
select is((
  select string_agg(p.proname::text, ' ' order by p.proname::text collate "C") from pg_proc p where p.pronamespace = 'public'::regnamespace
    and has_function_privilege('authenticated', p.oid, 'execute')),
  'add_registration_note answer_query ask_query assign_query my_access record_payment reply_to_query retry_email review_registration save_email_template save_registration set_query_closed set_registration_open',
  'logged-in people can call exactly these');
select is((
  select string_agg(p.proname::text, ' ' order by p.proname::text collate "C") from pg_proc p where p.pronamespace = 'private'::regnamespace
    and has_function_privilege('authenticated', p.oid, 'execute')),
  'has_permission is_staff owns_registration uid', 'and none of the internal ones that change anything');

create table public.made_later (id int);
create function public.made_later() returns int language sql as 'select 1';
select ok(not has_table_privilege('authenticated', 'public.made_later', 'select')
  and not has_function_privilege('anon', 'public.made_later()', 'execute'), 'new tables and functions start closed');

select * from finish();
rollback;
