"use client";

import { useEffect } from "react";
import { getBrowserSupabaseClient } from "@/lib/supabase/browser";

export function AdminRealtimeSync({ onChange }: { onChange: () => void }) {
  useEffect(() => {
    const client = getBrowserSupabaseClient();
    if (!client) return;

    const channel = client
      .channel("janta-admin-live-sync")
      .on("postgres_changes", { event: "*", schema: "public", table: "service_applications" }, onChange)
      .on("postgres_changes", { event: "*", schema: "public", table: "application_events" }, onChange)
      .on("postgres_changes", { event: "*", schema: "public", table: "services" }, onChange)
      .on("postgres_changes", { event: "*", schema: "public", table: "hero_banners" }, onChange)
      .on("postgres_changes", { event: "*", schema: "public", table: "media_assets" }, onChange)
      .subscribe();

    return () => {
      void client.removeChannel(channel);
    };
  }, [onChange]);

  return null;
}

