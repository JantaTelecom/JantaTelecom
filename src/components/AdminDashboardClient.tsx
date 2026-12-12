"use client";

import { AdminPanelClient } from "./AdminPanelClient";

export function AdminDashboardClient() {
  return <AdminPanelClient admin={{ email: "", role: "OWNER", name: "Administrator", branchId: "ALL" }} />;
}
