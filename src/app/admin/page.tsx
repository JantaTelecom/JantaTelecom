import { redirect } from "next/navigation";
import { AdminPanelClient } from "@/components/AdminPanelClient";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  return <AdminPanelClient admin={admin} />;
}
