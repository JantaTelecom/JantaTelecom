import { NextResponse } from "next/server";
import { listBranches } from "@/lib/db";
import { getPublicCmsCatalog } from "@/lib/cms-catalog";

export async function GET() {
  return NextResponse.json({
    catalog: await getPublicCmsCatalog(),
    branches: listBranches(),
  });
}
