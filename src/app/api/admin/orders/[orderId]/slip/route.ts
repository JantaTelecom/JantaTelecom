import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  addOrderEvent,
  getOrderByOrderId,
  getOrderEvents,
  insertWhatsAppLog,
  listWhatsAppLogs,
  updateOrderAdminFields,
} from "@/lib/db";
import { saveUploadedFile } from "@/lib/storage";
import type { ProviderName } from "@/lib/types";
import { dispatchSlipReadyWhatsApp } from "@/lib/whatsapp";

export async function POST(
  req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orderId } = await context.params;
  const existing = getOrderByOrderId(orderId);
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  try {
    const formData = await req.formData();
    const slipFile = formData.get("slipPdf");
    if (!(slipFile instanceof File) || slipFile.size === 0) {
      return NextResponse.json(
        { error: "Please select a PDF acknowledgement slip to upload." },
        { status: 400 }
      );
    }

    const acknowledgementNumber = String(
      formData.get("acknowledgementNumber") || existing.acknowledgementNumber || ""
    ).trim();
    const providerNameRaw = String(
      formData.get("providerName") || existing.providerName || ""
    ).trim();
    const providerRefNumber = String(
      formData.get("providerRefNumber") || existing.providerRefNumber || ""
    ).trim();
    const adminNotes = String(
      formData.get("adminNotes") || existing.adminNotes || ""
    ).trim();

    const savedSlip = await saveUploadedFile({
      orderId: existing.orderId,
      kind: "slip",
      file: slipFile,
    });

    const updated = updateOrderAdminFields(existing.orderId, {
      status: "SLIP_READY",
      acknowledgementNumber: acknowledgementNumber || existing.acknowledgementNumber,
      providerName: (providerNameRaw as ProviderName) || existing.providerName,
      providerRefNumber: providerRefNumber || existing.providerRefNumber,
      adminNotes: adminNotes || existing.adminNotes,
      slipPdfPath: savedSlip.relativePath,
      slipPdfName: savedSlip.originalName,
      slipUploadedAt: new Date().toISOString(),
    });

    if (!updated) {
      return NextResponse.json({ error: "Failed to save slip." }, { status: 500 });
    }

    addOrderEvent({
      orderId: updated.orderId,
      status: "SLIP_READY",
      title: "Acknowledgement Slip PDF Uploaded",
      description: `Official slip (${savedSlip.originalName}) uploaded${
        updated.acknowledgementNumber
          ? ` with Ack No. ${updated.acknowledgementNumber}`
          : ""
      }. Customer notified via WhatsApp.`,
      actor: "Admin",
    });

    const origin = new URL(req.url).origin;
    const dispatch = await dispatchSlipReadyWhatsApp(updated, origin);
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
      { error: err instanceof Error ? err.message : "Failed to upload slip." },
      { status: 500 }
    );
  }
}
