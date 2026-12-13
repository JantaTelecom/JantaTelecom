"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  BarChart3,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Info,
  Menu,
  Phone,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  Star,
  Trash2,
  Users,
  X,
  Workflow,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { AdminRealtimeSync } from "@/components/AdminRealtimeSync";
import { ContactLeadsPanel, type ContactLead } from "@/components/ContactLeadsPanel";
import { SitePageContentEditor } from "@/components/SitePageContentEditor";
import { SITE_PAGE_DEFAULTS, type JsonObject, type SitePageContentBySlug, type SitePageSlug } from "@/lib/site-page-defaults";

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
  service_options?: Array<SubserviceRecord>;
}

interface SubserviceRecord {
  id: string | number;
  option_key: string;
  name: string;
  description: string;
  price: number;
  timeline: string;
  is_active: boolean;
  display_order: number;
}

interface Banner {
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

interface ReviewRecord {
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

interface ServiceForm {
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

interface SubserviceForm {
  serviceId: string;
  optionKey: string;
  name: string;
  description: string;
  price: number;
  timeline: string;
  displayOrder: number;
  isActive: boolean;
}

interface BannerForm {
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

interface ReviewForm {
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

interface ContentRecord {
  id: string;
  content_key: string;
  value: unknown;
  is_active: boolean;
}

type Tab = "overview" | "applications" | "services" | "customers" | "banners" | "reviews" | "content" | "process" | "about" | "contact";

const tabs: Array<{ id: Tab; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "applications", label: "Applications", icon: FileText },
  { id: "services", label: "Services", icon: Settings2 },
  { id: "customers", label: "Customers", icon: Users },
  { id: "banners", label: "Hero banners", icon: ImageIcon },
  { id: "reviews", label: "Reviews", icon: Star },
  { id: "process", label: "Process", icon: Workflow },
  { id: "about", label: "About", icon: Info },
  { id: "contact", label: "Contact", icon: Phone },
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

interface HeroPreview {
  title: string;
  subtitle: string;
  eyebrow: string;
  imageUrl: string;
  altText: string;
  ctaLabel: string;
  brandLine: string;
  featureLabels: string[];
  whatsappLabel: string;
  callLabel: string;
  source: "published" | "default";
}

const DEFAULT_HERO_PREVIEW: HeroPreview = {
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
  source: "default",
};

function getCurrentHeroPreview(banners: Banner[]): HeroPreview {
  const now = Date.now();
  const currentBanner = banners.find((banner) => {
    const startsAt = banner.starts_at ? new Date(banner.starts_at).getTime() : null;
    const endsAt = banner.ends_at ? new Date(banner.ends_at).getTime() : null;
    return banner.is_active && (startsAt === null || startsAt <= now) && (endsAt === null || endsAt >= now);
  });

  if (!currentBanner) return DEFAULT_HERO_PREVIEW;

  return {
    eyebrow: currentBanner.eyebrow || DEFAULT_HERO_PREVIEW.eyebrow,
    title: currentBanner.title || DEFAULT_HERO_PREVIEW.title,
    subtitle: currentBanner.subtitle || DEFAULT_HERO_PREVIEW.subtitle,
    imageUrl: currentBanner.image_url || DEFAULT_HERO_PREVIEW.imageUrl,
    altText: currentBanner.alt_text || currentBanner.title || DEFAULT_HERO_PREVIEW.altText,
    ctaLabel: currentBanner.cta_label || DEFAULT_HERO_PREVIEW.ctaLabel,
    brandLine: currentBanner.brand_line || DEFAULT_HERO_PREVIEW.brandLine,
    featureLabels: currentBanner.feature_labels || DEFAULT_HERO_PREVIEW.featureLabels,
    whatsappLabel: currentBanner.whatsapp_label || DEFAULT_HERO_PREVIEW.whatsappLabel,
    callLabel: currentBanner.call_label || DEFAULT_HERO_PREVIEW.callLabel,
    source: "published",
  };
}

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
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [content, setContent] = useState<ContentRecord[]>([]);
  const [pageContents, setPageContents] = useState<SitePageContentBySlug>(SITE_PAGE_DEFAULTS);
  const [leads, setLeads] = useState<ContactLead[]>([]);
  const [applicationQuery, setApplicationQuery] = useState("");
  const [applicationStatus, setApplicationStatus] = useState("ALL");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [contentForm, setContentForm] = useState({ key: "home.hero", value: "{}" });

  function showSuccessToast(message: string) {
    setToastMessage(message);
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimer.current = null;
    }, 4000);
  }

  useEffect(() => () => {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setWarning(null);
    const results = await Promise.allSettled([
      requestJson<{ applications: Application[] }>("/api/admin/applications?query=" + encodeURIComponent(applicationQuery) + "&status=" + encodeURIComponent(applicationStatus)),
      requestJson<{ customers: Customer[] }>("/api/admin/customers"),
      requestJson<{ services: ServiceRecord[]; warning?: string }>("/api/admin/services"),
      requestJson<{ banners: Banner[]; warning?: string }>("/api/admin/banners"),
      requestJson<{ reviews: ReviewRecord[]; warning?: string }>("/api/admin/reviews"),
      requestJson<{ content: ContentRecord[]; warning?: string }>("/api/admin/content"),
      requestJson<{ pages: SitePageContentBySlug; warning?: string }>("/api/admin/page-content"),
      activeTab === "contact"
        ? requestJson<{ leads: ContactLead[]; warning?: string }>("/api/admin/leads")
        : Promise.resolve<{ leads: ContactLead[]; warning?: string }>({ leads: [] }),
    ]);
    const failures: string[] = [];
    const warnings: string[] = [];
    const appResult = results[0];
    const customerResult = results[1];
    const serviceResult = results[2];
    const bannerResult = results[3];
    const reviewResult = results[4];
    const contentResult = results[5];
    const pageContentResult = results[6];
    const leadsResult = results[7];
    if (appResult.status === "fulfilled") setApplications(appResult.value.applications);
    else failures.push("applications");
    if (customerResult.status === "fulfilled") setCustomers(customerResult.value.customers);
    else failures.push("customers");
    if (serviceResult.status === "fulfilled") {
      setServices(serviceResult.value.services);
      if (serviceResult.value.warning) warnings.push(serviceResult.value.warning);
    }
    else failures.push("services");
    if (bannerResult.status === "fulfilled") {
      setBanners(bannerResult.value.banners);
      if (bannerResult.value.warning) warnings.push(bannerResult.value.warning);
    }
    else failures.push("banners");
    if (reviewResult.status === "fulfilled") {
      setReviews(reviewResult.value.reviews);
      if (reviewResult.value.warning) warnings.push(reviewResult.value.warning);
    }
    else failures.push("reviews");
    if (contentResult.status === "fulfilled") {
      setContent(contentResult.value.content);
      if (contentResult.value.warning) warnings.push(contentResult.value.warning);
    }
    else failures.push("content");
    if (pageContentResult.status === "fulfilled") {
      setPageContents(pageContentResult.value.pages);
      if (pageContentResult.value.warning) warnings.push(pageContentResult.value.warning);
    }
    else failures.push("page content");
    if (leadsResult.status === "fulfilled") {
      setLeads(leadsResult.value.leads);
      if (leadsResult.value.warning) warnings.push(leadsResult.value.warning);
    }
    else failures.push("leads");
    if (failures.length > 0) setError("Some management data could not be loaded: " + failures.join(", ") + ".");
    if (warnings.length > 0) setWarning(Array.from(new Set(warnings)).join(" "));
    setLoading(false);
  }, [activeTab, applicationQuery, applicationStatus]);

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
      showSuccessToast("Application updated.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update application.");
    }
  }

  async function saveService(form: ServiceForm, id?: string) {
    try {
      await requestJson("/api/admin/services", {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "service",
          ...(id ? { id } : {}),
          slug: form.slug,
          title: form.title,
          shortTitle: form.shortTitle,
          category: form.category,
          description: form.description,
          tagline: form.tagline,
          icon: form.icon,
          displayOrder: form.displayOrder,
          isActive: form.isActive,
          isFeatured: form.isFeatured,
          showInDirectory: form.showInDirectory,
        }),
      });
      await loadData();
      showSuccessToast(id ? "Service updated." : "Service added.");
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Unable to save service.";
      setError(message);
      throw new Error(message);
    }
  }

  async function deleteService(id: string) {
    try {
      await requestJson("/api/admin/services?kind=service&id=" + encodeURIComponent(id), { method: "DELETE" });
      await loadData();
      showSuccessToast("Service deleted.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to delete service.");
    }
  }

  async function saveSubservice(form: SubserviceForm, id?: string) {
    try {
      await requestJson("/api/admin/services", {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "subservice",
          ...(id ? { id } : {}),
          serviceId: form.serviceId,
          optionKey: form.optionKey,
          name: form.name,
          description: form.description,
          price: form.price,
          timeline: form.timeline,
          displayOrder: form.displayOrder,
          isActive: form.isActive,
        }),
      });
      await loadData();
      showSuccessToast(id ? "Subservice updated." : "Subservice added.");
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Unable to save subservice.";
      setError(message);
      throw new Error(message);
    }
  }

  async function deleteSubservice(id: string) {
    try {
      await requestJson("/api/admin/services?kind=subservice&id=" + encodeURIComponent(id), { method: "DELETE" });
      await loadData();
      showSuccessToast("Subservice deleted.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to delete subservice.");
    }
  }

  async function saveBanner(form: BannerForm, file: File | null, id?: string) {
    try {
      const formData = new FormData();
      if (id) formData.set("id", id);
      formData.set("eyebrow", form.eyebrow);
      formData.set("title", form.title);
      formData.set("subtitle", form.subtitle);
      formData.set("brandLine", form.brandLine);
      formData.set("featureLabels", form.featureLabels);
      formData.set("whatsappLabel", form.whatsappLabel);
      formData.set("callLabel", form.callLabel);
      formData.set("ctaLabel", form.ctaLabel);
      formData.set("ctaHref", form.ctaHref);
      formData.set("altText", form.altText);
      formData.set("displayOrder", String(form.displayOrder));
      formData.set("isActive", String(form.isActive));
      if (file) formData.set("file", file);
      await requestJson("/api/admin/banners", { method: id ? "PATCH" : "POST", body: formData });
      await loadData();
      showSuccessToast(id ? "Hero banner updated." : "Hero banner added.");
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Unable to save banner.";
      setError(message);
      throw new Error(message);
    }
  }

  async function toggleBanner(banner: Banner) {
    try {
      await requestJson("/api/admin/banners", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: banner.id, isActive: !banner.is_active }),
      });
      await loadData();
      showSuccessToast("Hero banner visibility updated.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update banner.");
    }
  }

  async function deleteBanner(id: string) {
    try {
      await requestJson("/api/admin/banners?id=" + encodeURIComponent(id), { method: "DELETE" });
      await loadData();
      showSuccessToast("Hero banner deleted.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to delete banner.");
    }
  }

  async function saveReview(form: ReviewForm, file: File | null, id?: string) {
    try {
      const formData = new FormData();
      if (id) formData.set("id", id);
      formData.set("reviewerName", form.reviewerName);
      formData.set("reviewerArea", form.reviewerArea);
      formData.set("serviceLabel", form.serviceLabel);
      formData.set("initials", form.initials);
      formData.set("reviewText", form.reviewText);
      formData.set("rating", String(form.rating));
      formData.set("displayOrder", String(form.displayOrder));
      formData.set("isActive", String(form.isActive));
      formData.set("isFeatured", String(form.isFeatured));
      if (file) formData.set("file", file);
      await requestJson("/api/admin/reviews", { method: id ? "PATCH" : "POST", body: formData });
      await loadData();
      showSuccessToast(id ? "Review updated." : "Review added.");
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Unable to save review.";
      setError(message);
      throw new Error(message);
    }
  }

  async function toggleReview(review: ReviewRecord, field: "isActive" | "isFeatured") {
    try {
      await requestJson("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: review.id,
          isActive: field === "isActive" ? !review.is_active : review.is_active,
          isFeatured: field === "isFeatured" ? !review.is_featured : review.is_featured,
          displayOrder: review.display_order,
        }),
      });
      await loadData();
      showSuccessToast("Review settings updated.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update review.");
    }
  }

  async function deleteReview(id: string) {
    try {
      await requestJson("/api/admin/reviews?id=" + encodeURIComponent(id), { method: "DELETE" });
      await loadData();
      showSuccessToast("Review deleted.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to delete review.");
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
      showSuccessToast("Website content saved.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Content must contain valid JSON.");
    }
  }

  async function savePageContent(
    slug: SitePageSlug,
    value: JsonObject
  ): Promise<SitePageContentBySlug[SitePageSlug]> {
    try {
      const result = await requestJson<{ content: SitePageContentBySlug[SitePageSlug] }>("/api/admin/page-content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, content: value }),
      });
      setPageContents((current) => ({ ...current, [slug]: result.content }));
      showSuccessToast(slug.charAt(0).toUpperCase() + slug.slice(1) + " page content saved.");
      return result.content;
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Unable to save page content.";
      setError(message);
      throw new Error(message);
    }
  }

  async function updateLead(id: string, updates: Partial<ContactLead>) {
    try {
      await requestJson("/api/admin/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          ...(updates.customer_name !== undefined ? { customerName: updates.customer_name } : {}),
          ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
          ...(updates.email !== undefined ? { email: updates.email || "" } : {}),
          ...(updates.service_interest !== undefined ? { serviceInterest: updates.service_interest } : {}),
          ...(updates.message !== undefined ? { message: updates.message } : {}),
          ...(updates.status !== undefined ? { status: updates.status } : {}),
        }),
      });
      await loadData();
      showSuccessToast("Lead updated.");
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Unable to update lead.";
      setError(message);
      throw new Error(message);
    }
  }

  async function deleteLead(id: string) {
    try {
      await requestJson("/api/admin/leads?id=" + encodeURIComponent(id), { method: "DELETE" });
      await loadData();
      showSuccessToast("Lead deleted.");
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Unable to delete lead.";
      setError(message);
      throw new Error(message);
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
            {activeTab === "services" && <ServicesPanel services={services} owner={owner} onSave={saveService} onDelete={deleteService} onSaveSubservice={saveSubservice} onDeleteSubservice={deleteSubservice} />}
            {activeTab === "customers" && <CustomersPanel customers={customers} />}
            {activeTab === "banners" && <BannersPanel banners={banners} owner={owner} onSave={saveBanner} onToggle={toggleBanner} onDelete={deleteBanner} />}
            {activeTab === "reviews" && <ReviewsPanel reviews={reviews} owner={owner} onSave={saveReview} onToggle={toggleReview} onDelete={deleteReview} />}
            {activeTab === "process" && <SitePageContentEditor slug="process" content={pageContents.process} owner={owner} onSaved={savePageContent} onImageUploaded={() => showSuccessToast("Image uploaded. Save the page to publish it.")} />}
            {activeTab === "about" && <SitePageContentEditor slug="about" content={pageContents.about} owner={owner} onSaved={savePageContent} onImageUploaded={() => showSuccessToast("Image uploaded. Save the page to publish it.")} />}
            {activeTab === "contact" && (
              <div className="space-y-12">
                <SitePageContentEditor slug="contact" content={pageContents.contact} owner={owner} onSaved={savePageContent} onImageUploaded={() => showSuccessToast("Image uploaded. Save the page to publish it.")} />
                <div className="border-t border-[var(--jt-line)] pt-10">
                  <ContactLeadsPanel leads={leads} onUpdate={updateLead} onDelete={deleteLead} />
                </div>
              </div>
            )}
            {activeTab === "content" && <ContentPanel content={content} owner={owner} form={contentForm} setForm={setContentForm} onSave={saveContent} />}
          </div>
        </main>
      </div>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="fixed bottom-4 left-4 right-4 z-50 flex items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-[var(--jt-green-dark)] shadow-xl sm:left-auto sm:right-6 sm:w-96"
        >
          <span className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            {toastMessage}
          </span>
          <button type="button" onClick={() => setToastMessage(null)} aria-label="Dismiss confirmation" className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-emerald-50">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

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

function emptyServiceForm(): ServiceForm {
  return { slug: "", title: "", shortTitle: "", category: "Citizen Welfare", description: "", tagline: "", icon: "document", displayOrder: 0, isActive: true, isFeatured: false, showInDirectory: true };
}

function serviceToForm(service: ServiceRecord): ServiceForm {
  return { slug: service.slug || service.moduleSlug || "", title: service.title || service.moduleTitle || "", shortTitle: service.short_title || service.title || "", category: service.category || "Citizen Welfare", description: service.description || "", tagline: service.tagline || "", icon: service.icon || "document", displayOrder: service.display_order || 0, isActive: service.isActive ?? service.is_active ?? true, isFeatured: service.isFeatured ?? service.is_featured ?? false, showInDirectory: service.showInDirectory ?? service.show_in_directory ?? true };
}

function emptySubserviceForm(serviceId: string): SubserviceForm {
  return { serviceId, optionKey: "", name: "", description: "", price: 0, timeline: "As advised", displayOrder: 0, isActive: true };
}

function subserviceToForm(serviceId: string, option: SubserviceRecord): SubserviceForm {
  return { serviceId, optionKey: option.option_key, name: option.name, description: option.description || "", price: Number(option.price) || 0, timeline: option.timeline || "As advised", displayOrder: option.display_order || 0, isActive: option.is_active };
}

function ServicesPanel({ services, owner, onSave, onDelete, onSaveSubservice, onDeleteSubservice }: { services: ServiceRecord[]; owner: boolean; onSave: (form: ServiceForm, id?: string) => Promise<void>; onDelete: (id: string) => Promise<void>; onSaveSubservice: (form: SubserviceForm, id?: string) => Promise<void>; onDeleteSubservice: (id: string) => Promise<void> }) {
  const [serviceEditor, setServiceEditor] = useState<{ id?: string; form: ServiceForm } | null>(null);
  const [subserviceEditor, setSubserviceEditor] = useState<{ id?: string; form: SubserviceForm } | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const updateServiceField = <K extends keyof ServiceForm>(key: K, value: ServiceForm[K]) => setServiceEditor((current) => current ? { ...current, form: { ...current.form, [key]: value } } : current);
  const updateSubserviceField = <K extends keyof SubserviceForm>(key: K, value: SubserviceForm[K]) => setSubserviceEditor((current) => current ? { ...current, form: { ...current.form, [key]: value } } : current);

  async function submitService(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!serviceEditor?.form.slug || !serviceEditor.form.title) return;
    setSaving(true);
    try { await onSave(serviceEditor.form, serviceEditor.id); setServiceEditor(null); setFormError(null); }
    catch (caught) { setFormError(caught instanceof Error ? caught.message : "Unable to save service."); }
    finally { setSaving(false); }
  }

  async function submitSubservice(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!subserviceEditor?.form.optionKey || !subserviceEditor.form.name) return;
    setSaving(true);
    try { await onSaveSubservice(subserviceEditor.form, subserviceEditor.id); setSubserviceEditor(null); setFormError(null); }
    catch (caught) { setFormError(caught instanceof Error ? caught.message : "Unable to save subservice."); }
    finally { setSaving(false); }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold text-[var(--jt-green)]">Services management</p>
          <h2 className="mt-1 text-2xl font-black">Catalog and availability</h2>
          <p className="mt-1 text-sm text-[var(--jt-muted)]">Manage live services, subservices and where each item appears on the website.</p>
        </div>
        {owner && <button type="button" onClick={() => { setFormError(null); setServiceEditor({ form: emptyServiceForm() }); }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--jt-green)] px-5 text-sm font-bold text-white"><Plus className="h-4 w-4" /> Add service</button>}
      </div>
      {formError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">{formError}</p>}

      {serviceEditor && (
        <form onSubmit={(event) => void submitService(event)} className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div><p className="text-sm font-bold text-[var(--jt-green)]">{serviceEditor.id ? "Edit service" : "New service"}</p><h3 className="mt-1 text-xl font-black">Service details</h3></div>
            <button type="button" onClick={() => setServiceEditor(null)} aria-label="Close service editor" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white"><X className="h-5 w-5" /></button>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">URL slug<input required value={serviceEditor.form.slug} onChange={(event) => updateServiceField("slug", event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" /></label>
            <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Service title<input required value={serviceEditor.form.title} onChange={(event) => updateServiceField("title", event.target.value)} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" /></label>
            <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Short title<input value={serviceEditor.form.shortTitle} onChange={(event) => updateServiceField("shortTitle", event.target.value)} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" /></label>
            <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Category<input value={serviceEditor.form.category} onChange={(event) => updateServiceField("category", event.target.value)} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" /></label>
            <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Tagline<input value={serviceEditor.form.tagline} onChange={(event) => updateServiceField("tagline", event.target.value)} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" /></label>
            <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Display order<input type="number" min="0" step="1" value={serviceEditor.form.displayOrder} onChange={(event) => updateServiceField("displayOrder", Number(event.target.value))} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" /></label>
            <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)] md:col-span-2">Description<textarea value={serviceEditor.form.description} onChange={(event) => updateServiceField("description", event.target.value)} rows={3} className="w-full rounded-xl border border-[var(--jt-line)] bg-white p-3 text-sm font-normal text-[var(--jt-ink)]" /></label>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-[var(--jt-green-dark)]">
            <label className="inline-flex min-h-11 items-center gap-2"><input type="checkbox" checked={serviceEditor.form.isActive} onChange={(event) => updateServiceField("isActive", event.target.checked)} /> Active</label>
            <label className="inline-flex min-h-11 items-center gap-2"><input type="checkbox" checked={serviceEditor.form.isFeatured} onChange={(event) => updateServiceField("isFeatured", event.target.checked)} /> Featured on homepage</label>
            <label className="inline-flex min-h-11 items-center gap-2"><input type="checkbox" checked={serviceEditor.form.showInDirectory} onChange={(event) => updateServiceField("showInDirectory", event.target.checked)} /> Show in services directory</label>
          </div>
          <button disabled={saving || !owner} className="mt-4 min-h-11 rounded-full bg-[var(--jt-green)] px-5 text-sm font-bold text-white disabled:opacity-50">{saving ? "Saving…" : "Save service"}</button>
        </form>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        {services.map((service) => {
          const serviceId = String(service.id);
          const form = serviceToForm(service);
          const options = service.service_options || [];
          const price = service.price ?? options.find((option) => option.is_active)?.price ?? 0;
          const update = (changes: Partial<ServiceForm>) => {
            void onSave({ ...form, ...changes }, serviceId).catch(() => undefined);
          };
          return (
            <article key={serviceId} className="rounded-3xl border border-[var(--jt-line)] bg-white p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--jt-green)]">{form.category}</p><h3 className="mt-2 text-lg font-black">{form.title || form.slug || "Service"}</h3><p className="mt-1 text-xs text-[var(--jt-muted)]">/{form.slug}</p></div>
                {owner && <div className="flex shrink-0 gap-1"><button type="button" onClick={() => { setFormError(null); setServiceEditor({ id: serviceId, form }); }} className="grid h-11 w-11 place-items-center rounded-full text-[var(--jt-green)] hover:bg-[var(--jt-mint)]" aria-label={"Edit " + form.title}><Pencil className="h-4 w-4" /></button><button type="button" onClick={() => { if (window.confirm("Delete " + form.title + "?")) void onDelete(serviceId); }} className="grid h-11 w-11 place-items-center rounded-full text-rose-600 hover:bg-rose-50" aria-label={"Delete " + form.title}><Trash2 className="h-4 w-4" /></button></div>}
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-[10px] font-black uppercase tracking-wide">
                <button type="button" disabled={!owner} onClick={() => update({ isActive: !form.isActive })} className={"min-h-10 rounded-full px-3 " + (form.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500")}>{form.isActive ? "Active" : "Inactive"}</button>
                <button type="button" disabled={!owner} onClick={() => update({ isFeatured: !form.isFeatured })} className={"min-h-10 rounded-full px-3 " + (form.isFeatured ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-500")}>{form.isFeatured ? "Homepage featured" : "Not featured"}</button>
                <button type="button" disabled={!owner} onClick={() => update({ showInDirectory: !form.showInDirectory })} className={"min-h-10 rounded-full px-3 " + (form.showInDirectory ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-500")}>{form.showInDirectory ? "Directory visible" : "Hidden from directory"}</button>
              </div>
              <p className="mt-4 line-clamp-2 text-sm leading-6 text-[var(--jt-muted)]">{form.description || "Managed documentation service."}</p>
              <div className="mt-4 border-t border-[var(--jt-line)] pt-4 text-sm font-black text-[var(--jt-green-dark)]">From ₹{Number(price).toLocaleString("en-IN")}</div>
              <div className="mt-5 border-t border-[var(--jt-line)] pt-4">
                <div className="flex items-center justify-between"><p className="text-xs font-black uppercase tracking-[0.12em] text-[var(--jt-green)]">Subservices ({options.length})</p>{owner && <button type="button" onClick={() => { setFormError(null); setSubserviceEditor({ form: emptySubserviceForm(serviceId) }); }} className="inline-flex min-h-10 items-center gap-1 rounded-full px-3 text-xs font-bold text-[var(--jt-green)] hover:bg-[var(--jt-mint)]"><Plus className="h-3.5 w-3.5" /> Add subservice</button>}</div>
                <div className="mt-3 space-y-2">
                  {options.map((option) => (
                    <div key={String(option.id)} className="flex items-center justify-between gap-3 rounded-xl bg-[var(--jt-surface)] px-3 py-2">
                      <div className="min-w-0"><p className="truncate text-sm font-bold">{option.name}</p><p className="text-[11px] text-[var(--jt-muted)]">{option.option_key} · ₹{Number(option.price).toLocaleString("en-IN")} · {option.is_active ? "Active" : "Inactive"}</p></div>
                      {owner && <div className="flex shrink-0 items-center gap-1"><button type="button" onClick={() => void onSaveSubservice({ ...subserviceToForm(serviceId, option), isActive: !option.is_active }, String(option.id)).catch(() => undefined)} className="min-h-10 rounded-full px-2 text-[10px] font-black text-[var(--jt-green-dark)] hover:bg-[var(--jt-mint)]" aria-label={(option.is_active ? "Deactivate " : "Activate ") + option.name}>{option.is_active ? "Active" : "Inactive"}</button><button type="button" onClick={() => { setFormError(null); setSubserviceEditor({ id: String(option.id), form: subserviceToForm(serviceId, option) }); }} className="grid h-10 w-10 place-items-center rounded-full text-[var(--jt-green)] hover:bg-[var(--jt-mint)]" aria-label={"Edit " + option.name}><Pencil className="h-3.5 w-3.5" /></button><button type="button" onClick={() => { if (window.confirm("Delete " + option.name + "?")) void onDeleteSubservice(String(option.id)); }} className="grid h-10 w-10 place-items-center rounded-full text-rose-600 hover:bg-rose-50" aria-label={"Delete " + option.name}><Trash2 className="h-3.5 w-3.5" /></button></div>}
                    </div>
                  ))}
                  {options.length === 0 && <p className="text-xs text-[var(--jt-muted)]">No subservices added yet.</p>}
                </div>
              </div>
            </article>
          );
        })}
        {services.length === 0 && <div className="rounded-3xl border border-dashed border-[var(--jt-line)] bg-white xl:col-span-2"><Empty text="No services available." /></div>}
      </div>

      {subserviceEditor && (
        <form onSubmit={(event) => void submitSubservice(event)} className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-5 sm:p-6">
          <div className="flex items-center justify-between"><div><p className="text-sm font-bold text-[var(--jt-green)]">{subserviceEditor.id ? "Edit subservice" : "New subservice"}</p><h3 className="mt-1 text-xl font-black">Subservice details</h3></div><button type="button" onClick={() => setSubserviceEditor(null)} aria-label="Close subservice editor" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white"><X className="h-5 w-5" /></button></div>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Service<select disabled={Boolean(subserviceEditor.id)} value={subserviceEditor.form.serviceId} onChange={(event) => updateSubserviceField("serviceId", event.target.value)} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]">{services.map((service) => <option key={String(service.id)} value={String(service.id)}>{service.title || service.slug || service.moduleSlug}</option>)}</select></label>
            <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Option key<input required value={subserviceEditor.form.optionKey} onChange={(event) => updateSubserviceField("optionKey", event.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_"))} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" /></label>
            <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Name<input required value={subserviceEditor.form.name} onChange={(event) => updateSubserviceField("name", event.target.value)} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" /></label>
            <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Timeline<input value={subserviceEditor.form.timeline} onChange={(event) => updateSubserviceField("timeline", event.target.value)} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" /></label>
            <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Price<input type="number" min="0" step="0.01" value={subserviceEditor.form.price} onChange={(event) => updateSubserviceField("price", Number(event.target.value))} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" /></label>
            <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Display order<input type="number" min="0" step="1" value={subserviceEditor.form.displayOrder} onChange={(event) => updateSubserviceField("displayOrder", Number(event.target.value))} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" /></label>
            <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)] md:col-span-2">Description<textarea value={subserviceEditor.form.description} onChange={(event) => updateSubserviceField("description", event.target.value)} rows={3} className="w-full rounded-xl border border-[var(--jt-line)] bg-white p-3 text-sm font-normal text-[var(--jt-ink)]" /></label>
          </div>
          <label className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--jt-green-dark)]"><input type="checkbox" checked={subserviceEditor.form.isActive} onChange={(event) => updateSubserviceField("isActive", event.target.checked)} /> Active</label>
          <button disabled={saving || !owner} className="mt-3 block min-h-11 rounded-full bg-[var(--jt-green)] px-5 text-sm font-bold text-white disabled:opacity-50">{saving ? "Saving…" : "Save subservice"}</button>
        </form>
      )}
    </section>
  );
}

function CustomersPanel({ customers }: { customers: Customer[] }) {
  return <section className="space-y-5"><div><p className="text-sm font-bold text-[var(--jt-green)]">Customer directory</p><h2 className="mt-1 text-2xl font-black">Registered applicants</h2></div><div className="overflow-hidden rounded-3xl border border-[var(--jt-line)] bg-white">{customers.map((customer) => <div key={customer.id} className="flex flex-col gap-2 border-b border-[var(--jt-line)] px-5 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-black">{customer.fullName}</p><p className="mt-1 text-sm text-[var(--jt-muted)]">{customer.mobile} · {customer.email}</p></div><p className="text-xs font-bold text-[var(--jt-muted)]">{formatDate(customer.createdAt)}</p></div>)}{customers.length === 0 && <Empty text="No customers yet." />}</div></section>;
}

function emptyBannerForm(displayOrder = 0): BannerForm {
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

function BannerEditor({
  initialForm,
  initialImageUrl,
  requiredImage,
  saving,
  error,
  onCancel,
  onSubmit,
}: {
  initialForm: BannerForm;
  initialImageUrl?: string;
  requiredImage: boolean;
  saving: boolean;
  error: string | null;
  onCancel: () => void;
  onSubmit: (form: BannerForm, file: File | null) => Promise<void>;
}) {
  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const update = <K extends keyof BannerForm>(key: K, value: BannerForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requiredImage && !file) {
      setFileError("Choose an image before publishing this banner.");
      return;
    }
    await onSubmit(form, file);
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-[var(--jt-green)]">{requiredImage ? "New hero banner" : "Edit hero banner"}</p>
          <h3 className="mt-1 text-xl font-black">Banner content and image</h3>
        </div>
        <button type="button" onClick={onCancel} aria-label="Close banner editor" className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-white">
          <X className="h-5 w-5" />
        </button>
      </div>
      {(error || fileError) && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">{error || fileError}</p>}
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Eyebrow
          <input value={form.eyebrow} onChange={(event) => update("eyebrow", event.target.value)} maxLength={120} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" />
        </label>
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Brand line
          <input value={form.brandLine} onChange={(event) => update("brandLine", event.target.value)} maxLength={160} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" />
        </label>
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)] md:col-span-2">Heading
          <textarea required value={form.title} onChange={(event) => update("title", event.target.value)} maxLength={240} rows={2} className="w-full rounded-xl border border-[var(--jt-line)] bg-white p-3 text-sm font-normal text-[var(--jt-ink)]" />
          <span className="block font-normal">Use a new line to split the heading across lines.</span>
        </label>
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)] md:col-span-2">Description
          <textarea value={form.subtitle} onChange={(event) => update("subtitle", event.target.value)} maxLength={1000} rows={3} className="w-full rounded-xl border border-[var(--jt-line)] bg-white p-3 text-sm font-normal text-[var(--jt-ink)]" />
        </label>
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">CTA text
          <input required value={form.ctaLabel} onChange={(event) => update("ctaLabel", event.target.value)} maxLength={80} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" />
        </label>
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">CTA link
          <input required value={form.ctaHref} onChange={(event) => update("ctaHref", event.target.value)} maxLength={500} placeholder="/services or https://example.com" className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" />
        </label>
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">WhatsApp button text
          <input value={form.whatsappLabel} onChange={(event) => update("whatsappLabel", event.target.value)} maxLength={80} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" />
        </label>
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Call button text
          <input value={form.callLabel} onChange={(event) => update("callLabel", event.target.value)} maxLength={80} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" />
        </label>
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)] md:col-span-2">Feature labels (one per line)
          <textarea value={form.featureLabels} onChange={(event) => update("featureLabels", event.target.value)} maxLength={500} rows={3} className="w-full rounded-xl border border-[var(--jt-line)] bg-white p-3 text-sm font-normal text-[var(--jt-ink)]" />
        </label>
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)] md:col-span-2">Image description (alt text)
          <input value={form.altText} onChange={(event) => update("altText", event.target.value)} maxLength={240} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" />
        </label>
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Display order
          <input type="number" min="0" step="1" value={form.displayOrder} onChange={(event) => update("displayOrder", Number(event.target.value))} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" />
        </label>
        <label className="flex min-h-11 items-center gap-2 self-end text-sm font-semibold text-[var(--jt-green-dark)]">
          <input type="checkbox" checked={form.isActive} onChange={(event) => update("isActive", event.target.checked)} /> Live on website
        </label>
      </div>
      <label className="mt-4 block text-sm font-bold text-[var(--jt-green-dark)]">
        Banner image {requiredImage ? "(required)" : "(optional replacement)"}
        <span className="mt-2 flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-muted)]">
          <ImageIcon className="h-4 w-4 shrink-0 text-[var(--jt-green)]" />
          <span className="truncate">{file?.name || (initialImageUrl ? "Keep current image or choose a replacement" : "Choose an image from your device")}</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
            const selected = event.target.files?.[0] || null;
            if (selected && selected.size > 5 * 1024 * 1024) {
              setFileError("Banner image must be 5MB or smaller.");
              setFile(null);
            } else {
              setFileError(null);
              setFile(selected);
            }
          }} className="sr-only" disabled={saving} />
        </span>
        <span className="mt-1 block text-xs font-normal text-[var(--jt-muted)]">JPG, PNG or WebP up to 5MB. Images are stored in ImageKit.</span>
      </label>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--jt-green)] px-5 text-sm font-bold text-white disabled:opacity-50">
          {saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
          {saving ? "Saving…" : requiredImage ? "Publish banner" : "Save banner"}
        </button>
        <button type="button" disabled={saving} onClick={onCancel} className="min-h-11 rounded-full border border-[var(--jt-line)] bg-white px-5 text-sm font-bold text-[var(--jt-green-dark)]">Cancel</button>
      </div>
    </form>
  );
}

function BannersPanel({
  banners,
  owner,
  onSave,
  onToggle,
  onDelete,
}: {
  banners: Banner[];
  owner: boolean;
  onSave: (form: BannerForm, file: File | null, id?: string) => Promise<void>;
  onToggle: (banner: Banner) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [editor, setEditor] = useState<{ id?: string; form: BannerForm; imageUrl?: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const preview = getCurrentHeroPreview(banners);
  const nextOrder = banners.reduce((max, banner) => Math.max(max, banner.display_order), -1) + 1;

  async function submit(form: BannerForm, file: File | null) {
    setSaving(true);
    setFormError(null);
    try {
      await onSave(form, file, editor?.id);
      setEditor(null);
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Unable to save banner.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <article className="overflow-hidden rounded-3xl border border-[var(--jt-line)] bg-white">
        <div className="flex flex-col gap-3 border-b border-[var(--jt-line)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div><p className="text-sm font-bold text-[var(--jt-green)]">Currently used on the website</p><h2 className="mt-1 text-2xl font-black">Live hero preview</h2></div>
          <span className="w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-800">{preview.source === "published" ? "Published banner" : "Default hero"}</span>
        </div>
        <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
          <div className="relative min-h-[230px] overflow-hidden bg-[var(--jt-green-dark)] sm:min-h-[300px]">
            <Image src={preview.imageUrl} alt={preview.altText} fill sizes="(max-width: 1024px) 100vw, 55vw" unoptimized className="object-cover object-[78%_center]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--jt-green-dark)]/75 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[var(--jt-green-dark)]">Image visitors see</span>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-[var(--jt-green)]">Hero text currently shown</p>
            <p className="mt-5 text-sm font-bold text-[var(--jt-green)]">{preview.eyebrow}</p>
            <h3 className="mt-2 text-3xl font-black leading-[1.02] tracking-[-0.03em] text-[var(--jt-ink)]">{preview.title.split("\n").map((line, index) => <span key={line + index} className="block">{line}</span>)}</h3>
            <p className="mt-4 text-sm leading-6 text-[var(--jt-muted)]">{preview.subtitle}</p>
            <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-[var(--jt-mint)] px-4 py-3"><span className="text-xs font-bold text-[var(--jt-green-dark)]">Primary button</span><span className="text-sm font-black text-[var(--jt-green-dark)]">{preview.ctaLabel}</span></div>
          </div>
        </div>
      </article>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-sm font-bold text-[var(--jt-green)]">Hero banner management</p><h2 className="mt-1 text-2xl font-black">Campaign banners</h2><p className="mt-1 text-sm text-[var(--jt-muted)]">Published banners rotate on the homepage every three seconds.</p></div>
        {owner && <button type="button" onClick={() => { setFormError(null); setEditor({ form: emptyBannerForm(nextOrder) }); }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--jt-green)] px-5 text-sm font-bold text-white"><Plus className="h-4 w-4" /> Add banner</button>}
      </div>
      {editor && <BannerEditor key={editor.id || "new"} initialForm={editor.form} initialImageUrl={editor.imageUrl} requiredImage={!editor.id} saving={saving} error={formError} onCancel={() => setEditor(null)} onSubmit={submit} />}
      <div className="grid gap-4 xl:grid-cols-2">
        {banners.map((banner) => (
          <article key={banner.id} className="overflow-hidden rounded-3xl border border-[var(--jt-line)] bg-white">
            <div className="relative h-44">
              <Image src={banner.image_url} alt={banner.alt_text || banner.title} fill sizes="(max-width: 1280px) 100vw, 50vw" unoptimized className="object-cover" />
              <span className={"absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-black " + (banner.is_active ? "bg-emerald-100 text-emerald-900" : "bg-slate-100 text-slate-600")}>{banner.is_active ? "Live" : "Hidden"}</span>
              <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-700">Order {banner.display_order}</span>
            </div>
            <div className="p-4 sm:p-5">
              <h3 className="text-lg font-black">{banner.title}</h3>
              <p className="mt-1 line-clamp-2 text-sm leading-6 text-[var(--jt-muted)]">{banner.subtitle || "No supporting line added."}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" disabled={!owner} onClick={() => { setFormError(null); setEditor({ id: banner.id, form: bannerToForm(banner), imageUrl: banner.image_url }); }} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--jt-line)] px-4 text-xs font-bold text-[var(--jt-green-dark)] disabled:opacity-50"><Pencil className="h-3.5 w-3.5" /> Edit</button>
                <button type="button" disabled={!owner} onClick={() => void onToggle(banner)} className="min-h-10 rounded-full border border-[var(--jt-line)] px-4 text-xs font-bold text-[var(--jt-green-dark)] disabled:opacity-50">{banner.is_active ? "Hide" : "Make live"}</button>
                <button type="button" disabled={!owner} onClick={() => { if (window.confirm("Delete this hero banner?")) void onDelete(banner.id); }} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-rose-200 px-4 text-xs font-bold text-rose-700 disabled:opacity-50"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
              </div>
            </div>
          </article>
        ))}
        {banners.length === 0 && <div className="rounded-3xl border border-dashed border-[var(--jt-line)] bg-white xl:col-span-2"><Empty text="No custom banners yet. The default hero is currently live." /></div>}
      </div>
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

function ReviewsPanel({
  reviews,
  owner,
  onSave,
  onToggle,
  onDelete,
}: {
  reviews: ReviewRecord[];
  owner: boolean;
  onSave: (form: ReviewForm, file: File | null, id?: string) => Promise<void>;
  onToggle: (review: ReviewRecord, field: "isActive" | "isFeatured") => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [editor, setEditor] = useState<{ id?: string; form: ReviewForm; imageUrl?: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function submit(form: ReviewForm, file: File | null) {
    setSaving(true);
    setFormError(null);
    try {
      await onSave(form, file, editor?.id);
      setEditor(null);
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Unable to save review.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-sm font-bold text-[var(--jt-green)]">Customer feedback</p><h2 className="mt-1 text-2xl font-black">Reviews management</h2><p className="mt-1 text-sm text-[var(--jt-muted)]">Only active reviews marked Featured are shown in the homepage review carousel.</p></div>
        {owner && <button type="button" onClick={() => { setFormError(null); setEditor({ form: emptyReviewForm() }); }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--jt-green)] px-5 text-sm font-bold text-white"><Plus className="h-4 w-4" /> Add review</button>}
      </div>
      {editor && <ReviewEditor key={editor.id || "new"} initialForm={editor.form} initialImageUrl={editor.imageUrl} saving={saving} error={formError} onCancel={() => setEditor(null)} onSubmit={submit} />}
      <div className="grid gap-4 xl:grid-cols-2">
        {reviews.map((review) => (
          <article key={review.id} className="rounded-3xl border border-[var(--jt-line)] bg-white p-5">
            <div className="flex items-start gap-3">
              <div className="relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--jt-mint)] text-sm font-black text-[var(--jt-green-dark)]">
                {review.image_url ? <Image src={review.image_url} alt="" fill sizes="48px" unoptimized className="object-cover" /> : (review.initials || review.reviewer_name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><h3 className="font-black">{review.reviewer_name}</h3><span className={"rounded-full px-2 py-1 text-[10px] font-black " + (review.is_active ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600")}>{review.is_active ? "Active" : "Inactive"}</span><span className={"rounded-full px-2 py-1 text-[10px] font-black " + (review.is_featured ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600")}>{review.is_featured ? "Featured" : "Not featured"}</span></div>
                <p className="mt-1 text-xs text-[var(--jt-muted)]">{[review.reviewer_area, review.service_label].filter(Boolean).join(" · ") || "No area or service specified"}</p>
                <div className="mt-2 flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>{[1, 2, 3, 4, 5].map((rating) => <Star key={rating} className={"h-4 w-4 " + (rating <= review.rating ? "fill-amber-400 text-amber-400" : "text-slate-200")} />)}</div>
              </div>
            </div>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[var(--jt-ink)]">{review.review_text}</p>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--jt-line)] pt-4">
              <button type="button" disabled={!owner} onClick={() => { setFormError(null); setEditor({ id: review.id, form: reviewToForm(review), imageUrl: review.image_url || undefined }); }} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--jt-line)] px-4 text-xs font-bold text-[var(--jt-green-dark)] disabled:opacity-50"><Pencil className="h-3.5 w-3.5" /> Edit</button>
              <button type="button" disabled={!owner} onClick={() => void onToggle(review, "isActive")} className="min-h-10 rounded-full border border-[var(--jt-line)] px-4 text-xs font-bold text-[var(--jt-green-dark)] disabled:opacity-50">{review.is_active ? "Deactivate" : "Activate"}</button>
              <button type="button" disabled={!owner} onClick={() => void onToggle(review, "isFeatured")} className="min-h-10 rounded-full border border-[var(--jt-line)] px-4 text-xs font-bold text-[var(--jt-green-dark)] disabled:opacity-50">{review.is_featured ? "Remove featured" : "Feature on homepage"}</button>
              <button type="button" disabled={!owner} onClick={() => { if (window.confirm("Delete this customer review?")) void onDelete(review.id); }} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-rose-200 px-4 text-xs font-bold text-rose-700 disabled:opacity-50"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
            </div>
          </article>
        ))}
        {reviews.length === 0 && <div className="rounded-3xl border border-dashed border-[var(--jt-line)] bg-white xl:col-span-2"><Empty text="No customer reviews in the CMS yet." /></div>}
      </div>
    </section>
  );
}

function ReviewEditor({
  initialForm,
  initialImageUrl,
  saving,
  error,
  onCancel,
  onSubmit,
}: {
  initialForm: ReviewForm;
  initialImageUrl?: string;
  saving: boolean;
  error: string | null;
  onCancel: () => void;
  onSubmit: (form: ReviewForm, file: File | null) => Promise<void>;
}) {
  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const update = <K extends keyof ReviewForm>(key: K, value: ReviewForm[K]) => setForm((current) => ({ ...current, [key]: value }));

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit(form, file);
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-bold text-[var(--jt-green)]">{initialImageUrl || initialForm.reviewerName ? "Edit customer review" : "New customer review"}</p><h3 className="mt-1 text-xl font-black">Review details</h3></div><button type="button" onClick={onCancel} aria-label="Close review editor" className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-white"><X className="h-5 w-5" /></button></div>
      {(error || fileError) && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">{error || fileError}</p>}
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Reviewer name
          <input required value={form.reviewerName} onChange={(event) => update("reviewerName", event.target.value)} maxLength={120} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" />
        </label>
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Area / location
          <input value={form.reviewerArea} onChange={(event) => update("reviewerArea", event.target.value)} maxLength={160} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" />
        </label>
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Service
          <input value={form.serviceLabel} onChange={(event) => update("serviceLabel", event.target.value)} maxLength={160} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" />
        </label>
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Initials (optional)
          <input value={form.initials} onChange={(event) => update("initials", event.target.value)} maxLength={8} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" />
        </label>
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Rating
          <select value={form.rating} onChange={(event) => update("rating", Number(event.target.value))} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]">{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} {rating === 1 ? "star" : "stars"}</option>)}</select>
        </label>
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)]">Display order
          <input type="number" min="0" step="1" value={form.displayOrder} onChange={(event) => update("displayOrder", Number(event.target.value))} className="h-11 w-full rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-ink)]" />
        </label>
        <label className="space-y-1 text-xs font-bold text-[var(--jt-muted)] md:col-span-2">Review text
          <textarea required value={form.reviewText} onChange={(event) => update("reviewText", event.target.value)} maxLength={4000} rows={5} className="w-full rounded-xl border border-[var(--jt-line)] bg-white p-3 text-sm font-normal text-[var(--jt-ink)]" />
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-[var(--jt-green-dark)]">
        <label className="inline-flex min-h-11 items-center gap-2"><input type="checkbox" checked={form.isActive} onChange={(event) => update("isActive", event.target.checked)} /> Active</label>
        <label className="inline-flex min-h-11 items-center gap-2"><input type="checkbox" checked={form.isFeatured} onChange={(event) => update("isFeatured", event.target.checked)} /> Featured on homepage</label>
      </div>
      <label className="mt-2 block text-sm font-bold text-[var(--jt-green-dark)]">Reviewer image (optional)
        <span className="mt-2 flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-[var(--jt-line)] bg-white px-3 text-sm font-normal text-[var(--jt-muted)]"><ImageIcon className="h-4 w-4 shrink-0 text-[var(--jt-green)]" /><span className="truncate">{file?.name || (initialImageUrl ? "Keep current image or choose a replacement" : "Choose an image from your device")}</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
            const selected = event.target.files?.[0] || null;
            if (selected && selected.size > 5 * 1024 * 1024) {
              setFileError("Reviewer image must be 5MB or smaller.");
              setFile(null);
            } else {
              setFileError(null);
              setFile(selected);
            }
          }} className="sr-only" disabled={saving} />
        </span>
        <span className="mt-1 block text-xs font-normal text-[var(--jt-muted)]">JPG, PNG or WebP up to 5MB. Images are stored in ImageKit.</span>
      </label>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--jt-green)] px-5 text-sm font-bold text-white disabled:opacity-50">{saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}{saving ? "Saving…" : initialForm.reviewerName ? "Save review" : "Add review"}</button>
        <button type="button" disabled={saving} onClick={onCancel} className="min-h-11 rounded-full border border-[var(--jt-line)] bg-white px-5 text-sm font-bold text-[var(--jt-green-dark)]">Cancel</button>
      </div>
    </form>
  );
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
