import fs from "node:fs";
import { NextResponse } from "next/server";
import {
  getAdminSession,
  getCustomerSession,
  verifyOrderDocToken,
} from "@/lib/auth";
import { getOrderByOrderId } from "@/lib/db";
import { getMimeFromFilename, resolveStoredFile } from "@/lib/storage";
import type { DocumentKind } from "@/lib/types";

export async function GET(
  req: Request,
  context: { params: Promise<{ orderId: string; docType: string }> }
) {
  const { orderId, docType } = await context.params;
  const order = getOrderByOrderId(orderId);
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
    return NextResponse.json({ error: "Unauthorized document access." }, { status: 401 });
  }

  let docPath: string | null = null;
  let docName: string | null = null;

  switch (docType as DocumentKind) {
    case "aadhaar":
      docPath = order.aadhaarDocPath;
      docName = order.aadhaarDocName;
      break;
    case "photo":
      docPath = order.photoDocPath;
      docName = order.photoDocName;
      break;
    case "signature":
      docPath = order.signatureDocPath;
      docName = order.signatureDocName;
      break;
    case "existingPan":
      docPath = order.existingPanDocPath;
      docName = order.existingPanDocName;
      break;
    default:
      return NextResponse.json({ error: "Invalid document type." }, { status: 400 });
  }

  if (!docPath || !docName) {
    return NextResponse.json({ error: "Document not uploaded." }, { status: 404 });
  }

  const fullPath = resolveStoredFile(docPath);
  if (!fullPath) {
    return NextResponse.json({ error: "Document file missing on disk." }, { status: 404 });
  }

  const inline = searchParams.get("inline") === "1";
  const buffer = fs.readFileSync(fullPath);
  const mime = getMimeFromFilename(docName);

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": mime,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${docName.replace(/"/g, "")}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
