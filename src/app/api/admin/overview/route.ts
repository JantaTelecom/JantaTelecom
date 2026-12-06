import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  getCombinedAdminMetrics,
  listAllOrders,
  listAllServiceOrders,
  listBranches,
  listServiceCatalog,
  listStaffUsers,
  listSupportTickets,
  listWhatsAppLogs,
} from "@/lib/db";

export async function GET(req: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "ALL";
  const moduleSlug = searchParams.get("moduleSlug") || "ALL";
  const branchParam = searchParams.get("branchId") || "ALL";
  const query = searchParams.get("query") || "";

  // Branch staff only see their branch unless Owner or branchId === 'ALL'
  const effectiveBranch =
    admin.role === "STAFF" && admin.branchId && admin.branchId !== "ALL"
      ? admin.branchId
      : branchParam;

  const panOrders = listAllOrders({
    status: status === "COMPLETED" ? "SLIP_READY" : status,
    query,
  }).filter((o) => effectiveBranch === "ALL" || (o.branchId || "WADALA_WEST") === effectiveBranch);

  const serviceOrders = listAllServiceOrders({
    moduleSlug,
    branchId: effectiveBranch,
    status,
    query,
  });

  return NextResponse.json({
    admin,
    metrics: getCombinedAdminMetrics(),
    panOrders,
    serviceOrders,
    branches: listBranches(),
    staff: listStaffUsers(),
    catalog: listServiceCatalog(true),
    whatsappLogs: listWhatsAppLogs(),
    tickets: listSupportTickets(),
  });
}
