import "server-only";

import { createSupabaseAdminClient, isSupabaseConfigured } from "./config";

export interface MirroredDocument {
  key: string;
  label: string;
  fileName: string;
  localPath?: string;
  fileId?: string;
  url?: string;
  mimeType?: string;
  sizeBytes?: number;
}

interface MirroredCustomer {
  id: string;
}

interface MirroredApplication {
  id: string;
  orderId: string;
}

interface ApplicationInput {
  orderId: string;
  serviceSlug: string;
  serviceTitle: string;
  subServiceKey: string;
  subServiceName: string;
  branchId: string;
  applicantName: string;
  mobile: string;
  email: string;
  formData: Record<string, unknown>;
  feeAmount: number;
  paymentMethod: string;
  paymentTxnId: string;
  status: string;
  paymentStatus: string;
  customer: { legacyId: number; fullName: string; mobile: string; email: string };
  documents: MirroredDocument[];
}

async function upsertCustomer(input: ApplicationInput["customer"]): Promise<MirroredCustomer> {
  const supabase = createSupabaseAdminClient();
  const existing = await supabase
    .from("customers")
    .select("id")
    .eq("legacy_customer_id", input.legacyId)
    .maybeSingle();
  if (existing.error) throw existing.error;
  if (existing.data) return existing.data as MirroredCustomer;

  const inserted = await supabase
    .from("customers")
    .insert({
      legacy_customer_id: input.legacyId,
      full_name: input.fullName,
      mobile: input.mobile,
      email: input.email,
    })
    .select("id")
    .single();
  if (inserted.error) throw inserted.error;
  return inserted.data as MirroredCustomer;
}

export async function mirrorCustomer(input: {
  legacyId: number;
  fullName: string;
  mobile: string;
  email: string;
}): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    await upsertCustomer(input);
  } catch (error) {
    console.warn("Supabase customer mirror failed; local customer was retained.", error);
  }
}

async function upsertApplication(input: ApplicationInput, customer: MirroredCustomer): Promise<MirroredApplication> {
  const supabase = createSupabaseAdminClient();
  const service = await supabase
    .from("services")
    .select("id")
    .eq("slug", input.serviceSlug)
    .maybeSingle();
  if (service.error) throw service.error;

  const payload = {
    order_id: input.orderId,
    service_id: service.data?.id || null,
    customer_id: customer.id,
    service_slug: input.serviceSlug,
    service_title: input.serviceTitle,
    sub_service_key: input.subServiceKey,
    sub_service_name: input.subServiceName,
    branch_id: input.branchId,
    applicant_name: input.applicantName,
    mobile: input.mobile,
    email: input.email,
    form_data: input.formData,
    fee_amount: input.feeAmount,
    payment_status: input.paymentStatus,
    payment_method: input.paymentMethod,
    payment_txn_id: input.paymentTxnId,
    status: input.status,
    updated_at: new Date().toISOString(),
  };
  const upserted = await supabase
    .from("service_applications")
    .upsert(payload, { onConflict: "order_id" })
    .select("id, order_id")
    .single();
  if (upserted.error) throw upserted.error;
  return { id: String(upserted.data.id), orderId: String(upserted.data.order_id) };
}

async function mirrorDocuments(application: MirroredApplication, documents: MirroredDocument[]): Promise<void> {
  if (documents.length === 0) return;
  const supabase = createSupabaseAdminClient();
  const rows = documents.map((document) => ({
    application_id: application.id,
    document_key: document.key,
    label: document.label,
    file_id: document.fileId || null,
    file_url: document.url || null,
    local_path: document.localPath || null,
    file_name: document.fileName,
    mime_type: document.mimeType || null,
    size_bytes: document.sizeBytes || null,
  }));
  const result = await supabase
    .from("application_documents")
    .upsert(rows, { onConflict: "application_id,document_key" });
  if (result.error) throw result.error;
}

export async function mirrorApplication(input: ApplicationInput): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const customer = await upsertCustomer(input.customer);
    const application = await upsertApplication(input, customer);
    await mirrorDocuments(application, input.documents);
    const supabase = createSupabaseAdminClient();
    const event = await supabase.from("application_events").insert({
      application_id: application.id,
      status: input.status,
      title: "Application received",
      description: "Application submitted through the Janta Telecom website.",
      actor: "Customer",
    });
    if (event.error) throw event.error;
  } catch (error) {
    console.warn("Supabase application mirror failed; local order was retained.", error);
  }
}

export async function mirrorApplicationStatus(input: {
  orderId: string;
  status: string;
  adminNotes?: string | null;
  actor: string;
}): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const supabase = createSupabaseAdminClient();
    const application = await supabase
      .from("service_applications")
      .select("id")
      .eq("order_id", input.orderId)
      .maybeSingle();
    if (application.error) throw application.error;
    if (!application.data) return;

    const update = await supabase
      .from("service_applications")
      .update({ status: input.status, admin_notes: input.adminNotes || null, updated_at: new Date().toISOString() })
      .eq("id", application.data.id);
    if (update.error) throw update.error;

    const event = await supabase.from("application_events").insert({
      application_id: application.data.id,
      status: input.status,
      title: `Application updated to ${input.status}`,
      description: input.adminNotes || "Status updated by an administrator.",
      actor: input.actor,
    });
    if (event.error) throw event.error;
  } catch (error) {
    console.warn("Supabase application status sync failed; local order was retained.", error);
  }
}
