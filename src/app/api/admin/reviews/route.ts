import { NextResponse } from "next/server";
import { getRequiredAdmin, isOwner } from "@/lib/admin-access";
import { isImageKitConfigured, uploadToImageKit } from "@/lib/imagekit";
import { CMS_CONNECTION_WARNING, CMS_MUTATION_ERROR, logCmsFailure } from "@/lib/supabase/cms";
import { createSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabase/config";

function numberValue(value: FormDataEntryValue | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function booleanValue(value: FormDataEntryValue | null, fallback: boolean): boolean {
  if (value === null) return fallback;
  return value === "true" || value === "on" || value === "1";
}

export async function GET() {
  const admin = await getRequiredAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ reviews: [], configured: false, warning: CMS_CONNECTION_WARNING });
  }

  try {
    const result = await createSupabaseAdminClient()
      .from("reviews")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (result.error) throw result.error;
    return NextResponse.json({ reviews: result.data, configured: true });
  } catch (error) {
    logCmsFailure("reviews.read", error);
    return NextResponse.json({ reviews: [], configured: false, warning: CMS_CONNECTION_WARNING });
  }
}

export async function POST(req: Request) {
  const admin = await getRequiredAdmin();
  if (!admin || !isOwner(admin)) return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  if (!isSupabaseConfigured()) return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });

  const formData = await req.formData();
  const reviewerName = String(formData.get("reviewerName") || "").trim();
  const reviewText = String(formData.get("reviewText") || "").trim();
  const rating = numberValue(formData.get("rating"), 5);
  const file = formData.get("file");
  if (!reviewerName || !reviewText) {
    return NextResponse.json({ error: "Reviewer name and review text are required." }, { status: 400 });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Rating must be between 1 and 5." }, { status: 400 });
  }
  if (file instanceof File && file.size > 0 && !file.type.startsWith("image/")) {
    return NextResponse.json({ error: "Reviewer images must be image files." }, { status: 400 });
  }
  if (file instanceof File && file.size > 0 && !isImageKitConfigured()) {
    return NextResponse.json({ error: CMS_MUTATION_ERROR + " ImageKit is required when uploading a reviewer image." }, { status: 503 });
  }

  try {
    const asset = file instanceof File && file.size > 0
      ? await uploadToImageKit({ file, folder: "/janta-telecom/reviews" })
      : null;
    const result = await createSupabaseAdminClient()
      .from("reviews")
      .insert({
        reviewer_name: reviewerName,
        reviewer_area: String(formData.get("reviewerArea") || "").trim(),
        service_label: String(formData.get("serviceLabel") || "").trim(),
        initials: String(formData.get("initials") || "").trim(),
        review_text: reviewText,
        rating,
        image_url: asset?.url || null,
        image_file_id: asset?.fileId || null,
        is_active: booleanValue(formData.get("isActive"), true),
        is_featured: booleanValue(formData.get("isFeatured"), false),
        display_order: numberValue(formData.get("displayOrder"), 0),
      })
      .select("*")
      .single();
    if (result.error) throw result.error;
    return NextResponse.json({ review: result.data }, { status: 201 });
  } catch (error) {
    logCmsFailure("reviews.create", error);
    return NextResponse.json({ error: CMS_MUTATION_ERROR + " Review could not be saved." }, { status: 503 });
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
    const reviewerName = String(formData.get("reviewerName") || "").trim();
    const reviewText = String(formData.get("reviewText") || "").trim();
    const rating = numberValue(formData.get("rating"), 5);
    file = formData.get("file") instanceof File ? formData.get("file") as File : null;
    if (!id || !reviewerName || !reviewText) {
      return NextResponse.json({ error: "Review ID, reviewer name and review text are required." }, { status: 400 });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5." }, { status: 400 });
    }
    if (file && file.size > 0 && !file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Reviewer images must be image files." }, { status: 400 });
    }
    updates = {
      reviewer_name: reviewerName,
      reviewer_area: String(formData.get("reviewerArea") || "").trim(),
      service_label: String(formData.get("serviceLabel") || "").trim(),
      initials: String(formData.get("initials") || "").trim(),
      review_text: reviewText,
      rating,
      is_active: booleanValue(formData.get("isActive"), true),
      is_featured: booleanValue(formData.get("isFeatured"), false),
      display_order: numberValue(formData.get("displayOrder"), 0),
    };
  } else {
    const body = (await req.json()) as {
      id?: string;
      isActive?: boolean;
      isFeatured?: boolean;
      displayOrder?: number;
    };
    id = String(body.id || "").trim();
    if (!id) return NextResponse.json({ error: "Review ID is required." }, { status: 400 });
    updates = {
      is_active: body.isActive,
      is_featured: body.isFeatured,
      display_order: body.displayOrder,
    };
  }

  try {
    if (file && file.size > 0) {
      if (!isImageKitConfigured()) {
        return NextResponse.json({ error: CMS_MUTATION_ERROR + " ImageKit is required for image updates." }, { status: 503 });
      }
      const asset = await uploadToImageKit({ file, folder: "/janta-telecom/reviews" });
      updates.image_url = asset.url;
      updates.image_file_id = asset.fileId;
    }
    updates.updated_at = new Date().toISOString();
    const result = await createSupabaseAdminClient()
      .from("reviews")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();
    if (result.error) throw result.error;
    return NextResponse.json({ review: result.data });
  } catch (error) {
    logCmsFailure("reviews.update", error);
    return NextResponse.json({ error: CMS_MUTATION_ERROR + " Review could not be updated." }, { status: 503 });
  }
}

export async function DELETE(req: Request) {
  const admin = await getRequiredAdmin();
  if (!admin || !isOwner(admin)) return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  if (!isSupabaseConfigured()) return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Review ID is required." }, { status: 400 });

  try {
    const result = await createSupabaseAdminClient().from("reviews").delete().eq("id", id);
    if (result.error) throw result.error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    logCmsFailure("reviews.delete", error);
    return NextResponse.json({ error: CMS_MUTATION_ERROR + " Review could not be deleted." }, { status: 503 });
  }
}
