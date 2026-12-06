import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCustomerSession, setCustomerSession } from "@/lib/auth";
import {
  createOrGetCustomer,
  createServiceOrder,
  generateNextServiceOrderId,
  getCatalogItemByKey,
  getOrderEvents,
  listServiceOrdersByCustomerId,
  listWhatsAppLogs,
} from "@/lib/db";
import { getDigitalModuleBySlug } from "@/lib/modules";
import { saveGenericOrderFile } from "@/lib/storage";
import type { ServiceOrderAttachment } from "@/lib/types";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = listServiceOrdersByCustomerId(session.customerId);
  const enriched = orders.map((order) => ({
    order,
    events: getOrderEvents(order.orderId),
    whatsappLogs: listWhatsAppLogs(order.orderId),
  }));

  return NextResponse.json({ orders: enriched });
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const moduleSlug = String(formData.get("moduleSlug") || "").trim();
    const subServiceKey = String(formData.get("subServiceKey") || "").trim();
    const branchId = String(formData.get("branchId") || "WADALA_WEST").trim();

    const mod = getDigitalModuleBySlug(moduleSlug);
    if (!mod || moduleSlug === "pan-card") {
      return NextResponse.json(
        { error: "Invalid service module selected." },
        { status: 400 }
      );
    }

    const catalogItem = getCatalogItemByKey(subServiceKey);
    if (!catalogItem || !catalogItem.isActive) {
      return NextResponse.json(
        { error: "Selected sub-service is unavailable." },
        { status: 400 }
      );
    }

    const applicantName = String(formData.get("applicantName") || "").trim();
    const mobile = String(formData.get("mobile") || "").replace(/\D/g, "");
    const email = String(formData.get("email") || "").trim();
    const accountPassword = String(formData.get("accountPassword") || "password123");
    const paymentMethod = String(formData.get("paymentMethod") || "UPI").trim();
    const paymentTxnId =
      String(formData.get("paymentTxnId") || "").trim() ||
      `PAY-JT-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    if (!applicantName || mobile.length !== 10 || !email) {
      return NextResponse.json(
        { error: "Applicant name, 10-digit mobile number, and email are required." },
        { status: 400 }
      );
    }

    const formDataObj: Record<string, string> = {};
    for (const field of mod.formFields) {
      const val = String(formData.get(`field_${field.key}`) || "").trim();
      if (field.required && !val) {
        return NextResponse.json(
          { error: `Please fill in "${field.label}".` },
          { status: 400 }
        );
      }
      if (val) formDataObj[field.key] = val;
    }

    const orderId = generateNextServiceOrderId(moduleSlug);
    const attachments: ServiceOrderAttachment[] = [];

    for (const up of mod.uploadFields) {
      const file = formData.get(`file_${up.key}`);
      if (up.required && (!(file instanceof File) || file.size === 0)) {
        return NextResponse.json(
          { error: `Please upload "${up.label.replace(" *", "")}".` },
          { status: 400 }
        );
      }
      if (file instanceof File && file.size > 0) {
        const saved = await saveGenericOrderFile({
          orderId,
          fieldKey: up.key,
          file,
        });
        attachments.push({
          key: up.key,
          label: up.label.replace(" *", ""),
          path: saved.relativePath,
          originalName: saved.originalName,
        });
      }
    }

    const session = await getCustomerSession();
    const customer = session
      ? {
          id: session.customerId,
          fullName: session.fullName,
          mobile: session.mobile,
        }
      : createOrGetCustomer({
          fullName: applicantName,
          mobile,
          email,
          password: accountPassword.length >= 6 ? accountPassword : "password123",
        });

    if (!session) {
      await setCustomerSession({
        customerId: customer.id,
        mobile: customer.mobile,
        fullName: customer.fullName,
      });
    }

    const order = createServiceOrder({
      orderId,
      customerId: customer.id,
      moduleSlug: mod.slug,
      moduleTitle: mod.title,
      subServiceKey: catalogItem.subServiceKey,
      subServiceName: catalogItem.subServiceName,
      branchId,
      applicantName,
      mobile,
      email,
      formData: formDataObj,
      attachments,
      feeAmount: catalogItem.price,
      paymentMethod,
      paymentTxnId,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit order." },
      { status: 500 }
    );
  }
}
