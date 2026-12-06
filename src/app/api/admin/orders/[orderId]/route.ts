import { NextResponse } from "next/server";
import { ORDER_STATUS_META, PROVIDER_INFO } from "@/lib/constants";
import { getAdminSession } from "@/lib/auth";
import {
  addOrderEvent,
  getOrderByOrderId,
  getOrderEvents,
  insertWhatsAppLog,
  listBranches,
  listStaffUsers,
  listWhatsAppLogs,
  updateOrderAdminFields,
  updatePanOrderAssignment,
} from "@/lib/db";
import type { OrderStatus, ProviderName } from "@/lib/types";
import { dispatchSlipReadyWhatsApp } from "@/lib/whatsapp";

export async function GET(
  _req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orderId } = await context.params;
  const order = getOrderByOrderId(orderId);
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
  const existing = getOrderByOrderId(orderId);
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const body = (await req.json()) as {
    status?: OrderStatus;
    providerName?: ProviderName | null;
    providerRefNumber?: string | null;
    acknowledgementNumber?: string | null;
    adminNotes?: string | null;
    branchId?: string;
    assignedStaffId?: number | null;
    refundStatus?: "NONE" | "REQUESTED" | "REFUNDED";
  };

  if (body.status && !ORDER_STATUS_META[body.status]) {
    return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
  }

  let updated = updateOrderAdminFields(existing.orderId, {
    status: body.status,
    providerName: body.providerName,
    providerRefNumber: body.providerRefNumber,
    acknowledgementNumber: body.acknowledgementNumber,
    adminNotes: body.adminNotes,
  });

  if (
    body.branchId !== undefined ||
    body.assignedStaffId !== undefined ||
    body.refundStatus !== undefined
  ) {
    updated = updatePanOrderAssignment(existing.orderId, {
      branchId: body.branchId,
      assignedStaffId: body.assignedStaffId,
      refundStatus: body.refundStatus,
    });
  }

  if (!updated) {
    return NextResponse.json({ error: "Failed to update order." }, { status: 500 });
  }

  const statusChanged = body.status && body.status !== existing.status;
  const providerChanged =
    body.providerName && body.providerName !== existing.providerName;
  const ackChanged =
    body.acknowledgementNumber &&
    body.acknowledgementNumber !== existing.acknowledgementNumber;

  if (statusChanged || providerChanged || ackChanged) {
    const statusLabel = ORDER_STATUS_META[updated.status].label;
    const parts: string[] = [];
    if (updated.providerName) {
      parts.push(`Provider: ${PROVIDER_INFO[updated.providerName].label}`);
    }
    if (updated.providerRefNumber) {
      parts.push(`Ref: ${updated.providerRefNumber}`);
    }
    if (updated.acknowledgementNumber) {
      parts.push(`Ack No.: ${updated.acknowledgementNumber}`);
    }
    if (updated.adminNotes) {
      parts.push(updated.adminNotes);
    }

    addOrderEvent({
      orderId: updated.orderId,
      status: updated.status,
      title: statusLabel,
      description: parts.join(" • ") || "Order details updated by Admin.",
      actor: "Admin",
    });
  }

  let newWhatsappLog = null;
  if (
    updated.status === "SLIP_READY" &&
    existing.status !== "SLIP_READY" &&
    updated.slipPdfPath
  ) {
    const origin = new URL(req.url).origin;
    const dispatch = await dispatchSlipReadyWhatsApp(updated, origin);
    newWhatsappLog = insertWhatsAppLog({
      orderId: updated.orderId,
      recipientMobile: updated.mobile,
      ...dispatch,
    });
  }

  return NextResponse.json({
    order: updated,
    events: getOrderEvents(updated.orderId),
    whatsappLogs: listWhatsAppLogs(updated.orderId),
    newWhatsappLog,
  });
}
