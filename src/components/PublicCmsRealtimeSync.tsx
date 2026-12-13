"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getBrowserSupabaseClient } from "@/lib/supabase/browser";

export function PublicCmsRealtimeSync() {
  const pathname = usePathname();
  const router = useRouter();
  const refreshTimer = useRef<number | null>(null);

  const refreshPage = useCallback(() => {
    if (refreshTimer.current !== null) window.clearTimeout(refreshTimer.current);
    refreshTimer.current = window.setTimeout(() => {
      refreshTimer.current = null;
      router.refresh();
    }, 100);
  }, [router]);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    const client = getBrowserSupabaseClient();
    if (!client) return;

    const channel = client
      .channel("janta-public-cms-sync")
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "cms_publication_state" }, refreshPage)
      .subscribe();

    return () => {
      if (refreshTimer.current !== null) {
        window.clearTimeout(refreshTimer.current);
        refreshTimer.current = null;
      }
      void client.removeChannel(channel);
    };
  }, [pathname, refreshPage]);

  return null;
}
