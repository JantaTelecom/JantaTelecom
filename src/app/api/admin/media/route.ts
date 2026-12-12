import { NextResponse } from "next/server";
import { getRequiredAdmin, isOwner } from "@/lib/admin-access";
import { uploadToImageKit, isImageKitConfigured } from "@/lib/imagekit";
import { createSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabase/config";
import { CMS_CONNECTION_WARNING, CMS_MUTATION_ERROR, logCmsFailure } from "@/lib/supabase/cms";

export async function GET() {
  const admin = await getRequiredAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSupabaseConfigured()) return NextResponse.json({ media: [], configured: false, warning: CMS_CONNECTION_WARNING });
  try {
    const result = await createSupabaseAdminClient().from("media_assets").select("*").order("created_at", { ascending: false });
    if (result.error) throw result.error;
    return NextResponse.json({ media: result.data, configured: true });
  } catch (error) {
    logCmsFailure("media_assets.read", error);
    return NextResponse.json({ media: [], configured: false, warning: CMS_CONNECTION_WARNING });
  }
}

export async function POST(req: Request) {
  const admin = await getRequiredAdmin();
  if (!admin || !isOwner(admin)) return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  if (!isSupabaseConfigured() || !isImageKitConfigured()) {
    return NextResponse.json({ error: CMS_MUTATION_ERROR + " ImageKit is also required for uploads." }, { status: 503 });
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Please select an image or document." }, { status: 400 });
  }
  const kind = String(formData.get("kind") || "IMAGE").toUpperCase();
  if (!["IMAGE", "BANNER", "DOCUMENT"].includes(kind)) {
    return NextResponse.json({ error: "Invalid media type." }, { status: 400 });
  }

  try {
    const asset = await uploadToImageKit({
      file,
      folder: kind === "BANNER" ? "/janta-telecom/banners" : "/janta-telecom/media",
      isPrivateFile: kind === "DOCUMENT",
    });
    const result = await createSupabaseAdminClient()
      .from("media_assets")
      .insert({
        kind,
        file_id: asset.fileId,
        url: asset.url,
        file_path: asset.filePath,
        file_name: asset.name,
        mime_type: asset.mimeType || file.type || null,
        size_bytes: asset.size || file.size,
        alt_text: String(formData.get("altText") || file.name),
        folder: kind === "BANNER" ? "/janta-telecom/banners" : "/janta-telecom/media",
      })
      .select("*")
      .single();
    if (result.error) throw result.error;
    return NextResponse.json({ media: result.data }, { status: 201 });
  } catch (error) {
    logCmsFailure("media_assets.create", error);
    return NextResponse.json({ error: CMS_MUTATION_ERROR + " Upload failed." }, { status: 503 });
  }
}

export async function DELETE(req: Request) {
  const admin = await getRequiredAdmin();
  if (!admin || !isOwner(admin)) return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  if (!isSupabaseConfigured()) return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Media ID is required." }, { status: 400 });
  try {
    const result = await createSupabaseAdminClient().from("media_assets").delete().eq("id", id);
    if (result.error) throw result.error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    logCmsFailure("media_assets.delete", error);
    return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });
  }
}
