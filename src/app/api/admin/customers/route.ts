import { NextResponse } from "next/server";
import { getRequiredAdmin } from "@/lib/admin-access";
import { listCustomers } from "@/lib/db";

export async function GET(req: Request) {
  const admin = await getRequiredAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const query = new URL(req.url).searchParams.get("query") || "";
  return NextResponse.json({ customers: listCustomers(query) });
}

