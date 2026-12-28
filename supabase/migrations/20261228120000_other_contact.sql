-- The form now asks for any other way to reach someone (WhatsApp, Instagram, a
-- link…) instead of a phone number. The column keeps its name, so the site and
-- the database can be updated in either order; it only needs room for a link.
alter table public.registrations
  drop constraint registrations_contact_phone_check,
  add constraint registrations_contact_phone_check check (length(contact_phone) <= 200);
