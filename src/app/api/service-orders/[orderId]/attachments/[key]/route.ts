import fs from "node:fs";
import { NextResponse } from "next/server";
import {
  getAdminSession,
  getCustomerSession,
  verifyOrderDocToken,
} from "@/lib/auth";
import { getServiceOrderByOrderId } from "@/lib/db";
import { getMimeFromFilename, resolveStoredFile } from "@/lib/storage";

export async function GET(
  req: Request,
  context: { params: Promise<{ orderId: string; key: string }> }
) {
  const { orderId, key } = await context.params;
  const order = getServiceOrderByOrderId(orderId);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const { searchParams } = new URL(req.url);
  const docToken = searchParams.get("token");
  const hasDocToken = verifyOrderDocToken(docToken, orderId);

  const admin = await getAdminSession();
  const customer = await getCustomerSession();
  const isAuthorized =
    Boolean(admin) ||
    hasDocToken ||
    (Boolean(customer) && customer!.customerId === order.customerId);
  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const att = order.attachments.find((a) => a.key === key);
  if (!att) {
    return NextResponse.json({ error: "Attachment not found." }, { status: 404 });
  }

  const fullPath = resolveStoredFile(att.path);
  if (!fullPath) {
    return NextResponse.json({ error: "File missing on disk." }, { status: 404 });
  }

  const inline = searchParams.get("inline") === "1";
  const buffer = fs.readFileSync(fullPath);
  const mime = getMimeFromFilename(att.originalName);

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": mime,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${att.originalName.replace(/"/g, "")}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
