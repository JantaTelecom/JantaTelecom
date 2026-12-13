-- Janta Telecom content management expansion.
-- Apply after 001_janta_admin.sql.

alter table public.hero_banners
  add column if not exists brand_line text not null default 'Janta Telecom · Wadala, Mumbai',
  add column if not exists feature_labels jsonb not null default '["Guided applications", "Clear document lists", "Local support"]'::jsonb,
  add column if not exists whatsapp_label text not null default 'WhatsApp us',
  add column if not exists call_label text not null default 'Call now';

alter table public.services
  add column if not exists is_featured boolean not null default false,
  add column if not exists show_in_directory boolean not null default true,
  add column if not exists process_steps jsonb not null default '[]'::jsonb,
  add column if not exists compliance_note text,
  add column if not exists supports_qr_verification boolean not null default false;

alter table public.service_options
  add column if not exists display_order integer not null default 0;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  reviewer_name text not null,
  reviewer_area text not null default '',
  service_label text not null default '',
  initials text not null default '',
  review_text text not null,
  rating smallint not null default 5 check (rating between 1 and 5),
  image_url text,
  image_file_id text,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  display_order integer not null default 0,
  created_by uuid references public.admin_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reviews_public_order_idx
  on public.reviews (is_active, is_featured, display_order, created_at desc);

-- Preserve the existing homepage emphasis when these rows already exist.
update public.services
set is_featured = true
where slug in ('marriage-certificate', 'nikah-nama', 'gazette', 'aadhaar', 'pan-card');

grant select on public.reviews to anon, authenticated;
grant select, insert, update, delete on public.reviews to service_role;

alter table public.reviews enable row level security;

drop policy if exists admin_reviews_manage on public.reviews;
create policy admin_reviews_manage on public.reviews
  for all to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

drop policy if exists public_featured_reviews_read on public.reviews;
create policy public_featured_reviews_read on public.reviews
  for select to anon, authenticated
  using (is_active = true and is_featured = true);

do $$
begin
  alter publication supabase_realtime add table public.reviews;
exception when duplicate_object then
  null;
end $$;
