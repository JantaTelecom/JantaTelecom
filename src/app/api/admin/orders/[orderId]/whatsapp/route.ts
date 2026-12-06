import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getOrderByOrderId, insertWhatsAppLog, listWhatsAppLogs } from "@/lib/db";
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
  const order = getOrderByOrderId(orderId);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const origin = new URL(req.url).origin;
  const dispatch = await dispatchSlipReadyWhatsApp(order, origin);
  const whatsappLog = insertWhatsAppLog({
    orderId: order.orderId,
    recipientMobile: order.mobile,
    ...dispatch,
  });

  return NextResponse.json({
    whatsappLog,
    whatsappLogs: listWhatsAppLogs(order.orderId),
  });
}
