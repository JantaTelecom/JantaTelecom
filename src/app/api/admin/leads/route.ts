import { NextResponse } from "next/server";
import { getRequiredAdmin } from "@/lib/admin-access";
import { CMS_CONNECTION_WARNING, CMS_MUTATION_ERROR, logCmsFailure } from "@/lib/supabase/cms";
import { createSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabase/config";

const LEAD_STATUSES = ["NEW", "CONTACTED", "QUALIFIED", "CONVERTED", "CLOSED"] as const;
type LeadStatus = (typeof LEAD_STATUSES)[number];

function isLeadStatus(value: unknown): value is LeadStatus {
  return typeof value === "string" && LEAD_STATUSES.includes(value as LeadStatus);
}

function isValidLeadId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function GET() {
  const admin = await getRequiredAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ leads: [], configured: false, warning: CMS_CONNECTION_WARNING });
  }

  try {
    const result = await createSupabaseAdminClient()
      .from("contact_leads")
      .select("id,customer_name,phone,email,service_interest,message,status,submitted_at,updated_at")
      .order("submitted_at", { ascending: false });
    if (result.error) throw result.error;
    return NextResponse.json({ leads: result.data, configured: true });
  } catch (error) {
    logCmsFailure("contact_leads.read", error);
    return NextResponse.json({ leads: [], configured: false, warning: CMS_CONNECTION_WARNING });
  }
}

export async function PATCH(request: Request) {
  const admin = await getRequiredAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Request body must be a JSON object." }, { status: 400 });
  }
  const input = body as Record<string, unknown>;

  if (!isValidLeadId(input.id)) {
    return NextResponse.json({ error: "A valid lead ID is required." }, { status: 400 });
  }

  const update: Record<string, string | null> = {};
  if (input.status !== undefined) {
    if (!isLeadStatus(input.status)) {
      return NextResponse.json({ error: "Choose a valid lead status." }, { status: 400 });
    }
    update.status = input.status;
  }

  const editableFields = [
    ["customerName", "customer_name", 120],
    ["phone", "phone", 15],
    ["email", "email", 254],
    ["serviceInterest", "service_interest", 200],
    ["message", "message", 5000],
  ] as const;

  for (const [inputKey, column, maxLength] of editableFields) {
    if (input[inputKey] === undefined) continue;
    if (typeof input[inputKey] !== "string") {
      return NextResponse.json({ error: "Lead details must be text." }, { status: 400 });
    }
    const value = input[inputKey].trim();
    if (value.length > maxLength || (inputKey !== "email" && !value)) {
      return NextResponse.json({ error: `Enter a valid ${inputKey.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)}.` }, { status: 400 });
    }
    if (inputKey === "phone" && !/^\d{10,15}$/.test(value.replace(/\D/g, ""))) {
      return NextResponse.json({ error: "Enter a valid phone number." }, { status: 400 });
    }
    if (inputKey === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    update[column] = inputKey === "email" && !value
      ? null
      : inputKey === "phone"
        ? value.replace(/\D/g, "")
        : value;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Provide at least one lead field to update." }, { status: 400 });
  }

  try {
    const result = await createSupabaseAdminClient()
      .from("contact_leads")
      .update({ ...update, updated_at: new Date().toISOString() })
      .eq("id", input.id)
      .select("id,customer_name,phone,email,service_interest,message,status,submitted_at,updated_at")
      .maybeSingle();
    if (result.error) throw result.error;
    if (!result.data) return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    return NextResponse.json({ lead: result.data });
  } catch (error) {
    logCmsFailure("contact_leads.update", error);
    return NextResponse.json({ error: CMS_MUTATION_ERROR + " The lead could not be updated." }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  const admin = await getRequiredAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });
  }

  const id = new URL(request.url).searchParams.get("id");
  if (!isValidLeadId(id)) {
    return NextResponse.json({ error: "A valid lead ID is required." }, { status: 400 });
  }

  try {
    const result = await createSupabaseAdminClient()
      .from("contact_leads")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (result.error) throw result.error;
    if (!result.data) return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logCmsFailure("contact_leads.delete", error);
    return NextResponse.json({ error: CMS_MUTATION_ERROR + " The lead could not be deleted." }, { status: 503 });
  }
}
