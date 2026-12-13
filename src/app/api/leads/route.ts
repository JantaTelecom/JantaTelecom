import { NextResponse } from "next/server";
import { createSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabase/config";
import { CMS_MUTATION_ERROR, logCmsFailure } from "@/lib/supabase/cms";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Please submit valid enquiry details." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Please submit valid enquiry details." }, { status: 400 });
  }
  const input = body as Record<string, unknown>;

  const customerName = typeof input.customerName === "string" ? input.customerName.trim() : "";
  const phone = typeof input.phone === "string" ? input.phone.replace(/\D/g, "") : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const serviceInterest = typeof input.serviceInterest === "string" ? input.serviceInterest.trim() : "";
  const message = typeof input.message === "string" ? input.message.trim() : "";

  if (customerName.length < 2 || customerName.length > 120) {
    return NextResponse.json({ error: "Enter a name between 2 and 120 characters." }, { status: 400 });
  }
  if (!/^\d{10,15}$/.test(phone)) {
    return NextResponse.json({ error: "Enter a valid phone number with 10 to 15 digits." }, { status: 400 });
  }
  if (email && (email.length > 254 || !EMAIL_PATTERN.test(email))) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (serviceInterest.length < 2 || serviceInterest.length > 200) {
    return NextResponse.json({ error: "Select the service you are interested in." }, { status: 400 });
  }
  if (message.length < 2 || message.length > 5000) {
    return NextResponse.json({ error: "Enter a message between 2 and 5,000 characters." }, { status: 400 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: CMS_MUTATION_ERROR }, { status: 503 });
  }

  try {
    const result = await createSupabaseAdminClient()
      .from("contact_leads")
      .insert({
        customer_name: customerName,
        phone,
        email: email || null,
        service_interest: serviceInterest,
        message,
      })
      .select("id,submitted_at")
      .single();
    if (result.error) throw result.error;
    return NextResponse.json({ lead: result.data }, { status: 201 });
  } catch (error) {
    logCmsFailure("contact_leads.create", error);
    return NextResponse.json({ error: CMS_MUTATION_ERROR + " The enquiry could not be saved." }, { status: 503 });
  }
}
