# Supabase CMS setup

Apply the migrations in order:

1. `migrations/001_janta_admin.sql`
2. `migrations/002_content_management.sql`
3. `migrations/003_seed_legacy_reviews.sql`
4. `migrations/004_cms_realtime.sql`
5. `migrations/005_page_content_and_leads.sql`
6. `migrations/006_public_active_reviews.sql`

The schema includes CMS tables and admin policies for hero banners, services and service options, reviews, and media. The migrations also seed the existing site testimonials as active, featured review records. Migration 004 adds a public revision marker that broadcasts CMS changes even when an edited row becomes hidden by its public RLS policy. Migration 005 adds secure contact-lead storage and broadcasts lead and page-content changes through that marker. `contact_leads` has RLS enabled and grants no direct anonymous or authenticated-client table access; website submissions and admin CRUD go through validated server routes. The admin page editor initializes Process, About, and Contact entries in `site_content` with the current website copy on first load.

Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_SUPABASE_ANON_KEY`), and the server-only `SUPABASE_SERVICE_ROLE_KEY`. Image uploads require `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT`, `NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY`, and the server-only `IMAGEKIT_PRIVATE_KEY`.

All active reviews are publicly visible; featured reviews are ordered first on the public site.

Banner, reviewer, and managed page images are uploaded to ImageKit. Their URLs and ImageKit file IDs are saved with the CMS records. Open public pages refresh from Supabase Realtime when hero banner, service, subservice, review, page-content, or contact-lead records change. Website enquiries are persisted in `contact_leads` before the visitor is redirected to WhatsApp.
