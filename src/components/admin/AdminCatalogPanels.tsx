"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Image as ImageIcon,
  LoaderCircle,
  Pencil,
  Plus,
  Star,
  Trash2,
  Wrench,
} from "lucide-react";
import {
  Badge,
  Button,
  CheckboxField,
  Drawer,
  EmptyState,
  Field,
  IconButton,
  PageHeader,
  SearchField,
  Select,
  TableShell,
  TableToolbar,
  TD_CLASS,
  TextArea,
  TextInput,
  TH_CLASS,
  Toggle,
} from "@/components/AdminUi";

export interface ServiceRecord {
  id: string | number;
  slug?: string;
  moduleSlug?: string;
  title?: string;
  moduleTitle?: string;
  description?: string;
  category?: string;
  short_title?: string;
  tagline?: string;
  icon?: string;
  price?: number;
  is_active?: boolean;
  isActive?: boolean;
  is_featured?: boolean;
  isFeatured?: boolean;
  show_in_directory?: boolean;
  showInDirectory?: boolean;
  display_order?: number;
  service_options?: SubserviceRecord[];
}

export interface SubserviceRecord {
  id: string | number;
  option_key: string;
  name: string;
  description: string;
  price: number;
  timeline: string;
  is_active: boolean;
  display_order: number;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  image_url: string;
  is_active: boolean;
  display_order: number;
  eyebrow?: string;
  alt_text?: string;
  cta_label?: string;
  cta_href?: string;
  starts_at?: string | null;
  ends_at?: string | null;
  brand_line?: string;
  feature_labels?: string[];
  whatsapp_label?: string;
  call_label?: string;
}

export interface ReviewRecord {
  id: string;
  reviewer_name: string;
  reviewer_area: string;
  service_label: string;
  initials: string;
  review_text: string;
  rating: number;
  image_url?: string | null;
  image_file_id?: string | null;
  is_active: boolean;
  is_featured: boolean;
  display_order: number;
  created_at: string;
}

export interface ServiceForm {
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  description: string;
  tagline: string;
  icon: string;
  displayOrder: number;
  isActive: boolean;
  isFeatured: boolean;
  showInDirectory: boolean;
}

export interface SubserviceForm {
  serviceId: string;
  optionKey: string;
  name: string;
  description: string;
  price: number;
  timeline: string;
  displayOrder: number;
  isActive: boolean;
}

export interface BannerForm {
  eyebrow: string;
  title: string;
  subtitle: string;
  brandLine: string;
  featureLabels: string;
  whatsappLabel: string;
  callLabel: string;
  ctaLabel: string;
  ctaHref: string;
  altText: string;
  displayOrder: number;
  isActive: boolean;
}

export interface ReviewForm {
  reviewerName: string;
  reviewerArea: string;
  serviceLabel: string;
  initials: string;
  reviewText: string;
  rating: number;
  displayOrder: number;
  isActive: boolean;
  isFeatured: boolean;
}

function serviceIsActive(service: ServiceRecord): boolean {
  return service.isActive ?? service.is_active ?? true;
}

function serviceIsFeatured(service: ServiceRecord): boolean {
  return service.isFeatured ?? service.is_featured ?? false;
}

function serviceName(service: ServiceRecord): string {
  return service.title || service.moduleTitle || service.slug || service.moduleSlug || "Untitled service";
}

function serviceSlug(service: ServiceRecord): string {
  return service.slug || service.moduleSlug || "";
}

function formatCurrency(value: number): string {
  return "₹" + Number(value || 0).toLocaleString("en-IN");
}

function serviceToForm(service: ServiceRecord): ServiceForm {
  return {
    slug: serviceSlug(service),
    title: serviceName(service),
    shortTitle: service.short_title || service.title || "",
    category: service.category || "Citizen Welfare",
    description: service.description || "",
    tagline: service.tagline || "",
    icon: service.icon || "document",
    displayOrder: service.display_order || 0,
    isActive: serviceIsActive(service),
    isFeatured: serviceIsFeatured(service),
    showInDirectory: service.showInDirectory ?? service.show_in_directory ?? true,
  };
}

function emptyServiceForm(): ServiceForm {
  return {
    slug: "",
    title: "",
    shortTitle: "",
    category: "Citizen Welfare",
    description: "",
    tagline: "",
    icon: "document",
    displayOrder: 0,
    isActive: true,
    isFeatured: false,
    showInDirectory: true,
  };
}

function emptySubserviceForm(serviceId: string): SubserviceForm {
  return {
    serviceId,
    optionKey: "",
    name: "",
    description: "",
    price: 0,
    timeline: "As advised",
    displayOrder: 0,
    isActive: true,
  };
}

function subserviceToForm(serviceId: string, option: SubserviceRecord): SubserviceForm {
  return {
    serviceId,
    optionKey: option.option_key,
    name: option.name,
    description: option.description || "",
    price: Number(option.price) || 0,
    timeline: option.timeline || "As advised",
    displayOrder: option.display_order || 0,
    isActive: option.is_active,
  };
}

export function ServicesPanel({
  services,
  owner,
  query,
  onQueryChange,
  onSave,
  onDelete,
}: {
  services: ServiceRecord[];
  owner: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onSave: (form: ServiceForm, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [editor, setEditor] = useState<{ id?: string; form: ServiceForm } | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return services;
    return services.filter((service) =>
      [serviceName(service), serviceSlug(service), service.category, service.description, service.tagline]
        .some((value) => (value || "").toLowerCase().includes(needle))
    );
  }, [services, query]);

  async function submit() {
    if (!editor) return;
    if (!editor.form.slug.trim() || !editor.form.title.trim()) {
      setError("A URL slug and service title are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(editor.form, editor.id);
      setEditor(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save the service.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(service: ServiceRecord) {
    const id = String(service.id);
    setBusyId(id);
    setError(null);
    try {
      await onSave({ ...serviceToForm(service), isActive: !serviceIsActive(service) }, id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update the service.");
    } finally {
      setBusyId(null);
    }
  }

  async function removeService(service: ServiceRecord) {
    if (!window.confirm("Delete " + serviceName(service) + "? Subservices in this service will also be removed.")) return;
    const id = String(service.id);
    setBusyId(id);
    setError(null);
    try {
      await onDelete(id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to delete the service.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-5">
      <PageHeader
        title="Services"
        description="Manage the services published on the website, their pricing entry points and where they appear."
        actions={owner ? <Button variant="primary" onClick={() => { setError(null); setEditor({ form: emptyServiceForm() }); }}><Plus className="h-4 w-4" aria-hidden="true" /> Add service</Button> : undefined}
      />

      {error && !editor ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p> : null}

      <TableShell>
        <TableToolbar>
          <SearchField value={query} onChange={onQueryChange} placeholder="Search services by name, slug or category" ariaLabel="Search services" className="w-full sm:max-w-sm" />
          <span className="text-xs font-medium text-[var(--admin-muted)]">{filtered.length} of {services.length} services</span>
        </TableToolbar>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Wrench}
            title={services.length ? "No services match this search" : "No services yet"}
            description={services.length ? "Try a different name, slug or category." : "Add the first service to show it on the website."}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse">
              <thead className="bg-slate-50">
                <tr>
                  <th className={TH_CLASS}>Service</th>
                  <th className={TH_CLASS}>Category</th>
                  <th className={TH_CLASS}>Subservices</th>
                  <th className={TH_CLASS}>Starting price</th>
                  <th className={TH_CLASS}>Live</th>
                  <th className={TH_CLASS}>Homepage</th>
                  <th className={TH_CLASS + " text-right"}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((service) => {
                  const id = String(service.id);
                  const active = serviceIsActive(service);
                  const featured = serviceIsFeatured(service);
                  const options = service.service_options || [];
                  const price = service.price ?? options.find((option) => option.is_active)?.price ?? 0;
                  return (
                    <tr key={id} id={"service-" + id} data-focus-key={"service-" + id} className="border-t border-[var(--admin-line)] hover:bg-slate-50/60">
                      <td className={TD_CLASS}>
                        <p className="font-medium">{serviceName(service)}</p>
                        <p className="mt-0.5 font-mono text-xs text-[var(--admin-muted)]">/{serviceSlug(service) || "no-slug"}</p>
                      </td>
                      <td className={TD_CLASS}><span className="text-xs font-medium text-[var(--admin-muted)]">{service.category || "Uncategorised"}</span></td>
                      <td className={TD_CLASS}>{options.length}</td>
                      <td className={TD_CLASS + " whitespace-nowrap font-medium"}>{formatCurrency(price)}</td>
                      <td className={TD_CLASS}>
                        <Toggle checked={active} disabled={!owner || busyId === id} onChange={() => void toggleActive(service)} label={(active ? "Deactivate " : "Activate ") + serviceName(service)} />
                      </td>
                      <td className={TD_CLASS}>
                        {featured ? <Badge tone="accent">Featured</Badge> : <span className="text-xs text-[var(--admin-muted)]">Standard</span>}
                      </td>
                      <td className={TD_CLASS}>
                        <div className="flex items-center justify-end gap-1">
                          <IconButton label={"Edit " + serviceName(service)} disabled={!owner || busyId === id} onClick={() => { setError(null); setEditor({ id, form: serviceToForm(service) }); }}>
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </IconButton>
                          <IconButton label={"Delete " + serviceName(service)} tone="danger" disabled={!owner || busyId === id} onClick={() => void removeService(service)}>
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </IconButton>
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

      <Drawer
        open={Boolean(editor)}
        onClose={() => setEditor(null)}
        title={editor?.id ? "Edit service" : "Add service"}
        description="Changes appear on the public website as soon as you save."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditor(null)} disabled={saving}>Cancel</Button>
            <Button variant="primary" onClick={() => void submit()} disabled={saving}>
              {saving ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {saving ? "Saving…" : editor?.id ? "Save changes" : "Add service"}
            </Button>
          </>
        }
      >
        {editor ? (
          <div className="space-y-4">
            {error ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{error}</p> : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Service title">
                <TextInput value={editor.form.title} maxLength={160} onChange={(event) => setEditor({ ...editor, form: { ...editor.form, title: event.target.value } })} placeholder="PAN card application" />
              </Field>
              <Field label="URL slug" hint="Lowercase letters, numbers and hyphens only.">
                <TextInput value={editor.form.slug} maxLength={120} onChange={(event) => setEditor({ ...editor, form: { ...editor.form, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") } })} placeholder="pan-card" />
              </Field>
              <Field label="Short title">
                <TextInput value={editor.form.shortTitle} maxLength={120} onChange={(event) => setEditor({ ...editor, form: { ...editor.form, shortTitle: event.target.value } })} placeholder="PAN card" />
              </Field>
              <Field label="Category">
                <TextInput value={editor.form.category} maxLength={120} onChange={(event) => setEditor({ ...editor, form: { ...editor.form, category: event.target.value } })} />
              </Field>
              <Field label="Tagline">
                <TextInput value={editor.form.tagline} maxLength={200} onChange={(event) => setEditor({ ...editor, form: { ...editor.form, tagline: event.target.value } })} />
              </Field>
              <Field label="Icon key">
                <TextInput value={editor.form.icon} maxLength={60} onChange={(event) => setEditor({ ...editor, form: { ...editor.form, icon: event.target.value } })} placeholder="document" />
              </Field>
              <Field label="Display order">
                <TextInput type="number" min="0" step="1" value={editor.form.displayOrder} onChange={(event) => setEditor({ ...editor, form: { ...editor.form, displayOrder: Number(event.target.value) } })} />
              </Field>
              <Field label="Description" className="sm:col-span-2">
                <TextArea value={editor.form.description} rows={4} maxLength={2000} onChange={(event) => setEditor({ ...editor, form: { ...editor.form, description: event.target.value } })} />
              </Field>
            </div>
            <div className="space-y-3 rounded-lg border border-[var(--admin-line)] bg-slate-50/60 p-4">
              <CheckboxField label="Active on the website" hint="Inactive services stay hidden from visitors." checked={editor.form.isActive} onChange={(checked) => setEditor({ ...editor, form: { ...editor.form, isActive: checked } })} />
              <CheckboxField label="Featured on the homepage" checked={editor.form.isFeatured} onChange={(checked) => setEditor({ ...editor, form: { ...editor.form, isFeatured: checked } })} />
              <CheckboxField label="Show in the services directory" checked={editor.form.showInDirectory} onChange={(checked) => setEditor({ ...editor, form: { ...editor.form, showInDirectory: checked } })} />
            </div>
          </div>
        ) : null}
      </Drawer>
    </section>
  );
}

export function SubservicesPanel({
  services,
  owner,
  query,
  onQueryChange,
  onSave,
  onDelete,
}: {
  services: ServiceRecord[];
  owner: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onSave: (form: SubserviceForm, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [editor, setEditor] = useState<{ id?: string; form: SubserviceForm } | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const items = useMemo(
    () => services.flatMap((service) => (service.service_options || []).map((option) => ({ service, option }))),
    [services]
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items.filter(({ service, option }) =>
      [option.name, option.option_key, option.description, serviceName(service)]
        .some((value) => (value || "").toLowerCase().includes(needle))
    );
  }, [items, query]);

  async function submit() {
    if (!editor) return;
    if (!editor.form.serviceId || !editor.form.optionKey.trim() || !editor.form.name.trim()) {
      setError("Service, option key and name are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(editor.form, editor.id);
      setEditor(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save the subservice.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(serviceId: string, option: SubserviceRecord) {
    const id = String(option.id);
    setBusyId(id);
    setError(null);
    try {
      await onSave({ ...subserviceToForm(serviceId, option), isActive: !option.is_active }, id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update the subservice.");
    } finally {
      setBusyId(null);
    }
  }

  async function removeSubservice(option: SubserviceRecord) {
    if (!window.confirm("Delete " + option.name + "?")) return;
    const id = String(option.id);
    setBusyId(id);
    setError(null);
    try {
      await onDelete(id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to delete the subservice.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-5">
      <PageHeader
        title="Subservices"
        description="Options customers choose inside a service, with their own price and timeline."
        actions={owner ? (
          <Button variant="primary" disabled={services.length === 0} onClick={() => { setError(null); setEditor({ form: emptySubserviceForm(String(services[0]?.id ?? "")) }); }}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Add subservice
          </Button>
        ) : undefined}
      />

      {error && !editor ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p> : null}
      {services.length === 0 ? <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">Add a service before creating subservices.</p> : null}

      <TableShell>
        <TableToolbar>
          <SearchField value={query} onChange={onQueryChange} placeholder="Search subservices by name, key or service" ariaLabel="Search subservices" className="w-full sm:max-w-sm" />
          <span className="text-xs font-medium text-[var(--admin-muted)]">{filtered.length} of {items.length} subservices</span>
        </TableToolbar>

        {filtered.length === 0 ? (
          <EmptyState icon={Wrench} title={items.length ? "No subservices match this search" : "No subservices yet"} description={items.length ? "Try a different name, option key or service." : "Subservices let customers pick a specific service option."} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse">
              <thead className="bg-slate-50">
                <tr>
                  <th className={TH_CLASS}>Subservice</th>
                  <th className={TH_CLASS}>Service</th>
                  <th className={TH_CLASS}>Option key</th>
                  <th className={TH_CLASS}>Price</th>
                  <th className={TH_CLASS}>Timeline</th>
                  <th className={TH_CLASS}>Active</th>
                  <th className={TH_CLASS + " text-right"}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(({ service, option }) => {
                  const id = String(option.id);
                  const serviceId = String(service.id);
                  return (
                    <tr key={id} id={"subservice-" + id} data-focus-key={"subservice-" + id} className="border-t border-[var(--admin-line)] hover:bg-slate-50/60">
                      <td className={TD_CLASS}>
                        <p className="font-medium">{option.name}</p>
                        {option.description ? <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-[var(--admin-muted)]">{option.description}</p> : null}
                      </td>
                      <td className={TD_CLASS}><span className="text-xs font-medium text-[var(--admin-muted)]">{serviceName(service)}</span></td>
                      <td className={TD_CLASS}><span className="font-mono text-xs text-[var(--admin-muted)]">{option.option_key}</span></td>
                      <td className={TD_CLASS + " whitespace-nowrap font-medium"}>{formatCurrency(option.price)}</td>
                      <td className={TD_CLASS}><span className="text-xs text-[var(--admin-muted)]">{option.timeline || "As advised"}</span></td>
                      <td className={TD_CLASS}>
                        <Toggle checked={option.is_active} disabled={!owner || busyId === id} onChange={() => void toggleActive(serviceId, option)} label={(option.is_active ? "Deactivate " : "Activate ") + option.name} />
                      </td>
                      <td className={TD_CLASS}>
                        <div className="flex items-center justify-end gap-1">
                          <IconButton label={"Edit " + option.name} disabled={!owner || busyId === id} onClick={() => { setError(null); setEditor({ id, form: subserviceToForm(serviceId, option) }); }}>
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </IconButton>
                          <IconButton label={"Delete " + option.name} tone="danger" disabled={!owner || busyId === id} onClick={() => void removeSubservice(option)}>
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </IconButton>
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

      <Drawer
        open={Boolean(editor)}
        onClose={() => setEditor(null)}
        title={editor?.id ? "Edit subservice" : "Add subservice"}
        description="Subservices appear inside the service selected below."
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditor(null)} disabled={saving}>Cancel</Button>
            <Button variant="primary" onClick={() => void submit()} disabled={saving}>
              {saving ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {saving ? "Saving…" : editor?.id ? "Save changes" : "Add subservice"}
            </Button>
          </>
        }
      >
        {editor ? (
          <div className="space-y-4">
            {error ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{error}</p> : null}
            <Field label="Service">
              <Select value={editor.form.serviceId} disabled={Boolean(editor.id)} onChange={(event) => setEditor({ ...editor, form: { ...editor.form, serviceId: event.target.value } })}>
                {services.map((service) => <option key={String(service.id)} value={String(service.id)}>{serviceName(service)}</option>)}
              </Select>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Option key" hint="Uppercase letters, numbers and underscores.">
                <TextInput value={editor.form.optionKey} maxLength={80} onChange={(event) => setEditor({ ...editor, form: { ...editor.form, optionKey: event.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_") } })} placeholder="NEW_PAN" />
              </Field>
              <Field label="Name">
                <TextInput value={editor.form.name} maxLength={160} onChange={(event) => setEditor({ ...editor, form: { ...editor.form, name: event.target.value } })} placeholder="New PAN card" />
              </Field>
              <Field label="Price (₹)">
                <TextInput type="number" min="0" step="0.01" value={editor.form.price} onChange={(event) => setEditor({ ...editor, form: { ...editor.form, price: Number(event.target.value) } })} />
              </Field>
              <Field label="Timeline">
                <TextInput value={editor.form.timeline} maxLength={120} onChange={(event) => setEditor({ ...editor, form: { ...editor.form, timeline: event.target.value } })} />
              </Field>
              <Field label="Display order">
                <TextInput type="number" min="0" step="1" value={editor.form.displayOrder} onChange={(event) => setEditor({ ...editor, form: { ...editor.form, displayOrder: Number(event.target.value) } })} />
              </Field>
              <Field label="Description" className="sm:col-span-2">
                <TextArea value={editor.form.description} rows={4} maxLength={2000} onChange={(event) => setEditor({ ...editor, form: { ...editor.form, description: event.target.value } })} />
              </Field>
            </div>
            <CheckboxField label="Active" hint="Inactive subservices stay hidden from visitors." checked={editor.form.isActive} onChange={(checked) => setEditor({ ...editor, form: { ...editor.form, isActive: checked } })} />
          </div>
        ) : null}
      </Drawer>
    </section>
  );
}

const DEFAULT_HERO_PREVIEW = {
  eyebrow: "Official documentation services",
  title: "Every document.\nOne trusted desk.",
  subtitle: "Complete documentation and government service assistance for identity, welfare, licences, business registrations and civil documents.",
  imageUrl: "/images/Verified Documents Workspace.png",
  altText: "Verified documents arranged on a workspace",
  ctaLabel: "Explore services",
  brandLine: "Janta Telecom · Wadala, Mumbai",
  featureLabels: ["Guided applications", "Clear document lists", "Local support"],
  whatsappLabel: "WhatsApp us",
  callLabel: "Call now",
};

function currentHeroPreview(banners: Banner[]) {
  const now = Date.now();
  const banner = banners.find((item) => {
    const startsAt = item.starts_at ? new Date(item.starts_at).getTime() : null;
    const endsAt = item.ends_at ? new Date(item.ends_at).getTime() : null;
    return item.is_active && (startsAt === null || startsAt <= now) && (endsAt === null || endsAt >= now);
  });

  if (!banner) return { ...DEFAULT_HERO_PREVIEW, source: "default" as const };

  return {
    eyebrow: banner.eyebrow || DEFAULT_HERO_PREVIEW.eyebrow,
    title: banner.title || DEFAULT_HERO_PREVIEW.title,
    subtitle: banner.subtitle || DEFAULT_HERO_PREVIEW.subtitle,
    imageUrl: banner.image_url || DEFAULT_HERO_PREVIEW.imageUrl,
    altText: banner.alt_text || banner.title || DEFAULT_HERO_PREVIEW.altText,
    ctaLabel: banner.cta_label || DEFAULT_HERO_PREVIEW.ctaLabel,
    brandLine: banner.brand_line || DEFAULT_HERO_PREVIEW.brandLine,
    featureLabels: banner.feature_labels || DEFAULT_HERO_PREVIEW.featureLabels,
    whatsappLabel: banner.whatsapp_label || DEFAULT_HERO_PREVIEW.whatsappLabel,
    callLabel: banner.call_label || DEFAULT_HERO_PREVIEW.callLabel,
    source: "published" as const,
  };
}

function emptyBannerForm(displayOrder: number): BannerForm {
  return {
    eyebrow: "",
    title: "",
    subtitle: "",
    brandLine: "Janta Telecom · Wadala, Mumbai",
    featureLabels: "Guided applications\nClear document lists\nLocal support",
    whatsappLabel: "WhatsApp us",
    callLabel: "Call now",
    ctaLabel: "Explore services",
    ctaHref: "/services",
    altText: "",
    displayOrder,
    isActive: true,
  };
}

function bannerToForm(banner: Banner): BannerForm {
  return {
    eyebrow: banner.eyebrow || "",
    title: banner.title,
    subtitle: banner.subtitle || "",
    brandLine: banner.brand_line || "",
    featureLabels: (banner.feature_labels || []).join("\n"),
    whatsappLabel: banner.whatsapp_label || "",
    callLabel: banner.call_label || "",
    ctaLabel: banner.cta_label || "",
    ctaHref: banner.cta_href || "",
    altText: banner.alt_text || "",
    displayOrder: banner.display_order,
    isActive: banner.is_active,
  };
}

function useObjectUrl(file: File | null): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    const reader = new FileReader();
    reader.onload = () => {
      if (!cancelled && typeof reader.result === "string") setUrl(reader.result);
    };
    reader.readAsDataURL(file);
    return () => {
      cancelled = true;
    };
  }, [file]);

  return file ? url : null;
}

function ImagePicker({
  file,
  onFile,
  disabled,
  label,
  hint,
}: {
  file: File | null;
  onFile: (file: File | null) => void;
  disabled?: boolean;
  label: string;
  hint?: string;
}) {
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[var(--admin-line-strong)] bg-slate-50/60 px-3 py-3 text-sm text-[var(--admin-muted)] transition-colors hover:border-[var(--admin-accent)] hover:bg-white">
        <ImageIcon className="h-4 w-4 shrink-0 text-[var(--admin-accent)]" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{file ? file.name : label}</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={disabled}
          onChange={(event) => {
            const selected = event.target.files?.[0] || null;
            if (selected && selected.size > 5 * 1024 * 1024) {
              setError("Images must be 5MB or smaller.");
              onFile(null);
              return;
            }
            setError(null);
            onFile(selected);
          }}
        />
      </label>
      {error ? <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p> : hint ? <p className="mt-1.5 text-xs text-[var(--admin-muted)]">{hint}</p> : null}
    </div>
  );
}

function BannerDrawer({
  editor,
  saving,
  error,
  onClose,
  onSubmit,
}: {
  editor: { id?: string; form: BannerForm; imageUrl?: string };
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (form: BannerForm, file: File | null) => Promise<void>;
}) {
  const [form, setForm] = useState(editor.form);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const objectUrl = useObjectUrl(file);
  const previewImage = objectUrl || editor.imageUrl;
  const update = <K extends keyof BannerForm>(key: K, value: BannerForm[K]) => setForm((current) => ({ ...current, [key]: value }));

  async function submit() {
    if (!form.title.trim() || !form.ctaLabel.trim() || !form.ctaHref.trim()) {
      setFileError("Heading, button label and button link are required.");
      return;
    }
    if (!editor.id && !file) {
      setFileError("Choose a banner image before publishing.");
      return;
    }
    setFileError(null);
    await onSubmit(form, file);
  }

  return (
    <Drawer
      open
      onClose={onClose}
      size="lg"
      title={editor.id ? "Edit hero banner" : "Add hero banner"}
      description="The first active banner with the lowest display order is shown on the homepage."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button variant="primary" onClick={() => void submit()} disabled={saving}>
            {saving ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {saving ? "Saving…" : editor.id ? "Save changes" : "Publish banner"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {error || fileError ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{fileError || error}</p> : null}

        <div className="space-y-2">
          <span className="block text-xs font-medium text-[var(--admin-muted)]">Banner image</span>
          {previewImage ? (
            <Image src={previewImage} alt="" width={640} height={320} unoptimized className="h-40 w-full rounded-lg border border-[var(--admin-line)] object-cover" />
          ) : (
            <div className="grid h-40 place-items-center rounded-lg border border-dashed border-[var(--admin-line-strong)] bg-slate-50 text-xs text-[var(--admin-muted)]">No image selected</div>
          )}
          <ImagePicker file={file} onFile={setFile} disabled={saving} label={editor.imageUrl ? "Replace image" : "Choose banner image"} hint="JPG, PNG or WebP up to 5MB. Images are stored in ImageKit." />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Eyebrow">
            <TextInput value={form.eyebrow} maxLength={120} onChange={(event) => update("eyebrow", event.target.value)} placeholder="Official documentation services" />
          </Field>
          <Field label="Brand line">
            <TextInput value={form.brandLine} maxLength={160} onChange={(event) => update("brandLine", event.target.value)} />
          </Field>
          <Field label="Heading" hint="Use a new line to split the heading." className="sm:col-span-2">
            <TextArea value={form.title} rows={2} maxLength={240} onChange={(event) => update("title", event.target.value)} />
          </Field>
          <Field label="Description" className="sm:col-span-2">
            <TextArea value={form.subtitle} rows={3} maxLength={1000} onChange={(event) => update("subtitle", event.target.value)} />
          </Field>
          <Field label="Button label">
            <TextInput value={form.ctaLabel} maxLength={80} onChange={(event) => update("ctaLabel", event.target.value)} />
          </Field>
          <Field label="Button link">
            <TextInput value={form.ctaHref} maxLength={500} onChange={(event) => update("ctaHref", event.target.value)} placeholder="/services" />
          </Field>
          <Field label="WhatsApp button label">
            <TextInput value={form.whatsappLabel} maxLength={80} onChange={(event) => update("whatsappLabel", event.target.value)} />
          </Field>
          <Field label="Call button label">
            <TextInput value={form.callLabel} maxLength={80} onChange={(event) => update("callLabel", event.target.value)} />
          </Field>
          <Field label="Feature labels" hint="One per line." className="sm:col-span-2">
            <TextArea value={form.featureLabels} rows={3} maxLength={500} onChange={(event) => update("featureLabels", event.target.value)} />
          </Field>
          <Field label="Image description (alt text)" className="sm:col-span-2">
            <TextInput value={form.altText} maxLength={240} onChange={(event) => update("altText", event.target.value)} />
          </Field>
          <Field label="Display order">
            <TextInput type="number" min="0" step="1" value={form.displayOrder} onChange={(event) => update("displayOrder", Number(event.target.value))} />
          </Field>
        </div>

        <CheckboxField label="Live on the website" hint="Inactive banners stay hidden from visitors." checked={form.isActive} onChange={(checked) => update("isActive", checked)} />
      </div>
    </Drawer>
  );
}

export function BannersPanel({
  banners,
  owner,
  query,
  onQueryChange,
  onSave,
  onToggle,
  onDelete,
}: {
  banners: Banner[];
  owner: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onSave: (form: BannerForm, file: File | null, id?: string) => Promise<void>;
  onToggle: (banner: Banner) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [editor, setEditor] = useState<{ id?: string; form: BannerForm; imageUrl?: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const preview = useMemo(() => currentHeroPreview(banners), [banners]);
  const nextOrder = banners.reduce((max, banner) => Math.max(max, banner.display_order), -1) + 1;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return banners;
    return banners.filter((banner) =>
      [banner.title, banner.subtitle, banner.eyebrow, banner.brand_line]
        .some((value) => (value || "").toLowerCase().includes(needle))
    );
  }, [banners, query]);

  async function submit(form: BannerForm, file: File | null) {
    if (!editor) return;
    setSaving(true);
    setError(null);
    try {
      await onSave(form, file, editor.id);
      setEditor(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save the banner.");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(banner: Banner) {
    setBusyId(banner.id);
    setError(null);
    try {
      await onToggle(banner);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update the banner.");
    } finally {
      setBusyId(null);
    }
  }

  async function removeBanner(banner: Banner) {
    if (!window.confirm("Delete this hero banner? This cannot be undone.")) return;
    setBusyId(banner.id);
    setError(null);
    try {
      await onDelete(banner.id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to delete the banner.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-5">
      <PageHeader
        title="Hero banners"
        description="Campaign banners shown at the top of the homepage. Active banners rotate automatically."
        actions={owner ? <Button variant="primary" onClick={() => { setError(null); setEditor({ form: emptyBannerForm(nextOrder) }); }}><Plus className="h-4 w-4" aria-hidden="true" /> Add banner</Button> : undefined}
      />

      {error && !editor ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p> : null}

      <article className="flex flex-col gap-4 rounded-xl border border-[var(--admin-line)] bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:h-20 sm:w-36">
          <Image src={preview.imageUrl} alt={preview.altText} fill sizes="144px" unoptimized className="object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={preview.source === "published" ? "accent" : "neutral"}>{preview.source === "published" ? "Published hero" : "Default hero"}</Badge>
            <span className="text-[11px] font-medium uppercase tracking-wide text-[var(--admin-muted)]">Currently live</span>
          </div>
          <p className="mt-1.5 truncate text-sm font-semibold text-[var(--admin-ink)]">{preview.title.split("\n").join(" ")}</p>
          <p className="mt-0.5 line-clamp-1 text-xs text-[var(--admin-muted)]">{preview.subtitle}</p>
        </div>
      </article>

      <TableShell>
        <TableToolbar>
          <SearchField value={query} onChange={onQueryChange} placeholder="Search banners by heading or description" ariaLabel="Search hero banners" className="w-full sm:max-w-sm" />
          <span className="text-xs font-medium text-[var(--admin-muted)]">{filtered.length} of {banners.length} banners</span>
        </TableToolbar>

        {filtered.length === 0 ? (
          <EmptyState
            icon={ImageIcon}
            title={banners.length ? "No banners match this search" : "No custom banners yet"}
            description={banners.length ? "Try a different heading or description." : "The default hero is live until you publish a custom banner."}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse">
              <thead className="bg-slate-50">
                <tr>
                  <th className={TH_CLASS}>Banner</th>
                  <th className={TH_CLASS}>Eyebrow</th>
                  <th className={TH_CLASS}>Order</th>
                  <th className={TH_CLASS}>Live</th>
                  <th className={TH_CLASS + " text-right"}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((banner) => (
                  <tr key={banner.id} id={"banner-" + banner.id} data-focus-key={"banner-" + banner.id} className="border-t border-[var(--admin-line)] hover:bg-slate-50/60">
                    <td className={TD_CLASS}>
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded-md bg-slate-100">
                          <Image src={banner.image_url} alt="" fill sizes="64px" unoptimized className="object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[260px] truncate font-medium">{banner.title}</p>
                          <p className="mt-0.5 max-w-[260px] truncate text-xs text-[var(--admin-muted)]">{banner.subtitle || "No supporting line"}</p>
                        </div>
                      </div>
                    </td>
                    <td className={TD_CLASS}><span className="text-xs text-[var(--admin-muted)]">{banner.eyebrow || "—"}</span></td>
                    <td className={TD_CLASS}>{banner.display_order}</td>
                    <td className={TD_CLASS}>
                      <Toggle checked={banner.is_active} disabled={!owner || busyId === banner.id} onChange={() => void toggle(banner)} label={(banner.is_active ? "Hide " : "Publish ") + banner.title} />
                    </td>
                    <td className={TD_CLASS}>
                      <div className="flex items-center justify-end gap-1">
                        <IconButton label={"Edit " + banner.title} disabled={!owner || busyId === banner.id} onClick={() => { setError(null); setEditor({ id: banner.id, form: bannerToForm(banner), imageUrl: banner.image_url }); }}>
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </IconButton>
                        <IconButton label={"Delete " + banner.title} tone="danger" disabled={!owner || busyId === banner.id} onClick={() => void removeBanner(banner)}>
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </TableShell>

      {editor ? (
        <BannerDrawer key={editor.id || "new"} editor={editor} saving={saving} error={error} onClose={() => setEditor(null)} onSubmit={submit} />
      ) : null}
    </section>
  );
}

function emptyReviewForm(): ReviewForm {
  return { reviewerName: "", reviewerArea: "", serviceLabel: "", initials: "", reviewText: "", rating: 5, displayOrder: 0, isActive: true, isFeatured: false };
}

function reviewToForm(review: ReviewRecord): ReviewForm {
  return {
    reviewerName: review.reviewer_name,
    reviewerArea: review.reviewer_area || "",
    serviceLabel: review.service_label || "",
    initials: review.initials || "",
    reviewText: review.review_text,
    rating: review.rating,
    displayOrder: review.display_order,
    isActive: review.is_active,
    isFeatured: review.is_featured,
  };
}

function reviewerInitials(review: ReviewRecord): string {
  return (review.initials || review.reviewer_name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")).toUpperCase();
}

function ReviewDrawer({
  editor,
  saving,
  error,
  onClose,
  onSubmit,
}: {
  editor: { id?: string; form: ReviewForm; imageUrl?: string };
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (form: ReviewForm, file: File | null) => Promise<void>;
}) {
  const [form, setForm] = useState(editor.form);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const objectUrl = useObjectUrl(file);
  const update = <K extends keyof ReviewForm>(key: K, value: ReviewForm[K]) => setForm((current) => ({ ...current, [key]: value }));
  const initials = (form.initials || form.reviewerName.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")).toUpperCase();

  async function submit() {
    if (!form.reviewerName.trim() || !form.reviewText.trim()) {
      setFileError("Reviewer name and review text are required.");
      return;
    }
    setFileError(null);
    await onSubmit(form, file);
  }

  return (
    <Drawer
      open
      onClose={onClose}
      title={editor.id ? "Edit review" : "Add review"}
      description="Active reviews are published on the website. Featured reviews appear first."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button variant="primary" onClick={() => void submit()} disabled={saving}>
            {saving ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {saving ? "Saving…" : editor.id ? "Save changes" : "Add review"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {error || fileError ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{fileError || error}</p> : null}

        <div className="flex items-center gap-4">
          <div className="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--admin-accent-soft)] text-sm font-semibold text-[var(--admin-accent-dark)]">
            {objectUrl || editor.imageUrl ? (
              <Image src={objectUrl || editor.imageUrl || ""} alt="" fill sizes="56px" unoptimized className="object-cover" />
            ) : (
              initials || <ImageIcon className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <ImagePicker file={file} onFile={setFile} disabled={saving} label={editor.imageUrl ? "Replace reviewer photo" : "Add reviewer photo (optional)"} hint="JPG, PNG or WebP up to 5MB." />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Reviewer name">
            <TextInput value={form.reviewerName} maxLength={120} onChange={(event) => update("reviewerName", event.target.value)} />
          </Field>
          <Field label="Area / location">
            <TextInput value={form.reviewerArea} maxLength={160} onChange={(event) => update("reviewerArea", event.target.value)} />
          </Field>
          <Field label="Service">
            <TextInput value={form.serviceLabel} maxLength={160} onChange={(event) => update("serviceLabel", event.target.value)} />
          </Field>
          <Field label="Initials" hint="Optional. Shown when there is no photo.">
            <TextInput value={form.initials} maxLength={8} onChange={(event) => update("initials", event.target.value)} />
          </Field>
          <Field label="Rating">
            <Select value={form.rating} onChange={(event) => update("rating", Number(event.target.value))}>
              {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} {rating === 1 ? "star" : "stars"}</option>)}
            </Select>
          </Field>
          <Field label="Display order">
            <TextInput type="number" min="0" step="1" value={form.displayOrder} onChange={(event) => update("displayOrder", Number(event.target.value))} />
          </Field>
          <Field label="Review text" className="sm:col-span-2">
            <TextArea value={form.reviewText} rows={5} maxLength={4000} onChange={(event) => update("reviewText", event.target.value)} />
          </Field>
        </div>

        <div className="space-y-3 rounded-lg border border-[var(--admin-line)] bg-slate-50/60 p-4">
          <CheckboxField label="Active on the website" checked={form.isActive} onChange={(checked) => update("isActive", checked)} />
          <CheckboxField label="Feature on the homepage" hint="Featured reviews appear before other reviews." checked={form.isFeatured} onChange={(checked) => update("isFeatured", checked)} />
        </div>
      </div>
    </Drawer>
  );
}

export function ReviewsPanel({
  reviews,
  owner,
  query,
  onQueryChange,
  onSave,
  onToggle,
  onDelete,
}: {
  reviews: ReviewRecord[];
  owner: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onSave: (form: ReviewForm, file: File | null, id?: string) => Promise<void>;
  onToggle: (review: ReviewRecord, field: "isActive" | "isFeatured") => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [editor, setEditor] = useState<{ id?: string; form: ReviewForm; imageUrl?: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return reviews;
    return reviews.filter((review) =>
      [review.reviewer_name, review.reviewer_area, review.service_label, review.review_text]
        .some((value) => (value || "").toLowerCase().includes(needle))
    );
  }, [reviews, query]);

  async function submit(form: ReviewForm, file: File | null) {
    if (!editor) return;
    setSaving(true);
    setError(null);
    try {
      await onSave(form, file, editor.id);
      setEditor(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save the review.");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(review: ReviewRecord, field: "isActive" | "isFeatured") {
    setBusyId(review.id);
    setError(null);
    try {
      await onToggle(review, field);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update the review.");
    } finally {
      setBusyId(null);
    }
  }

  async function removeReview(review: ReviewRecord) {
    if (!window.confirm("Delete the review from " + review.reviewer_name + "? This cannot be undone.")) return;
    setBusyId(review.id);
    setError(null);
    try {
      await onDelete(review.id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to delete the review.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-5">
      <PageHeader
        title="Reviews"
        description="Customer feedback published on the website and homepage carousel."
        actions={owner ? <Button variant="primary" onClick={() => { setError(null); setEditor({ form: emptyReviewForm() }); }}><Plus className="h-4 w-4" aria-hidden="true" /> Add review</Button> : undefined}
      />

      {error && !editor ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p> : null}

      <TableShell>
        <TableToolbar>
          <SearchField value={query} onChange={onQueryChange} placeholder="Search reviews by name, service or text" ariaLabel="Search reviews" className="w-full sm:max-w-sm" />
          <span className="text-xs font-medium text-[var(--admin-muted)]">{filtered.length} of {reviews.length} reviews</span>
        </TableToolbar>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Star}
            title={reviews.length ? "No reviews match this search" : "No reviews yet"}
            description={reviews.length ? "Try a different name, service or phrase." : "Add customer feedback to show social proof on the website."}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse">
              <thead className="bg-slate-50">
                <tr>
                  <th className={TH_CLASS}>Reviewer</th>
                  <th className={TH_CLASS}>Review</th>
                  <th className={TH_CLASS}>Rating</th>
                  <th className={TH_CLASS}>Active</th>
                  <th className={TH_CLASS}>Featured</th>
                  <th className={TH_CLASS + " text-right"}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((review) => (
                  <tr key={review.id} id={"review-" + review.id} data-focus-key={"review-" + review.id} className="border-t border-[var(--admin-line)] hover:bg-slate-50/60">
                    <td className={TD_CLASS}>
                      <div className="flex items-center gap-3">
                        <div className="relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--admin-accent-soft)] text-[11px] font-semibold text-[var(--admin-accent-dark)]">
                          {review.image_url ? <Image src={review.image_url} alt="" fill sizes="36px" unoptimized className="object-cover" /> : reviewerInitials(review)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium">{review.reviewer_name}</p>
                          <p className="mt-0.5 max-w-[180px] truncate text-xs text-[var(--admin-muted)]">{[review.reviewer_area, review.service_label].filter(Boolean).join(" · ") || "No details"}</p>
                        </div>
                      </div>
                    </td>
                    <td className={TD_CLASS}><p className="line-clamp-2 max-w-[300px] text-xs leading-5 text-[var(--admin-muted)]">{review.review_text}</p></td>
                    <td className={TD_CLASS}>
                      <div className="flex items-center gap-0.5" aria-label={review.rating + " out of 5 stars"}>
                        {[1, 2, 3, 4, 5].map((rating) => <Star key={rating} className={"h-3.5 w-3.5 " + (rating <= review.rating ? "fill-amber-400 text-amber-400" : "text-slate-200")} aria-hidden="true" />)}
                      </div>
                    </td>
                    <td className={TD_CLASS}>
                      <Toggle checked={review.is_active} disabled={!owner || busyId === review.id} onChange={() => void toggle(review, "isActive")} label={(review.is_active ? "Deactivate review by " : "Activate review by ") + review.reviewer_name} />
                    </td>
                    <td className={TD_CLASS}>
                      <Toggle checked={review.is_featured} disabled={!owner || busyId === review.id} onChange={() => void toggle(review, "isFeatured")} label={(review.is_featured ? "Remove homepage priority for " : "Feature homepage review by ") + review.reviewer_name} />
                    </td>
                    <td className={TD_CLASS}>
                      <div className="flex items-center justify-end gap-1">
                        <IconButton label={"Edit review by " + review.reviewer_name} disabled={!owner || busyId === review.id} onClick={() => { setError(null); setEditor({ id: review.id, form: reviewToForm(review), imageUrl: review.image_url || undefined }); }}>
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </IconButton>
                        <IconButton label={"Delete review by " + review.reviewer_name} tone="danger" disabled={!owner || busyId === review.id} onClick={() => void removeReview(review)}>
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </TableShell>

      {editor ? (
        <ReviewDrawer key={editor.id || "new"} editor={editor} saving={saving} error={error} onClose={() => setEditor(null)} onSubmit={submit} />
      ) : null}
    </section>
  );
}
