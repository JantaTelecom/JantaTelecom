import "server-only";

import { createSupabaseAdminClient, isSupabaseConfigured } from "./supabase/config";
import { DIGITAL_MODULES, getDigitalModuleBySlug, type DigitalServiceModule } from "./modules";
import { listServiceCatalog } from "./db";
import type { ServiceCatalogEntry } from "./types";

export interface CmsServiceRecord extends DigitalServiceModule {
  id: string;
  icon: string;
  isActive: boolean;
  isFeatured: boolean;
  showInDirectory: boolean;
  displayOrder: number;
}

interface RawServiceOption {
  id?: string;
  option_key?: string;
  name?: string;
  description?: string;
  price?: number | string;
  timeline?: string;
  is_active?: boolean;
  display_order?: number;
}

interface RawServiceRecord {
  id?: string;
  slug?: string;
  title?: string;
  short_title?: string;
  category?: string;
  description?: string;
  tagline?: string;
  icon?: string | null;
  form_fields?: unknown;
  upload_fields?: unknown;
  required_docs?: unknown;
  process_steps?: unknown;
  compliance_note?: string | null;
  supports_qr_verification?: boolean;
  is_active?: boolean;
  is_featured?: boolean;
  show_in_directory?: boolean;
  display_order?: number;
  service_options?: RawServiceOption[];
}

const DEFAULT_FEATURED_SLUGS = new Set([
  "marriage-certificate",
  "nikah-nama",
  "gazette",
  "aadhaar",
  "pan-card",
]);

function arrayValue<T>(value: unknown): T[] {
  return Array.isArray(value) ? value as T[] : [];
}

function staticModuleToRecord(module: DigitalServiceModule, localCatalog: ServiceCatalogEntry[]): CmsServiceRecord {
  const localOptions = localCatalog.filter((item) => item.moduleSlug === module.slug);
  return {
    ...module,
    id: "local-" + module.slug,
    icon: "document",
    defaultSubServices: localOptions.length > 0
      ? localOptions.map((item) => ({
          key: item.subServiceKey,
          name: item.subServiceName,
          price: item.price,
          timeline: item.timeline,
          description: item.description,
        }))
      : module.defaultSubServices,
    isActive: true,
    isFeatured: DEFAULT_FEATURED_SLUGS.has(module.slug),
    showInDirectory: true,
    displayOrder: DIGITAL_MODULES.findIndex((item) => item.slug === module.slug),
  };
}

function mapServiceOption(option: RawServiceOption, fallbackIndex: number): DigitalServiceModule["defaultSubServices"][number] {
  return {
    key: String(option.option_key || "OPTION_" + (fallbackIndex + 1)),
    name: String(option.name || "Service option"),
    price: Number(option.price || 0),
    timeline: String(option.timeline || "As advised"),
    description: String(option.description || ""),
    id: option.id ? String(option.id) : undefined,
    isActive: option.is_active !== false,
    displayOrder: Number(option.display_order || 0),
  };
}

function mapServiceRecord(row: RawServiceRecord, includeInactiveOptions = false): CmsServiceRecord | null {
  const slug = String(row.slug || "").trim();
  if (!slug) return null;

  const fallback = getDigitalModuleBySlug(slug);
  const rawOptions = Array.isArray(row.service_options) ? row.service_options : [];
  const staticOptions = fallback?.defaultSubServices || [];
  const allDatabaseOptions = rawOptions
    .sort((a, b) => Number(a.display_order || 0) - Number(b.display_order || 0))
    .map((option, index) => mapServiceOption(option, index));
  const optionKeys = new Set(allDatabaseOptions.map((option) => option.key));
  const databaseOptions = includeInactiveOptions
    ? allDatabaseOptions
    : allDatabaseOptions.filter((option) => option.isActive !== false);
  const mergedOptions = [
    ...databaseOptions.filter((option) => option.key !== "DEFAULT" || staticOptions.length === 0),
    ...staticOptions
      .filter((option) => !optionKeys.has(option.key))
      .map((option, index) => ({ ...option, isActive: true, displayOrder: index + 1 })),
  ];

  return {
    slug,
    id: String(row.id || "cms-" + slug),
    title: String(row.title || fallback?.title || slug),
    shortTitle: String(row.short_title || fallback?.shortTitle || row.title || slug),
    category: (String(row.category || fallback?.category || "Citizen Welfare")) as DigitalServiceModule["category"],
    tagline: String(row.tagline || fallback?.tagline || ""),
    description: String(row.description || fallback?.description || ""),
    supportsQrVerification: row.supports_qr_verification ?? fallback?.supportsQrVerification,
    defaultSubServices: mergedOptions,
    requiredDocs: arrayValue<string>(row.required_docs).length > 0
      ? arrayValue<string>(row.required_docs)
      : fallback?.requiredDocs || [],
    formFields: arrayValue<DigitalServiceModule["formFields"][number]>(row.form_fields).length > 0
      ? arrayValue<DigitalServiceModule["formFields"][number]>(row.form_fields)
      : fallback?.formFields || [],
    uploadFields: arrayValue<DigitalServiceModule["uploadFields"][number]>(row.upload_fields).length > 0
      ? arrayValue<DigitalServiceModule["uploadFields"][number]>(row.upload_fields)
      : fallback?.uploadFields || [],
    processSteps: arrayValue<string>(row.process_steps).length > 0
      ? arrayValue<string>(row.process_steps)
      : fallback?.processSteps || [],
    complianceNote: row.compliance_note || fallback?.complianceNote,
    icon: String(row.icon || "document"),
    isActive: row.is_active !== false,
    isFeatured: row.is_featured === true,
    showInDirectory: row.show_in_directory !== false,
    displayOrder: Number(row.display_order || 0),
  };
}

async function readSupabaseServices(includeInactiveOptions = false): Promise<CmsServiceRecord[]> {
  if (!isSupabaseConfigured()) return [];
  const result = await createSupabaseAdminClient()
    .from("services")
    .select("*, service_options(*)")
    .order("display_order", { ascending: true })
    .order("title", { ascending: true });
  if (result.error) throw result.error;
  return (result.data as RawServiceRecord[])
    .map((row) => mapServiceRecord(row, includeInactiveOptions))
    .filter((service): service is CmsServiceRecord => Boolean(service));
}

export async function ensureDefaultCmsCatalog(): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createSupabaseAdminClient();
  const existingResult = await supabase.from("services").select("id, slug");
  if (existingResult.error) throw existingResult.error;
  const existingSlugs = new Set((existingResult.data || []).map((row) => String(row.slug)));
  const missingServices = DIGITAL_MODULES
    .filter((module) => !existingSlugs.has(module.slug))
    .map((module, index) => ({
      slug: module.slug,
      title: module.title,
      short_title: module.shortTitle,
      category: module.category,
      description: module.description,
      tagline: module.tagline,
      icon: "document",
      form_fields: module.formFields,
      upload_fields: module.uploadFields,
      required_docs: module.requiredDocs,
      process_steps: module.processSteps,
      compliance_note: module.complianceNote || null,
      supports_qr_verification: Boolean(module.supportsQrVerification),
      is_active: true,
      is_featured: DEFAULT_FEATURED_SLUGS.has(module.slug),
      show_in_directory: true,
      display_order: index + 1,
    }));

  if (missingServices.length > 0) {
    const insertResult = await supabase.from("services").insert(missingServices);
    if (insertResult.error) throw insertResult.error;
  }

  const servicesResult = await supabase.from("services").select("id, slug");
  if (servicesResult.error) throw servicesResult.error;
  const serviceIds = new Map((servicesResult.data || []).map((row) => [String(row.slug), String(row.id)]));
  const optionsResult = await supabase.from("service_options").select("id, service_id, option_key, name, description, price, timeline");
  if (optionsResult.error) throw optionsResult.error;

  for (const serviceModule of DIGITAL_MODULES) {
    const serviceId = serviceIds.get(serviceModule.slug);
    if (!serviceId) continue;
    const existingOptions = (optionsResult.data || []).filter((row) => String(row.service_id) === serviceId);
    const existingKeys = new Set(existingOptions.map((row) => String(row.option_key)));
    const placeholder = existingOptions.find((row) => String(row.option_key) === "DEFAULT");
    const firstOption = serviceModule.defaultSubServices[0];

    if (placeholder && firstOption && existingOptions.length === 1) {
      const updateResult = await supabase
        .from("service_options")
        .update({
          option_key: firstOption.key,
          name: firstOption.name,
          description: firstOption.description,
          price: firstOption.price,
          timeline: firstOption.timeline,
          display_order: 1,
        })
        .eq("id", placeholder.id);
      if (updateResult.error) throw updateResult.error;
      existingKeys.delete("DEFAULT");
      existingKeys.add(firstOption.key);
    }

    const missingOptions = serviceModule.defaultSubServices
      .filter((option) => !existingKeys.has(option.key))
      .map((option, index) => ({
        service_id: serviceId,
        option_key: option.key,
        name: option.name,
        description: option.description,
        price: option.price,
        timeline: option.timeline,
        display_order: index + 1,
        is_active: true,
      }));
    if (missingOptions.length > 0) {
      const insertResult = await supabase.from("service_options").insert(missingOptions);
      if (insertResult.error) throw insertResult.error;
    }
  }
}

export async function getAdminCmsServices(): Promise<CmsServiceRecord[]> {
  await ensureDefaultCmsCatalog();
  return readSupabaseServices(true);
}

export async function getPublicCmsServices(includeHidden = false): Promise<CmsServiceRecord[]> {
  const localCatalog = listServiceCatalog(false);
  let services: CmsServiceRecord[] = [];
  try {
    services = await readSupabaseServices();
  } catch {
    services = [];
  }

  const bySlug = new Map(services.map((service) => [service.slug, service]));
  for (const serviceModule of DIGITAL_MODULES) {
    if (!bySlug.has(serviceModule.slug)) {
      bySlug.set(serviceModule.slug, staticModuleToRecord(serviceModule, localCatalog));
    }
  }

  return Array.from(bySlug.values())
    .filter((service) => service.isActive && (includeHidden || service.showInDirectory))
    .sort((a, b) => a.displayOrder - b.displayOrder || a.title.localeCompare(b.title));
}

export async function getPublicCmsService(slug: string): Promise<CmsServiceRecord | null> {
  const services = await getPublicCmsServices(true);
  return services.find((service) => service.slug === slug) || null;
}

export async function getPublicCmsCatalog(): Promise<ServiceCatalogEntry[]> {
  const services = await getPublicCmsServices(true);
  return services.flatMap((service, serviceIndex) =>
    service.defaultSubServices
      .filter((option) => option.isActive !== false)
      .map((option, optionIndex) => ({
      id: serviceIndex * 1000 + optionIndex + 1,
      moduleSlug: service.slug,
      moduleTitle: service.title,
      category: service.category,
      subServiceKey: option.key,
      subServiceName: option.name,
      price: option.price,
      timeline: option.timeline,
      description: option.description,
      isActive: service.isActive,
      }))
  );
}

export function getServiceCardConfig(service: CmsServiceRecord) {
  const firstOption = service.defaultSubServices.find((option) => option.isActive !== false);
  return {
    slug: service.slug,
    serviceKey: firstOption?.key || service.slug.toUpperCase().replace(/[^A-Z0-9]/g, "_") + "_SERVICE",
    title: service.title,
    description: service.description || service.tagline,
    category: service.category,
    icon: service.icon,
    featured: service.isFeatured,
  };
}
