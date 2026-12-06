import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { getStorageRoot } from "./runtime-paths";

const STORAGE_ROOT = getStorageRoot();
const UPLOADS_ROOT = path.join(STORAGE_ROOT, "uploads");
const SLIPS_ROOT = path.join(STORAGE_ROOT, "slips");

export function ensureStorageDirs(): void {
  fs.mkdirSync(UPLOADS_ROOT, { recursive: true });
  fs.mkdirSync(SLIPS_ROOT, { recursive: true });
}

export const ALLOWED_DOC_MIMES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

export const MAX_DOC_BYTES = 5 * 1024 * 1024; // 5MB
export const MAX_SLIP_BYTES = 10 * 1024 * 1024; // 10MB

function sanitizeExtension(filename: string, mime: string): string {
  const extFromName = path.extname(filename).toLowerCase().replace(/[^a-z0-9.]/g, "");
  if (extFromName && [".jpg", ".jpeg", ".png", ".webp", ".pdf"].includes(extFromName)) {
    return extFromName;
  }
  if (mime === "application/pdf") return ".pdf";
  if (mime === "image/png") return ".png";
  if (mime === "image/webp") return ".webp";
  return ".jpg";
}

export async function saveUploadedFile(params: {
  orderId: string;
  kind: "aadhaar" | "photo" | "signature" | "existingPan" | "slip";
  file: File;
}): Promise<{ relativePath: string; originalName: string }> {
  ensureStorageDirs();
  const isSlip = params.kind === "slip";
  const maxBytes = isSlip ? MAX_SLIP_BYTES : MAX_DOC_BYTES;

  if (params.file.size <= 0) {
    throw new Error(`Uploaded file for ${params.kind} is empty.`);
  }
  if (params.file.size > maxBytes) {
    throw new Error(
      `File for ${params.kind} exceeds maximum size of ${Math.round(maxBytes / (1024 * 1024))}MB.`
    );
  }
  if (isSlip && params.file.type !== "application/pdf" && !params.file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("Acknowledgement slip must be a PDF file.");
  }
  if (!isSlip && params.file.type && !ALLOWED_DOC_MIMES.has(params.file.type)) {
    throw new Error(`Unsupported file type (${params.file.type}) for ${params.kind}. Use JPG, PNG, WebP, or PDF.`);
  }

  const baseDir = isSlip ? SLIPS_ROOT : UPLOADS_ROOT;
  const orderDir = path.join(baseDir, params.orderId.replace(/[^a-zA-Z0-9_-]/g, ""));
  fs.mkdirSync(orderDir, { recursive: true });

  const ext = isSlip ? ".pdf" : sanitizeExtension(params.file.name, params.file.type);
  const uniqueName = `${params.kind}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const fullPath = path.join(orderDir, uniqueName);

  const arrayBuffer = await params.file.arrayBuffer();
  fs.writeFileSync(fullPath, Buffer.from(arrayBuffer));

  const relativePath = path.relative(STORAGE_ROOT, fullPath).replace(/\\/g, "/");
  return {
    relativePath,
    originalName: params.file.name || `${params.kind}${ext}`,
  };
}

export async function saveGenericOrderFile(params: {
  orderId: string;
  fieldKey: string;
  file: File;
  isFinalPdf?: boolean;
}): Promise<{ relativePath: string; originalName: string }> {
  ensureStorageDirs();
  const isPdf = Boolean(params.isFinalPdf);
  const maxBytes = isPdf ? MAX_SLIP_BYTES : MAX_DOC_BYTES;

  if (params.file.size <= 0) {
    throw new Error(`Uploaded file for ${params.fieldKey} is empty.`);
  }
  if (params.file.size > maxBytes) {
    throw new Error(
      `File for ${params.fieldKey} exceeds maximum size of ${Math.round(maxBytes / (1024 * 1024))}MB.`
    );
  }
  if (isPdf && params.file.type !== "application/pdf" && !params.file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("Final certificate / document must be a PDF file.");
  }
  if (!isPdf && params.file.type && !ALLOWED_DOC_MIMES.has(params.file.type)) {
    throw new Error(`Unsupported file type (${params.file.type}) for ${params.fieldKey}.`);
  }

  const baseDir = isPdf ? SLIPS_ROOT : UPLOADS_ROOT;
  const orderDir = path.join(baseDir, params.orderId.replace(/[^a-zA-Z0-9_-]/g, ""));
  fs.mkdirSync(orderDir, { recursive: true });

  const safeField = params.fieldKey.replace(/[^a-zA-Z0-9_-]/g, "");
  const ext = isPdf ? ".pdf" : sanitizeExtension(params.file.name, params.file.type);
  const uniqueName = `${safeField}-${crypto.randomBytes(5).toString("hex")}${ext}`;
  const fullPath = path.join(orderDir, uniqueName);

  const arrayBuffer = await params.file.arrayBuffer();
  fs.writeFileSync(fullPath, Buffer.from(arrayBuffer));

  const relativePath = path.relative(STORAGE_ROOT, fullPath).replace(/\\/g, "/");
  return {
    relativePath,
    originalName: params.file.name || `${safeField}${ext}`,
  };
}

export function resolveStoredFile(relativePath: string): string | null {
  const normalized = path.normalize(relativePath).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = path.join(STORAGE_ROOT, normalized);
  if (!fullPath.startsWith(STORAGE_ROOT)) {
    return null;
  }
  if (!fs.existsSync(fullPath)) {
    return null;
  }
  return fullPath;
}

export function getMimeFromFilename(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".svg")) return "image/svg+xml";
  return "image/jpeg";
}

/**
 * Generates a valid binary PDF document for seeded sample slips so that
 * downloading the sample acknowledgement slip opens cleanly in PDF viewers.
 */
export function buildSampleSlipPdf(lines: string[]): Buffer {
  const escaped = lines.map((line) =>
    line.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)")
  );

  const textOps = escaped
    .map((line, index) => {
      const y = 740 - index * 22;
      const fontSize = index === 0 ? 16 : index === 1 ? 12 : 10;
      return `BT /F1 ${fontSize} Tf 50 ${y} Td (${line}) Tj ET`;
    })
    .join("\n");

  const streamContent = `${textOps}\n`;
  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, "utf8")} >>\nstream\n${streamContent}endstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, "utf8");
}

export function writeSeedAssets(): {
  sampleSlipPath: string;
  sampleAadhaarPath: string;
  samplePhotoPath: string;
  sampleSignaturePath: string;
} {
  ensureStorageDirs();

  const slipDir = path.join(SLIPS_ROOT, "JT-PAN-2026-000101");
  fs.mkdirSync(slipDir, { recursive: true });
  const slipFile = path.join(slipDir, "acknowledgement-slip.pdf");
  if (!fs.existsSync(slipFile)) {
    const pdfBuf = buildSampleSlipPdf([
      "JANTA TELECOM - AUTHORIZED PAN ACKNOWLEDGEMENT SLIP",
      "PAN Application Receipt (Protean / NSDL e-Gov Reference)",
      "---------------------------------------------------------------------",
      "Order ID: JT-PAN-2026-000101",
      "Acknowledgement Number: 881045920384712",
      "Applicant Name: RAHUL RAMESH SHARMA",
      "Father's Name: RAMESH SHARMA",
      "Application Type: NEW PAN CARD (FORM 49A)",
      "Mobile: +91 9876543210",
      "Status: ACKNOWLEDGEMENT GENERATED & SLIP READY",
      "Office: 45, Ground Floor, Wadala Station, BMC Market, Mumbai - 400031",
      "Helpline: 7977738559 / 7021732804 / 7738372557 (Support) | jantatelecom4128@gmail.com",
    ]);
    fs.writeFileSync(slipFile, pdfBuf);
  }

  const seedOrders = ["JT-PAN-2026-000101", "JT-PAN-2026-000102", "JT-PAN-2026-000103"];
  for (const oid of seedOrders) {
    const upDir = path.join(UPLOADS_ROOT, oid);
    fs.mkdirSync(upDir, { recursive: true });

    const aadhaarFile = path.join(upDir, "aadhaar-sample.pdf");
    if (!fs.existsSync(aadhaarFile)) {
      fs.writeFileSync(
        aadhaarFile,
        buildSampleSlipPdf([
          `SAMPLE AADHAAR DOCUMENT - ${oid}`,
          "Uploaded by Applicant for KYC Verification",
          "Janta Telecom Secure Document Vault",
        ])
      );
    }

    const photoFile = path.join(upDir, "photo-sample.png");
    if (!fs.existsSync(photoFile)) {
      // Minimal 1x1 PNG placeholder
      const png1x1 = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
        "base64"
      );
      fs.writeFileSync(photoFile, png1x1);
    }

    const sigFile = path.join(upDir, "signature-sample.png");
    if (!fs.existsSync(sigFile)) {
      const png1x1 = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
        "base64"
      );
      fs.writeFileSync(sigFile, png1x1);
    }
  }

  return {
    sampleSlipPath: "slips/JT-PAN-2026-000101/acknowledgement-slip.pdf",
    sampleAadhaarPath: "uploads/JT-PAN-2026-000101/aadhaar-sample.pdf",
    samplePhotoPath: "uploads/JT-PAN-2026-000101/photo-sample.png",
    sampleSignaturePath: "uploads/JT-PAN-2026-000101/signature-sample.png",
  };
}
