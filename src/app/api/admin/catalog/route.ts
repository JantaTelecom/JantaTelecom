import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { isOwner } from "@/lib/admin-access";
import {
  createServiceCatalogEntry,
  listServiceCatalog,
  updateServiceCatalogItem,
} from "@/lib/db";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ catalog: listServiceCatalog(true) });
}

export async function PATCH(req: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isOwner(admin)) {
    return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  }
  const body = (await req.json()) as {
    id?: number;
    price?: number;
    timeline?: string;
    isActive?: boolean;
    subServiceName?: string;
  };
  if (!body.id) {
    return NextResponse.json({ error: "Service ID is required." }, { status: 400 });
  }
  updateServiceCatalogItem(body.id, {
    price: body.price,
    timeline: body.timeline,
    isActive: body.isActive,
    subServiceName: body.subServiceName,
  });
  return NextResponse.json({ catalog: listServiceCatalog(true) });
}

export async function POST(req: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isOwner(admin)) {
    return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  }
  const body = (await req.json()) as {
    moduleSlug?: string;
    moduleTitle?: string;
    category?: string;
    subServiceName?: string;
    price?: number;
    timeline?: string;
    description?: string;
  };
  if (!body.moduleSlug || !body.subServiceName || !body.price) {
    return NextResponse.json(
      { error: "Module, sub-service name, and price are required." },
      { status: 400 }
    );
  }
  const created = createServiceCatalogEntry({
    moduleSlug: body.moduleSlug,
    moduleTitle: body.moduleTitle || body.moduleSlug,
    category: body.category || "Citizen Welfare",
    subServiceName: body.subServiceName,
    price: Number(body.price),
    timeline: body.timeline || "3–7 Working Days",
    description: body.description || "Custom digital documentation service.",
  });
  return NextResponse.json({ item: created, catalog: listServiceCatalog(true) }, { status: 201 });
}
