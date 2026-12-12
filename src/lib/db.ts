import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./auth";
import { DIGITAL_MODULES } from "./modules";
import { getDataDir, getStorageRoot } from "./runtime-paths";
import { buildSampleSlipPdf, writeSeedAssets } from "./storage";
import type {
  ApplicantCategory,
  Branch,
  CorrectionDetails,
  CustomerUser,
  OrderEvent,
  OrderStatus,
  PanOrder,
  PanServiceType,
  ProviderName,
  ServiceCatalogEntry,
  ServiceOrder,
  ServiceOrderAttachment,
  ServiceOrderStatus,
  StaffUser,
  SupportTicket,
  WhatsAppLog,
} from "./types";

const DATA_DIR = getDataDir();
const DB_PATH = path.join(DATA_DIR, "janta-telecom.db");

let dbInstance: DatabaseSync | null = null;

function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  try {
    db.exec("PRAGMA journal_mode = WAL;");
  } catch {
    // Fallback cleanly if WAL is unsupported in an ephemeral container
  }
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      mobile TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS pan_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL UNIQUE,
      customer_id INTEGER NOT NULL,
      service_type TEXT NOT NULL,
      applicant_category TEXT NOT NULL,
      full_name TEXT NOT NULL,
      name_on_pan TEXT NOT NULL,
      father_name TEXT NOT NULL,
      mother_name TEXT,
      dob TEXT NOT NULL,
      gender TEXT NOT NULL,
      aadhaar_number TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL,
      address_line TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL,
      existing_pan_number TEXT,
      correction_details_json TEXT,
      fee_amount INTEGER NOT NULL,
      payment_status TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      payment_txn_id TEXT NOT NULL,
      status TEXT NOT NULL,
      provider_name TEXT,
      provider_ref_number TEXT,
      acknowledgement_number TEXT,
      admin_notes TEXT,
      aadhaar_doc_path TEXT NOT NULL,
      aadhaar_doc_name TEXT NOT NULL,
      photo_doc_path TEXT NOT NULL,
      photo_doc_name TEXT NOT NULL,
      signature_doc_path TEXT NOT NULL,
      signature_doc_name TEXT NOT NULL,
      existing_pan_doc_path TEXT,
      existing_pan_doc_name TEXT,
      slip_pdf_path TEXT,
      slip_pdf_name TEXT,
      slip_uploaded_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );

    CREATE TABLE IF NOT EXISTS order_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL,
      status TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      actor TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS whatsapp_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL,
      recipient_mobile TEXT NOT NULL,
      message_text TEXT NOT NULL,
      status TEXT NOT NULL,
      provider_response TEXT,
      wa_link TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS branches (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS staff_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      branch_id TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS service_catalog (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      module_slug TEXT NOT NULL,
      module_title TEXT NOT NULL,
      category TEXT NOT NULL,
      sub_service_key TEXT NOT NULL UNIQUE,
      sub_service_name TEXT NOT NULL,
      price INTEGER NOT NULL,
      timeline TEXT NOT NULL,
      description TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS service_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL UNIQUE,
      customer_id INTEGER NOT NULL,
      module_slug TEXT NOT NULL,
      module_title TEXT NOT NULL,
      sub_service_key TEXT NOT NULL,
      sub_service_name TEXT NOT NULL,
      branch_id TEXT NOT NULL DEFAULT 'WADALA_WEST',
      assigned_staff_id INTEGER,
      applicant_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL,
      form_data_json TEXT NOT NULL,
      attachments_json TEXT NOT NULL,
      fee_amount INTEGER NOT NULL,
      payment_status TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      payment_txn_id TEXT NOT NULL,
      status TEXT NOT NULL,
      reference_number TEXT,
      certificate_number TEXT,
      qr_verification_code TEXT UNIQUE,
      admin_notes TEXT,
      final_pdf_path TEXT,
      final_pdf_name TEXT,
      final_uploaded_at TEXT,
      refund_status TEXT NOT NULL DEFAULT 'NONE',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );

    CREATE TABLE IF NOT EXISTS support_tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT,
      customer_id INTEGER NOT NULL,
      customer_name TEXT NOT NULL,
      customer_mobile TEXT NOT NULL,
      category TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL,
      admin_reply TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // Safe migrations on pan_orders if DB already existed
  for (const sql of [
    "ALTER TABLE pan_orders ADD COLUMN branch_id TEXT DEFAULT 'WADALA_WEST'",
    "ALTER TABLE pan_orders ADD COLUMN assigned_staff_id INTEGER",
    "ALTER TABLE pan_orders ADD COLUMN refund_status TEXT DEFAULT 'NONE'",
  ]) {
    try {
      db.exec(sql);
    } catch {
      /* column already exists */
    }
  }

  seedInitialData(db);
  seedPlatformModules(db);
  dbInstance = db;
  return db;
}

function seedInitialData(db: DatabaseSync): void {
  const countRow = db
    .prepare("SELECT COUNT(*) as count FROM pan_orders")
    .get() as { count: number };
  if (countRow.count > 0) return;

  const assets = writeSeedAssets();
  const now = new Date();
  const daysAgo = (d: number) =>
    new Date(now.getTime() - d * 24 * 60 * 60 * 1000).toISOString();

  // Seed demo customer 1 (Rahul Sharma)
  const customerPassHash = hashPassword("password123");
  const c1 = db
    .prepare(
      `INSERT INTO customers (full_name, mobile, email, password_hash, created_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run("Rahul Ramesh Sharma", "9876543210", "rahul@example.com", customerPassHash, daysAgo(4));
  const c1Id = Number(c1.lastInsertRowid);

  const c2 = db
    .prepare(
      `INSERT INTO customers (full_name, mobile, email, password_hash, created_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run("Priya Suresh Nair", "9820112233", "priya.nair@example.com", customerPassHash, daysAgo(1));
  const c2Id = Number(c2.lastInsertRowid);

  // Order 1: SLIP_READY (New PAN)
  db.prepare(
    `INSERT INTO pan_orders (
      order_id, customer_id, service_type, applicant_category,
      full_name, name_on_pan, father_name, mother_name, dob, gender,
      aadhaar_number, mobile, email, address_line, city, state, pincode,
      existing_pan_number, correction_details_json,
      fee_amount, payment_status, payment_method, payment_txn_id,
      status, provider_name, provider_ref_number, acknowledgement_number, admin_notes,
      aadhaar_doc_path, aadhaar_doc_name, photo_doc_path, photo_doc_name,
      signature_doc_path, signature_doc_name, existing_pan_doc_path, existing_pan_doc_name,
      slip_pdf_path, slip_pdf_name, slip_uploaded_at, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    )`
  ).run(
    "JT-PAN-2026-000101",
    c1Id,
    "NEW_PAN",
    "INDIVIDUAL",
    "Rahul Ramesh Sharma",
    "RAHUL R SHARMA",
    "Ramesh Sharma",
    "Sunita Sharma",
    "1995-08-14",
    "MALE",
    "458923419012",
    "9876543210",
    "rahul@example.com",
    "Flat 204, Sai Krupa Building, R A K Road, Wadala",
    "Mumbai",
    "Maharashtra",
    "400031",
    null,
    null,
    250,
    "PAID",
    "UPI (GPay / PhonePe)",
    "PAY-JT-984210",
    "SLIP_READY",
    "PROTEAN_NSDL",
    "NSDL-2026-88412",
    "881045920384712",
    "Documents verified cleanly. Filed via Protean NSDL portal and slip uploaded.",
    assets.sampleAadhaarPath,
    "aadhaar-rahul.pdf",
    assets.samplePhotoPath,
    "photo-rahul.png",
    assets.sampleSignaturePath,
    "signature-rahul.png",
    null,
    null,
    assets.sampleSlipPath,
    "JT-PAN-2026-000101-acknowledgement-slip.pdf",
    daysAgo(1),
    daysAgo(3),
    daysAgo(1)
  );

  // Order 2: PAN_CORRECTION (Submitted to provider)
  const corrJson: CorrectionDetails = {
    requestedFields: ["NAME", "DOB"],
    correctedName: "RAHUL RAMESH SHARMA",
    correctedDob: "1995-08-14",
    correctionReason: "Spelling error in surname and date of birth mismatch with Aadhaar",
  };
  db.prepare(
    `INSERT INTO pan_orders (
      order_id, customer_id, service_type, applicant_category,
      full_name, name_on_pan, father_name, mother_name, dob, gender,
      aadhaar_number, mobile, email, address_line, city, state, pincode,
      existing_pan_number, correction_details_json,
      fee_amount, payment_status, payment_method, payment_txn_id,
      status, provider_name, provider_ref_number, acknowledgement_number, admin_notes,
      aadhaar_doc_path, aadhaar_doc_name, photo_doc_path, photo_doc_name,
      signature_doc_path, signature_doc_name, existing_pan_doc_path, existing_pan_doc_name,
      slip_pdf_path, slip_pdf_name, slip_uploaded_at, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    )`
  ).run(
    "JT-PAN-2026-000102",
    c1Id,
    "PAN_CORRECTION",
    "INDIVIDUAL",
    "Rahul Ramesh Sharma",
    "RAHUL RAMESH SHARMA",
    "Ramesh Sharma",
    "Sunita Sharma",
    "1995-08-14",
    "MALE",
    "458923419012",
    "9876543210",
    "rahul@example.com",
    "Flat 204, Sai Krupa Building, R A K Road, Wadala",
    "Mumbai",
    "Maharashtra",
    "400031",
    "ABCDE1234F",
    JSON.stringify(corrJson),
    250,
    "PAID",
    "UPI (Paytm)",
    "PAY-JT-984355",
    "SUBMITTED_TO_PROVIDER",
    "UTIITSL",
    "UTI-PSA-77319",
    null,
    "CSF correction filed via UTIITSL PSA. Waiting for acknowledgement PDF.",
    "uploads/JT-PAN-2026-000102/aadhaar-sample.pdf",
    "aadhaar-correction.pdf",
    "uploads/JT-PAN-2026-000102/photo-sample.png",
    "photo-rahul.png",
    "uploads/JT-PAN-2026-000102/signature-sample.png",
    "signature-rahul.png",
    "uploads/JT-PAN-2026-000102/aadhaar-sample.pdf",
    "existing-pan-copy.pdf",
    null,
    null,
    null,
    daysAgo(2),
    daysAgo(1)
  );

  // Order 3: PAID_PENDING_VERIFICATION (Priya Nair)
  db.prepare(
    `INSERT INTO pan_orders (
      order_id, customer_id, service_type, applicant_category,
      full_name, name_on_pan, father_name, mother_name, dob, gender,
      aadhaar_number, mobile, email, address_line, city, state, pincode,
      existing_pan_number, correction_details_json,
      fee_amount, payment_status, payment_method, payment_txn_id,
      status, provider_name, provider_ref_number, acknowledgement_number, admin_notes,
      aadhaar_doc_path, aadhaar_doc_name, photo_doc_path, photo_doc_name,
      signature_doc_path, signature_doc_name, existing_pan_doc_path, existing_pan_doc_name,
      slip_pdf_path, slip_pdf_name, slip_uploaded_at, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    )`
  ).run(
    "JT-PAN-2026-000103",
    c2Id,
    "NEW_PAN",
    "INDIVIDUAL",
    "Priya Suresh Nair",
    "PRIYA S NAIR",
    "Suresh Nair",
    "Lakshmi Nair",
    "1999-03-22",
    "FEMALE",
    "612398745021",
    "9820112233",
    "priya.nair@example.com",
    "18/B, Matunga Labour Camp, Wadala West",
    "Mumbai",
    "Maharashtra",
    "400019",
    null,
    null,
    250,
    "PAID",
    "Debit / Credit Card",
    "PAY-JT-984912",
    "PAID_PENDING_VERIFICATION",
    null,
    null,
    null,
    null,
    "uploads/JT-PAN-2026-000103/aadhaar-sample.pdf",
    "aadhaar-priya.pdf",
    "uploads/JT-PAN-2026-000103/photo-sample.png",
    "photo-priya.png",
    "uploads/JT-PAN-2026-000103/signature-sample.png",
    "signature-priya.png",
    null,
    null,
    null,
    null,
    null,
    daysAgo(0.2),
    daysAgo(0.2)
  );

  // Events
  const insertEvent = db.prepare(
    `INSERT INTO order_events (order_id, status, title, description, actor, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  );

  insertEvent.run(
    "JT-PAN-2026-000101",
    "PAID_PENDING_VERIFICATION",
    "Order Placed & Payment Confirmed",
    "Payment of ₹250 received via UPI (PAY-JT-984210).",
    "Customer",
    daysAgo(3)
  );
  insertEvent.run(
    "JT-PAN-2026-000101",
    "SUBMITTED_TO_PROVIDER",
    "Submitted via Protean (NSDL e-Gov)",
    "Application processed via authorized provider. Ref: NSDL-2026-88412.",
    "Admin",
    daysAgo(2)
  );
  insertEvent.run(
    "JT-PAN-2026-000101",
    "SLIP_READY",
    "Acknowledgement Slip Uploaded",
    "Acknowledgement #881045920384712 entered and PDF slip uploaded. WhatsApp notification triggered.",
    "Admin",
    daysAgo(1)
  );

  insertEvent.run(
    "JT-PAN-2026-000102",
    "PAID_PENDING_VERIFICATION",
    "PAN Correction Order Placed",
    "Payment of ₹250 received for PAN Correction (ABCDE1234F).",
    "Customer",
    daysAgo(2)
  );
  insertEvent.run(
    "JT-PAN-2026-000102",
    "SUBMITTED_TO_PROVIDER",
    "Submitted via UTIITSL PSA",
    "CSF correction application filed with UTIITSL (Ref: UTI-PSA-77319).",
    "Admin",
    daysAgo(1)
  );

  insertEvent.run(
    "JT-PAN-2026-000103",
    "PAID_PENDING_VERIFICATION",
    "Order Placed & Payment Confirmed",
    "Payment of ₹250 received via Debit / Credit Card (PAY-JT-984912).",
    "Customer",
    daysAgo(0.2)
  );

  // WhatsApp log for Order 1
  db.prepare(
    `INSERT INTO whatsapp_logs (order_id, recipient_mobile, message_text, status, provider_response, wa_link, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    "JT-PAN-2026-000101",
    "919876543210",
    "Hello Rahul Ramesh Sharma, Good news from *JANTA TELECOM*! Your *New PAN Card* application acknowledgement slip is now ready. Order ID: JT-PAN-2026-000101 | Ack No: 881045920384712",
    "LOGGED_LOCAL_MODE",
    "Auto-queued when slip PDF was uploaded.",
    "https://wa.me/919876543210",
    daysAgo(1)
  );
}

function mapOrderRow(row: Record<string, unknown>): PanOrder {
  let correctionDetails: CorrectionDetails | null = null;
  if (typeof row.correction_details_json === "string" && row.correction_details_json) {
    try {
      correctionDetails = JSON.parse(row.correction_details_json) as CorrectionDetails;
    } catch {
      correctionDetails = null;
    }
  }
  return {
    id: Number(row.id),
    orderId: String(row.order_id),
    customerId: Number(row.customer_id),
    serviceType: row.service_type as PanServiceType,
    applicantCategory: row.applicant_category as ApplicantCategory,
    fullName: String(row.full_name),
    nameOnPan: String(row.name_on_pan),
    fatherName: String(row.father_name),
    motherName: row.mother_name ? String(row.mother_name) : null,
    dob: String(row.dob),
    gender: row.gender as "MALE" | "FEMALE" | "TRANSGENDER",
    aadhaarNumber: String(row.aadhaar_number),
    mobile: String(row.mobile),
    email: String(row.email),
    addressLine: String(row.address_line),
    city: String(row.city),
    state: String(row.state),
    pincode: String(row.pincode),
    existingPanNumber: row.existing_pan_number ? String(row.existing_pan_number) : null,
    correctionDetails,
    feeAmount: Number(row.fee_amount),
    paymentStatus: row.payment_status as "PAID" | "PENDING" | "FAILED",
    paymentMethod: String(row.payment_method),
    paymentTxnId: String(row.payment_txn_id),
    status: row.status as OrderStatus,
    providerName: row.provider_name ? (String(row.provider_name) as ProviderName) : null,
    providerRefNumber: row.provider_ref_number ? String(row.provider_ref_number) : null,
    acknowledgementNumber: row.acknowledgement_number
      ? String(row.acknowledgement_number)
      : null,
    adminNotes: row.admin_notes ? String(row.admin_notes) : null,
    aadhaarDocPath: String(row.aadhaar_doc_path),
    aadhaarDocName: String(row.aadhaar_doc_name),
    photoDocPath: String(row.photo_doc_path),
    photoDocName: String(row.photo_doc_name),
    signatureDocPath: String(row.signature_doc_path),
    signatureDocName: String(row.signature_doc_name),
    existingPanDocPath: row.existing_pan_doc_path
      ? String(row.existing_pan_doc_path)
      : null,
    existingPanDocName: row.existing_pan_doc_name
      ? String(row.existing_pan_doc_name)
      : null,
    slipPdfPath: row.slip_pdf_path ? String(row.slip_pdf_path) : null,
    slipPdfName: row.slip_pdf_name ? String(row.slip_pdf_name) : null,
    slipUploadedAt: row.slip_uploaded_at ? String(row.slip_uploaded_at) : null,
    branchId: row.branch_id ? String(row.branch_id) : "WADALA_WEST",
    assignedStaffId:
      row.assigned_staff_id !== null && row.assigned_staff_id !== undefined
        ? Number(row.assigned_staff_id)
        : null,
    refundStatus: (row.refund_status ? String(row.refund_status) : "NONE") as
      | "NONE"
      | "REQUESTED"
      | "REFUNDED",
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function findCustomerByMobileOrEmail(identifier: string): (CustomerUser & { passwordHash: string }) | null {
  const db = getDb();
  const clean = identifier.trim();
  const row = db
    .prepare(
      `SELECT id, full_name, mobile, email, password_hash, created_at
       FROM customers
       WHERE mobile = ? OR lower(email) = lower(?)
       LIMIT 1`
    )
    .get(clean, clean) as Record<string, unknown> | undefined;

  if (!row) return null;
  return {
    id: Number(row.id),
    fullName: String(row.full_name),
    mobile: String(row.mobile),
    email: String(row.email),
    passwordHash: String(row.password_hash),
    createdAt: String(row.created_at),
  };
}

export function getCustomerById(id: number): CustomerUser | null {
  const db = getDb();
  const row = db
    .prepare("SELECT id, full_name, mobile, email, created_at FROM customers WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: Number(row.id),
    fullName: String(row.full_name),
    mobile: String(row.mobile),
    email: String(row.email),
    createdAt: String(row.created_at),
  };
}

export function listCustomers(query = ""): CustomerUser[] {
  const db = getDb();
  const trimmed = query.trim().toLowerCase();
  const rows = trimmed
    ? (db
        .prepare(
          `SELECT id, full_name, mobile, email, created_at
           FROM customers
           WHERE lower(full_name) LIKE ? OR mobile LIKE ? OR lower(email) LIKE ?
           ORDER BY created_at DESC`
        )
        .all(`%${trimmed}%`, `%${trimmed}%`, `%${trimmed}%`) as Record<string, unknown>[])
    : (db
        .prepare(
          "SELECT id, full_name, mobile, email, created_at FROM customers ORDER BY created_at DESC"
        )
        .all() as Record<string, unknown>[]);

  return rows.map((row) => ({
    id: Number(row.id),
    fullName: String(row.full_name),
    mobile: String(row.mobile),
    email: String(row.email),
    createdAt: String(row.created_at),
  }));
}

export function createOrGetCustomer(params: {
  fullName: string;
  mobile: string;
  email: string;
  password: string;
}): CustomerUser {
  const db = getDb();
  const existing = db
    .prepare("SELECT id, full_name, mobile, email, created_at FROM customers WHERE mobile = ?")
    .get(params.mobile) as Record<string, unknown> | undefined;

  if (existing) {
    return {
      id: Number(existing.id),
      fullName: String(existing.full_name),
      mobile: String(existing.mobile),
      email: String(existing.email),
      createdAt: String(existing.created_at),
    };
  }

  const now = new Date().toISOString();
  const res = db
    .prepare(
      `INSERT INTO customers (full_name, mobile, email, password_hash, created_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      params.fullName,
      params.mobile,
      params.email,
      hashPassword(params.password),
      now
    );

  return {
    id: Number(res.lastInsertRowid),
    fullName: params.fullName,
    mobile: params.mobile,
    email: params.email,
    createdAt: now,
  };
}

export function generateNextOrderId(): string {
  const db = getDb();
  const row = db
    .prepare("SELECT MAX(id) as maxId FROM pan_orders")
    .get() as { maxId: number | null };
  const nextSeq = (row?.maxId || 0) + 101;
  const year = new Date().getFullYear();
  return `JT-PAN-${year}-${String(nextSeq).padStart(6, "0")}`;
}

export function createPanOrder(input: {
  orderId: string;
  customerId: number;
  serviceType: PanServiceType;
  applicantCategory: ApplicantCategory;
  fullName: string;
  nameOnPan: string;
  fatherName: string;
  motherName: string | null;
  dob: string;
  gender: "MALE" | "FEMALE" | "TRANSGENDER";
  aadhaarNumber: string;
  mobile: string;
  email: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  existingPanNumber: string | null;
  correctionDetails: CorrectionDetails | null;
  feeAmount: number;
  paymentMethod: string;
  paymentTxnId: string;
  aadhaarDocPath: string;
  aadhaarDocName: string;
  photoDocPath: string;
  photoDocName: string;
  signatureDocPath: string;
  signatureDocName: string;
  existingPanDocPath: string | null;
  existingPanDocName: string | null;
}): PanOrder {
  const db = getDb();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO pan_orders (
      order_id, customer_id, service_type, applicant_category,
      full_name, name_on_pan, father_name, mother_name, dob, gender,
      aadhaar_number, mobile, email, address_line, city, state, pincode,
      existing_pan_number, correction_details_json,
      fee_amount, payment_status, payment_method, payment_txn_id,
      status, aadhaar_doc_path, aadhaar_doc_name,
      photo_doc_path, photo_doc_name, signature_doc_path, signature_doc_name,
      existing_pan_doc_path, existing_pan_doc_name, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PAID', ?, ?, 'PAID_PENDING_VERIFICATION', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    input.orderId,
    input.customerId,
    input.serviceType,
    input.applicantCategory,
    input.fullName,
    input.nameOnPan,
    input.fatherName,
    input.motherName,
    input.dob,
    input.gender,
    input.aadhaarNumber,
    input.mobile,
    input.email,
    input.addressLine,
    input.city,
    input.state,
    input.pincode,
    input.existingPanNumber,
    input.correctionDetails ? JSON.stringify(input.correctionDetails) : null,
    input.feeAmount,
    input.paymentMethod,
    input.paymentTxnId,
    input.aadhaarDocPath,
    input.aadhaarDocName,
    input.photoDocPath,
    input.photoDocName,
    input.signatureDocPath,
    input.signatureDocName,
    input.existingPanDocPath,
    input.existingPanDocName,
    now,
    now
  );

  addOrderEvent({
    orderId: input.orderId,
    status: "PAID_PENDING_VERIFICATION",
    title: "Order Placed & Payment Confirmed",
    description: `Payment of ₹${input.feeAmount} received via ${input.paymentMethod} (Txn: ${input.paymentTxnId}).`,
    actor: "Customer",
  });

  return getOrderByOrderId(input.orderId)!;
}

export function getOrderByOrderId(orderId: string): PanOrder | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM pan_orders WHERE upper(order_id) = upper(?) LIMIT 1")
    .get(orderId.trim()) as Record<string, unknown> | undefined;
  return row ? mapOrderRow(row) : null;
}

export function listOrdersByCustomerId(customerId: number): PanOrder[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM pan_orders WHERE customer_id = ? ORDER BY created_at DESC")
    .all(customerId) as Record<string, unknown>[];
  return rows.map(mapOrderRow);
}

export function listAllOrders(filters?: {
  status?: string;
  serviceType?: string;
  query?: string;
}): PanOrder[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: (string | number)[] = [];

  if (filters?.status && filters.status !== "ALL") {
    clauses.push("status = ?");
    params.push(filters.status);
  }
  if (filters?.serviceType && filters.serviceType !== "ALL") {
    clauses.push("service_type = ?");
    params.push(filters.serviceType);
  }
  if (filters?.query && filters.query.trim()) {
    const q = `%${filters.query.trim().toLowerCase()}%`;
    clauses.push(
      "(lower(order_id) LIKE ? OR lower(full_name) LIKE ? OR mobile LIKE ? OR lower(coalesce(existing_pan_number, '')) LIKE ? OR lower(coalesce(acknowledgement_number, '')) LIKE ?)"
    );
    params.push(q, q, q, q, q);
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM pan_orders ${where} ORDER BY created_at DESC`)
    .all(...params) as Record<string, unknown>[];
  return rows.map(mapOrderRow);
}

export function getOrderEvents(orderId: string): OrderEvent[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM order_events WHERE order_id = ? ORDER BY created_at ASC, id ASC")
    .all(orderId) as Record<string, unknown>[];
  return rows.map((r) => ({
    id: Number(r.id),
    orderId: String(r.order_id),
    status: String(r.status),
    title: String(r.title),
    description: String(r.description),
    actor: String(r.actor),
    createdAt: String(r.created_at),
  }));
}

export function addOrderEvent(params: {
  orderId: string;
  status: string;
  title: string;
  description: string;
  actor: string;
}): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO order_events (order_id, status, title, description, actor, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    params.orderId,
    params.status,
    params.title,
    params.description,
    params.actor,
    new Date().toISOString()
  );
}

export function updateOrderAdminFields(
  orderId: string,
  updates: {
    status?: OrderStatus;
    providerName?: ProviderName | null;
    providerRefNumber?: string | null;
    acknowledgementNumber?: string | null;
    adminNotes?: string | null;
    slipPdfPath?: string | null;
    slipPdfName?: string | null;
    slipUploadedAt?: string | null;
  }
): PanOrder | null {
  const db = getDb();
  const existing = getOrderByOrderId(orderId);
  if (!existing) return null;

  const now = new Date().toISOString();
  const nextStatus = updates.status ?? existing.status;
  const nextProvider =
    updates.providerName !== undefined ? updates.providerName : existing.providerName;
  const nextProviderRef =
    updates.providerRefNumber !== undefined
      ? updates.providerRefNumber
      : existing.providerRefNumber;
  const nextAck =
    updates.acknowledgementNumber !== undefined
      ? updates.acknowledgementNumber
      : existing.acknowledgementNumber;
  const nextNotes =
    updates.adminNotes !== undefined ? updates.adminNotes : existing.adminNotes;
  const nextSlipPath =
    updates.slipPdfPath !== undefined ? updates.slipPdfPath : existing.slipPdfPath;
  const nextSlipName =
    updates.slipPdfName !== undefined ? updates.slipPdfName : existing.slipPdfName;
  const nextSlipAt =
    updates.slipUploadedAt !== undefined ? updates.slipUploadedAt : existing.slipUploadedAt;

  db.prepare(
    `UPDATE pan_orders
     SET status = ?,
         provider_name = ?,
         provider_ref_number = ?,
         acknowledgement_number = ?,
         admin_notes = ?,
         slip_pdf_path = ?,
         slip_pdf_name = ?,
         slip_uploaded_at = ?,
         updated_at = ?
     WHERE order_id = ?`
  ).run(
    nextStatus,
    nextProvider,
    nextProviderRef,
    nextAck,
    nextNotes,
    nextSlipPath,
    nextSlipName,
    nextSlipAt,
    now,
    existing.orderId
  );

  return getOrderByOrderId(existing.orderId);
}

export function insertWhatsAppLog(entry: {
  orderId: string;
  recipientMobile: string;
  messageText: string;
  status: "SENT_VIA_API" | "LOGGED_LOCAL_MODE" | "FAILED";
  providerResponse: string;
  waLink: string;
}): WhatsAppLog {
  const db = getDb();
  const now = new Date().toISOString();
  const res = db
    .prepare(
      `INSERT INTO whatsapp_logs (order_id, recipient_mobile, message_text, status, provider_response, wa_link, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      entry.orderId,
      entry.recipientMobile,
      entry.messageText,
      entry.status,
      entry.providerResponse,
      entry.waLink,
      now
    );

  return {
    id: Number(res.lastInsertRowid),
    orderId: entry.orderId,
    recipientMobile: entry.recipientMobile,
    messageText: entry.messageText,
    status: entry.status,
    providerResponse: entry.providerResponse,
    waLink: entry.waLink,
    createdAt: now,
  };
}

export function listWhatsAppLogs(orderId?: string): WhatsAppLog[] {
  const db = getDb();
  const rows = orderId
    ? (db
        .prepare("SELECT * FROM whatsapp_logs WHERE order_id = ? ORDER BY created_at DESC")
        .all(orderId) as Record<string, unknown>[])
    : (db
        .prepare("SELECT * FROM whatsapp_logs ORDER BY created_at DESC LIMIT 50")
        .all() as Record<string, unknown>[]);
  return rows.map((r) => ({
    id: Number(r.id),
    orderId: String(r.order_id),
    recipientMobile: String(r.recipient_mobile),
    messageText: String(r.message_text),
    status: r.status as "SENT_VIA_API" | "LOGGED_LOCAL_MODE" | "FAILED",
    providerResponse: r.provider_response ? String(r.provider_response) : null,
    waLink: String(r.wa_link),
    createdAt: String(r.created_at),
  }));
}

export function getAdminMetrics() {
  const db = getDb();
  const totals = db
    .prepare(
      `SELECT
        COUNT(*) as totalOrders,
        SUM(CASE WHEN status = 'PAID_PENDING_VERIFICATION' THEN 1 ELSE 0 END) as pendingOrders,
        SUM(CASE WHEN status IN ('UNDER_VERIFICATION', 'SUBMITTED_TO_PROVIDER') THEN 1 ELSE 0 END) as inProgressOrders,
        SUM(CASE WHEN status = 'SLIP_READY' THEN 1 ELSE 0 END) as completedOrders,
        SUM(CASE WHEN service_type = 'PAN_CORRECTION' THEN 1 ELSE 0 END) as correctionOrders,
        COALESCE(SUM(CASE WHEN payment_status = 'PAID' THEN fee_amount ELSE 0 END), 0) as totalRevenue
       FROM pan_orders`
    )
    .get() as Record<string, number>;

  return {
    totalOrders: Number(totals.totalOrders || 0),
    pendingOrders: Number(totals.pendingOrders || 0),
    inProgressOrders: Number(totals.inProgressOrders || 0),
    completedOrders: Number(totals.completedOrders || 0),
    correctionOrders: Number(totals.correctionOrders || 0),
    totalRevenue: Number(totals.totalRevenue || 0),
  };
}

function seedPlatformModules(db: DatabaseSync): void {
  const branchCount = (
    db.prepare("SELECT COUNT(*) as c FROM branches").get() as { c: number }
  ).c;
  if (branchCount === 0) {
    const insBranch = db.prepare(
      "INSERT INTO branches (id, name, address, phone, is_active) VALUES (?, ?, ?, ?, 1)"
    );
    insBranch.run(
      "WADALA_WEST",
      "Wadala West – Main Branch",
      "45, Ground Floor, Wadala Station, BMC Market, R A K Road, Wadala, Mumbai - 400031",
      "7977738559"
    );
    insBranch.run(
      "WADALA_EAST",
      "Wadala East – BPT Market Branch",
      "Shop 12, BPT Market, Wadala East, Mumbai - 400037",
      "7021732804"
    );
  }

  const staffCount = (
    db.prepare("SELECT COUNT(*) as c FROM staff_users").get() as { c: number }
  ).c;
  if (staffCount === 0) {
    const now = new Date().toISOString();
    const staffPass = hashPassword("Staff@2026");
    const ownerPass = hashPassword("Janta@Admin#2026");
    const insStaff = db.prepare(
      `INSERT INTO staff_users (name, email, password_hash, role, branch_id, is_active, created_at)
       VALUES (?, ?, ?, ?, ?, 1, ?)`
    );
    insStaff.run("Janta Telecom Owner", "admin@jantatelecom.in", ownerPass, "OWNER", "ALL", now);
    insStaff.run("Imran Shaikh (Wadala West)", "staff.west@jantatelecom.in", staffPass, "STAFF", "WADALA_WEST", now);
    insStaff.run("Rohan Patil (Wadala East)", "staff.east@jantatelecom.in", staffPass, "STAFF", "WADALA_EAST", now);
  }

  const catCount = (
    db.prepare("SELECT COUNT(*) as c FROM service_catalog").get() as { c: number }
  ).c;
  if (catCount === 0) {
    const insCat = db.prepare(
      `INSERT INTO service_catalog (
        module_slug, module_title, category, sub_service_key, sub_service_name,
        price, timeline, description, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
    );
    for (const mod of DIGITAL_MODULES) {
      for (const sub of mod.defaultSubServices) {
        insCat.run(
          mod.slug,
          mod.title,
          mod.category,
          sub.key,
          sub.name,
          sub.price,
          sub.timeline,
          sub.description
        );
      }
    }
  }

  migrateCatalogPricing(db);

  const svcOrderCount = (
    db.prepare("SELECT COUNT(*) as c FROM service_orders").get() as { c: number }
  ).c;
  if (svcOrderCount === 0) {
    const c1 = db
      .prepare("SELECT id FROM customers WHERE mobile = '9876543210' LIMIT 1")
      .get() as { id: number } | undefined;
    if (c1) {
      const now = new Date();
      const daysAgo = (d: number) =>
        new Date(now.getTime() - d * 24 * 60 * 60 * 1000).toISOString();

      // Write sample Nikah Nama PDF
      const nnDir = path.join(getStorageRoot(), "slips", "JT-NN-2026-000201");
      fs.mkdirSync(nnDir, { recursive: true });
      const nnPdfFile = path.join(nnDir, "nikah-nama-JT-NN-2026-000201.pdf");
      if (!fs.existsSync(nnPdfFile)) {
        fs.writeFileSync(
          nnPdfFile,
          buildSampleSlipPdf([
            "JANTA TELECOM - COMPUTER TYPED NIKAH NAMA",
            "Rustic Green Luxury Edition (English / Hindi / Urdu)",
            "---------------------------------------------------------------------",
            "Order ID: JT-NN-2026-000201",
            "Certificate Number: NN-JT-2026-8841",
            "QR Verification Code: JT-QR-NN-2026001",
            "Husband Name: IMRAN KHALID ANSARI (S/o Khalid Ansari)",
            "Wife Name: AYESHA FAROOQ SHAIKH (D/o Farooq Shaikh)",
            "Date of Nikah: 2024-11-18",
            "Place of Nikah: Wadala East Masjid, Mumbai",
            "Note: Privately issued Janta Telecom typed Nikah Nama record.",
          ])
        );
      }

      db.prepare(
        `INSERT INTO service_orders (
          order_id, customer_id, module_slug, module_title, sub_service_key, sub_service_name,
          branch_id, assigned_staff_id, applicant_name, mobile, email,
          form_data_json, attachments_json, fee_amount, payment_status, payment_method, payment_txn_id,
          status, reference_number, certificate_number, qr_verification_code, admin_notes,
          final_pdf_path, final_pdf_name, final_uploaded_at, refund_status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PAID', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'NONE', ?, ?)`
      ).run(
        "JT-NN-2026-000201",
        c1.id,
        "nikah-nama",
        "Nikah Nama Services",
        "TRILINGUAL_NIKAH",
        "Trilingual Luxury Nikah Nama (EN / HI / UR)",
        "WADALA_WEST",
        2,
        "Rahul Ramesh Sharma",
        "9876543210",
        "rahul@example.com",
        JSON.stringify({
          husbandName: "Imran Khalid Ansari",
          husbandFatherName: "Khalid Ansari",
          wifeName: "Ayesha Farooq Shaikh",
          wifeFatherName: "Farooq Shaikh",
          nikahDate: "2024-11-18",
          nikahPlace: "Wadala East Masjid, Mumbai",
          languageFormat: "English + Hindi + Urdu",
          designTheme: "Rustic Green Luxury (Framora)",
          address: "Wadala, Mumbai - 400031",
        }),
        JSON.stringify([
          {
            key: "husbandId",
            label: "Husband Aadhaar / ID",
            path: "uploads/JT-PAN-2026-000101/aadhaar-sample.pdf",
            originalName: "husband-aadhaar.pdf",
          },
          {
            key: "husbandPhoto",
            label: "Husband Photo",
            path: "uploads/JT-PAN-2026-000101/photo-sample.png",
            originalName: "husband-photo.png",
          },
        ]),
        2000,
        "UPI (GPay / PhonePe)",
        "PAY-JT-774102",
        "COMPLETED",
        "REF-NN-2026-01",
        "NN-JT-2026-8841",
        "JT-QR-NN-2026001",
        "Luxury trilingual Nikah Nama PDF prepared and QR verification published.",
        "slips/JT-NN-2026-000201/nikah-nama-JT-NN-2026-000201.pdf",
        "nikah-nama-JT-NN-2026-000201.pdf",
        daysAgo(1),
        daysAgo(2),
        daysAgo(1)
      );

      db.prepare(
        `INSERT INTO service_orders (
          order_id, customer_id, module_slug, module_title, sub_service_key, sub_service_name,
          branch_id, assigned_staff_id, applicant_name, mobile, email,
          form_data_json, attachments_json, fee_amount, payment_status, payment_method, payment_txn_id,
          status, reference_number, certificate_number, qr_verification_code, admin_notes,
          final_pdf_path, final_pdf_name, final_uploaded_at, refund_status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PAID', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'NONE', ?, ?)`
      ).run(
        "JT-GUM-2026-000202",
        c1.id,
        "gumasta",
        "Gumasta Licence (Mumbai)",
        "NEW_GUMASTA",
        "New Gumasta Licence",
        "WADALA_EAST",
        3,
        "Rahul Ramesh Sharma",
        "9876543210",
        "rahul@example.com",
        JSON.stringify({
          shopName: "Sharma Electronics & Mobile",
          natureOfBusiness: "Retail Electronics & Accessories",
          employeeCount: "3",
          shopAddress: "Shop 4, BPT Market, Wadala East, Mumbai - 400037",
        }),
        JSON.stringify([
          {
            key: "ownerKyc",
            label: "Owner Aadhaar & PAN",
            path: "uploads/JT-PAN-2026-000101/aadhaar-sample.pdf",
            originalName: "owner-kyc.pdf",
          },
        ]),
        1200,
        "UPI (Paytm)",
        "PAY-JT-774889",
        "PROCESSING",
        "MAH-LAB-88412",
        null,
        null,
        "Shop photos verified; filed on Maharashtra Labour portal.",
        null,
        null,
        null,
        daysAgo(1),
        daysAgo(0.5)
      );

      addOrderEvent({
        orderId: "JT-NN-2026-000201",
        status: "COMPLETED",
        title: "Nikah Nama PDF & QR Published",
        description: "Typed Nikah Nama PDF uploaded with QR code JT-QR-NN-2026001.",
        actor: "Admin",
      });
      addOrderEvent({
        orderId: "JT-GUM-2026-000202",
        status: "PROCESSING",
        title: "Gumasta Application Under Processing",
        description: "Assigned to Wadala East branch and filed (Ref: MAH-LAB-88412).",
        actor: "Staff",
      });
    }
  }
}

function migrateCatalogPricing(db: DatabaseSync): void {
  const migrations = [
    ["TYPED_NIKAH", 1200, 499, "Basic Nikah Nama"],
    ["OLD_NIKAH_DIGITIZE", 1500, 799, "Standard Nikah Nama"],
    ["TRILINGUAL_NIKAH", 2000, 1499, "Advance Nikah Nama"],
    ["AADHAAR_UPDATE_HELP", 200, 500, "Aadhaar Address Change"],
    ["NEW_VOTER", 200, 300, "Voter ID Application"],
    ["VOTER_CORRECTION", 200, 300, "Voter ID Correction (Form 8)"],
    ["VOTER_ADDRESS", 200, 300, "Constituency / Address Change"],
    ["VOTER_DOWNLOAD", 100, 300, "e-EPIC Download Assistance"],
    ["NEW_ESHRAM", 150, 200, "New e-Shram Card Application"],
    ["ESHRAM_CORRECTION", 150, 200, "e-Shram Profile Correction"],
    ["ESHRAM_DOWNLOAD", 100, 200, "Existing e-Shram Card PDF"],
    ["NEW_GUMASTA", 1200, 500, "Gumasta Online"],
    ["GUMASTA_RENEWAL", 900, 500, "Gumasta Renewal / Intimation"],
    ["GUMASTA_CORRECTION", 800, 500, "Gumasta Correction / Address Change"],
    ["NEW_PCC", 800, 500, "Police Verification"],
    ["PCC_RENEWAL", 600, 500, "PCC Appointment & Document Check"],
    ["GAZETTE_NAME_CHANGE", 2500, 1200, "Gazette Application"],
    ["GAZETTE_FULL", 3000, 1200, "Full Name / Religion / DOB Gazette"],
    ["NEW_ABHA", 150, 300, "Ayushman ID Application"],
    ["ABHA_DOWNLOAD", 100, 300, "Ayushman ID Download Assistance"],
    ["AYUSHMAN_HELP", 200, 300, "Ayushman PM-JAY Card Assistance"],
    ["NEW_LL", 1200, 5500, "Learning Licence (LL) Assistance"],
    ["NEW_DL", 1800, 5500, "Permanent Driving Licence Assistance"],
    ["DL_RENEWAL", 1000, 5500, "DL Renewal / Address / Correction"],
  ] as const;
  const update = db.prepare(
    `UPDATE service_catalog
     SET price = ?, sub_service_name = ?
     WHERE sub_service_key = ? AND price = ?`
  );
  for (const [key, oldPrice, newPrice, name] of migrations) {
    update.run(newPrice, name, key, oldPrice);
  }

  const fssaiFiveYear = db
    .prepare("SELECT id FROM service_catalog WHERE sub_service_key = ? LIMIT 1")
    .get("FSSAI_5_YEAR") as { id: number } | undefined;
  if (!fssaiFiveYear) {
    db.prepare(
      `INSERT INTO service_catalog (
        module_slug, module_title, category, sub_service_key, sub_service_name,
        price, timeline, description, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
    ).run(
      "fssai",
      "FSSAI Food Licence",
      "Business & Licences",
      "FSSAI_5_YEAR",
      "FSSAI Licence — 5 Years",
      2500,
      "5–10 Working Days",
      "Basic FoSCoS registration for five years."
    );
  }
  db.prepare(
    `UPDATE service_catalog
     SET sub_service_name = ?, description = ?
     WHERE sub_service_key = ? AND sub_service_name = ?`
  ).run(
    "FSSAI Licence — 1 Year",
    "Basic FoSCoS registration for one year.",
    "FSSAI_BASIC",
    "FSSAI Basic Registration (Up to 12L)"
  );
}

export function listBranches(): Branch[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM branches ORDER BY id ASC").all() as Record<
    string,
    unknown
  >[];
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    address: String(r.address),
    phone: String(r.phone),
    isActive: Number(r.is_active) === 1,
  }));
}

export function listStaffUsers(): StaffUser[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM staff_users ORDER BY id ASC").all() as Record<
    string,
    unknown
  >[];
  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    email: String(r.email),
    role: String(r.role) as "OWNER" | "STAFF",
    branchId: String(r.branch_id),
    isActive: Number(r.is_active) === 1,
    createdAt: String(r.created_at),
  }));
}

export function findStaffByEmail(
  email: string
): (StaffUser & { passwordHash: string }) | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM staff_users WHERE lower(email) = lower(?) LIMIT 1")
    .get(email.trim()) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    passwordHash: String(row.password_hash),
    role: String(row.role) as "OWNER" | "STAFF",
    branchId: String(row.branch_id),
    isActive: Number(row.is_active) === 1,
    createdAt: String(row.created_at),
  };
}

export function createStaffUser(input: {
  name: string;
  email: string;
  password: string;
  role: "OWNER" | "STAFF";
  branchId: string;
}): StaffUser {
  const db = getDb();
  const now = new Date().toISOString();
  const res = db
    .prepare(
      `INSERT INTO staff_users (name, email, password_hash, role, branch_id, is_active, created_at)
       VALUES (?, ?, ?, ?, ?, 1, ?)`
    )
    .run(
      input.name.trim(),
      input.email.trim().toLowerCase(),
      hashPassword(input.password),
      input.role,
      input.branchId,
      now
    );
  return {
    id: Number(res.lastInsertRowid),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    role: input.role,
    branchId: input.branchId,
    isActive: true,
    createdAt: now,
  };
}

export function toggleStaffActive(id: number, isActive: boolean): void {
  const db = getDb();
  db.prepare("UPDATE staff_users SET is_active = ? WHERE id = ?").run(
    isActive ? 1 : 0,
    id
  );
}

export function listServiceCatalog(includeInactive = false): ServiceCatalogEntry[] {
  const db = getDb();
  const where = includeInactive ? "" : "WHERE is_active = 1";
  const rows = db
    .prepare(`SELECT * FROM service_catalog ${where} ORDER BY id ASC`)
    .all() as Record<string, unknown>[];
  return rows.map((r) => ({
    id: Number(r.id),
    moduleSlug: String(r.module_slug),
    moduleTitle: String(r.module_title),
    category: String(r.category),
    subServiceKey: String(r.sub_service_key),
    subServiceName: String(r.sub_service_name),
    price: Number(r.price),
    timeline: String(r.timeline),
    description: String(r.description),
    isActive: Number(r.is_active) === 1,
  }));
}

export function getCatalogItemByKey(subServiceKey: string): ServiceCatalogEntry | null {
  const db = getDb();
  const r = db
    .prepare("SELECT * FROM service_catalog WHERE sub_service_key = ? LIMIT 1")
    .get(subServiceKey) as Record<string, unknown> | undefined;
  if (!r) return null;
  return {
    id: Number(r.id),
    moduleSlug: String(r.module_slug),
    moduleTitle: String(r.module_title),
    category: String(r.category),
    subServiceKey: String(r.sub_service_key),
    subServiceName: String(r.sub_service_name),
    price: Number(r.price),
    timeline: String(r.timeline),
    description: String(r.description),
    isActive: Number(r.is_active) === 1,
  };
}

export function updateServiceCatalogItem(
  id: number,
  updates: { price?: number; timeline?: string; isActive?: boolean; subServiceName?: string }
): void {
  const db = getDb();
  const row = db.prepare("SELECT * FROM service_catalog WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  if (!row) return;
  db.prepare(
    `UPDATE service_catalog
     SET price = ?, timeline = ?, is_active = ?, sub_service_name = ?
     WHERE id = ?`
  ).run(
    updates.price ?? Number(row.price),
    updates.timeline ?? String(row.timeline),
    updates.isActive !== undefined ? (updates.isActive ? 1 : 0) : Number(row.is_active),
    updates.subServiceName ?? String(row.sub_service_name),
    id
  );
}

export function createServiceCatalogEntry(input: {
  moduleSlug: string;
  moduleTitle: string;
  category: string;
  subServiceName: string;
  price: number;
  timeline: string;
  description: string;
}): ServiceCatalogEntry {
  const db = getDb();
  const key = `${input.moduleSlug.toUpperCase().replace(/[^A-Z0-9]/g, "_")}_${Date.now()}`;
  const res = db
    .prepare(
      `INSERT INTO service_catalog (
        module_slug, module_title, category, sub_service_key, sub_service_name,
        price, timeline, description, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
    )
    .run(
      input.moduleSlug,
      input.moduleTitle,
      input.category,
      key,
      input.subServiceName,
      input.price,
      input.timeline,
      input.description
    );
  return {
    id: Number(res.lastInsertRowid),
    moduleSlug: input.moduleSlug,
    moduleTitle: input.moduleTitle,
    category: input.category,
    subServiceKey: key,
    subServiceName: input.subServiceName,
    price: input.price,
    timeline: input.timeline,
    description: input.description,
    isActive: true,
  };
}

function mapServiceOrderRow(row: Record<string, unknown>): ServiceOrder {
  let formData: Record<string, string> = {};
  let attachments: ServiceOrderAttachment[] = [];
  try {
    formData = JSON.parse(String(row.form_data_json || "{}")) as Record<string, string>;
  } catch {
    formData = {};
  }
  try {
    attachments = JSON.parse(String(row.attachments_json || "[]")) as ServiceOrderAttachment[];
  } catch {
    attachments = [];
  }
  return {
    id: Number(row.id),
    orderId: String(row.order_id),
    customerId: Number(row.customer_id),
    moduleSlug: String(row.module_slug),
    moduleTitle: String(row.module_title),
    subServiceKey: String(row.sub_service_key),
    subServiceName: String(row.sub_service_name),
    branchId: String(row.branch_id || "WADALA_WEST"),
    assignedStaffId:
      row.assigned_staff_id !== null && row.assigned_staff_id !== undefined
        ? Number(row.assigned_staff_id)
        : null,
    applicantName: String(row.applicant_name),
    mobile: String(row.mobile),
    email: String(row.email),
    formData,
    attachments,
    feeAmount: Number(row.fee_amount),
    paymentStatus: row.payment_status as "PAID" | "PENDING" | "FAILED",
    paymentMethod: String(row.payment_method),
    paymentTxnId: String(row.payment_txn_id),
    status: row.status as ServiceOrderStatus,
    referenceNumber: row.reference_number ? String(row.reference_number) : null,
    certificateNumber: row.certificate_number ? String(row.certificate_number) : null,
    qrVerificationCode: row.qr_verification_code
      ? String(row.qr_verification_code)
      : null,
    adminNotes: row.admin_notes ? String(row.admin_notes) : null,
    finalPdfPath: row.final_pdf_path ? String(row.final_pdf_path) : null,
    finalPdfName: row.final_pdf_name ? String(row.final_pdf_name) : null,
    finalUploadedAt: row.final_uploaded_at ? String(row.final_uploaded_at) : null,
    refundStatus: (row.refund_status ? String(row.refund_status) : "NONE") as
      | "NONE"
      | "REQUESTED"
      | "REFUNDED",
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function generateNextServiceOrderId(moduleSlug: string): string {
  const db = getDb();
  const row = db
    .prepare("SELECT MAX(id) as maxId FROM service_orders")
    .get() as { maxId: number | null };
  const nextSeq = (row?.maxId || 0) + 201;
  const year = new Date().getFullYear();
  const prefix = moduleSlug.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, "S");
  return `JT-${prefix}-${year}-${String(nextSeq).padStart(6, "0")}`;
}

export function createServiceOrder(input: {
  orderId: string;
  customerId: number;
  moduleSlug: string;
  moduleTitle: string;
  subServiceKey: string;
  subServiceName: string;
  branchId: string;
  applicantName: string;
  mobile: string;
  email: string;
  formData: Record<string, string>;
  attachments: ServiceOrderAttachment[];
  feeAmount: number;
  paymentMethod: string;
  paymentTxnId: string;
}): ServiceOrder {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO service_orders (
      order_id, customer_id, module_slug, module_title, sub_service_key, sub_service_name,
      branch_id, applicant_name, mobile, email, form_data_json, attachments_json,
      fee_amount, payment_status, payment_method, payment_txn_id,
      status, refund_status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PAID', ?, ?, 'PAID_PENDING_VERIFICATION', 'NONE', ?, ?)`
  ).run(
    input.orderId,
    input.customerId,
    input.moduleSlug,
    input.moduleTitle,
    input.subServiceKey,
    input.subServiceName,
    input.branchId || "WADALA_WEST",
    input.applicantName,
    input.mobile,
    input.email,
    JSON.stringify(input.formData),
    JSON.stringify(input.attachments),
    input.feeAmount,
    input.paymentMethod,
    input.paymentTxnId,
    now,
    now
  );

  addOrderEvent({
    orderId: input.orderId,
    status: "PAID_PENDING_VERIFICATION",
    title: `${input.subServiceName} Order Placed`,
    description: `Payment of ₹${input.feeAmount} received via ${input.paymentMethod} (${input.paymentTxnId}).`,
    actor: "Customer",
  });

  return getServiceOrderByOrderId(input.orderId)!;
}

export function getServiceOrderByOrderId(orderId: string): ServiceOrder | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM service_orders WHERE upper(order_id) = upper(?) LIMIT 1")
    .get(orderId.trim()) as Record<string, unknown> | undefined;
  return row ? mapServiceOrderRow(row) : null;
}

export function getServiceOrderByQrCode(code: string): ServiceOrder | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM service_orders WHERE upper(qr_verification_code) = upper(?) LIMIT 1")
    .get(code.trim()) as Record<string, unknown> | undefined;
  return row ? mapServiceOrderRow(row) : null;
}

export function listServiceOrdersByCustomerId(customerId: number): ServiceOrder[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM service_orders WHERE customer_id = ? ORDER BY created_at DESC")
    .all(customerId) as Record<string, unknown>[];
  return rows.map(mapServiceOrderRow);
}

export function listAllServiceOrders(filters?: {
  moduleSlug?: string;
  branchId?: string;
  status?: string;
  query?: string;
}): ServiceOrder[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: (string | number)[] = [];
  if (filters?.moduleSlug && filters.moduleSlug !== "ALL") {
    clauses.push("module_slug = ?");
    params.push(filters.moduleSlug);
  }
  if (filters?.branchId && filters.branchId !== "ALL") {
    clauses.push("branch_id = ?");
    params.push(filters.branchId);
  }
  if (filters?.status && filters.status !== "ALL") {
    clauses.push("status = ?");
    params.push(filters.status);
  }
  if (filters?.query && filters.query.trim()) {
    const q = `%${filters.query.trim().toLowerCase()}%`;
    clauses.push(
      "(lower(order_id) LIKE ? OR lower(applicant_name) LIKE ? OR mobile LIKE ? OR lower(coalesce(certificate_number, '')) LIKE ? OR lower(coalesce(reference_number, '')) LIKE ?)"
    );
    params.push(q, q, q, q, q);
  }
  const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM service_orders ${where} ORDER BY created_at DESC`)
    .all(...params) as Record<string, unknown>[];
  return rows.map(mapServiceOrderRow);
}

export function updateServiceOrderAdmin(
  orderId: string,
  updates: {
    status?: ServiceOrderStatus;
    branchId?: string;
    assignedStaffId?: number | null;
    referenceNumber?: string | null;
    certificateNumber?: string | null;
    qrVerificationCode?: string | null;
    adminNotes?: string | null;
    finalPdfPath?: string | null;
    finalPdfName?: string | null;
    finalUploadedAt?: string | null;
    refundStatus?: "NONE" | "REQUESTED" | "REFUNDED";
  }
): ServiceOrder | null {
  const db = getDb();
  const existing = getServiceOrderByOrderId(orderId);
  if (!existing) return null;
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE service_orders
     SET status = ?, branch_id = ?, assigned_staff_id = ?,
         reference_number = ?, certificate_number = ?, qr_verification_code = ?,
         admin_notes = ?, final_pdf_path = ?, final_pdf_name = ?, final_uploaded_at = ?,
         refund_status = ?, updated_at = ?
     WHERE order_id = ?`
  ).run(
    updates.status ?? existing.status,
    updates.branchId ?? existing.branchId,
    updates.assignedStaffId !== undefined ? updates.assignedStaffId : existing.assignedStaffId,
    updates.referenceNumber !== undefined ? updates.referenceNumber : existing.referenceNumber,
    updates.certificateNumber !== undefined ? updates.certificateNumber : existing.certificateNumber,
    updates.qrVerificationCode !== undefined ? updates.qrVerificationCode : existing.qrVerificationCode,
    updates.adminNotes !== undefined ? updates.adminNotes : existing.adminNotes,
    updates.finalPdfPath !== undefined ? updates.finalPdfPath : existing.finalPdfPath,
    updates.finalPdfName !== undefined ? updates.finalPdfName : existing.finalPdfName,
    updates.finalUploadedAt !== undefined ? updates.finalUploadedAt : existing.finalUploadedAt,
    updates.refundStatus ?? existing.refundStatus,
    now,
    existing.orderId
  );
  return getServiceOrderByOrderId(existing.orderId);
}

export function updatePanOrderAssignment(
  orderId: string,
  updates: {
    branchId?: string;
    assignedStaffId?: number | null;
    refundStatus?: "NONE" | "REQUESTED" | "REFUNDED";
  }
): PanOrder | null {
  const db = getDb();
  const existing = getOrderByOrderId(orderId);
  if (!existing) return null;
  db.prepare(
    `UPDATE pan_orders
     SET branch_id = ?, assigned_staff_id = ?, refund_status = ?, updated_at = ?
     WHERE order_id = ?`
  ).run(
    updates.branchId ?? existing.branchId ?? "WADALA_WEST",
    updates.assignedStaffId !== undefined ? updates.assignedStaffId : existing.assignedStaffId,
    updates.refundStatus ?? existing.refundStatus ?? "NONE",
    new Date().toISOString(),
    existing.orderId
  );
  return getOrderByOrderId(existing.orderId);
}

export function createSupportTicket(input: {
  orderId: string | null;
  customerId: number;
  customerName: string;
  customerMobile: string;
  category: "COMPLAINT" | "REFUND" | "QUERY";
  subject: string;
  message: string;
}): SupportTicket {
  const db = getDb();
  const now = new Date().toISOString();
  const res = db
    .prepare(
      `INSERT INTO support_tickets (
        order_id, customer_id, customer_name, customer_mobile, category, subject, message, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'OPEN', ?, ?)`
    )
    .run(
      input.orderId,
      input.customerId,
      input.customerName,
      input.customerMobile,
      input.category,
      input.subject,
      input.message,
      now,
      now
    );

  return {
    id: Number(res.lastInsertRowid),
    orderId: input.orderId,
    customerId: input.customerId,
    customerName: input.customerName,
    customerMobile: input.customerMobile,
    category: input.category,
    subject: input.subject,
    message: input.message,
    status: "OPEN",
    adminReply: null,
    createdAt: now,
    updatedAt: now,
  };
}

export function listSupportTickets(customerId?: number): SupportTicket[] {
  const db = getDb();
  const rows = customerId
    ? (db
        .prepare("SELECT * FROM support_tickets WHERE customer_id = ? ORDER BY created_at DESC")
        .all(customerId) as Record<string, unknown>[])
    : (db
        .prepare("SELECT * FROM support_tickets ORDER BY created_at DESC")
        .all() as Record<string, unknown>[]);
  return rows.map((r) => ({
    id: Number(r.id),
    orderId: r.order_id ? String(r.order_id) : null,
    customerId: Number(r.customer_id),
    customerName: String(r.customer_name),
    customerMobile: String(r.customer_mobile),
    category: String(r.category) as "COMPLAINT" | "REFUND" | "QUERY",
    subject: String(r.subject),
    message: String(r.message),
    status: String(r.status) as "OPEN" | "IN_PROGRESS" | "RESOLVED",
    adminReply: r.admin_reply ? String(r.admin_reply) : null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export function updateSupportTicket(
  id: number,
  updates: { status?: "OPEN" | "IN_PROGRESS" | "RESOLVED"; adminReply?: string | null }
): void {
  const db = getDb();
  const existing = db.prepare("SELECT * FROM support_tickets WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) return;
  db.prepare(
    `UPDATE support_tickets SET status = ?, admin_reply = ?, updated_at = ? WHERE id = ?`
  ).run(
    updates.status ?? String(existing.status),
    updates.adminReply !== undefined
      ? updates.adminReply
      : existing.admin_reply
      ? String(existing.admin_reply)
      : null,
    new Date().toISOString(),
    id
  );
}

export function getCombinedAdminMetrics() {
  const db = getDb();
  const pan = getAdminMetrics();
  const svc = db
    .prepare(
      `SELECT
        COUNT(*) as totalOrders,
        SUM(CASE WHEN status = 'PAID_PENDING_VERIFICATION' THEN 1 ELSE 0 END) as pendingOrders,
        SUM(CASE WHEN status IN ('UNDER_VERIFICATION', 'PROCESSING', 'SUBMITTED') THEN 1 ELSE 0 END) as inProgressOrders,
        SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as completedOrders,
        COALESCE(SUM(CASE WHEN payment_status = 'PAID' THEN fee_amount ELSE 0 END), 0) as totalRevenue
       FROM service_orders`
    )
    .get() as Record<string, number>;

  const openTickets = (
    db
      .prepare("SELECT COUNT(*) as c FROM support_tickets WHERE status != 'RESOLVED'")
      .get() as { c: number }
  ).c;

  const todayIso = new Date().toISOString().slice(0, 10);
  const panToday = (
    db
      .prepare("SELECT COALESCE(SUM(fee_amount), 0) as rev, COUNT(*) as cnt FROM pan_orders WHERE created_at LIKE ?")
      .get(`${todayIso}%`) as { rev: number; cnt: number }
  );
  const svcToday = (
    db
      .prepare("SELECT COALESCE(SUM(fee_amount), 0) as rev, COUNT(*) as cnt FROM service_orders WHERE created_at LIKE ?")
      .get(`${todayIso}%`) as { rev: number; cnt: number }
  );

  return {
    totalOrders: pan.totalOrders + Number(svc.totalOrders || 0),
    panOrders: pan.totalOrders,
    otherServiceOrders: Number(svc.totalOrders || 0),
    pendingOrders: pan.pendingOrders + Number(svc.pendingOrders || 0),
    inProgressOrders: pan.inProgressOrders + Number(svc.inProgressOrders || 0),
    completedOrders: pan.completedOrders + Number(svc.completedOrders || 0),
    correctionOrders: pan.correctionOrders,
    totalRevenue: pan.totalRevenue + Number(svc.totalRevenue || 0),
    todayRevenue: Number(panToday.rev || 0) + Number(svcToday.rev || 0),
    todayOrders: Number(panToday.cnt || 0) + Number(svcToday.cnt || 0),
    openTickets: Number(openTickets || 0),
  };
}
