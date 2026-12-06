import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getAdminMetrics, listAllOrders, listWhatsAppLogs } from "@/lib/db";

export async function GET(req: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "ALL";
  const serviceType = searchParams.get("serviceType") || "ALL";
  const query = searchParams.get("query") || "";

  const orders = listAllOrders({ status, serviceType, query });
  const metrics = getAdminMetrics();
  const whatsappLogs = listWhatsAppLogs();

  return NextResponse.json({ metrics, orders, whatsappLogs });
}
