import { NextResponse } from "next/server";
import { getRequiredAdmin, isOwner } from "@/lib/admin-access";
import { listServiceCatalog } from "@/lib/db";
import { createSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET() {
  const admin = await getRequiredAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ source: "local", services: listServiceCatalog(true) });
  }

  try {
    const supabase = createSupabaseAdminClient();
    const result = await supabase
      .from("services")
      .select("*, service_options(*)")
      .order("display_order", { ascending: true });
    if (result.error) throw result.error;
    return NextResponse.json({ source: "supabase", services: result.data });
  } catch {
    return NextResponse.json({ source: "local", services: listServiceCatalog(true) });
  }
}

export async function PATCH(req: Request) {
  const admin = await getRequiredAdmin();
  if (!admin || !isOwner(admin)) {
    return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase CMS is not configured." }, { status: 503 });
  }

  const body = (await req.json()) as {
    id?: string;
    title?: string;
    description?: string;
    tagline?: string;
    is_active?: boolean;
    display_order?: number;
  };
  if (!body.id) return NextResponse.json({ error: "Service ID is required." }, { status: 400 });

  const supabase = createSupabaseAdminClient();
  const result = await supabase
    .from("services")
    .update({
      title: body.title?.trim(),
      description: body.description?.trim(),
      tagline: body.tagline?.trim(),
      is_active: body.is_active,
      display_order: body.display_order,
      updated_at: new Date().toISOString(),
    })
    .eq("id", body.id)
    .select("*")
    .single();
  if (result.error) return NextResponse.json({ error: "Unable to update service." }, { status: 500 });
  return NextResponse.json({ service: result.data });
}

