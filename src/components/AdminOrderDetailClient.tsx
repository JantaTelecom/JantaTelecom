"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  Send,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import {
  CORRECTION_FIELD_LABELS,
  ORDER_STATUS_META,
  PAN_SERVICES,
  PROVIDER_INFO,
} from "@/lib/constants";
import type {
  OrderEvent,
  OrderStatus,
  PanOrder,
  ProviderName,
  WhatsAppLog,
} from "@/lib/types";
import { OrderTimeline } from "./OrderTimeline";
import { StatusBadge } from "./StatusBadge";

export function AdminOrderDetailClient({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<PanOrder | null>(null);
  const [events, setEvents] = useState<OrderEvent[]>([]);
  const [whatsappLogs, setWhatsappLogs] = useState<WhatsAppLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Editable admin state
  const [status, setStatus] = useState<OrderStatus>("PAID_PENDING_VERIFICATION");
  const [providerName, setProviderName] = useState<ProviderName>("PROTEAN_NSDL");
  const [providerRefNumber, setProviderRefNumber] = useState("");
  const [acknowledgementNumber, setAcknowledgementNumber] = useState("");
  const [adminNotes, setAdminNotes] = useState("");

  // Slip upload
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [savingMeta, setSavingMeta] = useState(false);
  const [uploadingSlip, setUploadingSlip] = useState(false);
  const [sendingWa, setSendingWa] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      cache: "no-store",
    })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          setError("Admin authentication required. Please sign in at /admin.");
          return;
        }
        const data = (await res.json()) as {
          order?: PanOrder;
          events?: OrderEvent[];
          whatsappLogs?: WhatsAppLog[];
          error?: string;
        };
        if (!res.ok || !data.order) {
          setError(data.error || "Order not found.");
          return;
        }
        setOrder(data.order);
        setEvents(data.events || []);
        setWhatsappLogs(data.whatsappLogs || []);
        setStatus(data.order.status);
        setProviderName(data.order.providerName || "PROTEAN_NSDL");
        setProviderRefNumber(data.order.providerRefNumber || "");
        setAcknowledgementNumber(data.order.acknowledgementNumber || "");
        setAdminNotes(data.order.adminNotes || "");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderId]);

  async function handleSaveStatusAndProvider(overrideStatus?: OrderStatus) {
    setFeedback(null);
    setError(null);
    setSavingMeta(true);
    try {
      const targetStatus = overrideStatus || status;
      const res = await fetch(
        `/api/admin/orders/${encodeURIComponent(orderId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: targetStatus,
            providerName,
            providerRefNumber: providerRefNumber.trim() || null,
            acknowledgementNumber: acknowledgementNumber.trim() || null,
            adminNotes: adminNotes.trim() || null,
          }),
        }
      );
      const data = (await res.json()) as {
        order?: PanOrder;
        events?: OrderEvent[];
        whatsappLogs?: WhatsAppLog[];
        error?: string;
      };
      if (!res.ok || !data.order) {
        setError(data.error || "Failed to update order.");
        return;
      }
      setOrder(data.order);
      setStatus(data.order.status);
      setEvents(data.events || []);
      setWhatsappLogs(data.whatsappLogs || []);
      setFeedback("Order status, provider details, and acknowledgement saved.");
    } finally {
      setSavingMeta(false);
    }
  }

  async function handleUploadSlip() {
    if (!slipFile) {
      setError("Please select a PDF file for the acknowledgement slip.");
      return;
    }
    setFeedback(null);
    setError(null);
    setUploadingSlip(true);
    try {
      const fd = new FormData();
      fd.append("slipPdf", slipFile);
      fd.append("acknowledgementNumber", acknowledgementNumber.trim());
      fd.append("providerName", providerName);
      fd.append("providerRefNumber", providerRefNumber.trim());
      fd.append("adminNotes", adminNotes.trim());

      const res = await fetch(
        `/api/admin/orders/${encodeURIComponent(orderId)}/slip`,
        {
          method: "POST",
          body: fd,
        }
      );
      const data = (await res.json()) as {
        order?: PanOrder;
        events?: OrderEvent[];
        whatsappLogs?: WhatsAppLog[];
        error?: string;
      };
      if (!res.ok || !data.order) {
        setError(data.error || "Failed to upload slip PDF.");
        return;
      }
      setOrder(data.order);
      setStatus(data.order.status);
      setEvents(data.events || []);
      setWhatsappLogs(data.whatsappLogs || []);
      setSlipFile(null);
      setFeedback(
        "Acknowledgement Slip PDF uploaded! Customer can now download it, and WhatsApp notification was automatically triggered."
      );
    } finally {
      setUploadingSlip(false);
    }
  }

  async function handleManualWhatsapp() {
    setSendingWa(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/orders/${encodeURIComponent(orderId)}/whatsapp`,
        { method: "POST" }
      );
      const data = (await res.json()) as {
        whatsappLogs?: WhatsAppLog[];
        error?: string;
      };
      if (res.ok && data.whatsappLogs) {
        setWhatsappLogs(data.whatsappLogs);
        setFeedback("WhatsApp notification triggered and logged.");
      } else {
        setError(data.error || "Could not dispatch WhatsApp message.");
      }
    } finally {
      setSendingWa(false);
    }
  }

  function handleCopyProviderSummary() {
    if (!order) return;
    const lines = [
      `ORDER ID: ${order.orderId}`,
      `SERVICE: ${PAN_SERVICES[order.serviceType]?.title || order.serviceType}`,
      order.existingPanNumber ? `EXISTING PAN: ${order.existingPanNumber}` : null,
      order.correctionDetails
        ? `CORRECTION FIELDS: ${order.correctionDetails.requestedFields.join(", ")}`
        : null,
      `FULL NAME: ${order.fullName}`,
      `NAME ON PAN: ${order.nameOnPan}`,
      `FATHER NAME: ${order.fatherName}`,
      `DOB: ${order.dob}`,
      `GENDER: ${order.gender}`,
      `AADHAAR: ${order.aadhaarNumber}`,
      `MOBILE: ${order.mobile}`,
      `EMAIL: ${order.email}`,
      `ADDRESS: ${order.addressLine}, ${order.city}, ${order.state} - ${order.pincode}`,
    ].filter(Boolean);

    void navigator.clipboard.writeText(lines.join("\n"));
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  }

  if (loading) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-white p-10 text-center text-sm text-slate-500">
        Loading PAN order details...
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin"
          className="inline-flex items-center text-sm font-bold text-[#0e713c] hover:underline"
        >
          Back to Admin Dashboard
        </Link>
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-800">
          {error}
        </div>
      </div>
    );
  }

  if (!order) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin"
          className="inline-flex items-center text-sm font-bold text-[#0e713c] hover:underline"
        >
          Back to All Orders
        </Link>
        <StatusBadge status={order.status} />
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-[#084c27]">
          <CheckCircle2 className="h-4 w-4 text-[#0e713c] shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Customer Details & Uploaded Documents */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-emerald-100 pb-4">
              <div>
                <div className="font-mono text-xs font-black text-[#0e713c]">
                  {order.orderId}
                </div>
                <h1 className="text-xl font-black text-slate-900 mt-0.5">
                  {order.fullName}
                </h1>
                <div className="text-xs text-slate-500 mt-0.5">
                  {PAN_SERVICES[order.serviceType]?.title} (
                  {PAN_SERVICES[order.serviceType]?.formCode}) • Paid ₹
                  {order.feeAmount} via {order.paymentMethod}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyProviderSummary}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#084c27] hover:bg-emerald-100 transition cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedSummary ? "Copied!" : "Copy Data for Portal"}
              </button>
            </div>

            {order.existingPanNumber && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-2 text-xs">
                <div className="font-extrabold text-amber-950">
                  PAN Correction / Existing PAN Details
                </div>
                <div>
                  <strong>Existing PAN:</strong>{" "}
                  <span className="font-mono font-black text-sm">
                    {order.existingPanNumber}
                  </span>
                </div>
                {order.correctionDetails && (
                  <>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {order.correctionDetails.requestedFields.map((f) => (
                        <span
                          key={f}
                          className="rounded-full bg-white border border-amber-200 px-2.5 py-0.5 font-bold text-amber-900"
                        >
                          {CORRECTION_FIELD_LABELS[f] || f}
                        </span>
                      ))}
                    </div>
                    {order.correctionDetails.correctedName && (
                      <div>
                        <strong>Corrected Name:</strong>{" "}
                        {order.correctionDetails.correctedName}
                      </div>
                    )}
                    {order.correctionDetails.correctedFatherName && (
                      <div>
                        <strong>Corrected Father&apos;s Name:</strong>{" "}
                        {order.correctionDetails.correctedFatherName}
                      </div>
                    )}
                    {order.correctionDetails.correctedDob && (
                      <div>
                        <strong>Corrected DOB:</strong>{" "}
                        {order.correctionDetails.correctedDob}
                      </div>
                    )}
                    {order.correctionDetails.correctionReason && (
                      <div>
                        <strong>Reason:</strong>{" "}
                        {order.correctionDetails.correctionReason}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <DetailItem label="Name to Print on PAN" value={order.nameOnPan} mono />
              <DetailItem label="Father's Name" value={order.fatherName} />
              <DetailItem
                label="Mother's Name"
                value={order.motherName || "Not provided"}
              />
              <DetailItem label="Date of Birth" value={order.dob} mono />
              <DetailItem label="Gender" value={order.gender} />
              <DetailItem
                label="Aadhaar Number"
                value={order.aadhaarNumber}
                mono
              />
              <DetailItem label="WhatsApp Mobile" value={`+91 ${order.mobile}`} mono />
              <DetailItem label="Email" value={order.email} />
              <div className="sm:col-span-2">
                <DetailItem
                  label="Residential Address"
                  value={`${order.addressLine}, ${order.city}, ${order.state} - ${order.pincode}`}
                />
              </div>
            </div>
          </div>

          {/* Secure Document Downloads */}
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">
              Securely Download Customer Uploaded Documents
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <DocDownloadCard
                title="Aadhaar Card"
                filename={order.aadhaarDocName}
                hasFile={Boolean(order.aadhaarDocPath)}
                orderId={order.orderId}
                docType="aadhaar"
              />
              <DocDownloadCard
                title="Passport Photograph"
                filename={order.photoDocName}
                hasFile={Boolean(order.photoDocPath)}
                orderId={order.orderId}
                docType="photo"
              />
              <DocDownloadCard
                title="Applicant Signature"
                filename={order.signatureDocName}
                hasFile={Boolean(order.signatureDocPath)}
                orderId={order.orderId}
                docType="signature"
              />
              {order.existingPanDocPath && order.existingPanDocName && (
                <DocDownloadCard
                  title="Existing PAN / Proof"
                  filename={order.existingPanDocName}
                  hasFile
                  orderId={order.orderId}
                  docType="existingPan"
                />
              )}
            </div>
          </div>

          <OrderTimeline status={order.status} events={events} />
        </div>

        {/* RIGHT COLUMN: Authorized Provider, Status, Ack No, Slip Upload, WhatsApp */}
        <div className="lg:col-span-5 space-y-6">
          {/* Authorized PAN Service Provider & Status Control */}
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#084c27]">
              <ShieldCheck className="h-5 w-5 text-[#0e713c]" />
              Process via Authorized PAN Provider &amp; Status
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Authorized PAN Service Provider
              </label>
              <select
                value={providerName}
                onChange={(e) => setProviderName(e.target.value as ProviderName)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-[#0e713c] focus:outline-none"
              >
                <option value="PROTEAN_NSDL">
                  {PROVIDER_INFO.PROTEAN_NSDL.label}
                </option>
                <option value="UTIITSL">{PROVIDER_INFO.UTIITSL.label}</option>
              </select>
              <a
                href={PROVIDER_INFO[providerName].portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-[#0e713c] hover:underline"
              >
                Open {PROVIDER_INFO[providerName].label} Portal
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Provider Reference / Token Number
              </label>
              <input
                type="text"
                value={providerRefNumber}
                onChange={(e) => setProviderRefNumber(e.target.value)}
                placeholder="e.g. NSDL-2026-99104"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm focus:border-[#0e713c] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Acknowledgement Number (15 Digits)
              </label>
              <input
                type="text"
                value={acknowledgementNumber}
                onChange={(e) => setAcknowledgementNumber(e.target.value)}
                placeholder="e.g. 881045920384712"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm focus:border-[#0e713c] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Application Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as OrderStatus)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-[#0e713c] focus:outline-none"
              >
                {Object.entries(ORDER_STATUS_META).map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Admin Remarks (Visible to Customer)
              </label>
              <textarea
                rows={2}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="e.g. Application filed via Protean NSDL..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0e713c] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                disabled={savingMeta}
                onClick={() => void handleSaveStatusAndProvider("SUBMITTED_TO_PROVIDER")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100 transition cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                Mark Filed
              </button>
              <button
                type="button"
                disabled={savingMeta}
                onClick={() => void handleSaveStatusAndProvider()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0e713c] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#08522a] disabled:opacity-60 transition cursor-pointer"
              >
                {savingMeta ? "Saving..." : "Save Status & Ack"}
              </button>
            </div>
          </div>

          {/* Upload Final Acknowledgement Slip PDF */}
          <div className="rounded-3xl border-2 border-emerald-300 bg-emerald-50/50 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#084c27]">
              <FileCheck2 className="h-5 w-5 text-[#0e713c]" />
              Upload Final Acknowledgement / Slip PDF
            </div>
            <p className="text-xs text-slate-600">
              Uploading the slip PDF automatically marks the order as{" "}
              <strong>Slip Ready</strong>, enables instant download in the
              customer&apos;s login account, and triggers an{" "}
              <strong>automatic WhatsApp notification</strong>.
            </p>

            {order.slipPdfPath && (
              <div className="rounded-xl border border-emerald-200 bg-white p-3 flex items-center justify-between gap-2 text-xs">
                <div className="truncate font-bold text-[#084c27]">
                  ✓ Current Slip: {order.slipPdfName}
                </div>
                <a
                  href={`/api/orders/${encodeURIComponent(order.orderId)}/slip`}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 font-bold text-[#084c27] shrink-0"
                >
                  <Download className="h-3 w-3" /> PDF
                </a>
              </div>
            )}

            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-white p-5 text-center cursor-pointer hover:bg-emerald-50/40 transition">
              <UploadCloud className="h-6 w-6 text-[#0e713c]" />
              <span className="mt-2 text-xs font-bold text-slate-800">
                {slipFile ? slipFile.name : "Choose Acknowledgement Slip PDF"}
              </span>
              <span className="text-xs text-slate-500 mt-0.5">
                PDF format only (up to 10MB)
              </span>
              <input
                type="file"
                accept="application/pdf"
                className="sr-only"
                onChange={(e) => setSlipFile(e.target.files?.[0] || null)}
              />
            </label>

            <button
              type="button"
              disabled={uploadingSlip || !slipFile}
              onClick={() => void handleUploadSlip()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0e713c] to-[#08522a] py-3 text-sm font-black text-white shadow-sm hover:brightness-110 disabled:opacity-50 transition cursor-pointer"
            >
              <UploadCloud className="h-4 w-4" />
              {uploadingSlip
                ? "Uploading Slip & Triggering WhatsApp..."
                : "Upload Slip PDF & Notify Customer"}
            </button>
          </div>

          {/* WhatsApp Notification Panel */}
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <WhatsAppIcon className="h-5 w-5 text-[#0e713c]" />
                WhatsApp Notification History
              </div>
              <button
                type="button"
                disabled={sendingWa}
                onClick={() => void handleManualWhatsapp()}
                className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#084c27] hover:bg-emerald-100 transition cursor-pointer"
              >
                {sendingWa ? "Sending..." : "Trigger / Resend"}
              </button>
            </div>

            {whatsappLogs.length === 0 ? (
              <p className="text-xs text-slate-500">
                No WhatsApp alerts sent yet. Upload the slip PDF above to send
                automatically.
              </p>
            ) : (
              <div className="space-y-3">
                {whatsappLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-emerald-100 bg-[#f8fcfa] p-3 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-[#084c27]">
                        {log.status}
                      </span>
                      <span className="text-xs text-slate-500">
                        {new Date(log.createdAt).toLocaleString("en-IN", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                    <p className="whitespace-pre-line text-slate-700 text-xs leading-relaxed">
                      {log.messageText}
                    </p>
                    <a
                      href={log.waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold text-[#0e713c] hover:underline"
                    >
                      Open in WhatsApp Web <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailItem({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-xl bg-[#f8fcfa] border border-emerald-100 px-3.5 py-2.5">
      <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
        {label}
      </div>
      <div
        className={`mt-0.5 font-bold text-slate-900 ${
          mono ? "font-mono" : ""
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function DocDownloadCard({
  title,
  filename,
  hasFile,
  orderId,
  docType,
}: {
  title: string;
  filename: string;
  hasFile: boolean;
  orderId: string;
  docType: "aadhaar" | "photo" | "signature" | "existingPan";
}) {
  const baseHref = `/api/orders/${encodeURIComponent(orderId)}/documents/${docType}`;
  return (
    <div className="rounded-2xl border border-emerald-100 bg-[#f8fcfa] p-3.5 flex flex-col justify-between gap-3">
      <div>
        <div className="text-xs font-extrabold text-slate-900">{title}</div>
        <div className="text-xs text-slate-500 truncate mt-0.5">
          {filename}
        </div>
      </div>
      {hasFile ? (
        <div className="flex items-center gap-2">
          <a
            href={`${baseHref}?inline=1`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-bold text-[#084c27] hover:bg-emerald-50"
          >
            <ExternalLink className="h-3 w-3" />
            View
          </a>
          <a
            href={baseHref}
            className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-[#0e713c] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#08522a]"
          >
            <Download className="h-3 w-3" />
            Download
          </a>
        </div>
      ) : (
        <div className="text-xs font-semibold text-emerald-700">
          Received via WhatsApp
        </div>
      )}
    </div>
  );
}
