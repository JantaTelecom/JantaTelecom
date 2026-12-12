-- Janta Telecom admin, CMS, application and media schema.
-- Apply this migration in the Supabase SQL editor or through the Supabase CLI.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default 'Janta Telecom Admin',
  role text not null default 'STAFF' check (role in ('OWNER', 'STAFF')),
  branch_id text not null default 'ALL',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  short_title text,
  category text not null default 'Citizen Welfare',
  description text not null default '',
  tagline text not null default '',
  icon text,
  form_fields jsonb not null default '[]'::jsonb,
  upload_fields jsonb not null default '[]'::jsonb,
  required_docs jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.service_options (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  option_key text not null,
  name text not null,
  description text not null default '',
  price numeric(12, 2) not null default 0 check (price >= 0),
  timeline text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (service_id, option_key)
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  legacy_customer_id integer unique,
  full_name text not null,
  mobile text not null,
  email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.service_applications (
  id uuid primary key default gen_random_uuid(),
  order_id text not null unique,
  service_id uuid references public.services(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  service_slug text not null,
  service_title text not null,
  sub_service_key text not null,
  sub_service_name text not null,
  branch_id text not null default 'WADALA_WEST',
  applicant_name text not null,
  mobile text not null,
  email text not null,
  form_data jsonb not null default '{}'::jsonb,
  fee_amount numeric(12, 2) not null default 0 check (fee_amount >= 0),
  payment_status text not null default 'PENDING',
  payment_method text not null default 'Online Application',
  payment_txn_id text,
  status text not null default 'PAID_PENDING_VERIFICATION',
  admin_notes text,
  assigned_staff_id uuid references public.admin_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.application_documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.service_applications(id) on delete cascade,
  document_key text not null,
  label text not null,
  file_id text,
  file_url text,
  local_path text,
  file_name text not null,
  mime_type text,
  size_bytes bigint,
  created_at timestamptz not null default now(),
  unique (application_id, document_key)
);

create table if not exists public.application_events (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.service_applications(id) on delete cascade,
  status text not null,
  title text not null,
  description text not null default '',
  actor text not null default 'System',
  created_at timestamptz not null default now()
);

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'IMAGE' check (kind in ('IMAGE', 'BANNER', 'DOCUMENT')),
  file_id text not null unique,
  url text not null,
  file_path text,
  file_name text not null,
  mime_type text,
  size_bytes bigint,
  alt_text text not null default '',
  folder text not null default '/',
  is_active boolean not null default true,
  created_by uuid references public.admin_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.hero_banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  eyebrow text not null default '',
  image_url text not null,
  image_file_id text,
  alt_text text not null default '',
  cta_label text not null default 'Explore services',
  cta_href text not null default '/services',
  is_active boolean not null default true,
  display_order integer not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  created_by uuid references public.admin_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_content (
  id uuid primary key default gen_random_uuid(),
  content_key text not null unique,
  value jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  updated_by uuid references public.admin_users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create index if not exists services_active_order_idx on public.services (is_active, display_order);
create index if not exists applications_status_created_idx on public.service_applications (status, created_at desc);
create index if not exists applications_mobile_idx on public.service_applications (mobile);
create index if not exists applications_email_idx on public.service_applications (email);
create index if not exists application_events_application_idx on public.application_events (application_id, created_at desc);
create index if not exists hero_banners_active_order_idx on public.hero_banners (is_active, display_order);

create or replace function public.is_active_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where id = auth.uid() and is_active = true
  );
$$;

alter table public.admin_users enable row level security;
alter table public.services enable row level security;
alter table public.service_options enable row level security;
alter table public.customers enable row level security;
alter table public.service_applications enable row level security;
alter table public.application_documents enable row level security;
alter table public.application_events enable row level security;
alter table public.media_assets enable row level security;
alter table public.hero_banners enable row level security;
alter table public.site_content enable row level security;

-- RLS controls which rows are visible, while table grants control whether the
-- API roles can access the tables at all. Keep elevated access server-side.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.services, public.service_options, public.hero_banners, public.site_content
  to anon, authenticated;
grant select, insert, update, delete on public.admin_users, public.services,
  public.service_options, public.customers, public.service_applications,
  public.application_documents, public.application_events, public.media_assets,
  public.hero_banners, public.site_content to service_role;
grant usage, select on all sequences in schema public to service_role;

drop policy if exists admin_users_self_read on public.admin_users;
create policy admin_users_self_read on public.admin_users
  for select to authenticated using (id = auth.uid() or public.is_active_admin());

drop policy if exists public_active_services_read on public.services;
create policy public_active_services_read on public.services
  for select to anon, authenticated using (is_active = true);
drop policy if exists admin_services_manage on public.services;
create policy admin_services_manage on public.services
  for all to authenticated using (public.is_active_admin()) with check (public.is_active_admin());

drop policy if exists public_active_options_read on public.service_options;
create policy public_active_options_read on public.service_options
  for select to anon, authenticated using (is_active = true);
drop policy if exists admin_options_manage on public.service_options;
create policy admin_options_manage on public.service_options
  for all to authenticated using (public.is_active_admin()) with check (public.is_active_admin());

drop policy if exists admin_customers_manage on public.customers;
create policy admin_customers_manage on public.customers
  for all to authenticated using (public.is_active_admin()) with check (public.is_active_admin());
drop policy if exists admin_applications_manage on public.service_applications;
create policy admin_applications_manage on public.service_applications
  for all to authenticated using (public.is_active_admin()) with check (public.is_active_admin());
drop policy if exists admin_documents_manage on public.application_documents;
create policy admin_documents_manage on public.application_documents
  for all to authenticated using (public.is_active_admin()) with check (public.is_active_admin());
drop policy if exists admin_events_manage on public.application_events;
create policy admin_events_manage on public.application_events
  for all to authenticated using (public.is_active_admin()) with check (public.is_active_admin());

drop policy if exists admin_media_manage on public.media_assets;
create policy admin_media_manage on public.media_assets
  for all to authenticated using (public.is_active_admin()) with check (public.is_active_admin());
drop policy if exists admin_banners_manage on public.hero_banners;
create policy admin_banners_manage on public.hero_banners
  for all to authenticated using (public.is_active_admin()) with check (public.is_active_admin());
drop policy if exists public_active_banners_read on public.hero_banners;
create policy public_active_banners_read on public.hero_banners
  for select to anon, authenticated
  using (is_active = true and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now()));
drop policy if exists admin_content_manage on public.site_content;
create policy admin_content_manage on public.site_content
  for all to authenticated using (public.is_active_admin()) with check (public.is_active_admin());
drop policy if exists public_active_content_read on public.site_content;
create policy public_active_content_read on public.site_content
  for select to anon, authenticated using (is_active = true);

insert into public.services (slug, title, short_title, category, description, tagline, display_order)
values
  ('marriage-certificate', 'Marriage Certificate', 'Marriage Certificate', 'Marriage & Civil', 'Maharashtra registration assistance from document review to appointment.', 'Complete registration support', 1),
  ('nikah-nama', 'Nikah Nama', 'Nikah Nama', 'Marriage & Civil', 'Typed, bilingual and digitised Nikah Nama services.', 'Clear, verified documentation', 2),
  ('gazette', 'Gazette Name Change', 'Gazette', 'Marriage & Civil', 'Maharashtra Gazette name and surname change filing support.', 'Publish your official name change', 3),
  ('aadhaar', 'Aadhaar Address Change', 'Aadhaar Address Change', 'Identity', 'Address update form and supporting proof assistance.', 'Update your address with confidence', 4),
  ('pan-card', 'PAN Card', 'PAN Card', 'Identity & Tax', 'New PAN, correction, reprint and minor PAN assistance.', 'Fast, guided PAN filing', 5)
on conflict (slug) do update set title = excluded.title, short_title = excluded.short_title, category = excluded.category, description = excluded.description, tagline = excluded.tagline, updated_at = now();

insert into public.service_options (service_id, option_key, name, description, price, timeline)
select id, 'DEFAULT', title, description, 0, 'As advised'
from public.services
where slug in ('marriage-certificate', 'nikah-nama', 'gazette', 'aadhaar', 'pan-card')
  and not exists (
    select 1 from public.service_options existing
    where existing.service_id = public.services.id and existing.option_key = 'DEFAULT'
  );

do $$
begin
  alter publication supabase_realtime add table public.services, public.service_options, public.service_applications, public.application_events, public.media_assets, public.hero_banners, public.site_content;
exception when duplicate_object then
  null;
end $$;
