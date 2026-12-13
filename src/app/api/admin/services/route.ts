import { NextResponse } from "next/server";
import { getRequiredAdmin, isOwner } from "@/lib/admin-access";
import { getAdminCmsServices } from "@/lib/cms-catalog";
import { listServiceCatalog } from "@/lib/db";
import { CMS_CONNECTION_WARNING, CMS_MUTATION_ERROR, logCmsFailure } from "@/lib/supabase/cms";
import { createSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabase/config";

function validSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

function numberValue(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function GET() {
  const admin = await getRequiredAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ source: "local", services: listServiceCatalog(true), warning: CMS_CONNECTION_WARNING });
  }

  try {
    const services = await getAdminCmsServices();
    return NextResponse.json({
      source: "supabase",
      services: services.map((service) => ({
        ...service,
        service_options: service.defaultSubServices.map((option, index) => ({
          id: option.id || `${service.id}-${option.key}`,
          option_key: option.key,
          name: option.name,
          description: option.description,
          price: option.price,
          timeline: option.timeline,
          is_active: option.isActive !== false,
          display_order: option.displayOrder ?? index + 1,
        })),
      })),
    });
  } catch (error) {
    logCmsFailure("services.read", error);
    return NextResponse.json({ source: "local", services: listServiceCatalog(true), warning: CMS_CONNECTION_WARNING });
  }
}

export async function POST(req: Request) {
  const admin = await getRequiredAdmin();
  if (!admin || !isOwner(admin)) return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  if (!isSupabaseConfigured()) return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });

  const body = (await req.json()) as {
    kind?: "service" | "subservice";
    serviceId?: string;
    slug?: string;
    title?: string;
    shortTitle?: string;
    category?: string;
    description?: string;
    tagline?: string;
    icon?: string;
    name?: string;
    optionKey?: string;
    price?: number;
    timeline?: string;
    displayOrder?: number;
    isActive?: boolean;
    isFeatured?: boolean;
    showInDirectory?: boolean;
  };

  try {
    const supabase = createSupabaseAdminClient();
    if (body.kind === "subservice") {
      const serviceId = String(body.serviceId || "").trim();
      const name = String(body.name || "").trim();
      const optionKey = String(body.optionKey || "").trim();
      if (!serviceId || !name || !optionKey) {
        return NextResponse.json({ error: "Service, option key and subservice name are required." }, { status: 400 });
      }
      const price = numberValue(body.price, -1);
      if (price < 0) return NextResponse.json({ error: "Subservice price cannot be negative." }, { status: 400 });
      const result = await supabase
        .from("service_options")
        .insert({
          service_id: serviceId,
          option_key: optionKey,
          name,
          description: String(body.description || "").trim(),
          price,
          timeline: String(body.timeline || "As advised").trim(),
          display_order: numberValue(body.displayOrder),
          is_active: body.isActive !== false,
        })
        .select("*")
        .single();
      if (result.error) throw result.error;
      return NextResponse.json({ subservice: result.data }, { status: 201 });
    }

    const slug = String(body.slug || "").trim().toLowerCase();
    const title = String(body.title || "").trim();
    if (!slug || !validSlug(slug) || !title) {
      return NextResponse.json({ error: "A valid service slug and title are required." }, { status: 400 });
    }
    const result = await supabase
      .from("services")
      .insert({
        slug,
        title,
        short_title: String(body.shortTitle || title).trim(),
        category: String(body.category || "Citizen Welfare").trim(),
        description: String(body.description || "").trim(),
        tagline: String(body.tagline || "").trim(),
        icon: String(body.icon || "document").trim(),
        is_active: body.isActive !== false,
        is_featured: body.isFeatured === true,
        show_in_directory: body.showInDirectory !== false,
        display_order: numberValue(body.displayOrder),
      })
      .select("*")
      .single();
    if (result.error) throw result.error;
    return NextResponse.json({ service: result.data }, { status: 201 });
  } catch (error) {
    logCmsFailure("services.create", error);
    const message = error instanceof Error && error.message.toLowerCase().includes("duplicate")
      ? "A service or subservice with that key already exists."
      : CMS_MUTATION_ERROR + " Service could not be created.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}

export async function PATCH(req: Request) {
  const admin = await getRequiredAdmin();
  if (!admin || !isOwner(admin)) return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  if (!isSupabaseConfigured()) return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });

  const body = (await req.json()) as {
    kind?: "service" | "subservice";
    id?: string;
    slug?: string;
    title?: string;
    shortTitle?: string;
    category?: string;
    description?: string;
    tagline?: string;
    icon?: string;
    optionKey?: string;
    name?: string;
    price?: number;
    timeline?: string;
    displayOrder?: number;
    isActive?: boolean;
    isFeatured?: boolean;
    showInDirectory?: boolean;
    is_active?: boolean;
  };
  const id = String(body.id || "").trim();
  if (!id) return NextResponse.json({ error: "Record ID is required." }, { status: 400 });

  try {
    const supabase = createSupabaseAdminClient();
    if (body.kind === "subservice") {
      const price = numberValue(body.price, -1);
      if (price < 0) return NextResponse.json({ error: "Subservice price cannot be negative." }, { status: 400 });
      const result = await supabase
        .from("service_options")
        .update({
          option_key: body.optionKey?.trim(),
          name: body.name?.trim(),
          description: body.description?.trim(),
          price,
          timeline: body.timeline?.trim(),
          display_order: body.displayOrder,
          is_active: body.isActive,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select("*")
        .single();
      if (result.error) throw result.error;
      return NextResponse.json({ subservice: result.data });
    }

    if (body.slug && !validSlug(body.slug.trim().toLowerCase())) {
      return NextResponse.json({ error: "Service slug can contain lowercase letters, numbers and hyphens only." }, { status: 400 });
    }
    const result = await supabase
      .from("services")
      .update({
        slug: body.slug?.trim().toLowerCase(),
        title: body.title?.trim(),
        short_title: body.shortTitle?.trim(),
        category: body.category?.trim(),
        description: body.description?.trim(),
        tagline: body.tagline?.trim(),
        icon: body.icon?.trim(),
        is_active: body.isActive ?? body.is_active,
        is_featured: body.isFeatured,
        show_in_directory: body.showInDirectory,
        display_order: body.displayOrder,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single();
    if (result.error) throw result.error;
    return NextResponse.json({ service: result.data });
  } catch (error) {
    logCmsFailure("services.update", error);
    return NextResponse.json({ error: CMS_MUTATION_ERROR + " Service could not be updated." }, { status: 503 });
  }
}

export async function DELETE(req: Request) {
  const admin = await getRequiredAdmin();
  if (!admin || !isOwner(admin)) return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  if (!isSupabaseConfigured()) return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });

  const params = new URL(req.url).searchParams;
  const id = params.get("id");
  const kind = params.get("kind") === "subservice" ? "subservice" : "service";
  if (!id) return NextResponse.json({ error: "Record ID is required." }, { status: 400 });

  try {
    const table = kind === "subservice" ? "service_options" : "services";
    const result = await createSupabaseAdminClient().from(table).delete().eq("id", id);
    if (result.error) throw result.error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    logCmsFailure("services.delete", error);
    return NextResponse.json({ error: CMS_MUTATION_ERROR + " Record could not be deleted." }, { status: 503 });
  }
}
