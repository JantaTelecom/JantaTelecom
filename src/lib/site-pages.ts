import "server-only";

import { SITE_PAGE_DEFAULTS, type JsonObject, type JsonValue, type SitePageContentBySlug, type SitePageSlug } from "@/lib/site-page-defaults";
import { createSupabaseAdminClient, isSupabaseConfigured } from "@/lib/supabase/config";
import { logCmsFailure } from "@/lib/supabase/cms";

export const SITE_PAGE_CONTENT_PREFIX = "managed_page.";

function mergePageValue(fallback: JsonValue, saved: unknown): JsonValue {
  if (Array.isArray(fallback)) {
    if (!Array.isArray(saved)) return fallback;
    if (fallback.length === 0) return saved.filter(isJsonValue);
    return saved.map((value, index) => mergePageValue(fallback[index] ?? fallback[0], value));
  }

  if (fallback !== null && typeof fallback === "object") {
    if (!isJsonObject(saved)) return fallback;
    const savedObject = saved;
    const merged: JsonObject = {};
    for (const [key, defaultValue] of Object.entries(fallback)) {
      merged[key] = key in savedObject
        ? mergePageValue(defaultValue, savedObject[key])
        : defaultValue;
    }
    for (const [key, value] of Object.entries(savedObject)) {
      if (!(key in merged) && isJsonValue(value)) merged[key] = value;
    }
    return merged;
  }

  return typeof saved === typeof fallback ? saved as JsonValue : fallback;
}

function isJsonValue(value: unknown): value is JsonValue {
  if (value === null || typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return true;
  }
  if (Array.isArray(value)) return value.every(isJsonValue);
  if (typeof value !== "object") return false;
  return Object.entries(value).every(([key, child]) =>
    !["__proto__", "constructor", "prototype"].includes(key) && isJsonValue(child)
  );
}

export function isJsonObject(value: unknown): value is JsonObject {
  return value !== null && typeof value === "object" && !Array.isArray(value) && isJsonValue(value);
}

export function mergeSitePageContent<S extends SitePageSlug>(
  slug: S,
  saved: unknown
): SitePageContentBySlug[S] {
  return mergePageValue(SITE_PAGE_DEFAULTS[slug], saved) as SitePageContentBySlug[S];
}

export async function getSitePageContent<S extends SitePageSlug>(
  slug: S
): Promise<SitePageContentBySlug[S]> {
  if (!isSupabaseConfigured()) return SITE_PAGE_DEFAULTS[slug];

  try {
    const result = await createSupabaseAdminClient()
      .from("site_content")
      .select("value,is_active")
      .eq("content_key", SITE_PAGE_CONTENT_PREFIX + slug)
      .maybeSingle();
    if (result.error) throw result.error;
    if (!result.data || !result.data.is_active) return SITE_PAGE_DEFAULTS[slug];
    return mergeSitePageContent(slug, result.data.value);
  } catch (error) {
    logCmsFailure(`site_content.public.${slug}`, error);
    return SITE_PAGE_DEFAULTS[slug];
  }
}
