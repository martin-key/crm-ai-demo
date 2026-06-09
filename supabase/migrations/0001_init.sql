-- CRM AI Demo — database schema
-- Run this once in the Supabase SQL editor (or via `supabase db push`) on a
-- fresh project. It creates the contacts/emails tables and locks them down
-- with Row Level Security so each user can only see their own rows.

create extension if not exists "pgcrypto";

-- Contacts -------------------------------------------------------------------
create table if not exists public.contacts (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  name       text not null,
  email      text not null,
  company    text,
  notes      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists contacts_user_id_idx on public.contacts (user_id);

-- Emails (review + send history) --------------------------------------------
create table if not exists public.emails (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  contact_id uuid not null references public.contacts (id) on delete cascade,
  prompt     text,
  subject    text,
  body       text,
  status     text not null default 'draft' check (status in ('draft', 'sent', 'failed')),
  mailgun_id text,
  error      text,
  sent_at    timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists emails_user_id_idx on public.emails (user_id);
create index if not exists emails_contact_id_idx on public.emails (contact_id);

-- Keep contacts.updated_at fresh on update ----------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists contacts_set_updated_at on public.contacts;
create trigger contacts_set_updated_at
  before update on public.contacts
  for each row execute function public.set_updated_at();

-- Row Level Security ---------------------------------------------------------
alter table public.contacts enable row level security;
alter table public.emails enable row level security;

-- contacts policies
drop policy if exists "contacts_select_own" on public.contacts;
create policy "contacts_select_own" on public.contacts
  for select using (auth.uid() = user_id);

drop policy if exists "contacts_insert_own" on public.contacts;
create policy "contacts_insert_own" on public.contacts
  for insert with check (auth.uid() = user_id);

drop policy if exists "contacts_update_own" on public.contacts;
create policy "contacts_update_own" on public.contacts
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "contacts_delete_own" on public.contacts;
create policy "contacts_delete_own" on public.contacts
  for delete using (auth.uid() = user_id);

-- emails policies
drop policy if exists "emails_select_own" on public.emails;
create policy "emails_select_own" on public.emails
  for select using (auth.uid() = user_id);

drop policy if exists "emails_insert_own" on public.emails;
create policy "emails_insert_own" on public.emails
  for insert with check (auth.uid() = user_id);

drop policy if exists "emails_update_own" on public.emails;
create policy "emails_update_own" on public.emails
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "emails_delete_own" on public.emails;
create policy "emails_delete_own" on public.emails
  for delete using (auth.uid() = user_id);
