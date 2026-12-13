create table if not exists public.contact_leads (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  email text,
  service_interest text not null,
  message text not null,
  status text not null default 'NEW'
    check (status in ('NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'CLOSED')),
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists contact_leads_submitted_at_idx
  on public.contact_leads (submitted_at desc);
create index if not exists contact_leads_status_submitted_at_idx
  on public.contact_leads (status, submitted_at desc);

alter table public.contact_leads enable row level security;
revoke all on public.contact_leads from anon, authenticated;
grant select, insert, update, delete on public.contact_leads to service_role;

drop trigger if exists site_content_bump_cms_state on public.site_content;
create trigger site_content_bump_cms_state
  after insert or update or delete on public.site_content
  for each row execute function public.bump_cms_publication_state();

drop trigger if exists contact_leads_bump_cms_state on public.contact_leads;
create trigger contact_leads_bump_cms_state
  after insert or update or delete on public.contact_leads
  for each row execute function public.bump_cms_publication_state();
