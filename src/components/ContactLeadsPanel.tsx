"use client";

import { useMemo, useState } from "react";
import { Check, Pencil, Search, Trash2, X } from "lucide-react";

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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<ContactLead>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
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
    setEditingId(lead.id);
    setDraft({
      customer_name: lead.customer_name,
      phone: lead.phone,
      email: lead.email || "",
      service_interest: lead.service_interest,
      message: lead.message,
    });
    setActionError(null);
  }

  async function updateLead(id: string, updates: Partial<ContactLead>) {
    setBusyId(id);
    setActionError(null);
    try {
      await onUpdate(id, updates);
      if (editingId === id && updates.customer_name !== undefined) setEditingId(null);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "The lead could not be updated.");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteLead(lead: ContactLead) {
    if (!window.confirm(`Delete the enquiry from ${lead.customer_name}? This cannot be undone.`)) return;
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold text-[var(--jt-green)]">Website enquiries</p>
          <h2 className="mt-1 text-2xl font-black">Lead management</h2>
          <p className="mt-1 text-sm text-[var(--jt-muted)]">{leads.length} total enquiries</p>
        </div>
        <div className="grid gap-2 sm:grid-cols-[minmax(14rem,1fr)_12rem]">
          <label className="relative">
            <span className="sr-only">Search leads</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--jt-muted)]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, phone, service…"
              className="min-h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white pl-9 pr-3 text-sm"
            />
          </label>
          <label>
            <span className="sr-only">Filter by lead status</span>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="min-h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-semibold"
            >
              <option value="ALL">All statuses</option>
              {LEAD_STATUSES.map((status) => <option key={status} value={status}>{statusName(status)}</option>)}
            </select>
          </label>
        </div>
      </div>

      {actionError && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {actionError}
        </p>
      )}

      <div className="space-y-3">
        {filteredLeads.map((lead) => {
          const isEditing = editingId === lead.id;
          const isBusy = busyId === lead.id;
          return (
            <article key={lead.id} className="rounded-2xl border border-[var(--jt-line)] bg-white p-4 sm:p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="text-base font-black">{lead.customer_name}</h3>
                    <span className="text-xs font-semibold text-[var(--jt-muted)]">{formatLeadDate(lead.submitted_at)}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--jt-muted)]">
                    <a href={`tel:${lead.phone}`} className="font-semibold text-[var(--jt-green)] hover:underline">{lead.phone}</a>
                    {lead.email ? <a href={`mailto:${lead.email}`} className="break-all hover:underline">{lead.email}</a> : <span>Email not provided</span>}
                  </div>
                  <p className="mt-3 text-xs font-extrabold uppercase tracking-wide text-[var(--jt-green)]">{lead.service_interest}</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">{lead.message}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                  <label>
                    <span className="sr-only">Status for {lead.customer_name}</span>
                    <select
                      value={lead.status}
                      disabled={isBusy}
                      onChange={(event) => void updateLead(lead.id, { status: event.target.value as LeadStatus })}
                      className="min-h-10 rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-bold text-[var(--jt-green-dark)] disabled:opacity-60"
                    >
                      {LEAD_STATUSES.map((status) => <option key={status} value={status}>{statusName(status)}</option>)}
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={() => isEditing ? setEditingId(null) : beginEdit(lead)}
                    disabled={isBusy}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--jt-line)] px-3 text-sm font-bold text-[var(--jt-green-dark)] hover:bg-[var(--jt-surface)] disabled:opacity-50"
                  >
                    {isEditing ? <X className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
                    {isEditing ? "Cancel" : "Edit"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteLead(lead)}
                    disabled={isBusy}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-rose-200 px-3 text-sm font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" /> Delete
                  </button>
                </div>
              </div>

              {isEditing && (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    void updateLead(lead.id, draft);
                  }}
                  className="mt-5 grid gap-3 border-t border-[var(--jt-line)] pt-4 sm:grid-cols-2"
                >
                  <label className="text-xs font-bold text-[var(--jt-muted)]">
                    Customer name
                    <input
                      required
                      maxLength={120}
                      value={draft.customer_name || ""}
                      onChange={(event) => setDraft({ ...draft, customer_name: event.target.value })}
                      className="mt-1 min-h-10 w-full rounded-xl border border-[var(--jt-line)] px-3 text-sm font-normal text-[var(--jt-ink)]"
                    />
                  </label>
                  <label className="text-xs font-bold text-[var(--jt-muted)]">
                    Phone
                    <input
                      required
                      inputMode="numeric"
                      maxLength={15}
                      value={draft.phone || ""}
                      onChange={(event) => setDraft({ ...draft, phone: event.target.value.replace(/\D/g, "").slice(0, 15) })}
                      className="mt-1 min-h-10 w-full rounded-xl border border-[var(--jt-line)] px-3 text-sm font-normal text-[var(--jt-ink)]"
                    />
                  </label>
                  <label className="text-xs font-bold text-[var(--jt-muted)]">
                    Email
                    <input
                      type="email"
                      maxLength={254}
                      value={draft.email || ""}
                      onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                      className="mt-1 min-h-10 w-full rounded-xl border border-[var(--jt-line)] px-3 text-sm font-normal text-[var(--jt-ink)]"
                    />
                  </label>
                  <label className="text-xs font-bold text-[var(--jt-muted)]">
                    Service interest
                    <input
                      required
                      maxLength={200}
                      value={draft.service_interest || ""}
                      onChange={(event) => setDraft({ ...draft, service_interest: event.target.value })}
                      className="mt-1 min-h-10 w-full rounded-xl border border-[var(--jt-line)] px-3 text-sm font-normal text-[var(--jt-ink)]"
                    />
                  </label>
                  <label className="text-xs font-bold text-[var(--jt-muted)] sm:col-span-2">
                    Message
                    <textarea
                      required
                      maxLength={5000}
                      rows={3}
                      value={draft.message || ""}
                      onChange={(event) => setDraft({ ...draft, message: event.target.value })}
                      className="mt-1 w-full rounded-xl border border-[var(--jt-line)] px-3 py-2 text-sm font-normal text-[var(--jt-ink)]"
                    />
                  </label>
                  <div className="flex flex-wrap gap-2 sm:col-span-2">
                    <button
                      type="submit"
                      disabled={isBusy}
                      className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[var(--jt-green)] px-4 text-sm font-bold text-white disabled:opacity-50"
                    >
                      <Check className="h-4 w-4" /> {isBusy ? "Saving…" : "Save changes"}
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} className="min-h-10 rounded-full border border-[var(--jt-line)] px-4 text-sm font-bold">
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </article>
          );
        })}
        {filteredLeads.length === 0 && (
          <div className="rounded-2xl border border-[var(--jt-line)] bg-white px-5 py-12 text-center text-sm font-semibold text-[var(--jt-muted)]">
            {leads.length ? "No leads match your search and status filter." : "No website enquiries have been received yet."}
          </div>
        )}
      </div>
    </section>
  );
}
