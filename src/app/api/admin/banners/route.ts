import { NextResponse } from "next/server";
import { getRequiredAdmin, isOwner } from "@/lib/admin-access";
import { isImageKitConfigured, uploadToImageKit } from "@/lib/imagekit";
import { createSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabase/config";
import { CMS_CONNECTION_WARNING, CMS_MUTATION_ERROR, logCmsFailure } from "@/lib/supabase/cms";

function parseFeatureLabels(value: FormDataEntryValue | null): string[] {
  return String(value || "")
    .split(/\r?\n/)
    .map((label) => label.trim())
    .filter(Boolean)
    .slice(0, 6);
}

function parseBoolean(value: FormDataEntryValue | null, fallback: boolean): boolean {
  if (value === null) return fallback;
  return value === "true" || value === "on" || value === "1";
}

function validCtaHref(href: string): boolean {
  return (href.startsWith("/") && !href.startsWith("//"))
    || href.startsWith("#")
    || /^https?:\/\//i.test(href);
}

export async function GET() {
  const admin = await getRequiredAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSupabaseConfigured()) return NextResponse.json({ banners: [], configured: false, warning: CMS_CONNECTION_WARNING });

  try {
    const result = await createSupabaseAdminClient().from("hero_banners").select("*").order("display_order");
    if (result.error) throw result.error;
    return NextResponse.json({ banners: result.data, configured: true });
  } catch (error) {
    logCmsFailure("hero_banners.read", error);
    return NextResponse.json({ banners: [], configured: false, warning: CMS_CONNECTION_WARNING });
  }
}

export async function POST(req: Request) {
  const admin = await getRequiredAdmin();
  if (!admin || !isOwner(admin)) return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  if (!isSupabaseConfigured() || !isImageKitConfigured()) {
    return NextResponse.json({ error: CMS_MUTATION_ERROR + " ImageKit is also required for banner uploads." }, { status: 503 });
  }

  const formData = await req.formData();
  const title = String(formData.get("title") || "").trim();
  const subtitle = String(formData.get("subtitle") || "").trim();
  const eyebrow = String(formData.get("eyebrow") || "").trim();
  const brandLine = String(formData.get("brandLine") || "Janta Telecom · Wadala, Mumbai").trim();
  const ctaHref = String(formData.get("ctaHref") || "/services").trim() || "/services";
  const ctaLabel = String(formData.get("ctaLabel") || "Explore services").trim() || "Explore services";
  const file = formData.get("file");
  if (!title) return NextResponse.json({ error: "Banner title is required." }, { status: 400 });
  if (!validCtaHref(ctaHref)) return NextResponse.json({ error: "CTA link must be a site path, anchor or HTTP(S) URL." }, { status: 400 });
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Please select a banner image." }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "Hero banners must be image files." }, { status: 400 });
  }

  try {
    const asset = await uploadToImageKit({ file, folder: "/janta-telecom/banners" });
    if (!asset.fileId || !asset.url) throw new Error("ImageKit did not return a usable banner asset.");

    const result = await createSupabaseAdminClient()
      .from("hero_banners")
      .insert({
        title,
        subtitle,
        eyebrow,
        brand_line: brandLine,
        image_url: asset.url,
        image_file_id: asset.fileId,
        alt_text: String(formData.get("altText") || title).trim(),
        feature_labels: parseFeatureLabels(formData.get("featureLabels")),
        whatsapp_label: String(formData.get("whatsappLabel") || "WhatsApp us").trim(),
        call_label: String(formData.get("callLabel") || "Call now").trim(),
        cta_label: ctaLabel,
        cta_href: ctaHref,
        display_order: Number(formData.get("displayOrder") || 0),
        is_active: parseBoolean(formData.get("isActive"), true),
      })
      .select("*")
      .single();
    if (result.error) throw result.error;
    return NextResponse.json({ banner: result.data }, { status: 201 });
  } catch (error) {
    logCmsFailure("hero_banners.create", error);
    return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });
  }
}

export async function PATCH(req: Request) {
  const admin = await getRequiredAdmin();
  if (!admin || !isOwner(admin)) return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  if (!isSupabaseConfigured()) return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });

  const isMultipart = req.headers.get("content-type")?.includes("multipart/form-data");
  let id = "";
  let updates: Record<string, unknown> = {};
  let file: File | null = null;

  if (isMultipart) {
    const formData = await req.formData();
    id = String(formData.get("id") || "").trim();
    const title = String(formData.get("title") || "").trim();
    if (!id || !title) return NextResponse.json({ error: "Banner ID and title are required." }, { status: 400 });
    file = formData.get("file") instanceof File ? formData.get("file") as File : null;
    if (file && file.size > 0 && !file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Hero banners must be image files." }, { status: 400 });
    }
    updates = {
      title,
      subtitle: String(formData.get("subtitle") || "").trim(),
      eyebrow: String(formData.get("eyebrow") || "").trim(),
      brand_line: String(formData.get("brandLine") || "Janta Telecom · Wadala, Mumbai").trim(),
      alt_text: String(formData.get("altText") || title).trim(),
      feature_labels: parseFeatureLabels(formData.get("featureLabels")),
      whatsapp_label: String(formData.get("whatsappLabel") || "WhatsApp us").trim(),
      call_label: String(formData.get("callLabel") || "Call now").trim(),
      cta_label: String(formData.get("ctaLabel") || "Explore services").trim(),
      cta_href: String(formData.get("ctaHref") || "/services").trim() || "/services",
      display_order: Number(formData.get("displayOrder") || 0),
      is_active: parseBoolean(formData.get("isActive"), true),
    };
    if (!validCtaHref(String(updates.cta_href))) {
      return NextResponse.json({ error: "CTA link must be a site path, anchor or HTTP(S) URL." }, { status: 400 });
    }
  } else {
    const body = (await req.json()) as { id?: string; isActive?: boolean; displayOrder?: number; title?: string; subtitle?: string };
    id = String(body.id || "").trim();
    if (!id) return NextResponse.json({ error: "Banner ID is required." }, { status: 400 });
    updates = {
      is_active: body.isActive,
      display_order: body.displayOrder,
      title: body.title?.trim(),
      subtitle: body.subtitle?.trim(),
    };
  }

  try {
    if (file && file.size > 0) {
      if (!isImageKitConfigured()) {
        return NextResponse.json({ error: CMS_MUTATION_ERROR + " ImageKit is required for image updates." }, { status: 503 });
      }
      const asset = await uploadToImageKit({ file, folder: "/janta-telecom/banners" });
      updates.image_url = asset.url;
      updates.image_file_id = asset.fileId;
    }
    updates.updated_at = new Date().toISOString();
    const result = await createSupabaseAdminClient()
      .from("hero_banners")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();
    if (result.error) throw result.error;
    return NextResponse.json({ banner: result.data });
  } catch (error) {
    logCmsFailure("hero_banners.update", error);
    return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });
  }
}

export async function DELETE(req: Request) {
  const admin = await getRequiredAdmin();
  if (!admin || !isOwner(admin)) return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  if (!isSupabaseConfigured()) return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Banner ID is required." }, { status: 400 });
  try {
    const result = await createSupabaseAdminClient().from("hero_banners").delete().eq("id", id);
    if (result.error) throw result.error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    logCmsFailure("hero_banners.delete", error);
    return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });
  }
}
