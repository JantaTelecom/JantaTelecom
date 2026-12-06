import fs from "node:fs";
import { NextResponse } from "next/server";
import { getAdminSession, getCustomerSession } from "@/lib/auth";
import { getOrderByOrderId } from "@/lib/db";
import { resolveStoredFile } from "@/lib/storage";

export async function GET(
  req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await context.params;
  const order = getOrderByOrderId(orderId);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const { searchParams } = new URL(req.url);
  const mobileParam = (searchParams.get("mobile") || "").replace(/\D/g, "");
  const mobileMatch = mobileParam.length === 10 && mobileParam === order.mobile;

  const admin = await getAdminSession();
  const customer = await getCustomerSession();
  const isAuthorized =
    Boolean(admin) ||
    mobileMatch ||
    (Boolean(customer) && customer!.customerId === order.customerId);

  if (!isAuthorized) {
    return NextResponse.json(
      { error: "Enter your registered 10-digit mobile number on Track Order to download your slip." },
      { status: 401 }
    );
  }

  if (!order.slipPdfPath) {
    return NextResponse.json(
      { error: "Acknowledgement slip has not been uploaded yet." },
      { status: 404 }
    );
  }

  const fullPath = resolveStoredFile(order.slipPdfPath);
  if (!fullPath) {
    return NextResponse.json({ error: "Slip file missing on server." }, { status: 404 });
  }

  const buffer = fs.readFileSync(fullPath);
  const downloadName =
    order.slipPdfName || `${order.orderId}-acknowledgement-slip.pdf`;

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${downloadName.replace(/"/g, "")}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
