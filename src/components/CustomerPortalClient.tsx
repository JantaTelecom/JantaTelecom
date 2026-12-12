"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  IndianRupee,
  LogOut,
  Plus,
  QrCode,
  RefreshCw,
  ShieldCheck,
  User,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import {
  CORRECTION_FIELD_LABELS,
  PAN_SERVICES,
  PROVIDER_INFO,
} from "@/lib/constants";
import type {
  CustomerUser,
  OrderEvent,
  OrderStatus,
  PanOrder,
  ServiceOrder,
  SupportTicket,
  WhatsAppLog,
} from "@/lib/types";
import { OrderTimeline } from "./OrderTimeline";
import { StatusBadge } from "./StatusBadge";

interface EnrichedCustomerOrder {
  order: PanOrder;
  events: OrderEvent[];
  whatsappLogs: WhatsAppLog[];
}

interface EnrichedServiceOrder {
  order: ServiceOrder;
  events: OrderEvent[];
  whatsappLogs: WhatsAppLog[];
}

export function CustomerPortalClient() {
  const [customer, setCustomer] = useState<CustomerUser | null>(null);
  const [panOrders, setPanOrders] = useState<EnrichedCustomerOrder[]>([]);
  const [serviceOrders, setServiceOrders] = useState<EnrichedServiceOrder[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [activeTab, setActiveTab] = useState<"orders" | "payments" | "support">(
    "orders"
  );
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"login" | "register">("login");

  // Auth form states
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regMobile, setRegMobile] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Support ticket form
  const [ticketOrderId, setTicketOrderId] = useState("");
  const [ticketCategory, setTicketCategory] = useState<
    "QUERY" | "COMPLAINT" | "REFUND"
  >("QUERY");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketNotice, setTicketNotice] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    const [panRes, svcRes, tktRes] = await Promise.all([
      fetch("/api/orders", { cache: "no-store" }),
      fetch("/api/service-orders", { cache: "no-store" }),
      fetch("/api/support", { cache: "no-store" }),
    ]);
    if (panRes.ok) {
      const data = (await panRes.json()) as { orders: EnrichedCustomerOrder[] };
      setPanOrders(data.orders || []);
    }
    if (svcRes.ok) {
      const data = (await svcRes.json()) as { orders: EnrichedServiceOrder[] };
      setServiceOrders(data.orders || []);
    }
    if (tktRes.ok) {
      const data = (await tktRes.json()) as { tickets: SupportTicket[] };
      setTickets(data.tickets || []);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/customer", { cache: "no-store" });
        const data = (await res.json()) as { customer: CustomerUser | null };
        if (!active) return;
        setCustomer(data.customer);
        if (data.customer) {
          await loadOrders();
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    const onNavbarLogout = () => {
      setCustomer(null);
      setPanOrders([]);
      setServiceOrders([]);
      setTickets([]);
    };
    window.addEventListener("jt-navbar-logout", onNavbarLogout);
    return () => {
      active = false;
      window.removeEventListener("jt-navbar-logout", onNavbarLogout);
    };
  }, [loadOrders]);

  async function handleLogin(loginId: string, loginPass: string) {
    setAuthError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "login",
          identifier: loginId,
          password: loginPass,
        }),
      });
      const data = (await res.json()) as {
        customer?: CustomerUser;
        error?: string;
      };
      if (!res.ok || !data.customer) {
        setAuthError(data.error || "Sign in failed.");
        return;
      }
      setCustomer(data.customer);
      window.dispatchEvent(new Event("jt-auth-changed"));
      await loadOrders();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegister() {
    setAuthError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          fullName: regName,
          mobile: regMobile,
          email: regEmail,
          password,
        }),
      });
      const data = (await res.json()) as {
        customer?: CustomerUser;
        error?: string;
      };
      if (!res.ok || !data.customer) {
        setAuthError(data.error || "Registration failed.");
        return;
      }
      setCustomer(data.customer);
      window.dispatchEvent(new Event("jt-auth-changed"));
      await loadOrders();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/customer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setCustomer(null);
    setPanOrders([]);
    setServiceOrders([]);
    setTickets([]);
    window.dispatchEvent(new Event("jt-auth-changed"));
  }

  async function handleCreateTicket(e: React.FormEvent) {
    e.preventDefault();
    setTicketNotice(null);
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: ticketOrderId || null,
        category: ticketCategory,
        subject: ticketSubject,
        message: ticketMessage,
      }),
    });
    if (res.ok) {
      setTicketOrderId("");
      setTicketSubject("");
      setTicketMessage("");
      setTicketNotice("Support / Refund ticket submitted! Our team will respond shortly.");
      await loadOrders();
    }
  }

  function mapServiceStatus(s: string): OrderStatus {
    if (s === "COMPLETED") return "SLIP_READY";
    if (s === "PROCESSING" || s === "SUBMITTED") return "SUBMITTED_TO_PROVIDER";
    if (s === "REJECTED") return "REJECTED_ACTION_REQUIRED";
    if (s === "UNDER_VERIFICATION") return "UNDER_VERIFICATION";
    return "PAID_PENDING_VERIFICATION";
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-emerald-200 bg-white p-10 text-center text-sm text-slate-500">
        Checking your customer session...
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-emerald-200 bg-white p-7 sm:p-8 shadow-md space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-[#0e713c]">
            <User className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-xl font-black text-slate-900">
            {mode === "login"
              ? "Customer Account Sign In"
              : "Create Customer Account"}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            View all your PAN &amp; Digital Service orders, payment history, and
            download official PDFs.
          </p>
        </div>

        <div className="grid grid-cols-2 rounded-xl bg-emerald-50 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setAuthError(null);
              setMode("login");
            }}
            className={`rounded-lg py-2 transition cursor-pointer ${
              mode === "login"
                ? "bg-white text-[#084c27] shadow-xs"
                : "text-slate-600"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthError(null);
              setMode("register");
            }}
            className={`rounded-lg py-2 transition cursor-pointer ${
              mode === "register"
                ? "bg-white text-[#084c27] shadow-xs"
                : "text-slate-600"
            }`}
          >
            Register
          </button>
        </div>

        {authError && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        {mode === "login" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleLogin(identifier, password);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mobile Number or Email
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. 9876543210"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0e713c] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0e713c] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#0e713c] py-3 text-sm font-bold text-white hover:bg-[#08522a] disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? "Signing In..." : "Sign In to My Account"}
            </button>

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs space-y-2">
              <div className="font-bold text-amber-950">
                Demo Customer Account (PAN + Nikah Nama QR + Gumasta):
              </div>
              <div className="font-mono text-xs text-amber-900">
                Mobile: 9876543210 | Password: password123
              </div>
              <button
                type="button"
                onClick={() => {
                  setIdentifier("9876543210");
                  setPassword("password123");
                  void handleLogin("9876543210", "password123");
                }}
                className="w-full rounded-lg bg-amber-400 px-3 py-1.5 font-extrabold text-[#083d20] hover:bg-amber-300 transition cursor-pointer"
              >
                One-Click Demo Customer Login
              </button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleRegister();
            }}
            className="space-y-3.5"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0e713c] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                10-Digit Mobile Number
              </label>
              <input
                type="tel"
                maxLength={10}
                value={regMobile}
                onChange={(e) => setRegMobile(e.target.value.replace(/\D/g, ""))}
                placeholder="9876543210"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0e713c] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0e713c] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password (min 6 chars)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create password"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0e713c] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#0e713c] py-3 text-sm font-bold text-white hover:bg-[#08522a] disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? "Creating Account..." : "Create Account"}
            </button>
          </form>
        )}
      </div>
    );
  }

  const allPayments = [
    ...panOrders.map(({ order }) => ({
      orderId: order.orderId,
      title: PAN_SERVICES[order.serviceType]?.title || order.serviceType,
      amount: order.feeAmount,
      method: order.paymentMethod,
      txnId: order.paymentTxnId,
      status: order.paymentStatus,
      date: order.createdAt,
    })),
    ...serviceOrders.map(({ order }) => ({
      orderId: order.orderId,
      title: order.subServiceName,
      amount: order.feeAmount,
      method: order.paymentMethod,
      txnId: order.paymentTxnId,
      status: order.paymentStatus,
      date: order.createdAt,
    })),
  ].sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <div className="space-y-6">
      {/* Customer Header */}
      <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
            Customer Portal • All 14 Services
          </span>
          <h2 className="text-2xl font-black text-slate-900 mt-0.5">
            Welcome, {customer.fullName}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Mobile: <span className="font-mono font-bold">+91 {customer.mobile}</span> •
            Email: {customer.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadOrders()}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-[#084c27] hover:bg-emerald-100 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0b6e3b] px-4 py-2 text-xs font-bold text-white hover:bg-[#08522a]"
          >
            <Plus className="h-3.5 w-3.5" />
            Apply New Service
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            id: "orders" as const,
            label: `My Orders (${panOrders.length + serviceOrders.length})`,
          },
          { id: "payments" as const, label: `Payment History (${allPayments.length})` },
          {
            id: "support" as const,
            label: `Complaints & Refunds (${tickets.length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-5 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
              activeTab === tab.id
                ? "bg-[#0b6e3b] text-white shadow-xs"
                : "bg-white border border-emerald-200 text-[#084c27] hover:bg-emerald-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "orders" && (
        <div className="space-y-6">
          {panOrders.length === 0 && serviceOrders.length === 0 ? (
            <div className="rounded-3xl border border-emerald-200 bg-white p-10 text-center space-y-4">
              <div className="text-lg font-bold text-slate-800">
                No applications submitted yet.
              </div>
              <Link
                href="/services"
                className="inline-flex items-center rounded-full bg-[#0b6e3b] px-6 py-2.5 text-sm font-bold text-white"
              >
                Browse All 14 Services
              </Link>
            </div>
          ) : (
            <>
              {/* Service Orders (Nikah Nama, Marriage Certificate, Gumasta, etc.) */}
              {serviceOrders.map(({ order, events, whatsappLogs }) => (
                <div
                  key={order.orderId}
                  className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-7 shadow-sm space-y-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-emerald-100 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-black text-[#0b6e3b]">
                          {order.orderId}
                        </span>
                        <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs font-bold text-[#084c27]">
                          {order.moduleTitle}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-lg font-extrabold text-slate-900">
                        {order.subServiceName} — {order.applicantName}
                      </h3>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Paid ₹{order.feeAmount} ({order.paymentTxnId}) •{" "}
                        {new Date(order.createdAt).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </div>
                    </div>
                    <StatusBadge status={mapServiceStatus(order.status)} />
                  </div>

                  {order.qrVerificationCode && (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-xs text-amber-950">
                        <QrCode className="h-5 w-5 text-amber-700" />
                        <span>
                          <strong>QR Verification Published:</strong>{" "}
                          <span className="font-mono font-bold">
                            {order.qrVerificationCode}
                          </span>
                        </span>
                      </div>
                      <Link
                        href={`/verify/${encodeURIComponent(
                          order.qrVerificationCode
                        )}`}
                        className="rounded-full bg-[#0b6e3b] px-4 py-1.5 text-xs font-bold text-white"
                      >
                        Open QR Verification
                      </Link>
                    </div>
                  )}

                  {order.finalPdfPath ? (
                    <div className="rounded-2xl border-2 border-emerald-400 bg-gradient-to-r from-emerald-50 to-teal-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <FileCheck2 className="h-7 w-7 text-[#0e713c] shrink-0" />
                        <div>
                          <div className="text-sm font-black text-[#084c27]">
                            Your Final Document PDF is Ready!
                          </div>
                          <div className="text-xs text-emerald-900 mt-0.5">
                            Certificate / Ref No.:{" "}
                            <span className="font-mono font-bold">
                              {order.certificateNumber ||
                                order.referenceNumber ||
                                "Included inside PDF"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <a
                        href={`/api/service-orders/${encodeURIComponent(
                          order.orderId
                        )}/pdf`}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e713c] px-5 py-3 text-xs font-black text-white shadow-sm hover:bg-[#08522a] shrink-0"
                      >
                        <Download className="h-4 w-4" />
                        Download Final PDF
                      </a>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                      <strong>Document Status:</strong> Final PDF will appear here
                      once processed and uploaded by Janta Telecom.
                    </div>
                  )}

                  {order.attachments.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-slate-500 mr-1">
                        Uploaded Files:
                      </span>
                      {order.attachments.map((att) => (
                        <a
                          key={att.key}
                          href={`/api/service-orders/${encodeURIComponent(
                            order.orderId
                          )}/attachments/${encodeURIComponent(att.key)}?inline=1`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 font-semibold text-[#084c27]"
                        >
                          {att.label} <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  )}

                  {whatsappLogs.length > 0 && (
                    <div className="rounded-xl border border-emerald-100 bg-[#f6fbf8] px-4 py-3 text-xs flex items-center gap-2.5 text-emerald-900">
                      <WhatsAppIcon className="h-4 w-4 text-[#0e713c] shrink-0" />
                      <span>
                        <strong>WhatsApp Alert Sent</strong> to +91 {order.mobile}
                      </span>
                    </div>
                  )}

                  <OrderTimeline
                    status={mapServiceStatus(order.status)}
                    events={events}
                  />
                </div>
              ))}

              {/* PAN Orders */}
              {panOrders.map(({ order, events, whatsappLogs }) => {
                const svc = PAN_SERVICES[order.serviceType];
                return (
                  <div
                    key={order.orderId}
                    className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-7 shadow-sm space-y-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-emerald-100 pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-black text-[#0e713c]">
                            {order.orderId}
                          </span>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                            {svc?.formCode || order.serviceType}
                          </span>
                          {order.existingPanNumber && (
                            <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono text-xs font-bold text-amber-900">
                              Existing PAN: {order.existingPanNumber}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1.5 text-lg font-extrabold text-slate-900">
                          {svc?.title} — {order.fullName}
                        </h3>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Submitted{" "}
                          {new Date(order.createdAt).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}{" "}
                          • Paid ₹{order.feeAmount} ({order.paymentTxnId})
                        </div>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>

                    {order.correctionDetails && (
                      <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 text-xs space-y-1.5">
                        <div className="font-extrabold text-amber-950">
                          Requested PAN Corrections:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {order.correctionDetails.requestedFields.map((f) => (
                            <span
                              key={f}
                              className="rounded-full bg-white border border-amber-200 px-2.5 py-0.5 font-bold text-amber-900"
                            >
                              {CORRECTION_FIELD_LABELS[f] || f}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {order.slipPdfPath ? (
                      <div className="rounded-2xl border-2 border-emerald-400 bg-gradient-to-r from-emerald-50 to-teal-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <FileCheck2 className="h-7 w-7 text-[#0e713c] shrink-0" />
                          <div>
                            <div className="text-sm font-black text-[#084c27]">
                              Your PAN Acknowledgement Slip PDF is Ready!
                            </div>
                            <div className="text-xs text-emerald-900 mt-0.5">
                              Acknowledgement No.:{" "}
                              <span className="font-mono font-bold">
                                {order.acknowledgementNumber ||
                                  "Available inside PDF"}
                              </span>
                              {order.providerName
                                ? ` • Filed via ${PROVIDER_INFO[order.providerName].label}`
                                : ""}
                            </div>
                          </div>
                        </div>
                        <a
                          href={`/api/orders/${encodeURIComponent(
                            order.orderId
                          )}/slip`}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e713c] px-5 py-3 text-xs font-black text-white shadow-sm hover:bg-[#08522a] transition shrink-0"
                        >
                          <Download className="h-4 w-4" />
                          Download Acknowledgement Slip (PDF)
                        </a>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 flex items-center justify-between gap-3">
                        <span>
                          <strong>Acknowledgement Slip:</strong> Will appear here
                          once uploaded by Janta Telecom.
                        </span>
                        {order.acknowledgementNumber && (
                          <span className="font-mono font-bold text-slate-900">
                            Ack: {order.acknowledgementNumber}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-slate-500 mr-1">
                        Uploaded Documents:
                      </span>
                      <a
                        href={`/api/orders/${encodeURIComponent(
                          order.orderId
                        )}/documents/aadhaar?inline=1`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 font-semibold text-[#084c27]"
                      >
                        Aadhaar <ExternalLink className="h-3 w-3" />
                      </a>
                      <a
                        href={`/api/orders/${encodeURIComponent(
                          order.orderId
                        )}/documents/photo?inline=1`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 font-semibold text-[#084c27]"
                      >
                        Photo <ExternalLink className="h-3 w-3" />
                      </a>
                      <a
                        href={`/api/orders/${encodeURIComponent(
                          order.orderId
                        )}/documents/signature?inline=1`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 font-semibold text-[#084c27]"
                      >
                        Signature <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>

                    {whatsappLogs.length > 0 && (
                      <div className="rounded-xl border border-emerald-100 bg-[#f6fbf8] px-4 py-3 text-xs flex items-center gap-2.5 text-emerald-900">
                        <WhatsAppIcon className="h-4 w-4 text-[#0e713c] shrink-0" />
                        <span>
                          <strong>WhatsApp Notification Sent</strong> to{" "}
                          <span className="font-mono">+91 {order.mobile}</span>
                        </span>
                      </div>
                    )}

                    {order.adminNotes && (
                      <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-700 flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-[#0e713c] shrink-0" />
                        <span>
                          <strong>Admin Note:</strong> {order.adminNotes}
                        </span>
                      </div>
                    )}

                    <OrderTimeline status={order.status} events={events} />
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}

      {activeTab === "payments" && (
        <div className="rounded-3xl border border-emerald-200 bg-white p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-base font-black text-slate-900">
            <IndianRupee className="h-5 w-5 text-[#0b6e3b]" />
            Payment History
          </div>

          <div className="md:hidden space-y-3">
            {allPayments.map((p) => (
              <div
                key={p.orderId}
                className="rounded-2xl border border-emerald-100 bg-[#f9fcfa] p-4 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[#0b6e3b]">
                    {p.orderId}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-[#084c27]">
                    {p.status}
                  </span>
                </div>
                <div className="font-bold text-sm text-slate-900">{p.title}</div>
                <div className="flex items-center justify-between text-slate-600 pt-1 border-t border-emerald-100">
                  <span className="font-mono break-all">Txn: {p.txnId}</span>
                  <span className="font-black text-sm text-slate-900 shrink-0 ml-2">
                    ₹{p.amount}
                  </span>
                </div>
                <div className="text-slate-500">Method: {p.method}</div>
              </div>
            ))}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-emerald-100 text-slate-500">
                <tr>
                  <th className="py-2.5 pr-4">Order ID</th>
                  <th className="py-2.5 pr-4">Service</th>
                  <th className="py-2.5 pr-4">Txn ID</th>
                  <th className="py-2.5 pr-4">Method</th>
                  <th className="py-2.5 pr-4">Amount</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allPayments.map((p) => (
                  <tr key={p.orderId}>
                    <td className="py-3 pr-4 font-mono font-bold text-[#0b6e3b]">
                      {p.orderId}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      {p.title}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs">{p.txnId}</td>
                    <td className="py-3 pr-4 text-xs">{p.method}</td>
                    <td className="py-3 pr-4 font-black">₹{p.amount}</td>
                    <td className="py-3">
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-[#084c27]">
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "support" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateTicket}
            className="lg:col-span-5 rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs space-y-4"
          >
            <h3 className="text-base font-black text-slate-900">
              Raise Complaint / Refund Request
            </h3>
            {ticketNotice && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-[#084c27]">
                <CheckCircle2 className="h-4 w-4 text-[#0b6e3b]" />
                <span>{ticketNotice}</span>
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Category
              </label>
              <select
                value={ticketCategory}
                onChange={(e) =>
                  setTicketCategory(
                    e.target.value as "QUERY" | "COMPLAINT" | "REFUND"
                  )
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="QUERY">General Query</option>
                <option value="COMPLAINT">Service Complaint</option>
                <option value="REFUND">Refund Request</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Order ID (Optional)
              </label>
              <input
                type="text"
                value={ticketOrderId}
                onChange={(e) => setTicketOrderId(e.target.value.toUpperCase())}
                placeholder="e.g. JT-PAN-2026-000101"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Subject *
              </label>
              <input
                type="text"
                required
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                placeholder="Brief subject"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Message *
              </label>
              <textarea
                rows={3}
                required
                value={ticketMessage}
                onChange={(e) => setTicketMessage(e.target.value)}
                placeholder="Describe your issue or refund request"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-[#0b6e3b] py-2.5 text-sm font-bold text-white hover:bg-[#08522a] cursor-pointer"
            >
              Submit Ticket
            </button>
          </form>

          <div className="lg:col-span-7 rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs space-y-4">
            <h3 className="text-base font-black text-slate-900">My Tickets</h3>
            {tickets.length === 0 ? (
              <p className="text-xs text-slate-500">
                No complaints or refund tickets raised yet.
              </p>
            ) : (
              <div className="space-y-3">
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-2xl border border-emerald-100 bg-[#f8fcfa] p-4 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">
                        [{t.category}] {t.subject}
                      </span>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-bold text-amber-900">
                        {t.status}
                      </span>
                    </div>
                    <p className="text-slate-600">{t.message}</p>
                    {t.adminReply && (
                      <div className="rounded-lg bg-white border border-emerald-200 px-3 py-2 text-[#084c27]">
                        <strong>Admin Reply:</strong> {t.adminReply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
