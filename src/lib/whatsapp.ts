import { JANTA_CONTACT, PAN_SERVICES } from "./constants";
import type { PanOrder } from "./types";

export interface WhatsAppDispatchResult {
  status: "SENT_VIA_API" | "LOGGED_LOCAL_MODE" | "FAILED";
  messageText: string;
  providerResponse: string;
  waLink: string;
}

export function normalizeIndianMobile(mobile: string): string {
  const digits = mobile.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  return digits;
}

export function buildSlipReadyWhatsAppMessage(
  order: PanOrder,
  portalUrl: string
): string {
  const serviceTitle = PAN_SERVICES[order.serviceType]?.title || order.serviceType;
  const ack = order.acknowledgementNumber || "Updated in Portal";

  return [
    `Hello ${order.fullName},`,
    ``,
    `Good news from *${JANTA_CONTACT.brandName}*! Your *${serviceTitle}* application acknowledgement slip is now ready.`,
    ``,
    `• *Order ID:* ${order.orderId}`,
    `• *Acknowledgement No.:* ${ack}`,
    `• *Status:* Slip Ready for Download`,
    ``,
    `Log in to your Customer Account to download the official PDF slip:`,
    `${portalUrl}`,
    ``,
    `For help, call/WhatsApp: ${JANTA_CONTACT.phones.join(" / ")} | Support: ${JANTA_CONTACT.supportPhone}`,
  ].join("\n");
}

export async function dispatchSlipReadyWhatsApp(
  order: PanOrder,
  baseUrl: string
): Promise<WhatsAppDispatchResult> {
  const normalizedPhone = normalizeIndianMobile(order.mobile);
  const portalUrl = `${baseUrl.replace(/\/$/, "")}/customer`;
  const messageText = buildSlipReadyWhatsAppMessage(order, portalUrl);
  const waLink = `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(messageText)}`;

  const apiUrl = process.env.WHATSAPP_API_URL;
  const apiToken = process.env.WHATSAPP_API_TOKEN;

  if (apiUrl && apiToken) {
    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiToken}`,
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: normalizedPhone,
          type: "text",
          text: { body: messageText },
        }),
      });
      const bodyText = await response.text();
      if (!response.ok) {
        return {
          status: "FAILED",
          messageText,
          providerResponse: `HTTP ${response.status}: ${bodyText.slice(0, 300)}`,
          waLink,
        };
      }
      return {
        status: "SENT_VIA_API",
        messageText,
        providerResponse: bodyText.slice(0, 300) || "Accepted by WhatsApp Cloud API",
        waLink,
      };
    } catch (err) {
      return {
        status: "FAILED",
        messageText,
        providerResponse: err instanceof Error ? err.message : "Network error calling WhatsApp API",
        waLink,
      };
    }
  }

  return {
    status: "LOGGED_LOCAL_MODE",
    messageText,
    providerResponse:
      "Auto-queued in local WhatsApp notification log (set WHATSAPP_API_URL & WHATSAPP_API_TOKEN for live Cloud API delivery, or click Send via WhatsApp Web).",
    waLink,
  };
}

export async function dispatchServiceReadyWhatsApp(params: {
  applicantName: string;
  mobile: string;
  orderId: string;
  serviceTitle: string;
  referenceOrCertNo?: string | null;
  qrVerifyUrl?: string | null;
  baseUrl: string;
}): Promise<WhatsAppDispatchResult> {
  const normalizedPhone = normalizeIndianMobile(params.mobile);
  const portalUrl = `${params.baseUrl.replace(/\/$/, "")}/customer`;
  const lines = [
    `Hello ${params.applicantName},`,
    ``,
    `Good news from *${JANTA_CONTACT.brandName}*! Your *${params.serviceTitle}* order is ready.`,
    ``,
    `• *Order ID:* ${params.orderId}`,
    params.referenceOrCertNo
      ? `• *Ref / Certificate No.:* ${params.referenceOrCertNo}`
      : null,
    params.qrVerifyUrl ? `• *QR Verification Link:* ${params.qrVerifyUrl}` : null,
    ``,
    `Log in to your Customer Account to download your official PDF:`,
    `${portalUrl}`,
    ``,
    `For help, call/WhatsApp: ${JANTA_CONTACT.phones.join(" / ")} | Support: ${JANTA_CONTACT.supportPhone}`,
  ].filter((x): x is string => x !== null);

  const messageText = lines.join("\n");
  const waLink = `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(messageText)}`;

  const apiUrl = process.env.WHATSAPP_API_URL;
  const apiToken = process.env.WHATSAPP_API_TOKEN;
  if (apiUrl && apiToken) {
    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiToken}`,
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: normalizedPhone,
          type: "text",
          text: { body: messageText },
        }),
      });
      const bodyText = await response.text();
      if (!response.ok) {
        return {
          status: "FAILED",
          messageText,
          providerResponse: `HTTP ${response.status}: ${bodyText.slice(0, 300)}`,
          waLink,
        };
      }
      return {
        status: "SENT_VIA_API",
        messageText,
        providerResponse: bodyText.slice(0, 300) || "Accepted by WhatsApp Cloud API",
        waLink,
      };
    } catch (err) {
      return {
        status: "FAILED",
        messageText,
        providerResponse: err instanceof Error ? err.message : "Network error",
        waLink,
      };
    }
  }

  return {
    status: "LOGGED_LOCAL_MODE",
    messageText,
    providerResponse:
      "Auto-queued in local WhatsApp notification log (configure WHATSAPP_API_URL for live API sending, or click Open WhatsApp).",
    waLink,
  };
}
