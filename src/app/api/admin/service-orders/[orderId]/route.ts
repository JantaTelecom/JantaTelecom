import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  addOrderEvent,
  getOrderEvents,
  getServiceOrderByOrderId,
  insertWhatsAppLog,
  listBranches,
  listStaffUsers,
  listWhatsAppLogs,
  updateServiceOrderAdmin,
} from "@/lib/db";
import { saveGenericOrderFile } from "@/lib/storage";
import type { ServiceOrderStatus } from "@/lib/types";
import { dispatchServiceReadyWhatsApp } from "@/lib/whatsapp";

export async function GET(
  _req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { orderId } = await context.params;
  const order = getServiceOrderByOrderId(orderId);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json({
    order,
    events: getOrderEvents(order.orderId),
    whatsappLogs: listWhatsAppLogs(order.orderId),
    branches: listBranches(),
    staff: listStaffUsers(),
  });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { orderId } = await context.params;
  const existing = getServiceOrderByOrderId(orderId);
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const body = (await req.json()) as {
    status?: ServiceOrderStatus;
    branchId?: string;
    assignedStaffId?: number | null;
    referenceNumber?: string | null;
    certificateNumber?: string | null;
    generateQr?: boolean;
    adminNotes?: string | null;
    refundStatus?: "NONE" | "REQUESTED" | "REFUNDED";
  };

  let nextQr = existing.qrVerificationCode;
  if (body.generateQr && !nextQr) {
    nextQr = `JT-QR-${existing.moduleSlug.slice(0, 2).toUpperCase()}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;
  }

  const updated = updateServiceOrderAdmin(existing.orderId, {
    status: body.status,
    branchId: body.branchId,
    assignedStaffId: body.assignedStaffId,
    referenceNumber: body.referenceNumber,
    certificateNumber: body.certificateNumber,
    qrVerificationCode: nextQr,
    adminNotes: body.adminNotes,
    refundStatus: body.refundStatus,
  });

  if (!updated) {
    return NextResponse.json({ error: "Failed to update order." }, { status: 500 });
  }

  addOrderEvent({
    orderId: updated.orderId,
    status: updated.status,
    title: `Order Updated (${updated.status})`,
    description:
      [
        updated.referenceNumber ? `Ref: ${updated.referenceNumber}` : null,
        updated.certificateNumber ? `Cert: ${updated.certificateNumber}` : null,
        body.generateQr && nextQr ? `QR Generated: ${nextQr}` : null,
        updated.adminNotes || null,
      ]
        .filter(Boolean)
        .join(" • ") || "Updated by Admin.",
    actor: admin.name || "Admin",
  });

  return NextResponse.json({
    order: updated,
    events: getOrderEvents(updated.orderId),
    whatsappLogs: listWhatsAppLogs(updated.orderId),
  });
}

/**
 * Upload final PDF document (Nikah Nama, Marriage Certificate, Gumasta, Udyam, etc.)
 * Automatically generates QR code if Nikah Nama and dispatches WhatsApp alert.
 */
export async function POST(
  req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { orderId } = await context.params;
  const existing = getServiceOrderByOrderId(orderId);
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  try {
    const formData = await req.formData();
    const pdfFile = formData.get("finalPdf");
    if (!(pdfFile instanceof File) || pdfFile.size === 0) {
      return NextResponse.json(
        { error: "Please select a PDF file to upload." },
        { status: 400 }
      );
    }

    const referenceNumber = String(
      formData.get("referenceNumber") || existing.referenceNumber || ""
    ).trim();
    const certificateNumber = String(
      formData.get("certificateNumber") || existing.certificateNumber || ""
    ).trim();
    const adminNotes = String(
      formData.get("adminNotes") || existing.adminNotes || ""
    ).trim();

    const saved = await saveGenericOrderFile({
      orderId: existing.orderId,
      fieldKey: "final-document",
      file: pdfFile,
      isFinalPdf: true,
    });

    let nextQr = existing.qrVerificationCode;
    if (existing.moduleSlug === "nikah-nama" && !nextQr) {
      nextQr = `JT-QR-NN-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    }

    const updated = updateServiceOrderAdmin(existing.orderId, {
      status: "COMPLETED",
      referenceNumber: referenceNumber || existing.referenceNumber,
      certificateNumber: certificateNumber || existing.certificateNumber,
      qrVerificationCode: nextQr,
      adminNotes: adminNotes || existing.adminNotes,
      finalPdfPath: saved.relativePath,
      finalPdfName: saved.originalName,
      finalUploadedAt: new Date().toISOString(),
    });

    if (!updated) {
      return NextResponse.json({ error: "Failed to save PDF." }, { status: 500 });
    }

    addOrderEvent({
      orderId: updated.orderId,
      status: "COMPLETED",
      title: "Final Document PDF Uploaded",
      description: `PDF (${saved.originalName}) uploaded${
        nextQr ? ` & QR (${nextQr}) generated` : ""
      }. Customer notified via WhatsApp.`,
      actor: admin.name || "Admin",
    });

    const origin = new URL(req.url).origin;
    const qrVerifyUrl = nextQr ? `${origin}/verify/${nextQr}` : null;
    const dispatch = await dispatchServiceReadyWhatsApp({
      applicantName: updated.applicantName,
      mobile: updated.mobile,
      orderId: updated.orderId,
      serviceTitle: updated.subServiceName,
      referenceOrCertNo: updated.certificateNumber || updated.referenceNumber,
      qrVerifyUrl,
      baseUrl: origin,
    });

    const whatsappLog = insertWhatsAppLog({
      orderId: updated.orderId,
      recipientMobile: updated.mobile,
      ...dispatch,
    });

    return NextResponse.json({
      order: updated,
      events: getOrderEvents(updated.orderId),
      whatsappLogs: listWhatsAppLogs(updated.orderId),
      whatsappLog,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to upload PDF." },
      { status: 500 }
    );
  }
}
