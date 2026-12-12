import { NextResponse } from "next/server";
import { getRequiredAdmin, isOwner } from "@/lib/admin-access";
import { createSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabase/config";
import { CMS_CONNECTION_WARNING, CMS_MUTATION_ERROR, logCmsFailure } from "@/lib/supabase/cms";

export async function GET() {
  const admin = await getRequiredAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSupabaseConfigured()) return NextResponse.json({ content: [], configured: false, warning: CMS_CONNECTION_WARNING });
  try {
    const result = await createSupabaseAdminClient().from("site_content").select("*").order("content_key");
    if (result.error) throw result.error;
    return NextResponse.json({ content: result.data, configured: true });
  } catch (error) {
    logCmsFailure("site_content.read", error);
    return NextResponse.json({ content: [], configured: false, warning: CMS_CONNECTION_WARNING });
  }
}

export async function PATCH(req: Request) {
  const admin = await getRequiredAdmin();
  if (!admin || !isOwner(admin)) return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  if (!isSupabaseConfigured()) return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });

  const body = (await req.json()) as { contentKey?: string; value?: unknown; isActive?: boolean };
  if (!body.contentKey?.trim() || body.value === undefined) {
    return NextResponse.json({ error: "Content key and value are required." }, { status: 400 });
  }
  try {
    const result = await createSupabaseAdminClient()
      .from("site_content")
      .upsert({
        content_key: body.contentKey.trim(),
        value: body.value,
        is_active: body.isActive !== false,
        updated_at: new Date().toISOString(),
      }, { onConflict: "content_key" })
      .select("*")
      .single();
    if (result.error) throw result.error;
    return NextResponse.json({ content: result.data });
  } catch (error) {
    logCmsFailure("site_content.update", error);
    return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });
  }
}
