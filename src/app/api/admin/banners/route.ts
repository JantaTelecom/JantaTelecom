import { NextResponse } from "next/server";
import { getRequiredAdmin, isOwner } from "@/lib/admin-access";
import { createSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabase/config";
import { CMS_CONNECTION_WARNING, CMS_MUTATION_ERROR, logCmsFailure } from "@/lib/supabase/cms";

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
  if (!isSupabaseConfigured()) return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });

  const body = (await req.json()) as {
    title?: string;
    subtitle?: string;
    eyebrow?: string;
    imageUrl?: string;
    imageFileId?: string;
    altText?: string;
    ctaLabel?: string;
    ctaHref?: string;
    displayOrder?: number;
    isActive?: boolean;
  };
  if (!body.title?.trim() || !body.imageUrl?.trim()) {
    return NextResponse.json({ error: "Banner title and image URL are required." }, { status: 400 });
  }

  try {
    const result = await createSupabaseAdminClient()
      .from("hero_banners")
      .insert({
        title: body.title.trim(),
        subtitle: body.subtitle?.trim() || "",
        eyebrow: body.eyebrow?.trim() || "",
        image_url: body.imageUrl.trim(),
        image_file_id: body.imageFileId?.trim() || null,
        alt_text: body.altText?.trim() || body.title.trim(),
        cta_label: body.ctaLabel?.trim() || "Explore services",
        cta_href: body.ctaHref?.trim() || "/services",
        display_order: Number(body.displayOrder || 0),
        is_active: body.isActive !== false,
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

  const body = (await req.json()) as { id?: string; isActive?: boolean; displayOrder?: number; title?: string; subtitle?: string };
  if (!body.id) return NextResponse.json({ error: "Banner ID is required." }, { status: 400 });
  try {
    const result = await createSupabaseAdminClient()
      .from("hero_banners")
      .update({
        is_active: body.isActive,
        display_order: body.displayOrder,
        title: body.title?.trim(),
        subtitle: body.subtitle?.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", body.id)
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
