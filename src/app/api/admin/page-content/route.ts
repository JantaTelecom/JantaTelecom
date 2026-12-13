import { NextResponse } from "next/server";
import { getRequiredAdmin, isOwner } from "@/lib/admin-access";
import { SITE_PAGE_DEFAULTS, isSitePageSlug, type SitePageSlug } from "@/lib/site-page-defaults";
import { CMS_CONNECTION_WARNING, CMS_MUTATION_ERROR, logCmsFailure } from "@/lib/supabase/cms";
import { createSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabase/config";
import { isJsonObject, mergeSitePageContent, SITE_PAGE_CONTENT_PREFIX } from "@/lib/site-pages";

export async function GET() {
  const admin = await getRequiredAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      pages: SITE_PAGE_DEFAULTS,
      configured: false,
      warning: CMS_CONNECTION_WARNING,
    });
  }

  try {
    const client = createSupabaseAdminClient();
    const initialRows = (Object.entries(SITE_PAGE_DEFAULTS) as Array<[SitePageSlug, unknown]>).map(([slug, value]) => ({
      content_key: SITE_PAGE_CONTENT_PREFIX + slug,
      value,
      is_active: true,
    }));
    const seeded = await client
      .from("site_content")
      .upsert(initialRows, { onConflict: "content_key", ignoreDuplicates: true });
    if (seeded.error) throw seeded.error;

    const keys = initialRows.map((row) => row.content_key);
    const result = await client
      .from("site_content")
      .select("content_key,value")
      .in("content_key", keys);
    if (result.error) throw result.error;

    const savedBySlug = new Map<string, unknown>();
    for (const row of result.data || []) {
      if (row.content_key.startsWith(SITE_PAGE_CONTENT_PREFIX)) {
        savedBySlug.set(row.content_key.slice(SITE_PAGE_CONTENT_PREFIX.length), row.value);
      }
    }

    return NextResponse.json({
      pages: {
        process: mergeSitePageContent("process", savedBySlug.get("process")),
        about: mergeSitePageContent("about", savedBySlug.get("about")),
        contact: mergeSitePageContent("contact", savedBySlug.get("contact")),
      },
      configured: true,
    });
  } catch (error) {
    logCmsFailure("site_content.admin_pages_read", error);
    return NextResponse.json({
      pages: SITE_PAGE_DEFAULTS,
      configured: false,
      warning: CMS_CONNECTION_WARNING,
    });
  }
}

export async function PATCH(req: Request) {
  const admin = await getRequiredAdmin();
  if (!admin || !isOwner(admin)) {
    return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Request body must be a JSON object." }, { status: 400 });
  }
  const input = body as { slug?: unknown; content?: unknown };

  if (typeof input.slug !== "string" || !isSitePageSlug(input.slug) || !isJsonObject(input.content)) {
    return NextResponse.json({ error: "A valid page and structured content are required." }, { status: 400 });
  }
  if (input.slug === "contact") {
    const details = input.content.contactDetails;
    const inquiry = input.content.inquiry;
    if (!isJsonObject(details) || !isJsonObject(inquiry)) {
      return NextResponse.json({ error: "Contact details and inquiry settings are required." }, { status: 400 });
    }

    const phones = details.phones;
    const serviceOptions = inquiry.formServiceOptions;
    const mapsUrl = typeof details.mapsUrl === "string" ? details.mapsUrl : "";
    let validMapsUrl = false;
    try {
      const parsed = new URL(mapsUrl);
      validMapsUrl = parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      validMapsUrl = false;
    }

    if (
      !Array.isArray(phones) ||
      !phones.some((phone) => typeof phone === "string" && /^\d{10,15}$/.test(phone.replace(/\D/g, ""))) ||
      typeof details.whatsappNumber !== "string" ||
      !/^\d{10,15}$/.test(details.whatsappNumber.replace(/\D/g, "")) ||
      typeof details.supportPhone !== "string" ||
      !/^\d{10,15}$/.test(details.supportPhone.replace(/\D/g, "")) ||
      typeof details.email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email) ||
      !validMapsUrl ||
      !Array.isArray(serviceOptions) ||
      !serviceOptions.some((option) => typeof option === "string" && option.trim().length > 0)
    ) {
      return NextResponse.json({
        error: "Keep at least one valid phone, WhatsApp number, email, Google Maps URL, and service option before saving Contact content.",
      }, { status: 400 });
    }

    details.phones = phones
      .filter((phone): phone is string => typeof phone === "string")
      .map((phone) => phone.replace(/\D/g, ""))
      .filter((phone) => /^\d{10,15}$/.test(phone));
    details.whatsappNumber = details.whatsappNumber.replace(/\D/g, "");
    details.supportPhone = details.supportPhone.replace(/\D/g, "");
    details.email = details.email.trim().toLowerCase();
    details.mapsUrl = mapsUrl.trim();
    inquiry.formServiceOptions = serviceOptions
      .filter((option): option is string => typeof option === "string")
      .map((option) => option.trim())
      .filter(Boolean);
  }

  try {
    const result = await createSupabaseAdminClient()
      .from("site_content")
      .upsert({
        content_key: SITE_PAGE_CONTENT_PREFIX + input.slug,
        value: input.content,
        is_active: true,
        updated_at: new Date().toISOString(),
      }, { onConflict: "content_key" })
      .select("content_key,value")
      .single();
    if (result.error) throw result.error;
    return NextResponse.json({
      slug: input.slug,
      content: mergeSitePageContent(input.slug, result.data.value),
    });
  } catch (error) {
    logCmsFailure(`site_content.admin_pages_update.${input.slug}`, error);
    return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });
  }
}
