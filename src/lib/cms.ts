import "server-only";

import { createSupabaseAdminClient, isSupabaseConfigured } from "./supabase/config";
import { logCmsFailure } from "./supabase/cms";
import type { ClientTestimonial } from "./testimonials";

export interface ActiveHeroBanner {
  id?: string;
  title: string;
  subtitle: string;
  eyebrow: string;
  image_url: string;
  alt_text: string;
  cta_label: string;
  cta_href: string;
  brand_line: string;
  feature_labels: string[];
  whatsapp_label: string;
  call_label: string;
  display_order?: number;
}

export async function getActiveHeroBanners(): Promise<ActiveHeroBanner[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const result = await createSupabaseAdminClient()
      .from("hero_banners")
      .select("id, title, subtitle, eyebrow, image_url, alt_text, cta_label, cta_href, brand_line, feature_labels, whatsapp_label, call_label, display_order")
      .eq("is_active", true)
      .or("starts_at.is.null,starts_at.lte." + new Date().toISOString())
      .or("ends_at.is.null,ends_at.gte." + new Date().toISOString())
      .order("display_order", { ascending: true });
    if (result.error || !result.data) return [];
    return (result.data as ActiveHeroBanner[]).map((banner) => ({
      ...banner,
      feature_labels: Array.isArray(banner.feature_labels) ? banner.feature_labels : [],
      brand_line: banner.brand_line || "Janta Telecom · Wadala, Mumbai",
      whatsapp_label: banner.whatsapp_label || "WhatsApp us",
      call_label: banner.call_label || "Call now",
    }));
  } catch {
    return [];
  }
}

export async function getActiveHeroBanner(): Promise<ActiveHeroBanner | null> {
  const banners = await getActiveHeroBanners();
  return banners[0] || null;
}

function initialsFor(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export async function getPublicReviews(): Promise<ClientTestimonial[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const result = await createSupabaseAdminClient()
      .from("reviews")
      .select("id, reviewer_name, reviewer_area, service_label, initials, review_text, rating, image_url")
      .eq("is_active", true)
      .order("is_featured", { ascending: false })
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (result.error) throw result.error;
    if (!result.data) return [];
    return result.data.map((row) => ({
      id: String(row.id),
      name: String(row.reviewer_name),
      area: String(row.reviewer_area || ""),
      service: String(row.service_label || ""),
      initials: String(row.initials || initialsFor(String(row.reviewer_name))),
      quote: String(row.review_text),
      rating: Math.min(5, Math.max(1, Number(row.rating || 5))),
      imageUrl: row.image_url ? String(row.image_url) : undefined,
    }));
  } catch (error) {
    logCmsFailure("reviews.public_read", error);
    return [];
  }
}
