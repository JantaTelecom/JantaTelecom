"use client";

import { useEffect } from "react";
import { getBrowserSupabaseClient } from "@/lib/supabase/browser";

export function AdminRealtimeSync({ onChange }: { onChange: () => void }) {
  useEffect(() => {
    const client = getBrowserSupabaseClient();
    if (!client) return;

    let refreshTimer: number | null = null;
    const scheduleRefresh = () => {
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        refreshTimer = null;
        onChange();
      }, 300);
    };

    const channel = client
      .channel("janta-admin-live-sync")
      .on("postgres_changes", { event: "*", schema: "public", table: "service_applications" }, scheduleRefresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "application_events" }, scheduleRefresh)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "cms_publication_state" }, scheduleRefresh)
      .subscribe();

    return () => {
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      void client.removeChannel(channel);
    };
  }, [onChange]);

  return null;
}

