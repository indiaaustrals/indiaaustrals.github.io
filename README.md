# India Australs 2027

The website for the Australasian Intervarsity Debating Championship 2027,
held at IIT Delhi from 27 June to 4 July 2027.

**Where the site stands** is kept as a page on the site itself, at `/progress`.
That is the place to look for what works, what we are waiting on and who has
the answer — not this file.

## Running it

```
npm install
npm run dev      # http://localhost:3000
npm run build    # writes a plain static site into out/
```

## Changing the words

Almost everything you would want to edit lives in `src/content/`, in plain
lists you can change without touching a page:

| File | Holds |
| --- | --- |
| `site.ts` | Dates, venue, hotel, the menu, the sign-up form's address |
| `people.ts` | All 33 people and every credit they hold |
| `events.ts` | The 22 tournaments those credits point at |
| `progress.ts` | The build log that fills the `/progress` page |
| `registration.ts` | The registration dates, allocation rules and round notices |
| `map.ts` | The 18 countries on the route map |
| `visa.ts` | The visa checker's countries and the no-visa list |
| `visa-portal.json` | Who can get an e-Visa or a visa on arrival — copied from the Indian visa portal by `python3 scripts/scrape-visa.py`; don't edit by hand |

`people.ts` and `events.ts` together drive three things: the directory, a page
per person, and the cross-index at `/record` — add a credit and every one of
them updates.

Anything the tournament has not decided is written in place with a `<Pending>`,
which names who owes the answer and links back to the build log. There is no
separate list of questions, on purpose: people read pages, not FAQs.

## Publishing

Pushing to `main` rebuilds and publishes the site. Nothing else to run.

To move the site onto its own domain: add the domain in the repository's
Pages settings, then set `NEXT_PUBLIC_BASE_PATH` to an empty string in
`.github/workflows/deploy.yml`.

## Registration and admin

`/portal` is where an institution requests its teams, adjudicators and observers. `/admin` is where
the organisers review registrations, record payments and hand out roles. Both stay
hidden until a database is connected.

The database is **PostgreSQL, hosted by Supabase**, which also emails the login
codes. The site stays static: the browser talks to Supabase directly, and the
database itself decides what each person may see or change. All of those rules are in
`supabase/migrations/`; the pages only hide what someone could not use anyway.

- **Logging in** takes an 8-digit code emailed each time. There are no passwords.
  A login ends when the tab closes, on logging out, or after 12 hours.
- **Roles** are bundles of permissions, in the `role_permissions` table. Code checks
  permissions, never role names.
- **Admins** are added in the database, by email. The website cannot make one, not
  even for a Super Admin, and nobody can sign up as one.
- **Changes** go through database functions that check a permission. Decisions,
  payments, notes and role changes are written to the audit log.

### Setting it up, once

1. Create a project at supabase.com, in a region near Delhi such as Mumbai.
2. Send it the tables and rules:

   ```
   npx supabase login
   npx supabase link --project-ref <project ref>
   npx supabase db push --remote
   ```

3. In the dashboard, under Authentication, add your own SMTP server (Amazon SES,
   Google Workspace or similar), then raise the email rate limit to suit. Supabase's
   built-in email is for testing only: it sends a few an hour, to your own project team.
   Only then send the login settings, because the free plan refuses custom email
   templates until SMTP is set up:

   ```
   npx supabase config push
   ```

   Check that both the "Confirm signup" and "Magic link" templates show the code.
4. Add the admins, in the SQL editor. Each one then logs in at `/admin` with a code,
   like anyone else. It works before or after their first login:

   ```
   select private.assign_role('you@example.com', 'super_admin');
   select private.assign_role('someone@example.com', 'org_comm');

   select * from private.members;                                   -- who has what
   select private.remove_role('someone@example.com', 'org_comm');   -- works at once
   ```

   The roles are `super_admin`, `org_comm`, `finance`, `tab`, `equity`, `language`,
   `ia_sa` and `content_admin`.

5. In the settings of the repository that publishes the site (`indiaaustrals/indiaaustrals.github.io`,
   not a fork of it), under Secrets and variables → Actions → Variables, add
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the
   project's API settings. Both are public. Never put the secret or service-role key here.
6. Publish. Registration starts closed. The dates in `registration.ts` only change what the
   pages say: someone has to open and close it in `/admin` at the right moment.

### Automatic emails

Submitting a registration emails the university and Org Comm. Confirming, rejecting
or sending one back emails the university. A payment marked "received" emails the
people who check payments. Org Comm can edit the wording, see what failed and send
it again under Emails in `/admin`. A failed email never undoes a decision.

The database queues the emails, and the `send-emails` function sends them. To turn it on:

1. Make up a long random secret, for example with `openssl rand -hex 32`.
2. Save the secret and your SMTP details in `supabase/functions/.env` (git ignores
   it), then upload them and the function. The port must be 465: Supabase blocks 587.

   ```
   SEND_EMAILS_SECRET=<the secret>
   SMTP_HOST=smtp.example.com
   SMTP_PORT=465
   SMTP_USER=<user>
   SMTP_PASS=<password>
   SMTP_FROM=India Australs 2027 <registration@example.com>
   SMTP_REPLY_TO=indiaaustrals@indiandebatingleague.com
   ```

   ```
   npx supabase secrets set --env-file supabase/functions/.env
   npx supabase functions deploy send-emails
   ```

3. In the SQL editor, tell the database where the function is and where the site lives:

   ```
   select vault.create_secret('https://<project ref>.supabase.co/functions/v1/send-emails', 'send_emails_url');
   select vault.create_secret('<the secret>', 'send_emails_secret');
   update settings set site_url = 'https://<the site''s address, no slash at the end>';
   ```

Until then emails wait in the queue, and they all go out once it is on.

Before taking real registrations, turn on a paid plan or another form of database
backup, and practise restoring one.

### Working on it

With Docker running, `npx supabase start` gives you a local copy, and
`npx supabase test db` checks who can see and do what. Put the local URL and
publishable key in `.env.local`. Login codes land in the local inbox at
http://localhost:54324.

Change the database only by adding a file to `supabase/migrations/`. New tables
and functions start closed: turn on row-level security, add a policy, grant what the
pages need, then list it in `supabase/tests/exposure.test.sql`, which fails otherwise.

### Keeping it safe

- Turn on two-factor login for everyone with access to the Supabase project, the
  GitHub organisation, the SMTP account and the domain. Whoever holds those holds
  everything, whatever the website does. Keep that list short.
- An admin's inbox is their key. Use addresses with two-factor login, not shared ones.
- Never turn off "Confirm email" in Supabase, and never put the secret or
  service-role key on the website or in this repository.
- Downloaded CSVs hold personal data and are outside all of this. Delete them after use.
- `npm run build` adds a content security policy to every page (`scripts/csp.mjs`).
  A new outside script, image or service has to be allowed there.
- Decide when to delete registrations after the tournament, and do it.

## Design

The palette, the leaping tiger and the poster grid come from the tournament's
own design library. Type is Cormorant Garamond over Spectral.
