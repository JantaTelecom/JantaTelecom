import { NextResponse } from "next/server";
import { listBranches, listServiceCatalog } from "@/lib/db";

export async function GET() {
  return NextResponse.json({
    catalog: listServiceCatalog(false),
    branches: listBranches(),
  });
}
