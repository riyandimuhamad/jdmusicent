-- Invitation packages: the package (premium / eksklusif / luxury) is stored per
-- client instead of being derived from the theme. Safe to run again.

alter table public.clients add column if not exists tier text;
alter table public.clients drop constraint if exists clients_tier_check;
alter table public.clients add constraint clients_tier_check check (tier is null or tier in ('premium', 'eksklusif', 'luxury'));

-- Last day the invitation is online; set when the admin first activates it.
alter table public.clients add column if not exists "activeUntil" text;

-- Eksklusif and Luxury content.
alter table public.clients add column if not exists story jsonb not null default '[]'::jsonb;
alter table public.clients add column if not exists livestream jsonb not null default '{}'::jsonb;

-- Live-music bookings record which invitation package was added.
alter table public.bookings add column if not exists "invitationPackage" text;

-- Clients from before this change have tier = null. The app then falls back to the
-- package their theme used to imply (see clientPackageId in src/data/invitation-packages.js),
-- so nobody loses the cover or features they paid for. The admin can set it explicitly.
