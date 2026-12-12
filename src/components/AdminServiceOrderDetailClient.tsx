"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  QrCode,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import type {
  Branch,
  OrderEvent,
  OrderStatus,
  ServiceOrder,
  ServiceOrderStatus,
  StaffUser,
  WhatsAppLog,
} from "@/lib/types";
import { OrderTimeline } from "./OrderTimeline";
import { StatusBadge } from "./StatusBadge";

export function AdminServiceOrderDetailClient({
  orderId,
}: {
  orderId: string;
}) {
  const [order, setOrder] = useState<ServiceOrder | null>(null);
  const [events, setEvents] = useState<OrderEvent[]>([]);
  const [whatsappLogs, setWhatsappLogs] = useState<WhatsAppLog[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [status, setStatus] = useState<ServiceOrderStatus>(
    "PAID_PENDING_VERIFICATION"
  );
  const [branchId, setBranchId] = useState("WADALA_WEST");
  const [assignedStaffId, setAssignedStaffId] = useState<string>("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [certificateNumber, setCertificateNumber] = useState("");
  const [refundStatus, setRefundStatus] = useState<"NONE" | "REQUESTED" | "REFUNDED">(
    "NONE"
  );
  const [adminNotes, setAdminNotes] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/service-orders/${encodeURIComponent(orderId)}`, {
      cache: "no-store",
    })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          setError("Admin authentication required. Please sign in at /admin.");
          return;
        }
        const data = (await res.json()) as {
          order?: ServiceOrder;
          events?: OrderEvent[];
          whatsappLogs?: WhatsAppLog[];
          branches?: Branch[];
          staff?: StaffUser[];
          error?: string;
        };
        if (!res.ok || !data.order) {
          setError(data.error || "Order not found.");
          return;
        }
        setOrder(data.order);
        setEvents(data.events || []);
        setWhatsappLogs(data.whatsappLogs || []);
        setBranches(data.branches || []);
        setStaff(data.staff || []);

        setStatus(data.order.status);
        setBranchId(data.order.branchId);
        setAssignedStaffId(
          data.order.assignedStaffId ? String(data.order.assignedStaffId) : ""
        );
        setReferenceNumber(data.order.referenceNumber || "");
        setCertificateNumber(data.order.certificateNumber || "");
        setRefundStatus(data.order.refundStatus);
        setAdminNotes(data.order.adminNotes || "");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderId]);

  async function handleSave(generateQr = false) {
    setError(null);
    setFeedback(null);
    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/service-orders/${encodeURIComponent(orderId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status,
            branchId,
            assignedStaffId: assignedStaffId ? Number(assignedStaffId) : null,
            referenceNumber: referenceNumber.trim() || null,
            certificateNumber: certificateNumber.trim() || null,
            generateQr,
            refundStatus,
            adminNotes: adminNotes.trim() || null,
          }),
        }
      );
      const data = (await res.json()) as {
        order?: ServiceOrder;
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
      setFeedback(
        generateQr
          ? "Order updated and unique QR verification code generated!"
          : "Order status, assignment, and references saved."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleUploadPdf() {
    if (!pdfFile) {
      setError("Please select a PDF file.");
      return;
    }
    setError(null);
    setFeedback(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("finalPdf", pdfFile);
      fd.append("referenceNumber", referenceNumber.trim());
      fd.append("certificateNumber", certificateNumber.trim());
      fd.append("adminNotes", adminNotes.trim());

      const res = await fetch(
        `/api/admin/service-orders/${encodeURIComponent(orderId)}`,
        { method: "POST", body: fd }
      );
      const data = (await res.json()) as {
        order?: ServiceOrder;
        events?: OrderEvent[];
        whatsappLogs?: WhatsAppLog[];
        error?: string;
      };
      if (!res.ok || !data.order) {
        setError(data.error || "Upload failed.");
        return;
      }
      setOrder(data.order);
      setStatus(data.order.status);
      setEvents(data.events || []);
      setWhatsappLogs(data.whatsappLogs || []);
      setPdfFile(null);
      setFeedback(
        "Final PDF uploaded, Customer Download enabled, and WhatsApp notification triggered!"
      );
    } finally {
      setUploading(false);
    }
  }

  function mapToBadge(s: ServiceOrderStatus): OrderStatus {
    if (s === "COMPLETED") return "SLIP_READY";
    if (s === "PROCESSING" || s === "SUBMITTED") return "SUBMITTED_TO_PROVIDER";
    if (s === "REJECTED") return "REJECTED_ACTION_REQUIRED";
    if (s === "UNDER_VERIFICATION") return "UNDER_VERIFICATION";
    return "PAID_PENDING_VERIFICATION";
  }

  if (loading) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-white p-10 text-center text-sm text-slate-500">
        Loading service order...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="space-y-4">
        <Link href="/admin" className="text-sm font-bold text-[#0b6e3b] hover:underline">
          Back to Common Admin Panel
        </Link>
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-800">
          {error || "Order not found."}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin" className="text-sm font-bold text-[#0b6e3b] hover:underline">
          Back to Common Admin Panel
        </Link>
        <StatusBadge status={mapToBadge(order.status)} />
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
          <AlertCircle className="h-4 w-4 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-[#084c27]">
          <CheckCircle2 className="h-4 w-4 text-[#0b6e3b]" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Form Details & Attachments */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm space-y-4">
            <div className="border-b border-emerald-100 pb-4">
              <div className="font-mono text-xs font-black text-[#0b6e3b]">
                {order.orderId} • {order.moduleTitle}
              </div>
              <h1 className="text-xl font-black text-slate-900 mt-0.5">
                {order.subServiceName} — {order.applicantName}
              </h1>
              <div className="text-xs text-slate-500 mt-0.5">
                Mobile: +91 {order.mobile} • Email: {order.email} • Paid ₹
                {order.feeAmount} ({order.paymentTxnId})
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              {Object.entries(order.formData).map(([k, v]) => (
                <div
                  key={k}
                  className="rounded-xl bg-[#f8fcfa] border border-emerald-100 px-3.5 py-2.5"
                >
                  <div className="text-xs font-bold uppercase text-slate-500">
                    {k}
                  </div>
                  <div className="mt-0.5 font-bold text-slate-900">{v}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">
              Customer Uploaded Documents
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {order.attachments.map((att) => {
                const href = `/api/service-orders/${encodeURIComponent(
                  order.orderId
                )}/attachments/${encodeURIComponent(att.key)}`;
                return (
                  <div
                    key={att.key}
                    className="rounded-2xl border border-emerald-100 bg-[#f8fcfa] p-3.5 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">
                        {att.label}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {att.originalName}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <a
                        href={`${href}?inline=1`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-emerald-200 bg-white py-1.5 text-xs font-bold text-[#084c27]"
                      >
                        <ExternalLink className="h-3 w-3" /> View
                      </a>
                      <a
                        href={href}
                        className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-[#0b6e3b] py-1.5 text-xs font-bold text-white"
                      >
                        <Download className="h-3 w-3" /> Download
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <OrderTimeline status={mapToBadge(order.status)} events={events} />
        </div>

        {/* Right: Staff Assignment, Status, QR Generation & Final PDF Upload */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#084c27]">
              <ShieldCheck className="h-5 w-5 text-[#0b6e3b]" />
              Order Processing, Branch &amp; Staff
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Branch
                </label>
                <select
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Assign Staff
                </label>
                <select
                  value={assignedStaffId}
                  onChange={(e) => setAssignedStaffId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                >
                  <option value="">Unassigned</option>
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Application Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ServiceOrderStatus)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                >
                  <option value="PAID_PENDING_VERIFICATION">Paid (Pending)</option>
                  <option value="UNDER_VERIFICATION">Under Verification</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="SUBMITTED">Submitted</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Refund Status
                </label>
                <select
                  value={refundStatus}
                  onChange={(e) =>
                    setRefundStatus(
                      e.target.value as "NONE" | "REQUESTED" | "REFUNDED"
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                >
                  <option value="NONE">None</option>
                  <option value="REQUESTED">Requested</option>
                  <option value="REFUNDED">Refunded</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Reference Number
              </label>
              <input
                type="text"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                placeholder="Portal / Application reference number"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Certificate / Document Number
              </label>
              <input
                type="text"
                value={certificateNumber}
                onChange={(e) => setCertificateNumber(e.target.value)}
                placeholder="e.g. NN-JT-2026-8841"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Admin Notes
              </label>
              <textarea
                rows={2}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave(false)}
                className="flex-1 rounded-xl bg-[#0b6e3b] py-2.5 text-xs font-bold text-white hover:bg-[#08522a] cursor-pointer"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
              {order.moduleSlug === "nikah-nama" && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSave(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-950 hover:bg-amber-100 cursor-pointer"
                >
                  <QrCode className="h-4 w-4" />
                  {order.qrVerificationCode ? "QR Active" : "Generate QR"}
                </button>
              )}
            </div>

            {order.qrVerificationCode && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-amber-950">
                  QR: {order.qrVerificationCode}
                </span>
                <Link
                  href={`/verify/${encodeURIComponent(order.qrVerificationCode)}`}
                  target="_blank"
                  className="font-bold text-[#0b6e3b] underline"
                >
                  Preview Verification Page
                </Link>
              </div>
            )}
          </div>

          {/* Upload Final PDF */}
          <div className="rounded-3xl border-2 border-emerald-300 bg-emerald-50/50 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#084c27]">
              <FileCheck2 className="h-5 w-5 text-[#0b6e3b]" />
              Upload Final Certificate / Document PDF
            </div>
            {order.finalPdfPath && (
              <div className="rounded-xl bg-white border border-emerald-200 p-3 flex items-center justify-between text-xs">
                <span className="truncate font-bold text-[#084c27]">
                  ✓ {order.finalPdfName}
                </span>
                <a
                  href={`/api/service-orders/${encodeURIComponent(
                    order.orderId
                  )}/pdf`}
                  className="rounded-lg bg-emerald-100 px-2.5 py-1 font-bold text-[#084c27]"
                >
                  Download
                </a>
              </div>
            )}

            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-white p-5 text-center cursor-pointer">
              <UploadCloud className="h-6 w-6 text-[#0b6e3b]" />
              <span className="mt-2 text-xs font-bold text-slate-800">
                {pdfFile ? pdfFile.name : "Choose Final PDF Document"}
              </span>
              <input
                type="file"
                accept="application/pdf"
                className="sr-only"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              />
            </label>

            <button
              type="button"
              disabled={uploading || !pdfFile}
              onClick={() => void handleUploadPdf()}
              className="w-full rounded-xl bg-gradient-to-r from-[#128749] to-[#08522a] py-3 text-sm font-black text-white disabled:opacity-50 cursor-pointer"
            >
              {uploading
                ? "Uploading & Notifying..."
                : "Upload Final PDF & Notify Customer"}
            </button>
          </div>

          {/* WhatsApp Logs */}
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <WhatsAppIcon className="h-4 w-4 text-[#0b6e3b]" />
              WhatsApp Alerts ({whatsappLogs.length})
            </div>
            {whatsappLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-emerald-100 bg-[#f8fcfa] p-3 text-xs space-y-1.5"
              >
                <div className="font-bold text-[#084c27]">{log.status}</div>
                <p className="whitespace-pre-line text-slate-600 text-xs">
                  {log.messageText}
                </p>
                <a
                  href={log.waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#0b6e3b] underline inline-block"
                >
                  Open in WhatsApp
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
