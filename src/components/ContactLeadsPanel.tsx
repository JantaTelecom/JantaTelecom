"use client";

import { useMemo, useState } from "react";
import { Inbox, LoaderCircle, Pencil, Save, Trash2 } from "lucide-react";
import { Badge, Button, Drawer, EmptyState, Field, PageHeader, SearchField, Select, TableShell, TableToolbar, TD_CLASS, TextArea, TextInput, TH_CLASS } from "@/components/AdminUi";

export type LeadStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "CONVERTED" | "CLOSED";

export interface ContactLead {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  service_interest: string;
  message: string;
  status: LeadStatus;
  submitted_at: string;
  updated_at: string;
}

const LEAD_STATUSES: LeadStatus[] = ["NEW", "CONTACTED", "QUALIFIED", "CONVERTED", "CLOSED"];

const LEAD_STATUS_TONES: Record<LeadStatus, "info" | "warning" | "accent" | "success" | "neutral"> = {
  NEW: "info",
  CONTACTED: "warning",
  QUALIFIED: "accent",
  CONVERTED: "success",
  CLOSED: "neutral",
};

function formatLeadDate(value: string): string {
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusName(status: string): string {
  return status.charAt(0) + status.slice(1).toLowerCase();
}

export function ContactLeadsPanel({
  leads,
  onUpdate,
  onDelete,
}: {
  leads: ContactLead[];
  onUpdate: (id: string, updates: Partial<ContactLead>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [editing, setEditing] = useState<ContactLead | null>(null);
  const [draft, setDraft] = useState<Partial<ContactLead>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const filteredLeads = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return leads.filter((lead) => {
      const matchesStatus = statusFilter === "ALL" || lead.status === statusFilter;
      const matchesSearch = !needle || [
        lead.customer_name,
        lead.phone,
        lead.email || "",
        lead.service_interest,
        lead.message,
      ].some((value) => value.toLowerCase().includes(needle));
      return matchesStatus && matchesSearch;
    });
  }, [leads, query, statusFilter]);

  function beginEdit(lead: ContactLead) {
    setEditing(lead);
    setDraft({
      customer_name: lead.customer_name,
      phone: lead.phone,
      email: lead.email || "",
      service_interest: lead.service_interest,
      message: lead.message,
    });
    setActionError(null);
  }

  async function updateStatus(lead: ContactLead, status: LeadStatus) {
    setBusyId(lead.id);
    setActionError(null);
    try {
      await onUpdate(lead.id, { status });
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "The lead could not be updated.");
    } finally {
      setBusyId(null);
    }
  }

  async function saveDraft() {
    if (!editing) return;
    setSaving(true);
    setActionError(null);
    try {
      await onUpdate(editing.id, draft);
      setEditing(null);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "The lead could not be updated.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteLead(lead: ContactLead) {
    if (!window.confirm("Delete the enquiry from " + lead.customer_name + "? This cannot be undone.")) return;
    setBusyId(lead.id);
    setActionError(null);
    try {
      await onDelete(lead.id);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "The lead could not be deleted.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-5">
      <PageHeader
        title="Leads"
        description="Enquiries submitted through the website contact form."
        actions={<Badge tone="neutral">{leads.length + (leads.length === 1 ? " lead" : " leads")}</Badge>}
      />

      {actionError ? (
        <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{actionError}</p>
      ) : null}

      <TableShell>
        <TableToolbar>
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search name, phone, service or message"
            ariaLabel="Search leads"
            className="w-full sm:max-w-sm"
          />
          <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by lead status" className="w-full sm:w-40">
            <option value="ALL">All statuses</option>
            {LEAD_STATUSES.map((status) => <option key={status} value={status}>{statusName(status)}</option>)}
          </Select>
        </TableToolbar>

        {filteredLeads.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={leads.length ? "No leads match these filters" : "No enquiries yet"}
            description={leads.length ? "Try a different search or status filter." : "New website enquiries will appear here."}
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse">
                <thead className="bg-slate-50">
                  <tr>
                    <th className={TH_CLASS}>Lead</th>
                    <th className={TH_CLASS}>Contact</th>
                    <th className={TH_CLASS}>Service interest</th>
                    <th className={TH_CLASS}>Status</th>
                    <th className={TH_CLASS}>Received</th>
                    <th className={TH_CLASS + " text-right"}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} id={"lead-" + lead.id} data-focus-key={"lead-" + lead.id} className="border-t border-[var(--admin-line)] hover:bg-slate-50/60">
                      <td className={TD_CLASS}>
                        <p className="font-medium">{lead.customer_name}</p>
                        <p className="mt-0.5 max-w-xs truncate text-xs text-[var(--admin-muted)]">{lead.message}</p>
                      </td>
                      <td className={TD_CLASS}>
                        <a href={"tel:" + lead.phone} className="font-medium text-[var(--admin-accent)] hover:underline">{lead.phone}</a>
                        <p className="mt-0.5 max-w-[200px] truncate text-xs text-[var(--admin-muted)]">{lead.email || "No email"}</p>
                      </td>
                      <td className={TD_CLASS}>
                        <span className="line-clamp-2 max-w-[220px]">{lead.service_interest}</span>
                      </td>
                      <td className={TD_CLASS}>
                        <Select
                          value={lead.status}
                          disabled={busyId === lead.id}
                          aria-label={"Status for " + lead.customer_name}
                          onChange={(event) => void updateStatus(lead, event.target.value as LeadStatus)}
                          className="h-8 w-32 text-xs"
                        >
                          {LEAD_STATUSES.map((status) => <option key={status} value={status}>{statusName(status)}</option>)}
                        </Select>
                      </td>
                      <td className={TD_CLASS + " whitespace-nowrap text-xs text-[var(--admin-muted)]"}>{formatLeadDate(lead.submitted_at)}</td>
                      <td className={TD_CLASS}>
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" disabled={busyId === lead.id} onClick={() => beginEdit(lead)}>
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                          </Button>
                          <Button variant="ghost" size="sm" disabled={busyId === lead.id} onClick={() => void deleteLead(lead)} className="text-rose-600 hover:bg-rose-50 hover:text-rose-700">
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-[var(--admin-line)] md:hidden">
              {filteredLeads.map((lead) => (
                <div key={lead.id} id={"lead-mobile-" + lead.id} data-focus-key={"lead-" + lead.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium">{lead.customer_name}</p>
                      <p className="mt-0.5 text-xs text-[var(--admin-muted)]">{formatLeadDate(lead.submitted_at)}</p>
                    </div>
                    <Badge tone={LEAD_STATUS_TONES[lead.status]}>{statusName(lead.status)}</Badge>
                  </div>
                  <div className="space-y-1 text-sm">
                    <p className="font-medium text-[var(--admin-accent)]">{lead.phone}</p>
                    <p className="break-all text-xs text-[var(--admin-muted)]">{lead.email || "No email"}</p>
                    <p className="text-xs font-medium text-[var(--admin-ink)]">{lead.service_interest}</p>
                    <p className="line-clamp-2 text-xs leading-5 text-[var(--admin-muted)]">{lead.message}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Select
                      value={lead.status}
                      disabled={busyId === lead.id}
                      aria-label={"Status for " + lead.customer_name}
                      onChange={(event) => void updateStatus(lead, event.target.value as LeadStatus)}
                      className="h-8 w-32 text-xs"
                    >
                      {LEAD_STATUSES.map((status) => <option key={status} value={status}>{statusName(status)}</option>)}
                    </Select>
                    <Button variant="secondary" size="sm" onClick={() => beginEdit(lead)}>
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => void deleteLead(lead)}>
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </TableShell>

      <Drawer
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit lead"
        description={editing ? "Update the enquiry details for " + editing.customer_name + "." : undefined}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)} disabled={saving}>Cancel</Button>
            <Button variant="primary" onClick={() => void saveDraft()} disabled={saving || !editing}>
              {saving ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </>
        }
      >
        {actionError ? <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{actionError}</p> : null}
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Customer name">
              <TextInput required maxLength={120} value={draft.customer_name || ""} onChange={(event) => setDraft({ ...draft, customer_name: event.target.value })} />
            </Field>
            <Field label="Phone">
              <TextInput required inputMode="numeric" maxLength={15} value={draft.phone || ""} onChange={(event) => setDraft({ ...draft, phone: event.target.value.replace(/\D/g, "").slice(0, 15) })} />
            </Field>
          </div>
          <Field label="Email">
            <TextInput type="email" maxLength={254} value={draft.email || ""} onChange={(event) => setDraft({ ...draft, email: event.target.value })} />
          </Field>
          <Field label="Service interest">
            <TextInput required maxLength={200} value={draft.service_interest || ""} onChange={(event) => setDraft({ ...draft, service_interest: event.target.value })} />
          </Field>
          <Field label="Message">
            <TextArea required maxLength={5000} rows={5} value={draft.message || ""} onChange={(event) => setDraft({ ...draft, message: event.target.value })} />
          </Field>
          <Field label="Status">
            <Select value={draft.status || editing?.status || "NEW"} onChange={(event) => setDraft({ ...draft, status: event.target.value as LeadStatus })}>
              {LEAD_STATUSES.map((status) => <option key={status} value={status}>{statusName(status)}</option>)}
            </Select>
          </Field>
        </div>
      </Drawer>
    </section>
  );
}
