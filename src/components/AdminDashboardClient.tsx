"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ClipboardList,
  IndianRupee,
  Lock,
  LogOut,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  Users,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { PAN_SERVICES } from "@/lib/constants";
import { DIGITAL_MODULES } from "@/lib/modules";
import type {
  Branch,
  OrderStatus,
  PanOrder,
  ServiceCatalogEntry,
  ServiceOrder,
  StaffUser,
  SupportTicket,
  WhatsAppLog,
} from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

interface CombinedMetrics {
  totalOrders: number;
  panOrders: number;
  otherServiceOrders: number;
  pendingOrders: number;
  inProgressOrders: number;
  completedOrders: number;
  correctionOrders: number;
  totalRevenue: number;
  todayRevenue: number;
  todayOrders: number;
  openTickets: number;
}

interface AdminIdentity {
  email: string;
  name?: string;
  role: "admin" | "OWNER" | "STAFF";
  branchId?: string;
}

type AdminTab = "orders" | "catalog" | "staff" | "reports";

export function AdminDashboardClient() {
  const [adminUser, setAdminUser] = useState<AdminIdentity | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>("orders");

  // Login form
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Unified data
  const [metrics, setMetrics] = useState<CombinedMetrics | null>(null);
  const [panOrders, setPanOrders] = useState<PanOrder[]>([]);
  const [serviceOrders, setServiceOrders] = useState<ServiceOrder[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [catalog, setCatalog] = useState<ServiceCatalogEntry[]>([]);
  const [whatsappLogs, setWhatsappLogs] = useState<WhatsAppLog[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  // Filters
  const [moduleFilter, setModuleFilter] = useState("ALL");
  const [branchFilter, setBranchFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingData, setLoadingData] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  // Add service form
  const [newModSlug, setNewModSlug] = useState(DIGITAL_MODULES[1].slug);
  const [newSubName, setNewSubName] = useState("");
  const [newSubPrice, setNewSubPrice] = useState("500");
  const [newSubTimeline, setNewSubTimeline] = useState("3–5 Working Days");

  // Add staff form
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffEmail, setNewStaffEmail] = useState("");
  const [newStaffPass, setNewStaffPass] = useState("");
  const [newStaffBranch, setNewStaffBranch] = useState("WADALA_WEST");

  async function refreshAll() {
    setLoadingData(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== "ALL") qs.set("status", statusFilter);
      if (moduleFilter !== "ALL") qs.set("moduleSlug", moduleFilter);
      if (branchFilter !== "ALL") qs.set("branchId", branchFilter);
      if (searchQuery.trim()) qs.set("query", searchQuery.trim());

      const res = await fetch(`/api/admin/overview?${qs.toString()}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        setAdminUser(null);
        return;
      }
      const data = (await res.json()) as {
        admin: AdminIdentity;
        metrics: CombinedMetrics;
        panOrders: PanOrder[];
        serviceOrders: ServiceOrder[];
        branches: Branch[];
        staff: StaffUser[];
        catalog: ServiceCatalogEntry[];
        whatsappLogs: WhatsAppLog[];
        tickets: SupportTicket[];
      };
      setAdminUser(data.admin);
      setMetrics(data.metrics);
      setPanOrders(data.panOrders || []);
      setServiceOrders(data.serviceOrders || []);
      setBranches(data.branches || []);
      setStaff(data.staff || []);
      setCatalog(data.catalog || []);
      setWhatsappLogs(data.whatsappLogs || []);
      setTickets(data.tickets || []);
    } finally {
      setLoadingData(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/auth/admin", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { admin: AdminIdentity | null }) => {
        if (!active) return;
        setAdminUser(data.admin);
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });
    const onNavbarLogout = () => {
      setAdminUser(null);
    };
    window.addEventListener("jt-navbar-logout", onNavbarLogout);
    return () => {
      active = false;
      window.removeEventListener("jt-navbar-logout", onNavbarLogout);
    };
  }, []);

  useEffect(() => {
    if (!adminUser) return;
    let active = true;
    const qs = new URLSearchParams();
    if (statusFilter !== "ALL") qs.set("status", statusFilter);
    if (moduleFilter !== "ALL") qs.set("moduleSlug", moduleFilter);
    if (branchFilter !== "ALL") qs.set("branchId", branchFilter);
    if (searchQuery.trim()) qs.set("query", searchQuery.trim());

    fetch(`/api/admin/overview?${qs.toString()}`, { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          setAdminUser(null);
          return;
        }
        const data = (await res.json()) as {
          metrics: CombinedMetrics;
          panOrders: PanOrder[];
          serviceOrders: ServiceOrder[];
          branches: Branch[];
          staff: StaffUser[];
          catalog: ServiceCatalogEntry[];
          whatsappLogs: WhatsAppLog[];
          tickets: SupportTicket[];
        };
        setMetrics(data.metrics);
        setPanOrders(data.panOrders || []);
        setServiceOrders(data.serviceOrders || []);
        setBranches(data.branches || []);
        setStaff(data.staff || []);
        setCatalog(data.catalog || []);
        setWhatsappLogs(data.whatsappLogs || []);
        setTickets(data.tickets || []);
      })
      .catch(() => {
        /* ignore */
      });
    return () => {
      active = false;
    };
  }, [adminUser, statusFilter, moduleFilter, branchFilter, searchQuery]);

  async function handleLogin(eMail: string, pass: string) {
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/auth/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", email: eMail, password: pass }),
      });
      const data = (await res.json()) as {
        admin?: AdminIdentity;
        error?: string;
      };
      if (!res.ok || !data.admin) {
        setLoginError(data.error || "Invalid credentials.");
        return;
      }
      setAdminUser(data.admin);
      window.dispatchEvent(new Event("jt-auth-changed"));
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setAdminUser(null);
    window.dispatchEvent(new Event("jt-auth-changed"));
  }

  async function handleUpdateCatalogPrice(
    id: number,
    price: number,
    isActive: boolean
  ) {
    setActionMsg(null);
    const res = await fetch("/api/admin/catalog", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, price, isActive }),
    });
    if (res.ok) {
      const data = (await res.json()) as { catalog: ServiceCatalogEntry[] };
      setCatalog(data.catalog);
      setActionMsg("Service catalog pricing updated live!");
    }
  }

  async function handleAddService(e: React.FormEvent) {
    e.preventDefault();
    setActionMsg(null);
    const mod = DIGITAL_MODULES.find((m) => m.slug === newModSlug);
    const res = await fetch("/api/admin/catalog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        moduleSlug: newModSlug,
        moduleTitle: mod?.title || newModSlug,
        category: mod?.category || "Citizen Welfare",
        subServiceName: newSubName,
        price: Number(newSubPrice),
        timeline: newSubTimeline,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { catalog: ServiceCatalogEntry[] };
      setCatalog(data.catalog);
      setNewSubName("");
      setActionMsg("New service added to live catalog!");
    }
  }

  async function handleAddStaff(e: React.FormEvent) {
    e.preventDefault();
    setActionMsg(null);
    const res = await fetch("/api/admin/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newStaffName,
        email: newStaffEmail,
        password: newStaffPass,
        role: "STAFF",
        branchId: newStaffBranch,
      }),
    });
    const data = (await res.json()) as { staff?: StaffUser[]; error?: string };
    if (!res.ok) {
      setActionMsg(data.error || "Could not create staff.");
      return;
    }
    if (data.staff) setStaff(data.staff);
    setNewStaffName("");
    setNewStaffEmail("");
    setNewStaffPass("");
    setActionMsg("New branch staff account created!");
  }

  async function handleToggleStaff(id: number, isActive: boolean) {
    const res = await fetch("/api/admin/staff", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive }),
    });
    if (res.ok) {
      const data = (await res.json()) as { staff: StaffUser[] };
      setStaff(data.staff);
    }
  }

  async function handleUpdateTicket(
    id: number,
    status: "OPEN" | "IN_PROGRESS" | "RESOLVED",
    adminReply: string
  ) {
    const res = await fetch("/api/admin/tickets", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, adminReply }),
    });
    if (res.ok) {
      const data = (await res.json()) as { tickets: SupportTicket[] };
      setTickets(data.tickets);
      setActionMsg("Support ticket updated.");
    }
  }

  function mapGenericStatus(s: string): OrderStatus {
    if (s in PAN_SERVICES || s === "SLIP_READY" || s === "PAID_PENDING_VERIFICATION" || s === "UNDER_VERIFICATION") {
      return s as OrderStatus;
    }
    if (s === "COMPLETED") return "SLIP_READY";
    if (s === "PROCESSING" || s === "SUBMITTED") return "SUBMITTED_TO_PROVIDER";
    if (s === "REJECTED") return "REJECTED_ACTION_REQUIRED";
    return "UNDER_VERIFICATION";
  }

  if (checkingAuth) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-emerald-200 bg-white p-10 text-center text-sm text-slate-500">
        Verifying admin / staff session...
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-emerald-200 bg-white p-7 sm:p-8 shadow-md space-y-5">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0e713c] text-white">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-xl font-black text-slate-900">
            Janta Telecom Common Admin Panel
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Sign in as Owner or Branch Staff (Wadala West / Wadala East) to manage
            all 14 digital service modules.
          </p>
        </div>

        {loginError && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{loginError}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleLogin(emailInput, passwordInput);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Admin / Staff Email
            </label>
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="admin@jantatelecom.in"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0e713c] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Password
            </label>
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0e713c] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loggingIn}
            className="w-full rounded-xl bg-[#0e713c] py-3 text-sm font-bold text-white hover:bg-[#08522a] disabled:opacity-60 cursor-pointer"
          >
            {loggingIn ? "Signing In..." : "Sign In to Admin Panel"}
          </button>
        </form>

        <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs space-y-2">
          <div className="font-bold text-amber-950">Demo Accounts:</div>
          <div className="font-mono text-xs text-amber-900 space-y-0.5">
            <div>Owner: admin@jantatelecom.in / JantaAdmin@2026</div>
            <div>Staff (West): staff.west@jantatelecom.in / Staff@2026</div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => void handleLogin("admin@jantatelecom.in", "JantaAdmin@2026")}
              className="rounded-lg bg-amber-400 px-2.5 py-1.5 font-extrabold text-[#083d20] hover:bg-amber-300 cursor-pointer"
            >
              Owner Login
            </button>
            <button
              type="button"
              onClick={() => void handleLogin("staff.west@jantatelecom.in", "Staff@2026")}
              className="rounded-lg bg-emerald-100 px-2.5 py-1.5 font-extrabold text-[#084c27] hover:bg-emerald-200 cursor-pointer"
            >
              Staff Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Merge PAN + Service orders into unified list when viewing orders
  const unifiedRows = [
    ...(moduleFilter === "ALL" || moduleFilter === "pan-card"
      ? panOrders.map((o) => ({
          kind: "pan" as const,
          orderId: o.orderId,
          applicantName: o.fullName,
          mobile: o.mobile,
          moduleSlug: "pan-card",
          moduleTitle: "PAN Card",
          serviceLabel: PAN_SERVICES[o.serviceType]?.shortTitle || o.serviceType,
          extraTag: o.existingPanNumber ? `PAN: ${o.existingPanNumber}` : null,
          branchId: o.branchId || "WADALA_WEST",
          assignedStaffId: o.assignedStaffId,
          feeAmount: o.feeAmount,
          paymentStatus: o.paymentStatus,
          refOrAck: o.acknowledgementNumber || o.providerRefNumber || "—",
          qrCode: null as string | null,
          status: o.status,
          createdAt: o.createdAt,
          href: `/admin/orders/${encodeURIComponent(o.orderId)}`,
        }))
      : []),
    ...serviceOrders.map((o) => ({
      kind: "service" as const,
      orderId: o.orderId,
      applicantName: o.applicantName,
      mobile: o.mobile,
      moduleSlug: o.moduleSlug,
      moduleTitle: o.moduleTitle,
      serviceLabel: o.subServiceName,
      extraTag: o.qrVerificationCode ? `QR: ${o.qrVerificationCode}` : null,
      branchId: o.branchId,
      assignedStaffId: o.assignedStaffId,
      feeAmount: o.feeAmount,
      paymentStatus: o.paymentStatus,
      refOrAck: o.certificateNumber || o.referenceNumber || "—",
      qrCode: o.qrVerificationCode,
      status: o.status,
      createdAt: o.createdAt,
      href: `/admin/service-orders/${encodeURIComponent(o.orderId)}`,
    })),
  ].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const staffName = (id: number | null | undefined) =>
    staff.find((s) => s.id === id)?.name || "Unassigned";

  const branchName = (id: string) =>
    branches.find((b) => b.id === id)?.name.split("–")[0].trim() || id;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
            <ShieldCheck className="h-4 w-4" />
            Common Admin Panel • All 14 Service Modules
          </div>
          <h1 className="text-2xl font-black text-slate-900 mt-0.5">
            Janta Telecom Unified Operations Dashboard
          </h1>
          <div className="text-xs text-slate-500 mt-0.5">
            Signed in as <strong>{adminUser.name || adminUser.email}</strong> (
            {adminUser.role} • Branch: {adminUser.branchId || "ALL"})
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void refreshAll()}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-[#084c27] hover:bg-emerald-100 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`} />
            Refresh
          </button>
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

      {/* Metrics */}
      {metrics && (
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          <MetricCard
            label="Total Orders"
            value={String(metrics.totalOrders)}
            sub={`${metrics.panOrders} PAN • ${metrics.otherServiceOrders} Other`}
            icon={ClipboardList}
          />
          <MetricCard
            label="Today's Orders"
            value={String(metrics.todayOrders)}
            sub={`₹${metrics.todayRevenue.toLocaleString("en-IN")} today`}
            accent="sky"
          />
          <MetricCard
            label="Pending Review"
            value={String(metrics.pendingOrders)}
            sub="Needs verification"
            accent="amber"
          />
          <MetricCard
            label="Completed / Ready"
            value={String(metrics.completedOrders)}
            sub="PDFs & slips ready"
            icon={CheckCircle2}
            accent="emerald"
          />
          <MetricCard
            label="Open Tickets"
            value={String(metrics.openTickets)}
            sub="Complaints / Refunds"
          />
          <MetricCard
            label="Total Revenue"
            value={`₹${metrics.totalRevenue.toLocaleString("en-IN")}`}
            sub="All paid modules"
            icon={IndianRupee}
          />
        </div>
      )}

      {actionMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-[#084c27]">
          <CheckCircle2 className="h-4 w-4 text-[#0b6e3b]" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "orders" as const, label: "All Service Orders", icon: ClipboardList },
          { id: "catalog" as const, label: "Services & Pricing", icon: Settings2 },
          { id: "staff" as const, label: "Branches & Staff", icon: Users },
          { id: "reports" as const, label: "Reports & Complaints", icon: Building2 },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
              activeTab === t.id
                ? "bg-[#0b6e3b] text-white shadow-xs"
                : "bg-white border border-emerald-200 text-[#084c27] hover:bg-emerald-50"
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: ALL ORDERS */}
      {activeTab === "orders" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-xs grid gap-3 md:grid-cols-12">
            <div className="md:col-span-5 flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2">
              <Search className="h-4 w-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Order ID, Name, Mobile, PAN, Cert No..."
                className="w-full text-sm focus:outline-none"
              />
            </div>

            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="md:col-span-3 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700"
            >
              <option value="ALL">All 14 Service Modules</option>
              {DIGITAL_MODULES.map((m) => (
                <option key={m.slug} value={m.slug}>
                  {m.title}
                </option>
              ))}
            </select>

            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="md:col-span-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700"
            >
              <option value="ALL">All Branches</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name.split("–")[0].trim()}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="md:col-span-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700"
            >
              <option value="ALL">All Statuses</option>
              <option value="PAID_PENDING_VERIFICATION">Paid (Pending)</option>
              <option value="UNDER_VERIFICATION">Under Verification</option>
              <option value="PROCESSING">Processing</option>
              <option value="COMPLETED">Completed / Slip Ready</option>
            </select>
          </div>

          <div className="rounded-3xl border border-emerald-200 bg-white shadow-sm overflow-hidden">
            {/* Mobile Orders Card View */}
            <div className="md:hidden divide-y divide-slate-100">
              {unifiedRows.length === 0 ? (
                <div className="px-5 py-10 text-center text-sm text-slate-500">
                  No matching orders found.
                </div>
              ) : (
                unifiedRows.map((row) => (
                  <div key={row.orderId} className="p-4 space-y-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono font-black text-[#0b6e3b]">
                          {row.orderId}
                        </div>
                        <div className="text-xs text-slate-400">
                          {new Date(row.createdAt).toLocaleDateString("en-IN")}
                        </div>
                      </div>
                      <StatusBadge status={mapGenericStatus(row.status)} />
                    </div>

                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        {row.applicantName}
                      </div>
                      <div className="font-mono text-slate-500">
                        +91 {row.mobile}
                      </div>
                    </div>

                    <div className="rounded-xl bg-emerald-50/60 border border-emerald-100 p-2.5 space-y-1">
                      <span className="inline-block rounded-md bg-white border border-emerald-200 px-2 py-0.5 text-xs font-bold text-[#084c27]">
                        {row.moduleTitle}
                      </span>
                      <div className="font-semibold text-slate-800">
                        {row.serviceLabel}
                      </div>
                      {row.extraTag && (
                        <div className="font-mono text-xs text-amber-800">
                          {row.extraTag}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-slate-600">
                      <div>
                        <div className="text-xs text-slate-400">Branch / Staff</div>
                        <div className="font-bold text-slate-800">
                          {branchName(row.branchId)}
                        </div>
                        <div>{staffName(row.assignedStaffId)}</div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-400">Payment</div>
                        <div className="font-black text-slate-900">
                          ₹{row.feeAmount}
                        </div>
                        <div className="text-emerald-700 font-semibold">
                          {row.paymentStatus}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <div className="font-mono text-xs text-slate-600 truncate">
                        {row.refOrAck}
                        {row.qrCode && (
                          <Link
                            href={`/verify/${encodeURIComponent(row.qrCode)}`}
                            className="ml-2 inline-flex items-center gap-1 font-bold text-[#0b6e3b] underline"
                          >
                            <QrCode className="h-3 w-3" /> QR
                          </Link>
                        )}
                      </div>
                      <Link
                        href={row.href}
                        className="shrink-0 inline-flex items-center rounded-xl bg-[#0b6e3b] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#08522a]"
                      >
                        Process / Docs
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-emerald-50/80 border-b border-emerald-100 text-xs font-extrabold uppercase tracking-wider text-[#084c27]">
                  <tr>
                    <th className="px-4 py-3.5">Order ID</th>
                    <th className="px-4 py-3.5">Applicant</th>
                    <th className="px-4 py-3.5">Module / Service</th>
                    <th className="px-4 py-3.5">Branch &amp; Staff</th>
                    <th className="px-4 py-3.5">Payment</th>
                    <th className="px-4 py-3.5">Ref / Ack / QR</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {unifiedRows.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-5 py-10 text-center text-slate-500">
                        No matching orders found.
                      </td>
                    </tr>
                  ) : (
                    unifiedRows.map((row) => (
                      <tr key={row.orderId} className="hover:bg-emerald-50/30">
                        <td className="px-4 py-3.5 font-mono text-xs font-black text-[#0b6e3b] whitespace-nowrap">
                          {row.orderId}
                          <div className="font-sans text-xs font-normal text-slate-400">
                            {new Date(row.createdAt).toLocaleDateString("en-IN")}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-bold text-slate-900">
                            {row.applicantName}
                          </div>
                          <div className="text-xs text-slate-500 font-mono">
                            +91 {row.mobile}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-block rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs font-bold text-[#084c27]">
                            {row.moduleTitle}
                          </span>
                          <div className="text-xs font-semibold text-slate-700 mt-0.5">
                            {row.serviceLabel}
                          </div>
                          {row.extraTag && (
                            <div className="font-mono text-xs text-amber-800">
                              {row.extraTag}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <div className="font-bold text-slate-800">
                            {branchName(row.branchId)}
                          </div>
                          <div className="text-slate-500">
                            {staffName(row.assignedStaffId)}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="font-bold text-slate-900">
                            ₹{row.feeAmount}
                          </div>
                          <div className="text-xs text-emerald-700 font-semibold">
                            {row.paymentStatus}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs">
                          <div>{row.refOrAck}</div>
                          {row.qrCode && (
                            <Link
                              href={`/verify/${encodeURIComponent(row.qrCode)}`}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#0b6e3b] underline"
                            >
                              <QrCode className="h-3 w-3" /> Verify QR
                            </Link>
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <StatusBadge status={mapGenericStatus(row.status)} />
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <Link
                            href={row.href}
                            className="inline-flex items-center rounded-xl bg-[#0b6e3b] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#08522a]"
                          >
                            Process / Docs
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* WhatsApp Log */}
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <WhatsAppIcon className="h-5 w-5 text-[#0b6e3b]" />
              Automatic WhatsApp Notification Log
            </div>
            {whatsappLogs.length === 0 ? (
              <p className="text-xs text-slate-500">No WhatsApp logs yet.</p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {whatsappLogs.slice(0, 6).map((log) => (
                  <div
                    key={log.id}
                    className="rounded-2xl border border-emerald-100 bg-[#f8fcfa] p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-[#0b6e3b]">
                          {log.orderId}
                        </span>
                        <span className="font-mono text-slate-600">
                          +{log.recipientMobile}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 truncate">
                        {log.messageText}
                      </p>
                    </div>
                    <a
                      href={log.waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-[#084c27] shrink-0"
                    >
                      Open WhatsApp
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SERVICE & PRICING MANAGER */}
      {activeTab === "catalog" && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddService}
            className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs space-y-4"
          >
            <div className="flex items-center gap-2 text-base font-black text-slate-900">
              <Plus className="h-5 w-5 text-[#0b6e3b]" />
              Add New Service Option (Without Developer)
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <select
                value={newModSlug}
                onChange={(e) => setNewModSlug(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
              >
                {DIGITAL_MODULES.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={newSubName}
                onChange={(e) => setNewSubName(e.target.value)}
                placeholder="New service name"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                value={newSubPrice}
                onChange={(e) => setNewSubPrice(e.target.value)}
                placeholder="Price (₹)"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSubTimeline}
                  onChange={(e) => setNewSubTimeline(e.target.value)}
                  placeholder="Timeline"
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#0b6e3b] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          </form>

          <div className="rounded-3xl border border-emerald-200 bg-white p-4 sm:p-6 shadow-xs">
            <h3 className="text-base font-black text-slate-900 mb-4">
              Live Service-Wise Pricing Control ({catalog.length} Services)
            </h3>

            {/* Mobile Catalog Cards */}
            <div className="md:hidden space-y-3">
              {catalog.map((item) => (
                <CatalogPriceControl
                  key={item.id}
                  item={item}
                  variant="card"
                  onSave={handleUpdateCatalogPrice}
                />
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-emerald-100 text-slate-500">
                  <tr>
                    <th className="py-2 pr-3">Module</th>
                    <th className="py-2 pr-3">Sub-Service</th>
                    <th className="py-2 pr-3">Timeline</th>
                    <th className="py-2 pr-3">Price (₹)</th>
                    <th className="py-2 pr-3">Active</th>
                    <th className="py-2">Save</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {catalog.map((item) => (
                    <CatalogPriceControl
                      key={item.id}
                      item={item}
                      variant="row"
                      onSave={handleUpdateCatalogPrice}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BRANCHES & STAFF */}
      {activeTab === "staff" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs space-y-3">
              <h3 className="text-base font-black text-slate-900">
                Janta Telecom Branches
              </h3>
              {branches.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl border border-emerald-100 bg-[#f8fcfa] p-4"
                >
                  <div className="font-extrabold text-sm text-[#084c27]">
                    {b.name}
                  </div>
                  <div className="text-xs text-slate-600 mt-1">{b.address}</div>
                  <div className="text-xs font-mono font-bold text-slate-800 mt-1">
                    Helpline: {b.phone}
                  </div>
                </div>
              ))}
            </div>

            {adminUser.role !== "STAFF" && (
              <form
                onSubmit={handleAddStaff}
                className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs space-y-3.5"
              >
                <h3 className="text-base font-black text-slate-900">
                  Add Branch Staff Member
                </h3>
                <input
                  type="text"
                  required
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  placeholder="Staff Full Name"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="email"
                  required
                  value={newStaffEmail}
                  onChange={(e) => setNewStaffEmail(e.target.value)}
                  placeholder="Staff Email"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="password"
                  required
                  value={newStaffPass}
                  onChange={(e) => setNewStaffPass(e.target.value)}
                  placeholder="Password (min 6 chars)"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
                <select
                  value={newStaffBranch}
                  onChange={(e) => setNewStaffBranch(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#0b6e3b] py-2.5 text-sm font-bold text-white cursor-pointer"
                >
                  Create Staff Account
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-7 rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs space-y-4">
            <h3 className="text-base font-black text-slate-900">
              Staff Directory &amp; Permissions
            </h3>
            <div className="space-y-3">
              {staff.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl border border-emerald-100 bg-[#f8fcfa] p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-extrabold text-sm text-slate-900">
                      {s.name}{" "}
                      <span className="ml-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-[#084c27]">
                        {s.role}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600">
                      {s.email} • Branch: {branchName(s.branchId)}
                    </div>
                  </div>
                  {adminUser.role !== "STAFF" && s.role !== "OWNER" && (
                    <button
                      type="button"
                      onClick={() => void handleToggleStaff(s.id, !s.isActive)}
                      className={`rounded-full px-3.5 py-1 text-xs font-bold cursor-pointer ${
                        s.isActive
                          ? "bg-emerald-100 text-[#084c27]"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {s.isActive ? "Active" : "Disabled"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: REPORTS & COMPLAINTS */}
      {activeTab === "reports" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs space-y-4">
            <h3 className="text-base font-black text-slate-900">
              Branch &amp; Module Income Report
            </h3>
            {branches.map((b) => {
              const panRev = panOrders
                .filter((o) => (o.branchId || "WADALA_WEST") === b.id)
                .reduce((acc, o) => acc + o.feeAmount, 0);
              const svcRev = serviceOrders
                .filter((o) => o.branchId === b.id)
                .reduce((acc, o) => acc + o.feeAmount, 0);
              return (
                <div
                  key={b.id}
                  className="rounded-2xl border border-emerald-100 bg-[#f8fcfa] p-4 flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-sm text-[#084c27]">
                      {b.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      PAN: ₹{panRev.toLocaleString("en-IN")} • Services: ₹
                      {svcRev.toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div className="text-lg font-black text-slate-900">
                    ₹{(panRev + svcRev).toLocaleString("en-IN")}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-7 rounded-3xl border border-emerald-200 bg-white p-6 shadow-xs space-y-4">
            <h3 className="text-base font-black text-slate-900">
              Customer Complaints &amp; Refund Requests
            </h3>
            {tickets.length === 0 ? (
              <p className="text-xs text-slate-500">
                No customer complaints or refund tickets yet.
              </p>
            ) : (
              <div className="space-y-3">
                {tickets.map((t) => (
                  <TicketAdminCard
                    key={t.id}
                    ticket={t}
                    onUpdate={handleUpdateTicket}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CatalogPriceControl({
  item,
  variant,
  onSave,
}: {
  item: ServiceCatalogEntry;
  variant: "row" | "card";
  onSave: (id: number, price: number, isActive: boolean) => Promise<void>;
}) {
  const [price, setPrice] = useState(String(item.price));
  const [active, setActive] = useState(item.isActive);

  if (variant === "card") {
    return (
      <div className="rounded-2xl border border-emerald-100 bg-[#f9fcfa] p-3.5 space-y-2.5 text-xs">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-bold text-[#084c27]">{item.moduleTitle}</div>
            <div className="font-semibold text-sm text-slate-800">
              {item.subServiceName}
            </div>
          </div>
          <label className="inline-flex items-center gap-1.5 font-bold text-slate-700 shrink-0">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="accent-[#0b6e3b]"
            />
            Active
          </label>
        </div>
        <div className="text-slate-500">Timeline: {item.timeline}</div>
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-600">₹</span>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
            />
          </div>
          <button
            type="button"
            onClick={() => void onSave(item.id, Number(price), active)}
            className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-bold text-[#084c27] hover:bg-emerald-100 cursor-pointer"
          >
            Save
          </button>
        </div>
      </div>
    );
  }

  return (
    <tr>
      <td className="py-2.5 pr-3 font-bold text-[#084c27]">{item.moduleTitle}</td>
      <td className="py-2.5 pr-3 font-semibold text-slate-800">
        {item.subServiceName}
      </td>
      <td className="py-2.5 pr-3 text-xs text-slate-500">{item.timeline}</td>
      <td className="py-2.5 pr-3">
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-24 rounded-lg border border-slate-300 px-2.5 py-1 font-mono text-xs"
        />
      </td>
      <td className="py-2.5 pr-3">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
          className="accent-[#0b6e3b]"
        />
      </td>
      <td className="py-2.5">
        <button
          type="button"
          onClick={() => void onSave(item.id, Number(price), active)}
          className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-[#084c27] hover:bg-emerald-100 cursor-pointer"
        >
          Save
        </button>
      </td>
    </tr>
  );
}

function TicketAdminCard({
  ticket,
  onUpdate,
}: {
  ticket: SupportTicket;
  onUpdate: (
    id: number,
    status: "OPEN" | "IN_PROGRESS" | "RESOLVED",
    reply: string
  ) => Promise<void>;
}) {
  const [status, setStatus] = useState(ticket.status);
  const [reply, setReply] = useState(ticket.adminReply || "");
  return (
    <div className="rounded-2xl border border-emerald-100 bg-[#f8fcfa] p-4 space-y-2.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-extrabold text-slate-900">
          [{ticket.category}] {ticket.subject} — {ticket.customerName} (
          {ticket.customerMobile})
        </span>
        {ticket.orderId && (
          <span className="font-mono font-bold text-[#0b6e3b]">
            {ticket.orderId}
          </span>
        )}
      </div>
      <p className="text-slate-600">{ticket.message}</p>
      <div className="flex flex-wrap gap-2">
        <select
          value={status}
          onChange={(e) =>
            setStatus(e.target.value as "OPEN" | "IN_PROGRESS" | "RESOLVED")
          }
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-bold"
        >
          <option value="OPEN">OPEN</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="RESOLVED">RESOLVED</option>
        </select>
        <input
          type="text"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Admin reply / refund ref..."
          className="flex-1 min-w-[180px] rounded-lg border border-slate-300 bg-white px-3 py-1.5"
        />
        <button
          type="button"
          onClick={() => void onUpdate(ticket.id, status, reply)}
          className="rounded-lg bg-[#0b6e3b] px-4 py-1.5 font-bold text-white cursor-pointer"
        >
          Save
        </button>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  sub,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  icon?: React.ComponentType<{ className?: string }>;
  accent?: "amber" | "sky" | "emerald";
}) {
  const borderClass =
    accent === "amber"
      ? "border-amber-200 bg-amber-50/40"
      : accent === "sky"
      ? "border-sky-200 bg-sky-50/40"
      : accent === "emerald"
      ? "border-emerald-300 bg-emerald-50/50"
      : "border-emerald-200 bg-white";

  return (
    <div className={`rounded-2xl border p-4 shadow-xs ${borderClass}`}>
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>{label}</span>
        {Icon && <Icon className="h-4 w-4 text-[#0b6e3b]" />}
      </div>
      <div className="mt-1.5 text-2xl font-black text-slate-900">{value}</div>
      <div className="text-xs text-slate-500 mt-0.5">{sub}</div>
    </div>
  );
}
