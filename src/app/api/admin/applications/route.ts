import { NextResponse } from "next/server";
import { getRequiredAdmin } from "@/lib/admin-access";
import {
  addOrderEvent,
  getOrderByOrderId,
  getOrderEvents,
  getServiceOrderByOrderId,
  listAllOrders,
  listAllServiceOrders,
  updateOrderAdminFields,
  updateServiceOrderAdmin,
} from "@/lib/db";
import { mirrorApplicationStatus } from "@/lib/supabase/mirror";
import type { OrderStatus, ServiceOrderStatus } from "@/lib/types";

const PAN_STATUSES: OrderStatus[] = [
  "PAID_PENDING_VERIFICATION",
  "UNDER_VERIFICATION",
  "SUBMITTED_TO_PROVIDER",
  "SLIP_READY",
  "REJECTED_ACTION_REQUIRED",
];

const SERVICE_STATUSES: ServiceOrderStatus[] = [
  "PAID_PENDING_VERIFICATION",
  "UNDER_VERIFICATION",
  "PROCESSING",
  "SUBMITTED",
  "COMPLETED",
  "REJECTED",
];

function normalizePanApplication(order: ReturnType<typeof listAllOrders>[number]): Record<string, unknown> {
  return {
    orderId: order.orderId,
    kind: "PAN",
    serviceSlug: "pan-card",
    serviceTitle: "PAN Card",
    subServiceName: order.serviceType,
    applicantName: order.fullName,
    mobile: order.mobile,
    email: order.email,
    branchId: order.branchId || "WADALA_WEST",
    feeAmount: order.feeAmount,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    status: order.status,
    adminNotes: order.adminNotes,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

export async function GET(req: Request) {
  const admin = await getRequiredAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query") || "";
  const status = searchParams.get("status") || "ALL";
  const branchId = searchParams.get("branchId") || "ALL";
  const effectiveBranch = admin.role === "STAFF" && admin.branchId !== "ALL" ? admin.branchId || "ALL" : branchId;

  const panOrders = listAllOrders({ query }).filter((order) => {
    const matchesStatus = status === "ALL" || order.status === status || (status === "COMPLETED" && order.status === "SLIP_READY");
    const matchesBranch = effectiveBranch === "ALL" || (order.branchId || "WADALA_WEST") === effectiveBranch;
    return matchesStatus && matchesBranch;
  });
  const serviceOrders = listAllServiceOrders({ query }).filter((order) => {
    const matchesStatus = status === "ALL" || order.status === status;
    const matchesBranch = effectiveBranch === "ALL" || order.branchId === effectiveBranch;
    return matchesStatus && matchesBranch;
  });

  return NextResponse.json({
    applications: [
      ...panOrders.map(normalizePanApplication),
      ...serviceOrders.map((order) => ({
        orderId: order.orderId,
        kind: "SERVICE",
        serviceSlug: order.moduleSlug,
        serviceTitle: order.moduleTitle,
        subServiceName: order.subServiceName,
        applicantName: order.applicantName,
        mobile: order.mobile,
        email: order.email,
        branchId: order.branchId,
        feeAmount: order.feeAmount,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        status: order.status,
        adminNotes: order.adminNotes,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      })),
    ].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
  });
}

export async function PATCH(req: Request) {
  const admin = await getRequiredAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json()) as {
    orderId?: string;
    kind?: "PAN" | "SERVICE";
    status?: string;
    adminNotes?: string | null;
  };
  const orderId = body.orderId?.trim();
  if (!orderId || !body.kind || !body.status) {
    return NextResponse.json({ error: "Order ID, order type, and status are required." }, { status: 400 });
  }

  if (body.kind === "PAN") {
    if (!PAN_STATUSES.includes(body.status as OrderStatus)) {
      return NextResponse.json({ error: "Invalid PAN application status." }, { status: 400 });
    }
    const existing = getOrderByOrderId(orderId);
    if (!existing) return NextResponse.json({ error: "Application not found." }, { status: 404 });
    const updated = updateOrderAdminFields(orderId, {
      status: body.status as OrderStatus,
      adminNotes: body.adminNotes?.trim() || null,
    });
    if (!updated) return NextResponse.json({ error: "Unable to update application." }, { status: 500 });
    addOrderEvent({
      orderId,
      status: updated.status,
      title: "Application updated to " + updated.status,
      description: updated.adminNotes || "Status updated by an administrator.",
      actor: admin.name || admin.email,
    });
    await mirrorApplicationStatus({ orderId, status: updated.status, adminNotes: updated.adminNotes, actor: admin.name || admin.email });
    return NextResponse.json({ application: normalizePanApplication(updated), events: getOrderEvents(orderId) });
  }

  if (!SERVICE_STATUSES.includes(body.status as ServiceOrderStatus)) {
    return NextResponse.json({ error: "Invalid service application status." }, { status: 400 });
  }
  const existing = getServiceOrderByOrderId(orderId);
  if (!existing) return NextResponse.json({ error: "Application not found." }, { status: 404 });
  const updated = updateServiceOrderAdmin(orderId, {
    status: body.status as ServiceOrderStatus,
    adminNotes: body.adminNotes?.trim() || null,
  });
  if (!updated) return NextResponse.json({ error: "Unable to update application." }, { status: 500 });
  addOrderEvent({
    orderId,
    status: updated.status,
    title: "Application updated to " + updated.status,
    description: updated.adminNotes || "Status updated by an administrator.",
    actor: admin.name || admin.email,
  });
  await mirrorApplicationStatus({ orderId, status: updated.status, adminNotes: updated.adminNotes, actor: admin.name || admin.email });
  return NextResponse.json({
    application: {
      orderId: updated.orderId,
      kind: "SERVICE",
      serviceSlug: updated.moduleSlug,
      serviceTitle: updated.moduleTitle,
      subServiceName: updated.subServiceName,
      applicantName: updated.applicantName,
      mobile: updated.mobile,
      email: updated.email,
      branchId: updated.branchId,
      feeAmount: updated.feeAmount,
      paymentStatus: updated.paymentStatus,
      paymentMethod: updated.paymentMethod,
      status: updated.status,
      adminNotes: updated.adminNotes,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    },
    events: getOrderEvents(orderId),
  });
}

