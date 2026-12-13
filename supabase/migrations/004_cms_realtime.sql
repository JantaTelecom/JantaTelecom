-- A public revision marker lets anonymous clients observe every CMS change,
-- including transitions that make a row stop matching its public RLS policy.
create table if not exists public.cms_publication_state (
  id smallint primary key check (id = 1),
  changed_at timestamptz not null default clock_timestamp()
);

insert into public.cms_publication_state (id)
values (1)
on conflict (id) do nothing;

alter table public.cms_publication_state enable row level security;

grant select on public.cms_publication_state to anon, authenticated, service_role;
grant update on public.cms_publication_state to service_role;

drop policy if exists public_cms_publication_state_read on public.cms_publication_state;
create policy public_cms_publication_state_read
  on public.cms_publication_state
  for select to anon, authenticated
  using (true);

create or replace function public.bump_cms_publication_state()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.cms_publication_state
  set changed_at = clock_timestamp()
  where id = 1;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function public.bump_cms_publication_state() from public, anon, authenticated;
grant execute on function public.bump_cms_publication_state() to service_role;

drop trigger if exists hero_banners_bump_cms_state on public.hero_banners;
create trigger hero_banners_bump_cms_state
  after insert or update or delete on public.hero_banners
  for each row execute function public.bump_cms_publication_state();

drop trigger if exists services_bump_cms_state on public.services;
create trigger services_bump_cms_state
  after insert or update or delete on public.services
  for each row execute function public.bump_cms_publication_state();

drop trigger if exists service_options_bump_cms_state on public.service_options;
create trigger service_options_bump_cms_state
  after insert or update or delete on public.service_options
  for each row execute function public.bump_cms_publication_state();

drop trigger if exists reviews_bump_cms_state on public.reviews;
create trigger reviews_bump_cms_state
  after insert or update or delete on public.reviews
  for each row execute function public.bump_cms_publication_state();

do $$
begin
  alter publication supabase_realtime add table public.cms_publication_state;
exception when duplicate_object then
  null;
end $$;
