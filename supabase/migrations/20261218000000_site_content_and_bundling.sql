-- JD Music Entertainment: dynamic public site content & live-music bundling rules.
-- Safe to run multiple times (`add column if not exists`).

begin;

alter table public.settings add column if not exists bundling jsonb not null default '{}'::jsonb;
alter table public.settings add column if not exists content jsonb not null default '{}'::jsonb;

commit;
