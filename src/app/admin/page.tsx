import { redirect } from "next/navigation";
import { AdminPanelClient } from "@/components/AdminPanelClient";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string | string[] }>;
}) {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  const section = (await searchParams).section;
  return <AdminPanelClient admin={admin} initialTab={Array.isArray(section) ? section[0] : section} />;
}
