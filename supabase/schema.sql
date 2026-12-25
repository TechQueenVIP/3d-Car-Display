-- ApexDrive 3D — inquiry storage for the Request Quote / Book Test Drive flow.
-- Run this in the Supabase SQL editor, then set these env vars in Vercel:
--   SUPABASE_URL=https://<project-ref>.supabase.co
--   SUPABASE_SERVICE_ROLE_KEY=<service-role-key>   (server-only, never exposed to Vite)

create extension if not exists pgcrypto;

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  reference text not null unique,
  vehicle_id text not null,
  build_code text not null,
  intent text not null check (intent in ('test-drive', 'quote')),
  name text not null,
  email text not null,
  phone text not null,
  preferred_date date not null,
  configuration jsonb not null,
  source_url text,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed'))
);

create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);
create index if not exists inquiries_status_idx on public.inquiries (status);

alter table public.inquiries enable row level security;

-- No public policies on purpose: the API route writes with the service-role key.
-- Dealership staff can read rows from the Supabase dashboard (or add an authenticated policy in V1.1).
