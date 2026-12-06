import fs from "node:fs";
import { NextResponse } from "next/server";
import { getAdminSession, getCustomerSession } from "@/lib/auth";
import { getOrderByOrderId } from "@/lib/db";
import { resolveStoredFile } from "@/lib/storage";

export async function GET(
  _req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await context.params;
  const order = getOrderByOrderId(orderId);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const admin = await getAdminSession();
  const customer = await getCustomerSession();
  const isAuthorized =
    Boolean(admin) || (Boolean(customer) && customer!.customerId === order.customerId);

  if (!isAuthorized) {
    return NextResponse.json(
      { error: "Please log in to your customer account to download your slip." },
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
