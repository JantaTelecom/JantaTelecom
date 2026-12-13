"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  FileText,
  Image as ImageIcon,
  Inbox,
  LoaderCircle,
  RefreshCw,
  Star,
  Users,
  Wrench,
} from "lucide-react";
import {
  Badge,
  Button,
  Drawer,
  EmptyState,
  Field,
  PageHeader,
  SearchField,
  Select,
  TableShell,
  TableToolbar,
  TD_CLASS,
  TextArea,
  TH_CLASS,
} from "@/components/AdminUi";

export interface Application {
  orderId: string;
  kind: "PAN" | "SERVICE";
  serviceSlug?: string;
  serviceTitle: string;
  subServiceName: string;
  applicantName: string;
  mobile: string;
  email: string;
  branchId: string;
  feeAmount: number;
  paymentStatus: string;
  paymentMethod?: string;
  status: string;
  adminNotes: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface Customer {
  id: number;
  fullName: string;
  mobile: string;
  email: string;
  createdAt: string;
}

export const APPLICATION_STATUSES = [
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

export type WorkspaceView = "applications" | "customers" | "leads" | "services" | "banners" | "reviews";

export function statusLabel(status: string): string {
  return status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function statusTone(status: string): "success" | "warning" | "danger" | "info" | "neutral" {
  if (status.includes("REJECTED")) return "danger";
  if (status === "COMPLETED" || status === "SLIP_READY" || status === "SUBMITTED" || status === "SUBMITTED_TO_PROVIDER") return "success";
  if (status === "PROCESSING") return "info";
  if (status.includes("PENDING") || status === "UNDER_VERIFICATION") return "warning";
  return "neutral";
}

function paymentTone(status: string): "success" | "warning" | "danger" | "neutral" {
  const normalized = status.toUpperCase();
  if (normalized === "PAID" || normalized === "VERIFIED") return "success";
  if (normalized.includes("PENDING")) return "warning";
  if (normalized.includes("FAIL") || normalized.includes("REJECT")) return "danger";
  return "neutral";
}

function formatCurrency(value: number): string {
  return "₹" + Number(value || 0).toLocaleString("en-IN");
}

function initials(value: string): string {
  return value.split(/\s+/).filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
}

export function Overview({
  metrics,
  applications,
  leadsCount,
  onOpenApplications,
  onNavigate,
  onRefresh,
}: {
  metrics: { applications: number; pending: number; customers: number; services: number };
  applications: Application[];
  leadsCount: number;
  onOpenApplications: () => void;
  onNavigate: (view: WorkspaceView) => void;
  onRefresh: () => void;
}) {
  const quickLinks: Array<{ view: WorkspaceView; label: string; description: string; count: number; icon: typeof FileText }> = [
    { view: "applications", label: "Applications", description: "Review and update order status", count: metrics.applications, icon: FileText },
    { view: "customers", label: "Customers", description: "Registered applicants", count: metrics.customers, icon: Users },
    { view: "leads", label: "Leads", description: "Website contact enquiries", count: leadsCount, icon: Inbox },
    { view: "services", label: "Services", description: "Catalog and availability", count: metrics.services, icon: Wrench },
    { view: "banners", label: "Hero banners", description: "Homepage campaign banners", count: 0, icon: ImageIcon },
    { view: "reviews", label: "Reviews", description: "Customer feedback", count: 0, icon: Star },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="A live view of applications, customers and website activity."
        actions={
          <Button variant="secondary" onClick={onRefresh}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Refresh
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total applications" value={metrics.applications} icon={FileText} />
        <StatCard label="Needs review" value={metrics.pending} icon={Clock3} hint="Pending verification or processing" />
        <StatCard label="Registered customers" value={metrics.customers} icon={Users} />
        <StatCard label="Active services" value={metrics.services} icon={Wrench} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="overflow-hidden rounded-xl border border-[var(--admin-line)] bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--admin-line)] px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Recent applications</h2>
              <p className="mt-0.5 text-xs text-[var(--admin-muted)]">Latest submissions across all services.</p>
            </div>
            <Button variant="ghost" size="sm" onClick={onOpenApplications}>View all</Button>
          </div>
          {applications.length === 0 ? (
            <EmptyState icon={FileText} title="No applications yet" description="New customer applications will appear here." />
          ) : (
            <ul className="divide-y divide-[var(--admin-line)]">
              {applications.slice(0, 6).map((application) => (
                <li key={application.kind + ":" + application.orderId} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--admin-accent)]">{application.orderId}</span>
                      <span className="text-[11px] font-medium uppercase tracking-wide text-[var(--admin-muted)]">{application.kind}</span>
                    </div>
                    <p className="mt-1 truncate text-sm font-medium text-[var(--admin-ink)]">{application.applicantName}</p>
                    <p className="mt-0.5 truncate text-xs text-[var(--admin-muted)]">{application.serviceTitle} · {application.subServiceName}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <Badge tone={statusTone(application.status)}>{statusLabel(application.status)}</Badge>
                    <span className="text-[11px] text-[var(--admin-muted)]">{formatDate(application.createdAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="overflow-hidden rounded-xl border border-[var(--admin-line)] bg-white">
          <div className="border-b border-[var(--admin-line)] px-4 py-3">
            <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Jump to</h2>
            <p className="mt-0.5 text-xs text-[var(--admin-muted)]">Frequently used areas of the admin.</p>
          </div>
          <div className="divide-y divide-[var(--admin-line)]">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <button
                  key={link.view}
                  type="button"
                  onClick={() => onNavigate(link.view)}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-slate-50"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--admin-accent-soft)] text-[var(--admin-accent-dark)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-[var(--admin-ink)]">{link.label}</span>
                    <span className="block text-xs text-[var(--admin-muted)]">{link.description}</span>
                  </span>
                  {link.count > 0 ? <Badge tone="neutral">{link.count}</Badge> : null}
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, hint }: { label: string; value: number; icon: typeof FileText; hint?: string }) {
  return (
    <div className="rounded-xl border border-[var(--admin-line)] bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-[var(--admin-muted)]">{label}</span>
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--admin-accent-soft)] text-[var(--admin-accent-dark)]">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-[var(--admin-ink)]">{value.toLocaleString("en-IN")}</p>
      {hint ? <p className="mt-1 text-[11px] leading-4 text-[var(--admin-muted)]">{hint}</p> : null}
    </div>
  );
}

export function ApplicationsView({
  applications,
  query,
  status,
  onQueryChange,
  onStatusChange,
  onOpen,
  onRefresh,
}: {
  applications: Application[];
  query: string;
  status: string;
  onQueryChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onOpen: (application: Application) => void;
  onRefresh: () => void;
}) {
  return (
    <section className="space-y-5">
      <PageHeader
        title="Applications"
        description="Track every PAN and service application and keep customers informed with live status updates."
        actions={
          <Button variant="secondary" onClick={onRefresh}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Refresh
          </Button>
        }
      />

      <TableShell>
        <TableToolbar>
          <div className="flex w-full flex-col gap-3 sm:flex-row">
            <SearchField value={query} onChange={onQueryChange} placeholder="Search order, applicant, mobile or email" ariaLabel="Search applications" className="w-full sm:max-w-sm" />
            <Select value={status} onChange={(event) => onStatusChange(event.target.value)} aria-label="Filter applications by status" className="w-full sm:w-56">
              <option value="ALL">All statuses</option>
              {APPLICATION_STATUSES.map((option) => <option key={option} value={option}>{statusLabel(option)}</option>)}
            </Select>
          </div>
          <span className="whitespace-nowrap text-xs font-medium text-[var(--admin-muted)]">{applications.length} {applications.length === 1 ? "result" : "results"}</span>
        </TableToolbar>

        {applications.length === 0 ? (
          <EmptyState icon={FileText} title="No applications found" description="Try a different search or status filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse">
              <thead className="bg-slate-50">
                <tr>
                  <th className={TH_CLASS}>Order</th>
                  <th className={TH_CLASS}>Applicant</th>
                  <th className={TH_CLASS}>Service</th>
                  <th className={TH_CLASS}>Fee</th>
                  <th className={TH_CLASS}>Status</th>
                  <th className={TH_CLASS}>Submitted</th>
                  <th className={TH_CLASS + " text-right"}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((application) => {
                  const key = application.kind + ":" + application.orderId;
                  return (
                    <tr key={key} id={"application-" + key} data-focus-key={"application-" + key} className="border-t border-[var(--admin-line)] hover:bg-slate-50/60">
                      <td className={TD_CLASS}>
                        <p className="font-mono text-xs font-semibold text-[var(--admin-accent)]">{application.orderId}</p>
                        <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-[var(--admin-muted)]">{application.kind}</p>
                      </td>
                      <td className={TD_CLASS}>
                        <p className="font-medium">{application.applicantName}</p>
                        <p className="mt-0.5 text-xs text-[var(--admin-muted)]">{application.mobile}</p>
                      </td>
                      <td className={TD_CLASS}>
                        <p className="max-w-[220px] truncate">{application.serviceTitle}</p>
                        <p className="mt-0.5 max-w-[220px] truncate text-xs text-[var(--admin-muted)]">{application.subServiceName}</p>
                      </td>
                      <td className={TD_CLASS}>
                        <p className="whitespace-nowrap font-medium">{formatCurrency(application.feeAmount)}</p>
                        <div className="mt-1"><Badge tone={paymentTone(application.paymentStatus)}>{statusLabel(application.paymentStatus)}</Badge></div>
                      </td>
                      <td className={TD_CLASS}><Badge tone={statusTone(application.status)}>{statusLabel(application.status)}</Badge></td>
                      <td className={TD_CLASS + " whitespace-nowrap text-xs text-[var(--admin-muted)]"}>{formatDate(application.createdAt)}</td>
                      <td className={TD_CLASS}>
                        <div className="flex justify-end">
                          <Button variant="secondary" size="sm" onClick={() => onOpen(application)}>View</Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </TableShell>
    </section>
  );
}

export function ApplicationDrawer({
  application,
  onClose,
  onSave,
}: {
  application: Application | null;
  onClose: () => void;
  onSave: (application: Application, status: string, note: string) => Promise<boolean>;
}) {
  const [status, setStatus] = useState(application?.status || "");
  const [note, setNote] = useState(application?.adminNotes || "");
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!application) return;
    setSaving(true);
    try {
      const saved = await onSave(application, status, note);
      if (saved) onClose();
    } finally {
      setSaving(false);
    }
  }

  const details = application
    ? [
        { label: "Applicant", value: application.applicantName },
        { label: "Mobile", value: application.mobile },
        { label: "Email", value: application.email || "Not provided" },
        { label: "Service", value: application.serviceTitle },
        { label: "Service type", value: application.subServiceName },
        { label: "Service reference", value: application.serviceSlug || "Not available" },
        { label: "Branch", value: application.branchId || "Not assigned" },
        { label: "Fee", value: formatCurrency(application.feeAmount) },
        { label: "Payment status", value: statusLabel(application.paymentStatus) },
        { label: "Payment method", value: application.paymentMethod || "Not recorded" },
        { label: "Submitted", value: formatDate(application.createdAt) },
        { label: "Last updated", value: application.updatedAt ? formatDate(application.updatedAt) : "Not recorded" },
      ]
    : [];

  return (
    <Drawer
      open={Boolean(application)}
      onClose={onClose}
      size="lg"
      title={application ? "Application " + application.orderId : "Application"}
      description={application ? application.kind + " · " + application.serviceTitle + (application.subServiceName ? " · " + application.subServiceName : "") : undefined}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Close</Button>
          <Button variant="primary" onClick={() => void save()} disabled={saving || !application}>
            {saving ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </>
      }
    >
      {application ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={statusTone(application.status)}>{statusLabel(application.status)}</Badge>
            <Badge tone={paymentTone(application.paymentStatus)}>{statusLabel(application.paymentStatus)}</Badge>
            <Badge tone="neutral">{formatCurrency(application.feeAmount)}</Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Application status">
              <Select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Application status">
                {APPLICATION_STATUSES.map((option) => <option key={option} value={option}>{statusLabel(option)}</option>)}
                {!APPLICATION_STATUSES.includes(status) ? <option value={status}>{statusLabel(status)}</option> : null}
              </Select>
            </Field>
            <Field label="Admin note" hint="Visible to the internal team only.">
              <TextArea value={note} rows={2} maxLength={2000} onChange={(event) => setNote(event.target.value)} placeholder="Add an internal note about this application" />
            </Field>
          </div>

          <dl className="grid gap-x-6 gap-y-4 rounded-xl border border-[var(--admin-line)] bg-slate-50/60 p-4 sm:grid-cols-2 xl:grid-cols-3">
            {details.map((detail) => (
              <div key={detail.label} className="min-w-0">
                <dt className="text-[11px] font-medium uppercase tracking-wide text-[var(--admin-muted)]">{detail.label}</dt>
                <dd className="mt-1 break-words text-sm font-medium text-[var(--admin-ink)]">{detail.value || "Not provided"}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </Drawer>
  );
}

export function CustomersView({
  customers,
  query,
  onQueryChange,
}: {
  customers: Customer[];
  query: string;
  onQueryChange: (value: string) => void;
}) {
  const needle = query.trim().toLowerCase();
  const filtered = needle
    ? customers.filter((customer) => [customer.fullName, customer.mobile, customer.email].some((value) => (value || "").toLowerCase().includes(needle)))
    : customers;

  return (
    <section className="space-y-5">
      <PageHeader
        title="Customers"
        description="People who have registered or submitted applications through the website."
        actions={<Badge tone="neutral">{customers.length} {customers.length === 1 ? "customer" : "customers"}</Badge>}
      />

      <TableShell>
        <TableToolbar>
          <SearchField value={query} onChange={onQueryChange} placeholder="Search customers by name, mobile or email" ariaLabel="Search customers" className="w-full sm:max-w-sm" />
          <span className="text-xs font-medium text-[var(--admin-muted)]">{filtered.length} of {customers.length} customers</span>
        </TableToolbar>

        {filtered.length === 0 ? (
          <EmptyState icon={Users} title={customers.length ? "No customers match this search" : "No customers yet"} description={customers.length ? "Try a different name, mobile number or email." : "Registered customers will appear here."} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse">
              <thead className="bg-slate-50">
                <tr>
                  <th className={TH_CLASS}>Customer</th>
                  <th className={TH_CLASS}>Mobile</th>
                  <th className={TH_CLASS}>Email</th>
                  <th className={TH_CLASS}>Joined</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((customer) => (
                  <tr key={customer.id} id={"customer-" + customer.id} data-focus-key={"customer-" + customer.id} className="border-t border-[var(--admin-line)] hover:bg-slate-50/60">
                    <td className={TD_CLASS}>
                      <div className="flex items-center gap-3">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--admin-accent-soft)] text-[11px] font-semibold text-[var(--admin-accent-dark)]">{initials(customer.fullName)}</span>
                        <span className="font-medium">{customer.fullName}</span>
                      </div>
                    </td>
                    <td className={TD_CLASS}><a href={"tel:" + customer.mobile} className="font-medium text-[var(--admin-accent)] hover:underline">{customer.mobile}</a></td>
                    <td className={TD_CLASS}><span className="text-xs text-[var(--admin-muted)]">{customer.email || "Not provided"}</span></td>
                    <td className={TD_CLASS + " whitespace-nowrap text-xs text-[var(--admin-muted)]"}>{formatDate(customer.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </TableShell>
    </section>
  );
}
