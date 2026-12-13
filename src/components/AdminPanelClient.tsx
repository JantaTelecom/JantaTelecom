"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Inbox,
  Info,
  Layers,
  LayoutDashboard,
  ListTree,
  LogOut,
  Menu,
  Phone,
  Search,
  Star,
  Users,
  Workflow,
  Wrench,
  X,
} from "lucide-react";
import { AdminRealtimeSync } from "@/components/AdminRealtimeSync";
import { ContactLeadsPanel, type ContactLead } from "@/components/ContactLeadsPanel";
import { SitePageContentEditor } from "@/components/SitePageContentEditor";
import { Badge, IconButton } from "@/components/AdminUi";
import {
  BannersPanel,
  ReviewsPanel,
  ServicesPanel,
  SubservicesPanel,
  type Banner,
  type BannerForm,
  type ReviewForm,
  type ReviewRecord,
  type ServiceForm,
  type ServiceRecord,
  type SubserviceForm,
} from "@/components/admin/AdminCatalogPanels";
import {
  ApplicationDrawer,
  ApplicationsView,
  CustomersView,
  Overview,
  type Application,
  type Customer,
} from "@/components/admin/AdminWorkspacePanels";
import { SITE_PAGE_DEFAULTS, type JsonObject, type SitePageContentBySlug, type SitePageSlug } from "@/lib/site-page-defaults";
import { announcePublicCmsChange } from "@/lib/public-cms-sync";

interface AdminIdentity {
  email: string;
  name?: string;
  role: "admin" | "OWNER" | "STAFF";
  branchId?: string;
}

type ViewId =
  | "overview"
  | "applications"
  | "customers"
  | "leads"
  | "services"
  | "subservices"
  | "banners"
  | "reviews"
  | "about-hero"
  | "about-content"
  | "about-eligibility"
  | "about-images"
  | "about-cta"
  | "process-hero"
  | "process-marriage"
  | "process-pan"
  | "process-documents"
  | "process-images"
  | "process-cta"
  | "contact-details"
  | "contact-hero"
  | "contact-cards"
  | "contact-inquiry"
  | "contact-images";

const VIEW_IDS: ViewId[] = [
  "overview",
  "applications",
  "customers",
  "leads",
  "services",
  "subservices",
  "banners",
  "reviews",
  "about-hero",
  "about-content",
  "about-eligibility",
  "about-images",
  "about-cta",
  "process-hero",
  "process-marriage",
  "process-pan",
  "process-documents",
  "process-images",
  "process-cta",
  "contact-details",
  "contact-hero",
  "contact-cards",
  "contact-inquiry",
  "contact-images",
];

const LEGACY_VIEWS: Record<string, ViewId> = {
  about: "about-hero",
  process: "process-hero",
  contact: "contact-details",
};

interface NavItem {
  id: ViewId;
  label: string;
  icon: typeof LayoutDashboard;
  children?: Array<{ id: ViewId; label: string }>;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "Workspace",
    items: [
      { id: "overview", label: "Overview", icon: LayoutDashboard },
      { id: "applications", label: "Applications", icon: FileText },
      { id: "customers", label: "Customers", icon: Users },
      { id: "leads", label: "Leads", icon: Inbox },
    ],
  },
  {
    title: "Catalog",
    items: [
      { id: "services", label: "Services", icon: Wrench },
      { id: "subservices", label: "Subservices", icon: ListTree },
    ],
  },
  {
    title: "Website",
    items: [
      { id: "banners", label: "Hero banners", icon: ImageIcon },
      { id: "reviews", label: "Reviews", icon: Star },
      {
        id: "about-hero",
        label: "About page",
        icon: Info,
        children: [
          { id: "about-hero", label: "Hero" },
          { id: "about-content", label: "Content" },
          { id: "about-eligibility", label: "Eligibility" },
          { id: "about-images", label: "Images" },
          { id: "about-cta", label: "Bottom CTA" },
        ],
      },
      {
        id: "process-hero",
        label: "Process page",
        icon: Workflow,
        children: [
          { id: "process-hero", label: "Hero" },
          { id: "process-marriage", label: "Marriage steps" },
          { id: "process-pan", label: "PAN process" },
          { id: "process-documents", label: "Documents" },
          { id: "process-images", label: "Images" },
          { id: "process-cta", label: "Bottom CTA" },
        ],
      },
      {
        id: "contact-details",
        label: "Contact page",
        icon: Phone,
        children: [
          { id: "contact-details", label: "Contact details" },
          { id: "contact-hero", label: "Hero" },
          { id: "contact-cards", label: "Cards" },
          { id: "contact-inquiry", label: "Inquiry form" },
          { id: "contact-images", label: "Images" },
        ],
      },
    ],
  },
];

const GROUP_ROUTES: Record<string, string> = {
  "about-hero": "/about",
  "process-hero": "/process",
  "contact-details": "/contact",
};

function findNavGroup(view: ViewId): NavItem | undefined {
  for (const section of NAV_SECTIONS) {
    for (const item of section.items) {
      if (item.children?.some((child) => child.id === view)) return item;
    }
  }
  return undefined;
}

const VIEW_TITLES: Record<ViewId, string> = {
  overview: "Overview",
  applications: "Applications",
  customers: "Customers",
  leads: "Leads",
  services: "Services",
  subservices: "Subservices",
  banners: "Hero banners",
  reviews: "Reviews",
  "about-hero": "About · Hero",
  "about-content": "About · Content",
  "about-eligibility": "About · Eligibility",
  "about-images": "About · Images",
  "about-cta": "About · Bottom CTA",
  "process-hero": "Process · Hero",
  "process-marriage": "Process · Marriage steps",
  "process-pan": "Process · PAN process",
  "process-documents": "Process · Documents",
  "process-images": "Process · Images",
  "process-cta": "Process · Bottom CTA",
  "contact-details": "Contact · Details",
  "contact-hero": "Contact · Hero",
  "contact-cards": "Contact · Cards",
  "contact-inquiry": "Contact · Inquiry form",
  "contact-images": "Contact · Images",
};

interface PageEditorView {
  slug: SitePageSlug;
  title: string;
  description: string;
  sections: string[];
  imagesOnly?: boolean;
}

const PAGE_VIEWS: Partial<Record<ViewId, PageEditorView>> = {
  "about-hero": { slug: "about", title: "About page · Hero", description: "Opening statement, brand line and supporting image for the About page.", sections: ["hero"] },
  "about-content": { slug: "about", title: "About page · Content", description: "Pillars and highlights that explain why customers choose Janta Telecom.", sections: ["pillars", "highlights"] },
  "about-eligibility": { slug: "about", title: "About page · Eligibility", description: "Eligibility lists, benefits and the supporting images shown mid-page.", sections: ["eligibility"] },
  "about-images": { slug: "about", title: "About page · Images", description: "Every image used on the About page, in one place.", sections: [], imagesOnly: true },
  "about-cta": { slug: "about", title: "About page · Bottom CTA", description: "Closing call to action with WhatsApp and phone links.", sections: ["bottomCta"] },
  "process-hero": { slug: "process", title: "Process page · Hero", description: "Intro copy, highlights and the main image for the Process page.", sections: ["hero"] },
  "process-marriage": { slug: "process", title: "Process page · Marriage steps", description: "The four-step marriage certificate journey and its images.", sections: ["marriage"] },
  "process-pan": { slug: "process", title: "Process page · PAN process", description: "PAN application steps, tracking milestones and related links.", sections: ["pan"] },
  "process-documents": { slug: "process", title: "Process page · Documents", description: "Marriage and PAN document checklists shown on the Process page.", sections: ["documents"] },
  "process-images": { slug: "process", title: "Process page · Images", description: "Every image used on the Process page, in one place.", sections: [], imagesOnly: true },
  "process-cta": { slug: "process", title: "Process page · Bottom CTA", description: "Closing call to action with WhatsApp and phone links.", sections: ["bottomCta"] },
  "contact-details": { slug: "contact", title: "Contact page · Contact details", description: "Address, phone numbers, email, hours and map link.", sections: ["contactDetails"] },
  "contact-hero": { slug: "contact", title: "Contact page · Hero", description: "Opening copy, actions and image for the Contact page.", sections: ["hero"] },
  "contact-cards": { slug: "contact", title: "Contact page · Cards", description: "Titles and labels used in the contact information cards.", sections: ["cards"] },
  "contact-inquiry": { slug: "contact", title: "Contact page · Inquiry form", description: "Labels, placeholders and support copy for the enquiry form.", sections: ["inquiry"] },
  "contact-images": { slug: "contact", title: "Contact page · Images", description: "Every image used on the Contact page, in one place.", sections: [], imagesOnly: true },
};

interface SearchResult {
  key: string;
  title: string;
  subtitle: string;
  view: ViewId;
  icon: typeof LayoutDashboard;
  query?: string;
  focusKey?: string;
}

function isViewId(value: string): value is ViewId {
  return (VIEW_IDS as string[]).includes(value);
}

function parseInitialView(value?: string): ViewId {
  if (!value) return "overview";
  const mapped = LEGACY_VIEWS[value] || value;
  return isViewId(mapped) ? mapped : "overview";
}

async function requestJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init);
  const result = (await response.json()) as T & { error?: string };
  if (!response.ok) throw new Error(result.error || "Request failed.");
  return result;
}

function getInitials(value: string): string {
  return value.split(/[\s@._-]+/).filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
}

export function AdminPanelClient({ admin, initialTab }: { admin: AdminIdentity; initialTab?: string }) {
  const router = useRouter();
  const owner = admin.role !== "STAFF";

  const [activeView, setActiveView] = useState<ViewId>(() => parseInitialView(initialTab));
  const [mobileNav, setMobileNav] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const loadSequence = useRef(0);
  const lastGroupViews = useRef<Record<string, ViewId>>({});

  const [applications, setApplications] = useState<Application[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [leads, setLeads] = useState<ContactLead[]>([]);
  const [pageContents, setPageContents] = useState<SitePageContentBySlug>(SITE_PAGE_DEFAULTS);

  const [applicationQuery, setApplicationQuery] = useState("");
  const [applicationStatus, setApplicationStatus] = useState("ALL");
  const [customerQuery, setCustomerQuery] = useState("");
  const [serviceQuery, setServiceQuery] = useState("");
  const [subserviceQuery, setSubserviceQuery] = useState("");
  const [bannerQuery, setBannerQuery] = useState("");
  const [reviewQuery, setReviewQuery] = useState("");
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeResult, setActiveResult] = useState(0);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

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

  function selectView(view: ViewId) {
    const group = findNavGroup(view);
    if (group) lastGroupViews.current[group.id] = view;
    setActiveView(view);
    setMobileNav(false);
    window.scrollTo({ top: 0 });
    const url = new URL(window.location.href);
    if (view === "overview") url.searchParams.delete("section");
    else url.searchParams.set("section", view);
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  }

  function selectNavItem(item: NavItem) {
    if (item.children?.length) {
      const remembered = lastGroupViews.current[item.id];
      const current = item.children.some((child) => child.id === activeView) ? activeView : item.children[0].id;
      selectView(remembered || current);
    } else {
      selectView(item.id);
    }
  }

  const activeGroup = findNavGroup(activeView);

  const loadData = useCallback(async () => {
    const sequence = ++loadSequence.current;
    setLoading(true);
    setError(null);
    setWarning(null);
    const results = await Promise.allSettled([
      requestJson<{ applications: Application[] }>("/api/admin/applications?query=&status=ALL"),
      requestJson<{ customers: Customer[] }>("/api/admin/customers"),
      requestJson<{ services: ServiceRecord[]; warning?: string }>("/api/admin/services"),
      requestJson<{ banners: Banner[]; warning?: string }>("/api/admin/banners"),
      requestJson<{ reviews: ReviewRecord[]; warning?: string }>("/api/admin/reviews"),
      requestJson<{ pages: SitePageContentBySlug; warning?: string }>("/api/admin/page-content"),
      requestJson<{ leads: ContactLead[]; warning?: string }>("/api/admin/leads"),
    ]);
    if (sequence !== loadSequence.current) return;
    const failures: string[] = [];
    const warnings: string[] = [];
    const [appResult, customerResult, serviceResult, bannerResult, reviewResult, pageContentResult, leadsResult] = results;
    if (appResult.status === "fulfilled") setApplications(appResult.value.applications);
    else failures.push("applications");
    if (customerResult.status === "fulfilled") setCustomers(customerResult.value.customers);
    else failures.push("customers");
    if (serviceResult.status === "fulfilled") {
      setServices(serviceResult.value.services);
      if (serviceResult.value.warning) warnings.push(serviceResult.value.warning);
    } else failures.push("services");
    if (bannerResult.status === "fulfilled") {
      setBanners(bannerResult.value.banners);
      if (bannerResult.value.warning) warnings.push(bannerResult.value.warning);
    } else failures.push("banners");
    if (reviewResult.status === "fulfilled") {
      setReviews(reviewResult.value.reviews);
      if (reviewResult.value.warning) warnings.push(reviewResult.value.warning);
    } else failures.push("reviews");
    if (pageContentResult.status === "fulfilled") {
      setPageContents(pageContentResult.value.pages);
      if (pageContentResult.value.warning) warnings.push(pageContentResult.value.warning);
    } else failures.push("page content");
    if (leadsResult.status === "fulfilled") {
      setLeads(leadsResult.value.leads);
      if (leadsResult.value.warning) warnings.push(leadsResult.value.warning);
    } else failures.push("leads");
    if (failures.length > 0) setError("Some management data could not be loaded: " + failures.join(", ") + ".");
    if (warnings.length > 0) setWarning(Array.from(new Set(warnings)).join(" "));
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadData(), 200);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const liveSync = useCallback(() => {
    void loadData();
  }, [loadData]);

  async function updateApplication(application: Application, status: string, note: string): Promise<boolean> {
    try {
      await requestJson("/api/admin/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: application.orderId, kind: application.kind, status, adminNotes: note }),
      });
      await loadData();
      showSuccessToast("Application updated.");
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update the application.");
      return false;
    }
  }

  async function saveService(form: ServiceForm, id?: string) {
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
    announcePublicCmsChange();
    await loadData();
    showSuccessToast(id ? "Service updated." : "Service added.");
  }

  async function deleteService(id: string) {
    await requestJson("/api/admin/services?kind=service&id=" + encodeURIComponent(id), { method: "DELETE" });
    announcePublicCmsChange();
    await loadData();
    showSuccessToast("Service deleted.");
  }

  async function saveSubservice(form: SubserviceForm, id?: string) {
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
    announcePublicCmsChange();
    await loadData();
    showSuccessToast(id ? "Subservice updated." : "Subservice added.");
  }

  async function deleteSubservice(id: string) {
    await requestJson("/api/admin/services?kind=subservice&id=" + encodeURIComponent(id), { method: "DELETE" });
    announcePublicCmsChange();
    await loadData();
    showSuccessToast("Subservice deleted.");
  }

  async function saveBanner(form: BannerForm, file: File | null, id?: string) {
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
    announcePublicCmsChange();
    await loadData();
    showSuccessToast(id ? "Hero banner updated." : "Hero banner added.");
  }

  async function toggleBanner(banner: Banner) {
    await requestJson("/api/admin/banners", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: banner.id, isActive: !banner.is_active }),
    });
    announcePublicCmsChange();
    await loadData();
    showSuccessToast("Hero banner visibility updated.");
  }

  async function deleteBanner(id: string) {
    await requestJson("/api/admin/banners?id=" + encodeURIComponent(id), { method: "DELETE" });
    announcePublicCmsChange();
    await loadData();
    showSuccessToast("Hero banner deleted.");
  }

  async function saveReview(form: ReviewForm, file: File | null, id?: string) {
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
    announcePublicCmsChange();
    await loadData();
    showSuccessToast(id ? "Review updated." : "Review added.");
  }

  async function toggleReview(review: ReviewRecord, field: "isActive" | "isFeatured") {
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
    announcePublicCmsChange();
    await loadData();
    showSuccessToast("Review settings updated.");
  }

  async function deleteReview(id: string) {
    await requestJson("/api/admin/reviews?id=" + encodeURIComponent(id), { method: "DELETE" });
    announcePublicCmsChange();
    await loadData();
    showSuccessToast("Review deleted.");
  }

  async function savePageContent(slug: SitePageSlug, value: JsonObject): Promise<SitePageContentBySlug[SitePageSlug]> {
    const result = await requestJson<{ content: SitePageContentBySlug[SitePageSlug] }>("/api/admin/page-content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, content: value }),
    });
    setPageContents((current) => ({ ...current, [slug]: result.content }));
    announcePublicCmsChange();
    showSuccessToast(slug.charAt(0).toUpperCase() + slug.slice(1) + " page content saved.");
    return result.content;
  }

  async function updateLead(id: string, updates: Partial<ContactLead>) {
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
  }

  async function deleteLead(id: string) {
    await requestJson("/api/admin/leads?id=" + encodeURIComponent(id), { method: "DELETE" });
    await loadData();
    showSuccessToast("Lead deleted.");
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
    services: services.filter((service) => (service.isActive ?? service.is_active) !== false).length,
  }), [applications, customers, services]);

  const filteredApplications = useMemo(() => {
    const needle = applicationQuery.trim().toLowerCase();
    return applications.filter((application) => {
      const matchesStatus = applicationStatus === "ALL"
        || application.status === applicationStatus
        || (applicationStatus === "COMPLETED" && application.kind === "PAN" && application.status === "SLIP_READY");
      if (!matchesStatus) return false;
      if (!needle) return true;
      return [application.orderId, application.applicantName, application.mobile, application.email, application.serviceTitle, application.subServiceName]
        .some((value) => (value || "").toLowerCase().includes(needle));
    });
  }, [applications, applicationQuery, applicationStatus]);

  const pageView = PAGE_VIEWS[activeView];

  function openSearch() {
    setSearchQuery("");
    setActiveResult(0);
    setSearchOpen(true);
  }

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = window.setTimeout(() => searchInputRef.current?.focus(), 0);
    return () => window.clearTimeout(timer);
  }, [searchOpen]);

  const searchResults = useMemo<SearchResult[]>(() => {
    const needle = searchQuery.trim().toLowerCase();
    if (!needle) {
      return NAV_SECTIONS.flatMap((section) =>
        section.items.flatMap((item) =>
          item.children
            ? item.children.map((child) => ({ key: "nav-" + child.id, title: child.label, subtitle: section.title + " · " + item.label, view: child.id, icon: item.icon }))
            : [{ key: "nav-" + item.id, title: item.label, subtitle: section.title, view: item.id, icon: item.icon }]
        )
      ).slice(0, 10);
    }

    const matches = (...values: Array<string | null | undefined>) =>
      values.some((value) => (value || "").toLowerCase().includes(needle));
    const results: SearchResult[] = [];

    for (const application of applications) {
      if (matches(application.orderId, application.applicantName, application.mobile, application.email, application.serviceTitle)) {
        results.push({
          key: "app-" + application.kind + application.orderId,
          title: application.applicantName,
          subtitle: application.orderId + " · " + application.serviceTitle,
          view: "applications",
          icon: FileText,
          query: application.orderId,
          focusKey: "application-" + application.kind + ":" + application.orderId,
        });
      }
    }

    for (const customer of customers) {
      if (matches(customer.fullName, customer.mobile, customer.email)) {
        results.push({
          key: "customer-" + customer.id,
          title: customer.fullName,
          subtitle: "Customer · " + customer.mobile,
          view: "customers",
          icon: Users,
          query: customer.fullName,
          focusKey: "customer-" + customer.id,
        });
      }
    }

    for (const lead of leads) {
      if (matches(lead.customer_name, lead.phone, lead.email, lead.service_interest, lead.message)) {
        results.push({
          key: "lead-" + lead.id,
          title: lead.customer_name,
          subtitle: "Lead · " + lead.service_interest,
          view: "leads",
          icon: Inbox,
          focusKey: "lead-" + lead.id,
        });
      }
    }

    for (const service of services) {
      const title = service.title || service.moduleTitle || service.slug || service.moduleSlug || "";
      if (matches(title, service.slug, service.moduleSlug, service.category, service.description)) {
        results.push({
          key: "service-" + service.id,
          title,
          subtitle: "Service · " + (service.category || "Catalog"),
          view: "services",
          icon: Wrench,
          query: title,
          focusKey: "service-" + service.id,
        });
      }
      for (const option of service.service_options || []) {
        if (matches(option.name, option.option_key, option.description, title)) {
          results.push({
            key: "subservice-" + option.id,
            title: option.name,
            subtitle: "Subservice · " + title,
            view: "subservices",
            icon: Wrench,
            query: option.name,
            focusKey: "subservice-" + option.id,
          });
        }
      }
    }

    for (const banner of banners) {
      if (matches(banner.title, banner.subtitle, banner.eyebrow)) {
        results.push({
          key: "banner-" + banner.id,
          title: banner.title,
          subtitle: "Hero banner" + (banner.eyebrow ? " · " + banner.eyebrow : ""),
          view: "banners",
          icon: ImageIcon,
          query: banner.title,
          focusKey: "banner-" + banner.id,
        });
      }
    }

    for (const review of reviews) {
      if (matches(review.reviewer_name, review.reviewer_area, review.service_label, review.review_text)) {
        results.push({
          key: "review-" + review.id,
          title: review.reviewer_name,
          subtitle: "Review · " + (review.service_label || review.reviewer_area || "Customer feedback"),
          view: "reviews",
          icon: Star,
          query: review.reviewer_name,
          focusKey: "review-" + review.id,
        });
      }
    }

    for (const section of NAV_SECTIONS) {
      for (const item of section.items) {
        const parentMatches = item.label.toLowerCase().includes(needle);
        const leaves = item.children ? item.children.map((child) => ({ id: child.id, label: child.label })) : [{ id: item.id, label: item.label }];
        for (const leaf of leaves) {
          if (parentMatches || leaf.label.toLowerCase().includes(needle)) {
            results.push({ key: "nav-" + leaf.id, title: leaf.label, subtitle: section.title + (item.children ? " · " + item.label : ""), view: leaf.id, icon: item.icon });
          }
        }
      }
    }

    return results.slice(0, 16);
  }, [searchQuery, applications, customers, leads, services, banners, reviews]);

  function focusRow(key: string) {
    const element = document.querySelector<HTMLElement>('[data-focus-key="' + key + '"]');
    if (!element) return;
    element.scrollIntoView({ behavior: "smooth", block: "center" });
    element.classList.remove("admin-focus-row");
    void element.offsetWidth;
    element.classList.add("admin-focus-row");
    window.setTimeout(() => element.classList.remove("admin-focus-row"), 2400);
  }

  function chooseSearchResult(result: SearchResult) {
    setSearchOpen(false);
    setSearchQuery("");
    selectView(result.view);
    if (result.query) {
      if (result.view === "applications") setApplicationQuery(result.query);
      else if (result.view === "customers") setCustomerQuery(result.query);
      else if (result.view === "services") setServiceQuery(result.query);
      else if (result.view === "subservices") setSubserviceQuery(result.query);
      else if (result.view === "banners") setBannerQuery(result.query);
      else if (result.view === "reviews") setReviewQuery(result.query);
    }
    if (result.focusKey) {
      const key = result.focusKey;
      window.setTimeout(() => focusRow(key), 300);
    }
  }

  function handleSearchKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setSearchOpen(false);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveResult((current) => Math.min(current + 1, Math.max(searchResults.length - 1, 0)));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveResult((current) => Math.max(current - 1, 0));
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      const result = searchResults[activeResult] || searchResults[0];
      if (result) chooseSearchResult(result);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--admin-bg)] text-[var(--admin-ink)]">
      <AdminRealtimeSync onChange={liveSync} />
      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-[var(--admin-line)] bg-white lg:block">
          <SidebarContent activeView={activeView} onSelect={selectNavItem} admin={admin} onLogout={() => void logout()} />
        </aside>

        {activeGroup ? (
          <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col border-r border-[var(--admin-line)] bg-slate-50/60 xl:flex">
            <SectionRail group={activeGroup} activeView={activeView} onSelect={selectView} />
          </aside>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-[var(--admin-line)] bg-white/95 backdrop-blur">
            <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-2">
                <IconButton label="Open admin menu" onClick={() => setMobileNav(true)} className="lg:hidden">
                  <Menu className="h-4 w-4" aria-hidden="true" />
                </IconButton>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--admin-muted)]">Admin</p>
                  <p className="truncate text-sm font-semibold text-[var(--admin-ink)]">{VIEW_TITLES[activeView]}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={openSearch}
                  className="hidden h-9 w-64 items-center gap-2 rounded-lg border border-[var(--admin-line-strong)] bg-white px-3 text-sm text-[var(--admin-muted)] transition-colors hover:border-slate-300 md:flex"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>Search everything</span>
                  <kbd className="ml-auto rounded border border-[var(--admin-line)] bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">Ctrl K</kbd>
                </button>
                <IconButton label="Search" onClick={openSearch} className="md:hidden">
                  <Search className="h-4 w-4" aria-hidden="true" />
                </IconButton>
                <a
                  href="/"
                  target="_blank"
                  rel="noreferrer"
                  className="hidden h-9 items-center gap-1.5 rounded-lg border border-[var(--admin-line-strong)] bg-white px-3 text-sm font-medium text-[var(--admin-ink)] transition-colors hover:bg-slate-50 sm:inline-flex"
                >
                  View site
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <div className="hidden items-center gap-2 border-l border-[var(--admin-line)] pl-3 sm:flex">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--admin-accent-soft)] text-[11px] font-semibold text-[var(--admin-accent-dark)]">{getInitials(admin.name || admin.email)}</span>
                  <div className="min-w-0">
                    <p className="max-w-[140px] truncate text-xs font-medium text-[var(--admin-ink)]">{admin.name || admin.email}</p>
                    <p className="text-[11px] text-[var(--admin-muted)]">{admin.role}</p>
                  </div>
                </div>
              </div>
            </div>
            {loading ? <div className="h-0.5 w-full animate-pulse bg-[var(--admin-accent)]" /> : null}
          </header>

          {activeGroup ? <SectionStrip group={activeGroup} activeView={activeView} onSelect={selectView} /> : null}

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {error ? (
              <div role="alert" className="mb-5 flex items-start justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                <span>{error}</span>
                <IconButton label="Dismiss error" onClick={() => setError(null)} className="text-rose-500 hover:bg-rose-100 hover:text-rose-700"><X className="h-4 w-4" aria-hidden="true" /></IconButton>
              </div>
            ) : null}
            {warning ? (
              <div role="status" className="mb-5 flex items-start justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                <span>{warning}</span>
                <IconButton label="Dismiss warning" onClick={() => setWarning(null)} className="text-amber-600 hover:bg-amber-100 hover:text-amber-800"><X className="h-4 w-4" aria-hidden="true" /></IconButton>
              </div>
            ) : null}

            {activeView === "overview" ? (
              <Overview
                metrics={metrics}
                applications={applications}
                leadsCount={leads.length}
                onOpenApplications={() => selectView("applications")}
                onNavigate={(view) => selectView(view)}
                onRefresh={() => void loadData()}
              />
            ) : null}

            {activeView === "applications" ? (
              <ApplicationsView
                applications={filteredApplications}
                query={applicationQuery}
                status={applicationStatus}
                onQueryChange={setApplicationQuery}
                onStatusChange={setApplicationStatus}
                onOpen={setSelectedApplication}
                onRefresh={() => void loadData()}
              />
            ) : null}

            {activeView === "customers" ? <CustomersView customers={customers} query={customerQuery} onQueryChange={setCustomerQuery} /> : null}
            {activeView === "leads" ? <ContactLeadsPanel leads={leads} onUpdate={updateLead} onDelete={deleteLead} /> : null}

            {activeView === "services" ? (
              <ServicesPanel services={services} owner={owner} query={serviceQuery} onQueryChange={setServiceQuery} onSave={saveService} onDelete={deleteService} />
            ) : null}
            {activeView === "subservices" ? (
              <SubservicesPanel services={services} owner={owner} query={subserviceQuery} onQueryChange={setSubserviceQuery} onSave={saveSubservice} onDelete={deleteSubservice} />
            ) : null}
            {activeView === "banners" ? (
              <BannersPanel banners={banners} owner={owner} query={bannerQuery} onQueryChange={setBannerQuery} onSave={saveBanner} onToggle={toggleBanner} onDelete={deleteBanner} />
            ) : null}
            {activeView === "reviews" ? (
              <ReviewsPanel reviews={reviews} owner={owner} query={reviewQuery} onQueryChange={setReviewQuery} onSave={saveReview} onToggle={toggleReview} onDelete={deleteReview} />
            ) : null}

            {pageView ? (
              <SitePageContentEditor
                key={pageView.slug}
                slug={pageView.slug}
                content={pageContents[pageView.slug]}
                owner={owner}
                onSaved={savePageContent}
                onImageUploaded={() => showSuccessToast("Image uploaded. Save the page to publish it.")}
                sections={pageView.sections}
                imagesOnly={pageView.imagesOnly}
                title={pageView.title}
                description={pageView.description}
              />
            ) : null}
          </main>
        </div>
      </div>

      <ApplicationDrawer key={selectedApplication ? selectedApplication.kind + ":" + selectedApplication.orderId : "none"} application={selectedApplication} onClose={() => setSelectedApplication(null)} onSave={updateApplication} />

      {mobileNav ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setMobileNav(false)} aria-hidden="true" />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl">
            <SidebarContent activeView={activeView} onSelect={selectNavItem} admin={admin} onLogout={() => void logout()} onClose={() => setMobileNav(false)} />
          </div>
        </div>
      ) : null}

      {searchOpen ? (
        <div className="fixed inset-0 z-[60] flex items-start justify-center bg-slate-900/40 px-4 pt-[10vh]" onClick={() => setSearchOpen(false)}>
          <div className="w-full max-w-xl overflow-hidden rounded-xl border border-[var(--admin-line)] bg-white shadow-2xl" role="dialog" aria-modal="true" aria-label="Search everything" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center gap-2 border-b border-[var(--admin-line)] px-4">
              <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(event) => { setSearchQuery(event.target.value); setActiveResult(0); }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search applications, customers, leads, services, pages…"
                aria-label="Search everything"
                className="h-12 min-w-0 flex-1 bg-transparent text-sm text-[var(--admin-ink)] outline-none placeholder:text-slate-400"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="rounded border border-[var(--admin-line)] bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">ESC</button>
            </div>
            <div className="max-h-[55vh] overflow-y-auto p-2">
              {!searchQuery ? <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Quick links</p> : null}
              {searchResults.map((result, index) => {
                const Icon = result.icon;
                return (
                  <button
                    key={result.key}
                    type="button"
                    onMouseEnter={() => setActiveResult(index)}
                    onClick={() => chooseSearchResult(result)}
                    className={"flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors " + (index === activeResult ? "bg-[var(--admin-accent-soft)]" : "hover:bg-slate-50")}
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-white text-[var(--admin-muted)] ring-1 ring-[var(--admin-line)]">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-[var(--admin-ink)]">{result.title}</span>
                      <span className="block truncate text-xs text-[var(--admin-muted)]">{result.subtitle}</span>
                    </span>
                    <span className="shrink-0 text-[10px] font-medium uppercase tracking-wide text-slate-400">{VIEW_TITLES[result.view]}</span>
                  </button>
                );
              })}
              {searchQuery && searchResults.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-[var(--admin-muted)]">No matches for “{searchQuery}”.</p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {toastMessage ? (
        <div role="status" aria-live="polite" className="fixed bottom-5 left-4 right-4 z-[70] flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-[var(--admin-ink)] shadow-xl sm:left-auto sm:right-5 sm:w-96">
          <span className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            {toastMessage}
          </span>
          <IconButton label="Dismiss confirmation" onClick={() => setToastMessage(null)}>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </IconButton>
        </div>
      ) : null}
    </div>
  );
}

function SidebarContent({
  activeView,
  onSelect,
  admin,
  onLogout,
  onClose,
}: {
  activeView: ViewId;
  onSelect: (item: NavItem) => void;
  admin: AdminIdentity;
  onLogout: () => void;
  onClose?: () => void;
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-[var(--admin-line)] px-4">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--admin-accent-soft)] p-1">
          <Image src="/Dynamic Green JT Swoosh Logo-Photoroom.png" alt="Janta Telecom logo" width={28} height={28} priority className="h-full w-full object-contain" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold tracking-tight text-[var(--admin-ink)]">Janta Telecom</p>
          <p className="text-[11px] text-[var(--admin-muted)]">Admin console</p>
        </div>
        {onClose ? <IconButton label="Close admin menu" onClick={onClose}><X className="h-4 w-4" aria-hidden="true" /></IconButton> : null}
      </div>

      <nav className="min-h-0 flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title}>
            <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{section.title}</p>
            <div className="mt-2 space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id || Boolean(item.children?.some((child) => child.id === activeView));
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => onSelect(item)}
                    className={"flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors " + (active ? "bg-[var(--admin-accent)] font-medium text-white shadow-sm" : "font-medium text-[var(--admin-muted)] hover:bg-slate-50 hover:text-[var(--admin-ink)]")}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                    {item.children ? (
                      <span className={"ml-auto rounded px-1.5 py-0.5 text-[10px] font-semibold " + (active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500")}>{item.children.length}</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-[var(--admin-line)] p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--admin-accent-soft)] text-[11px] font-semibold text-[var(--admin-accent-dark)]">{getInitials(admin.name || admin.email)}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[var(--admin-ink)]">{admin.name || admin.email}</p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <Badge tone="neutral">{admin.role}</Badge>
              <span className="truncate text-[10px] text-[var(--admin-muted)]">{admin.branchId || "ALL"}</span>
            </div>
          </div>
          <IconButton label="Sign out" onClick={onLogout}><LogOut className="h-4 w-4" aria-hidden="true" /></IconButton>
        </div>
      </div>
    </div>
  );
}

function SectionRail({
  group,
  activeView,
  onSelect,
}: {
  group: NavItem;
  activeView: ViewId;
  onSelect: (view: ViewId) => void;
}) {
  const children = group.children || [];
  const route = GROUP_ROUTES[group.id];

  return (
    <>
      <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-[var(--admin-line)] bg-white px-4">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-[var(--admin-muted)]">
          <Layers className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Sections</p>
          <p className="truncate text-sm font-semibold text-[var(--admin-ink)]">{group.label}</p>
        </div>
        <Badge tone="neutral">{children.length}</Badge>
      </div>

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3" aria-label={group.label + " sections"}>
        {children.map((child, index) => {
          const active = activeView === child.id;
          return (
            <button
              key={child.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onSelect(child.id)}
              className={"flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors " + (active ? "bg-[var(--admin-accent)] font-medium text-white shadow-sm" : "font-medium text-[var(--admin-muted)] hover:bg-white hover:text-[var(--admin-ink)]")}
            >
              <span className={"grid h-5 w-5 shrink-0 place-items-center rounded text-[10px] font-semibold " + (active ? "bg-white/20 text-white" : "bg-white text-slate-500 ring-1 ring-[var(--admin-line)]")}>{index + 1}</span>
              <span className="truncate">{child.label}</span>
            </button>
          );
        })}
      </nav>

      {route ? (
        <div className="shrink-0 border-t border-[var(--admin-line)] bg-white p-3">
          <a
            href={route}
            target="_blank"
            rel="noreferrer"
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--admin-line-strong)] bg-white text-xs font-medium text-[var(--admin-ink)] transition-colors hover:bg-slate-50"
          >
            View live page
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      ) : null}
    </>
  );
}

function SectionStrip({
  group,
  activeView,
  onSelect,
}: {
  group: NavItem;
  activeView: ViewId;
  onSelect: (view: ViewId) => void;
}) {
  const children = group.children || [];

  return (
    <div className="sticky top-14 z-20 border-b border-[var(--admin-line)] bg-white/95 backdrop-blur xl:hidden">
      <div className="flex items-center gap-1.5 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8" aria-label={group.label + " sections"}>
        <span className="mr-1 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{group.label}</span>
        <span className="mr-1 h-4 w-px shrink-0 bg-[var(--admin-line)]" aria-hidden="true" />
        {children.map((child, index) => {
          const active = activeView === child.id;
          return (
            <button
              key={child.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onSelect(child.id)}
              className={"shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors " + (active ? "border-[var(--admin-accent)] bg-[var(--admin-accent)] text-white" : "border-[var(--admin-line)] bg-white text-[var(--admin-muted)] hover:border-slate-300 hover:text-[var(--admin-ink)]")}
            >
              {index + 1}. {child.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
