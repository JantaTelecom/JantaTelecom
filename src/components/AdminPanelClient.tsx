"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  BarChart3,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Settings2,
  Users,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { AdminRealtimeSync } from "@/components/AdminRealtimeSync";

interface AdminIdentity {
  email: string;
  name?: string;
  role: "admin" | "OWNER" | "STAFF";
  branchId?: string;
}

interface Application {
  orderId: string;
  kind: "PAN" | "SERVICE";
  serviceTitle: string;
  subServiceName: string;
  applicantName: string;
  mobile: string;
  email: string;
  branchId: string;
  feeAmount: number;
  paymentStatus: string;
  status: string;
  adminNotes: string | null;
  createdAt: string;
}

interface Customer {
  id: number;
  fullName: string;
  mobile: string;
  email: string;
  createdAt: string;
}

interface ServiceRecord {
  id: string | number;
  slug?: string;
  moduleSlug?: string;
  title?: string;
  moduleTitle?: string;
  description?: string;
  category?: string;
  price?: number;
  is_active?: boolean;
  isActive?: boolean;
  service_options?: Array<{ price?: number }>;
}

interface Banner {
  id: string;
  title: string;
  subtitle: string;
  image_url: string;
  is_active: boolean;
  display_order: number;
}

interface MediaAsset {
  id: string;
  kind: string;
  url: string;
  file_name: string;
  alt_text: string;
  created_at: string;
}

interface ContentRecord {
  id: string;
  content_key: string;
  value: unknown;
  is_active: boolean;
}

type Tab = "overview" | "applications" | "services" | "customers" | "banners" | "media" | "content";

const tabs: Array<{ id: Tab; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "applications", label: "Applications", icon: FileText },
  { id: "services", label: "Services", icon: Settings2 },
  { id: "customers", label: "Customers", icon: Users },
  { id: "banners", label: "Hero banners", icon: ImageIcon },
  { id: "media", label: "Media library", icon: ImageIcon },
  { id: "content", label: "Site content", icon: BarChart3 },
];

const statusOptions = [
  "PAID_PENDING_VERIFICATION",
  "UNDER_VERIFICATION",
  "PROCESSING",
  "SUBMITTED",
  "SUBMITTED_TO_PROVIDER",
  "COMPLETED",
  "SLIP_READY",
  "REJECTED",
  "REJECTED_ACTION_REQUIRED",
];

async function requestJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init);
  const result = (await response.json()) as T & { error?: string };
  if (!response.ok) throw new Error(result.error || "Request failed.");
  return result;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function statusLabel(status: string): string {
  return status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function AdminPanelClient({ admin }: { admin: AdminIdentity }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [content, setContent] = useState<ContentRecord[]>([]);
  const [applicationQuery, setApplicationQuery] = useState("");
  const [applicationStatus, setApplicationStatus] = useState("ALL");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [bannerForm, setBannerForm] = useState({ title: "", subtitle: "", imageUrl: "", ctaHref: "/services" });
  const [contentForm, setContentForm] = useState({ key: "home.hero", value: "{}" });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setWarning(null);
    const results = await Promise.allSettled([
      requestJson<{ applications: Application[] }>("/api/admin/applications?query=" + encodeURIComponent(applicationQuery) + "&status=" + encodeURIComponent(applicationStatus)),
      requestJson<{ customers: Customer[] }>("/api/admin/customers"),
      requestJson<{ services: ServiceRecord[] }>("/api/admin/services"),
      requestJson<{ banners: Banner[]; warning?: string }>("/api/admin/banners"),
      requestJson<{ media: MediaAsset[]; warning?: string }>("/api/admin/media"),
      requestJson<{ content: ContentRecord[]; warning?: string }>("/api/admin/content"),
    ]);
    const failures: string[] = [];
    const warnings: string[] = [];
    const appResult = results[0];
    const customerResult = results[1];
    const serviceResult = results[2];
    const bannerResult = results[3];
    const mediaResult = results[4];
    const contentResult = results[5];
    if (appResult.status === "fulfilled") setApplications(appResult.value.applications);
    else failures.push("applications");
    if (customerResult.status === "fulfilled") setCustomers(customerResult.value.customers);
    else failures.push("customers");
    if (serviceResult.status === "fulfilled") setServices(serviceResult.value.services);
    else failures.push("services");
    if (bannerResult.status === "fulfilled") {
      setBanners(bannerResult.value.banners);
      if (bannerResult.value.warning) warnings.push(bannerResult.value.warning);
    }
    else failures.push("banners");
    if (mediaResult.status === "fulfilled") {
      setMedia(mediaResult.value.media);
      if (mediaResult.value.warning) warnings.push(mediaResult.value.warning);
    }
    else failures.push("media");
    if (contentResult.status === "fulfilled") {
      setContent(contentResult.value.content);
      if (contentResult.value.warning) warnings.push(contentResult.value.warning);
    }
    else failures.push("content");
    if (failures.length > 0) setError("Some management data could not be loaded: " + failures.join(", ") + ".");
    if (warnings.length > 0) setWarning(Array.from(new Set(warnings)).join(" "));
    setLoading(false);
  }, [applicationQuery, applicationStatus]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadData(), 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  useEffect(() => {
    const interval = window.setInterval(() => void loadData(), 15000);
    return () => window.clearInterval(interval);
  }, [loadData]);

  const liveSync = useCallback(() => {
    void loadData();
  }, [loadData]);

  async function updateApplication(application: Application, status: string) {
    try {
      await requestJson("/api/admin/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: application.orderId,
          kind: application.kind,
          status,
          adminNotes: notes[application.orderId] ?? application.adminNotes,
        }),
      });
      await loadData();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update application.");
    }
  }

  async function updateService(service: ServiceRecord, active: boolean) {
    try {
      if (typeof service.id === "number") {
        await requestJson("/api/admin/catalog", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: service.id, isActive: active }),
        });
      } else {
        await requestJson("/api/admin/services", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: service.id, is_active: active }),
        });
      }
      await loadData();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update service.");
    }
  }

  async function createBanner(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await requestJson("/api/admin/banners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bannerForm),
      });
      setBannerForm({ title: "", subtitle: "", imageUrl: "", ctaHref: "/services" });
      await loadData();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to create banner.");
    }
  }

  async function uploadMedia(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.set("file", file);
    formData.set("kind", "IMAGE");
    try {
      await requestJson("/api/admin/media", { method: "POST", body: formData });
      await loadData();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to upload media.");
    } finally {
      event.target.value = "";
    }
  }

  async function saveContent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const value: unknown = JSON.parse(contentForm.value);
      await requestJson("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentKey: contentForm.key, value }),
      });
      await loadData();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Content must contain valid JSON.");
    }
  }

  async function logout() {
    await fetch("/api/auth/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    router.replace("/admin/login");
    router.refresh();
  }

  const metrics = useMemo(() => ({
    applications: applications.length,
    pending: applications.filter((application) => application.status.includes("PENDING") || application.status === "UNDER_VERIFICATION").length,
    customers: customers.length,
    services: services.filter((service) => service.isActive !== false && service.is_active !== false).length,
  }), [applications, customers, services]);

  const owner = admin.role !== "STAFF";

  return (
    <div className="min-h-screen bg-[var(--jt-surface)] text-[var(--jt-ink)]">
      <AdminRealtimeSync onChange={liveSync} />
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px]">
        <aside className="hidden w-64 shrink-0 border-r border-[var(--jt-line)] bg-white p-5 lg:flex lg:flex-col">
          <BrandMark />
          <nav className="mt-10 space-y-1">
            {tabs.map((tab) => <NavButton key={tab.id} tab={tab} active={activeTab === tab.id} onClick={() => setActiveTab(tab.id)} />)}
          </nav>
          <div className="mt-auto rounded-2xl bg-[var(--jt-mint)] p-4">
            <p className="text-xs font-bold text-[var(--jt-green)]">Signed in as</p>
            <p className="mt-1 truncate text-sm font-black">{admin.name || admin.email}</p>
            <p className="mt-1 text-xs text-[var(--jt-muted)]">{admin.role} · {admin.branchId || "ALL"}</p>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex min-h-20 items-center justify-between border-b border-[var(--jt-line)] bg-[var(--jt-surface)]/95 px-4 backdrop-blur sm:px-6 lg:px-10">
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setMobileNav(true)} className="rounded-xl border border-[var(--jt-line)] bg-white p-2 lg:hidden" aria-label="Open admin menu"><Menu className="h-5 w-5" /></button>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--jt-green)]">Janta Telecom</p>
                <h1 className="text-xl font-black sm:text-2xl">{tabs.find((tab) => tab.id === activeTab)?.label}</h1>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <a href="/" target="_blank" rel="noreferrer" className="hidden text-sm font-bold text-[var(--jt-green)] sm:block">View site</a>
              <button type="button" onClick={() => void logout()} className="inline-flex items-center gap-2 rounded-full border border-[var(--jt-line)] bg-white px-3 py-2 text-sm font-bold text-[var(--jt-green-dark)] hover:border-[var(--jt-green)]"><LogOut className="h-4 w-4" aria-hidden="true" /> <span className="hidden sm:inline">Logout</span></button>
            </div>
          </header>

          <div className="p-4 sm:p-6 lg:p-10">
            {error && <div className="mb-6 flex items-start justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"><span>{error}</span><button type="button" onClick={() => setError(null)} aria-label="Dismiss error"><X className="h-4 w-4" /></button></div>}
            {warning && <div className="mb-6 flex items-start justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800"><span>{warning}</span><button type="button" onClick={() => setWarning(null)} aria-label="Dismiss warning"><X className="h-4 w-4" /></button></div>}
            {loading && <div className="mb-6 flex items-center gap-2 rounded-2xl border border-emerald-100 bg-white px-4 py-3 text-sm font-semibold text-[var(--jt-green)]"><RefreshCw className="h-4 w-4 animate-spin" /> Updating dashboard…</div>}

            {activeTab === "overview" && <Overview metrics={metrics} applications={applications} onOpenApplications={() => setActiveTab("applications")} />}
            {activeTab === "applications" && <ApplicationsPanel applications={applications} query={applicationQuery} status={applicationStatus} notes={notes} setQuery={setApplicationQuery} setStatus={setApplicationStatus} setNotes={setNotes} onUpdate={updateApplication} />}
            {activeTab === "services" && <ServicesPanel services={services} owner={owner} onUpdate={updateService} />}
            {activeTab === "customers" && <CustomersPanel customers={customers} />}
            {activeTab === "banners" && <BannersPanel banners={banners} owner={owner} form={bannerForm} setForm={setBannerForm} onCreate={createBanner} onRefresh={() => void loadData()} />}
            {activeTab === "media" && <MediaPanel media={media} owner={owner} onUpload={uploadMedia} />}
            {activeTab === "content" && <ContentPanel content={content} owner={owner} form={contentForm} setForm={setContentForm} onSave={saveContent} />}
          </div>
        </main>
      </div>

      {mobileNav && <div className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden" onClick={() => setMobileNav(false)}><aside className="h-full w-80 max-w-[88vw] bg-white p-5" onClick={(event) => event.stopPropagation()}><div className="flex items-center justify-between"><BrandMark /><button type="button" onClick={() => setMobileNav(false)} aria-label="Close admin menu"><X className="h-5 w-5" /></button></div><nav className="mt-8 space-y-1">{tabs.map((tab) => <NavButton key={tab.id} tab={tab} active={activeTab === tab.id} onClick={() => { setActiveTab(tab.id); setMobileNav(false); }} />)}</nav></aside></div>}
    </div>
  );
}

function BrandMark() {
  return <div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--jt-mint)] p-1.5"><Image src="/Dynamic Green JT Swoosh Logo-Photoroom.png" alt="Janta Telecom logo" width={40} height={40} priority className="h-full w-full object-contain" /></div><div><p className="text-sm font-black tracking-[0.12em] text-[var(--jt-green-dark)]">JANTA TELECOM</p><p className="text-xs text-[var(--jt-muted)]">Admin workspace</p></div></div>;
}

function NavButton({ tab, active, onClick }: { tab: typeof tabs[number]; active: boolean; onClick: () => void }) {
  const Icon = tab.icon;
  return <button type="button" onClick={onClick} className={"flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold transition " + (active ? "bg-[var(--jt-green)] text-white" : "text-[var(--jt-muted)] hover:bg-[var(--jt-mint)] hover:text-[var(--jt-green-dark)]")}><Icon className="h-4 w-4" aria-hidden="true" />{tab.label}</button>;
}

function Overview({ metrics, applications, onOpenApplications }: { metrics: { applications: number; pending: number; customers: number; services: number }; applications: Application[]; onOpenApplications: () => void }) {
  return <div className="space-y-8"><div><p className="text-sm font-bold text-[var(--jt-green)]">Operations at a glance</p><h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Welcome back.</h2><p className="mt-2 text-sm text-[var(--jt-muted)]">Review applications, keep services current and publish updates from one place.</p></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Applications" value={String(metrics.applications)} icon={FileText} /><Metric label="Needs review" value={String(metrics.pending)} icon={RefreshCw} accent /><Metric label="Customers" value={String(metrics.customers)} icon={Users} /><Metric label="Active services" value={String(metrics.services)} icon={Settings2} /></div><section className="overflow-hidden rounded-3xl border border-[var(--jt-line)] bg-white"><div className="flex items-center justify-between border-b border-[var(--jt-line)] px-5 py-4 sm:px-6"><div><h3 className="font-black">Recent applications</h3><p className="mt-1 text-xs text-[var(--jt-muted)]">Status changes are reflected in customer tracking.</p></div><button type="button" onClick={onOpenApplications} className="text-sm font-bold text-[var(--jt-green)]">View all</button></div>{applications.slice(0, 6).map((application) => <ApplicationRow key={application.orderId} application={application} compact />)}{applications.length === 0 && <Empty text="No applications yet." />}</section></div>;
}

function ApplicationsPanel({ applications, query, status, notes, setQuery, setStatus, setNotes, onUpdate }: { applications: Application[]; query: string; status: string; notes: Record<string, string>; setQuery: (value: string) => void; setStatus: (value: string) => void; setNotes: (value: Record<string, string>) => void; onUpdate: (application: Application, status: string) => Promise<void> }) {
  return <section className="space-y-5"><div className="flex flex-col gap-3 sm:flex-row"><label className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search order, applicant, mobile or email" className="h-11 w-full rounded-full border border-[var(--jt-line)] bg-white pl-10 pr-4 text-sm outline-none focus:border-[var(--jt-green)]" /></label><select value={status} onChange={(event) => setStatus(event.target.value)} className="h-11 rounded-full border border-[var(--jt-line)] bg-white px-4 text-sm font-bold outline-none"><option value="ALL">All statuses</option>{statusOptions.map((option) => <option key={option} value={option}>{statusLabel(option)}</option>)}</select></div><div className="overflow-hidden rounded-3xl border border-[var(--jt-line)] bg-white">{applications.map((application) => <div key={application.orderId} className="border-b border-[var(--jt-line)] p-5 last:border-0"><div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"><ApplicationRow application={application} /><div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto"><input value={notes[application.orderId] ?? application.adminNotes ?? ""} onChange={(event) => setNotes({ ...notes, [application.orderId]: event.target.value })} placeholder="Admin note" className="h-10 min-w-0 rounded-xl border border-[var(--jt-line)] px-3 text-xs outline-none focus:border-[var(--jt-green)] sm:w-56" /><select value={application.status} onChange={(event) => void onUpdate(application, event.target.value)} className="h-10 rounded-xl border border-[var(--jt-line)] bg-white px-3 text-xs font-bold"><option value={application.status}>{statusLabel(application.status)}</option>{statusOptions.filter((option) => option !== application.status).map((option) => <option key={option} value={option}>{statusLabel(option)}</option>)}</select></div></div></div>)}{applications.length === 0 && <Empty text="No applications match these filters." />}</div></section>;
}

function ApplicationRow({ application, compact = false }: { application: Application; compact?: boolean }) {
  return <div className={"min-w-0 flex-1 " + (compact ? "px-5 py-4 sm:px-6" : "")}><div className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs font-black text-[var(--jt-green)]">{application.orderId}</span><span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-black uppercase text-[var(--jt-green-dark)]">{application.kind}</span><span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">{statusLabel(application.status)}</span></div><div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1"><span className="font-black">{application.applicantName}</span><span className="text-sm text-[var(--jt-muted)]">{application.serviceTitle} · {application.subServiceName}</span></div><div className="mt-1 text-xs text-[var(--jt-muted)]">{application.mobile} · {application.email} · {formatDate(application.createdAt)}</div></div>;
}

function ServicesPanel({ services, owner, onUpdate }: { services: ServiceRecord[]; owner: boolean; onUpdate: (service: ServiceRecord, active: boolean) => Promise<void> }) {
  return <section className="space-y-5"><div><p className="text-sm font-bold text-[var(--jt-green)]">Services management</p><h2 className="mt-1 text-2xl font-black">Catalog and availability</h2><p className="mt-1 text-sm text-[var(--jt-muted)]">The live catalog controls the service pages and application choices.</p></div><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{services.map((service) => { const active = service.isActive ?? service.is_active ?? true; const title = service.title || service.moduleTitle || service.slug || service.moduleSlug || "Service"; const price = service.price ?? service.service_options?.[0]?.price ?? 0; return <article key={String(service.id) + title} className="rounded-3xl border border-[var(--jt-line)] bg-white p-5"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--jt-green)]">{service.category || "Service"}</p><h3 className="mt-2 font-black">{title}</h3></div>{owner && <button type="button" onClick={() => void onUpdate(service, !active)} className={"rounded-full px-3 py-1 text-xs font-black " + (active ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500")}>{active ? "Active" : "Hidden"}</button>}</div><p className="mt-4 line-clamp-2 text-sm leading-6 text-[var(--jt-muted)]">{service.description || "Managed documentation service."}</p><div className="mt-5 border-t border-[var(--jt-line)] pt-4 text-sm font-black text-[var(--jt-green-dark)]">From ₹{Number(price).toLocaleString("en-IN")}</div></article>; })}</div>{services.length === 0 && <Empty text="No services available." />}</section>;
}

function CustomersPanel({ customers }: { customers: Customer[] }) {
  return <section className="space-y-5"><div><p className="text-sm font-bold text-[var(--jt-green)]">Customer directory</p><h2 className="mt-1 text-2xl font-black">Registered applicants</h2></div><div className="overflow-hidden rounded-3xl border border-[var(--jt-line)] bg-white">{customers.map((customer) => <div key={customer.id} className="flex flex-col gap-2 border-b border-[var(--jt-line)] px-5 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-black">{customer.fullName}</p><p className="mt-1 text-sm text-[var(--jt-muted)]">{customer.mobile} · {customer.email}</p></div><p className="text-xs font-bold text-[var(--jt-muted)]">{formatDate(customer.createdAt)}</p></div>)}{customers.length === 0 && <Empty text="No customers yet." />}</div></section>;
}

function BannersPanel({ banners, owner, form, setForm, onCreate, onRefresh }: { banners: Banner[]; owner: boolean; form: { title: string; subtitle: string; imageUrl: string; ctaHref: string }; setForm: (value: { title: string; subtitle: string; imageUrl: string; ctaHref: string }) => void; onCreate: (event: React.FormEvent<HTMLFormElement>) => Promise<void>; onRefresh: () => void }) {
  return <section className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]"><form onSubmit={onCreate} className="rounded-3xl border border-[var(--jt-line)] bg-white p-5 sm:p-6"><p className="text-sm font-bold text-[var(--jt-green)]">Hero banners</p><h2 className="mt-1 text-2xl font-black">Add a campaign banner</h2><div className="mt-5 space-y-3"><input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Banner title" className="h-11 w-full rounded-xl border border-[var(--jt-line)] px-3 text-sm" /><input value={form.subtitle} onChange={(event) => setForm({ ...form, subtitle: event.target.value })} placeholder="Supporting line" className="h-11 w-full rounded-xl border border-[var(--jt-line)] px-3 text-sm" /><input required type="url" value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} placeholder="ImageKit image URL" className="h-11 w-full rounded-xl border border-[var(--jt-line)] px-3 text-sm" /><input value={form.ctaHref} onChange={(event) => setForm({ ...form, ctaHref: event.target.value })} placeholder="CTA link" className="h-11 w-full rounded-xl border border-[var(--jt-line)] px-3 text-sm" /><button disabled={!owner} className="min-h-11 w-full rounded-full bg-[var(--jt-green)] px-4 text-sm font-bold text-white disabled:opacity-50">Publish banner</button></div></form><div className="space-y-3">{banners.map((banner) => <div key={banner.id} className="flex gap-4 rounded-3xl border border-[var(--jt-line)] bg-white p-4"><div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl"><Image src={banner.image_url} alt="" fill sizes="112px" className="object-cover" /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-black">{banner.title}</h3><span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-800">{banner.is_active ? "Live" : "Hidden"}</span></div><p className="mt-1 truncate text-sm text-[var(--jt-muted)]">{banner.subtitle}</p><button type="button" disabled={!owner} onClick={() => { void requestJson("/api/admin/banners", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: banner.id, isActive: !banner.is_active }) }).then(onRefresh); }} className="mt-3 text-xs font-bold text-[var(--jt-green)] disabled:opacity-50">{banner.is_active ? "Hide banner" : "Make live"}</button></div></div>)}{banners.length === 0 && <Empty text="No hero banners have been published yet." />}</div></section>;
}

function MediaPanel({ media, owner, onUpload }: { media: MediaAsset[]; owner: boolean; onUpload: (event: React.ChangeEvent<HTMLInputElement>) => Promise<void> }) {
  return <section className="space-y-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-bold text-[var(--jt-green)]">ImageKit library</p><h2 className="mt-1 text-2xl font-black">Managed media</h2></div><label className={"inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-[var(--jt-green)] px-5 text-sm font-bold text-white " + (!owner ? "pointer-events-none opacity-50" : "")}><ImageIcon className="mr-2 h-4 w-4" /> Upload file<input type="file" accept="image/*,application/pdf" onChange={onUpload} className="sr-only" disabled={!owner} /></label></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{media.map((asset) => <article key={asset.id} className="overflow-hidden rounded-3xl border border-[var(--jt-line)] bg-white">{asset.kind === "DOCUMENT" ? <div className="grid h-44 place-items-center bg-emerald-50 text-[var(--jt-green)]"><FileText className="h-10 w-10" /></div> : <div className="relative h-44 w-full"><Image src={asset.url} alt={asset.alt_text} fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover" /></div>}<div className="p-4"><p className="truncate text-sm font-black">{asset.file_name}</p><p className="mt-1 text-xs text-[var(--jt-muted)]">{formatDate(asset.created_at)}</p></div></article>)}{media.length === 0 && <Empty text="No managed media yet." />}</div></section>;
}

function ContentPanel({ content, owner, form, setForm, onSave }: { content: ContentRecord[]; owner: boolean; form: { key: string; value: string }; setForm: (value: { key: string; value: string }) => void; onSave: (event: React.FormEvent<HTMLFormElement>) => Promise<void> }) {
  return <section className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]"><form onSubmit={onSave} className="rounded-3xl border border-[var(--jt-line)] bg-white p-5 sm:p-6"><p className="text-sm font-bold text-[var(--jt-green)]">Website content</p><h2 className="mt-1 text-2xl font-black">Edit structured content</h2><p className="mt-2 text-sm leading-6 text-[var(--jt-muted)]">Store JSON values for homepage copy, process notes or FAQs and make them available to the public site.</p><input disabled={!owner} value={form.key} onChange={(event) => setForm({ ...form, key: event.target.value })} className="mt-5 h-11 w-full rounded-xl border border-[var(--jt-line)] px-3 text-sm" /><textarea disabled={!owner} value={form.value} onChange={(event) => setForm({ ...form, value: event.target.value })} rows={8} className="mt-3 w-full rounded-2xl border border-[var(--jt-line)] p-3 font-mono text-xs" /><button disabled={!owner} className="mt-3 min-h-11 w-full rounded-full bg-[var(--jt-green)] px-4 text-sm font-bold text-white disabled:opacity-50">Save content</button></form><div className="space-y-3">{content.map((item) => <button type="button" key={item.id} onClick={() => setForm({ key: item.content_key, value: JSON.stringify(item.value, null, 2) })} className="block w-full rounded-2xl border border-[var(--jt-line)] bg-white p-4 text-left hover:border-[var(--jt-green)]"><div className="flex items-center justify-between gap-3"><span className="font-mono text-sm font-black text-[var(--jt-green-dark)]">{item.content_key}</span><CheckCircle2 className="h-4 w-4 text-emerald-600" /></div><pre className="mt-2 max-h-20 overflow-hidden text-xs text-[var(--jt-muted)]">{JSON.stringify(item.value, null, 2)}</pre></button>)}{content.length === 0 && <Empty text="No managed content yet." />}</div></section>;
}

function Metric({ label, value, icon: Icon, accent = false }: { label: string; value: string; icon: typeof FileText; accent?: boolean }) {
  return <div className={"rounded-3xl border p-5 " + (accent ? "border-amber-200 bg-amber-50/60" : "border-[var(--jt-line)] bg-white")}><div className="flex items-center justify-between text-sm font-bold text-[var(--jt-muted)]"><span>{label}</span><Icon className="h-5 w-5 text-[var(--jt-green)]" aria-hidden="true" /></div><div className="mt-4 text-3xl font-black">{value}</div></div>;
}

function Empty({ text }: { text: string }) {
  return <div className="px-5 py-12 text-center text-sm font-semibold text-[var(--jt-muted)]">{text}</div>;
}
