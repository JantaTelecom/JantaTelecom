import { redirect } from "next/navigation";
import { AdminLoginClient } from "@/components/AdminLoginClient";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect("/admin");
  return <AdminLoginClient />;
}

