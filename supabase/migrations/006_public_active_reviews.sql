-- Keep the public database policy aligned with the homepage review query.
-- Featured reviews are ordered first; active reviews are all visible.
drop policy if exists public_featured_reviews_read on public.reviews;

create policy public_active_reviews_read on public.reviews
  for select to anon, authenticated
  using (is_active = true);
