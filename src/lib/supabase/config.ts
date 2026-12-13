import "server-only";

import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export interface SupabaseConfig {
  url: string;
  publicKey: string;
  serviceRoleKey: string;
}

function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const signal = init?.signal || AbortSignal.timeout(7000);
  return fetch(input, { ...init, cache: "no-store", signal });
}

function readConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publicKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_Publishable_key
  )?.trim();
  const serviceRoleKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_Secret_key
  )?.trim();

  if (!url || !publicKey || !serviceRoleKey) return null;
  return { url, publicKey, serviceRoleKey };
}

export function isSupabaseConfigured(): boolean {
  return Boolean(readConfig());
}

export function getSupabaseConfig(): SupabaseConfig {
  const config = readConfig();
  if (!config) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL, a public key, and SUPABASE_SERVICE_ROLE_KEY."
    );
  }
  return config;
}

export function createSupabaseAdminClient(): SupabaseClient {
  const config = getSupabaseConfig();
  return createClient(config.url, config.serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { fetch: fetchWithTimeout },
  });
}

export async function createSupabaseServerClient(): Promise<SupabaseClient> {
  const config = getSupabaseConfig();
  const cookieStore = await cookies();

  return createServerClient(config.url, config.publicKey, {
    global: { fetch: fetchWithTimeout },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server components cannot always mutate cookies. Route handlers can.
        }
      },
    },
  });
}
