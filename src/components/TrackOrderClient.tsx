"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Download,
  FileCheck2,
  Lock,
  QrCode,
  Search,
} from "lucide-react";
import { ORDER_STATUS_META, PAN_SERVICES, PROVIDER_INFO } from "@/lib/constants";
import type { OrderEvent, OrderStatus, PanServiceType, ProviderName } from "@/lib/types";
import { OrderTimeline } from "./OrderTimeline";
import { StatusBadge } from "./StatusBadge";

interface TrackingPayload {
  kind?: "pan" | "service";
  orderId: string;
  serviceType: string;
  moduleTitle?: string;
  applicantName: string;
  status: string;
  providerName: ProviderName | null;
  providerRefNumber: string | null;
  acknowledgementNumber: string | null;
  qrVerificationCode?: string | null;
  slipAvailable: boolean;
  slipUploadedAt: string | null;
  createdAt: string;
  updatedAt: string;
  adminNotes: string | null;
  canDownloadDirectly: boolean;
  downloadUrl?: string;
  mobileHint: string;
  events: OrderEvent[];
}

export function TrackOrderClient() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get("orderId") || "";

  const [orderId, setOrderId] = useState(initialId);
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackingPayload | null>(null);

  const runSearch = useCallback(async (oid: string, mob: string) => {
    if (!oid.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ orderId: oid.trim() });
      if (mob.trim()) qs.set("mobile", mob.trim());
      const res = await fetch(`/api/orders/track?${qs.toString()}`);
      const data = (await res.json()) as {
        tracking?: TrackingPayload;
        error?: string;
      };
      if (!res.ok || !data.tracking) {
        setResult(null);
        setError(data.error || "Order not found.");
        return;
      }
      setResult(data.tracking);
    } catch {
      setError("Failed to fetch tracking details.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialId) return;
    let active = true;
    const qs = new URLSearchParams({ orderId: initialId.trim() });
    fetch(`/api/orders/track?${qs.toString()}`)
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        const payload = data as { tracking?: TrackingPayload; error?: string };
        if (!ok || !payload.tracking) {
          setResult(null);
          setError(payload.error || "Order not found.");
        } else {
          setResult(payload.tracking);
          setError(null);
        }
      })
      .catch(() => {
        if (active) setError("Failed to fetch tracking details.");
      });
    return () => {
      active = false;
    };
  }, [initialId]);

  function mapToTimelineStatus(raw: string): OrderStatus {
    if (raw in ORDER_STATUS_META) return raw as OrderStatus;
    if (raw === "COMPLETED") return "SLIP_READY";
    if (raw === "PROCESSING" || raw === "SUBMITTED") return "SUBMITTED_TO_PROVIDER";
    if (raw === "REJECTED") return "REJECTED_ACTION_REQUIRED";
    return "UNDER_VERIFICATION";
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runSearch(orderId, mobile);
          }}
          className="grid gap-3 sm:grid-cols-12"
        >
          <div className="sm:col-span-6">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Order ID (PAN or Any Service) *
            </label>
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value.toUpperCase())}
              placeholder="e.g. JT-PAN-2026-000101 or JT-NN-2026-000201"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm uppercase focus:border-[#0e713c] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Mobile Number (Optional)
            </label>
            <input
              type="tel"
              maxLength={10}
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
              placeholder="10-digit mobile"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-[#0e713c] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2 flex items-end">
            <button
              type="submit"
              disabled={loading || !orderId.trim()}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0e713c] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#08522a] disabled:opacity-60 transition cursor-pointer"
            >
              <Search className="h-4 w-4" />
              Track
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-500">Try Sample Orders:</span>
          {[
            { id: "JT-PAN-2026-000101", label: "PAN Slip Ready" },
            { id: "JT-PAN-2026-000102", label: "PAN Correction" },
            { id: "JT-NN-2026-000201", label: "Nikah Nama + QR" },
            { id: "JT-GUM-2026-000202", label: "Gumasta Licence" },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setOrderId(s.id);
                void runSearch(s.id, mobile);
              }}
              className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-bold text-[#084c27] hover:bg-emerald-100 transition cursor-pointer"
            >
              {s.id} · {s.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-800">
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-emerald-100 pb-5">
            <div>
              <div className="font-mono text-xs font-bold text-emerald-700">
                {result.orderId}
              </div>
              <h2 className="text-xl font-black text-slate-900 mt-0.5">
                {result.serviceType in PAN_SERVICES
                  ? PAN_SERVICES[result.serviceType as PanServiceType].title
                  : result.serviceType}
              </h2>
              <div className="text-xs text-slate-600 mt-1">
                Applicant: <strong>{result.applicantName}</strong> • Mobile:{" "}
                <span className="font-mono">{result.mobileHint}</span>
              </div>
            </div>
            <StatusBadge status={mapToTimelineStatus(result.status)} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-100 bg-[#f7fbf9] p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Acknowledgement / Certificate No.
              </div>
              <div className="mt-1 font-mono text-lg font-black text-[#084c27]">
                {result.acknowledgementNumber || "Pending Generation"}
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-[#f7fbf9] p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Processing Channel
              </div>
              <div className="mt-1 text-sm font-bold text-slate-900">
                {result.providerName
                  ? PROVIDER_INFO[result.providerName].label
                  : result.moduleTitle || "Janta Telecom Desk"}
              </div>
              {result.providerRefNumber && (
                <div className="text-xs text-slate-600 font-mono mt-0.5">
                  Ref: {result.providerRefNumber}
                </div>
              )}
            </div>
          </div>

          {result.qrVerificationCode && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs text-amber-950">
                <QrCode className="h-5 w-5 text-amber-700" />
                <span>
                  <strong>QR Verification Ready:</strong>{" "}
                  <span className="font-mono font-bold">
                    {result.qrVerificationCode}
                  </span>
                </span>
              </div>
              <Link
                href={`/verify/${encodeURIComponent(result.qrVerificationCode)}`}
                className="rounded-full bg-[#0b6e3b] px-4 py-1.5 text-xs font-bold text-white"
              >
                Open QR Verification Page
              </Link>
            </div>
          )}

          {result.adminNotes && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
              <strong>Operator Remarks:</strong> {result.adminNotes}
            </div>
          )}

          {result.slipAvailable && (
            <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <FileCheck2 className="h-6 w-6 text-[#0e713c] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-black text-[#084c27]">
                    Official Document / Slip PDF is Ready!
                  </div>
                  <div className="text-xs text-emerald-800 mt-0.5">
                    {result.canDownloadDirectly
                      ? "You are signed in as the applicant. Download your PDF directly."
                      : "Log in to your Customer Account to securely download your PDF."}
                  </div>
                </div>
              </div>

              {result.canDownloadDirectly ? (
                <a
                  href={
                    result.downloadUrl ||
                    `/api/orders/${encodeURIComponent(result.orderId)}/slip`
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0e713c] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#08522a] transition shrink-0"
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </a>
              ) : (
                <Link
                  href="/customer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0e713c] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#08522a] transition shrink-0"
                >
                  <Lock className="h-4 w-4" />
                  Customer Login to Download
                </Link>
              )}
            </div>
          )}

          <OrderTimeline
            status={mapToTimelineStatus(result.status)}
            events={result.events}
          />
        </div>
      )}
    </div>
  );
}
