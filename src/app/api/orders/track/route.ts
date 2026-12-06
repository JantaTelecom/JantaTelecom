import { NextResponse } from "next/server";
import { getCustomerSession } from "@/lib/auth";
import {
  getOrderByOrderId,
  getOrderEvents,
  getServiceOrderByOrderId,
} from "@/lib/db";

function maskName(name: string): string {
  return name
    .split(" ")
    .map((part) =>
      part.length <= 2
        ? part
        : `${part[0]}${"*".repeat(part.length - 2)}${part[part.length - 1]}`
    )
    .join(" ");
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderId = (searchParams.get("orderId") || "").trim();
  const mobile = (searchParams.get("mobile") || "").replace(/\D/g, "");

  if (!orderId) {
    return NextResponse.json({ error: "Order ID is required." }, { status: 400 });
  }

  const session = await getCustomerSession();
  const panOrder = getOrderByOrderId(orderId);
  if (panOrder) {
    const isOwner = session && session.customerId === panOrder.customerId;
    const mobileVerified = mobile.length >= 4 && panOrder.mobile.endsWith(mobile.slice(-4));
    const fullMobileMatch = mobile.length === 10 && panOrder.mobile === mobile;
    const events = getOrderEvents(panOrder.orderId);

    return NextResponse.json({
      tracking: {
        kind: "pan",
        orderId: panOrder.orderId,
        serviceType: panOrder.serviceType,
        applicantName:
          isOwner || fullMobileMatch ? panOrder.fullName : maskName(panOrder.fullName),
        status: panOrder.status,
        providerName: panOrder.providerName,
        providerRefNumber: panOrder.providerRefNumber,
        acknowledgementNumber: panOrder.acknowledgementNumber,
        slipAvailable: Boolean(panOrder.slipPdfPath),
        slipUploadedAt: panOrder.slipUploadedAt,
        createdAt: panOrder.createdAt,
        updatedAt: panOrder.updatedAt,
        adminNotes: panOrder.adminNotes,
        canDownloadDirectly: Boolean(isOwner || fullMobileMatch),
        downloadUrl: `/api/orders/${encodeURIComponent(panOrder.orderId)}/slip${
          fullMobileMatch ? `?mobile=${encodeURIComponent(mobile)}` : ""
        }`,
        mobileHint: `******${panOrder.mobile.slice(-4)}`,
        mobileVerified: Boolean(isOwner || mobileVerified),
        events,
      },
    });
  }

  const svcOrder = getServiceOrderByOrderId(orderId);
  if (svcOrder) {
    const isOwner = session && session.customerId === svcOrder.customerId;
    const mobileVerified = mobile.length >= 4 && svcOrder.mobile.endsWith(mobile.slice(-4));
    const fullMobileMatch = mobile.length === 10 && svcOrder.mobile === mobile;
    const events = getOrderEvents(svcOrder.orderId);

    return NextResponse.json({
      tracking: {
        kind: "service",
        orderId: svcOrder.orderId,
        serviceType: svcOrder.subServiceName,
        moduleTitle: svcOrder.moduleTitle,
        applicantName:
          isOwner || fullMobileMatch
            ? svcOrder.applicantName
            : maskName(svcOrder.applicantName),
        status: svcOrder.status,
        providerName: null,
        providerRefNumber: svcOrder.referenceNumber,
        acknowledgementNumber: svcOrder.certificateNumber || svcOrder.referenceNumber,
        qrVerificationCode: svcOrder.qrVerificationCode,
        slipAvailable: Boolean(svcOrder.finalPdfPath),
        slipUploadedAt: svcOrder.finalUploadedAt,
        createdAt: svcOrder.createdAt,
        updatedAt: svcOrder.updatedAt,
        adminNotes: svcOrder.adminNotes,
        canDownloadDirectly: Boolean(isOwner || fullMobileMatch),
        downloadUrl: `/api/service-orders/${encodeURIComponent(svcOrder.orderId)}/pdf${
          fullMobileMatch ? `?mobile=${encodeURIComponent(mobile)}` : ""
        }`,
        mobileHint: `******${svcOrder.mobile.slice(-4)}`,
        mobileVerified: Boolean(isOwner || mobileVerified),
        events,
      },
    });
  }

  return NextResponse.json(
    { error: `No application found for Order ID "${orderId}".` },
    { status: 404 }
  );
}
