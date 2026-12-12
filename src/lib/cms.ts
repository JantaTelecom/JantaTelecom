import "server-only";

import { createSupabaseAdminClient, isSupabaseConfigured } from "./supabase/config";

export interface ActiveHeroBanner {
  title: string;
  subtitle: string;
  eyebrow: string;
  image_url: string;
  alt_text: string;
  cta_label: string;
  cta_href: string;
}

export async function getActiveHeroBanner(): Promise<ActiveHeroBanner | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const result = await createSupabaseAdminClient()
      .from("hero_banners")
      .select("title, subtitle, eyebrow, image_url, alt_text, cta_label, cta_href")
      .eq("is_active", true)
      .or("starts_at.is.null,starts_at.lte." + new Date().toISOString())
      .or("ends_at.is.null,ends_at.gte." + new Date().toISOString())
      .order("display_order", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (result.error || !result.data) return null;
    return result.data as ActiveHeroBanner;
  } catch {
    return null;
  }
}

