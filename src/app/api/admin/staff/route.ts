import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  createStaffUser,
  findStaffByEmail,
  listStaffUsers,
  toggleStaffActive,
} from "@/lib/db";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ staff: listStaffUsers() });
}

export async function POST(req: Request) {
  const admin = await getAdminSession();
  if (!admin || admin.role === "STAFF") {
    return NextResponse.json(
      { error: "Owner access required to manage staff." },
      { status: 403 }
    );
  }
  const body = (await req.json()) as {
    name?: string;
    email?: string;
    password?: string;
    role?: "OWNER" | "STAFF";
    branchId?: string;
  };
  if (!body.name?.trim() || !body.email?.trim() || !body.password || body.password.length < 6) {
    return NextResponse.json(
      { error: "Name, email, and password (min 6 chars) are required." },
      { status: 400 }
    );
  }
  if (findStaffByEmail(body.email)) {
    return NextResponse.json(
      { error: "A staff member with this email already exists." },
      { status: 409 }
    );
  }
  const created = createStaffUser({
    name: body.name,
    email: body.email,
    password: body.password,
    role: body.role || "STAFF",
    branchId: body.branchId || "WADALA_WEST",
  });
  return NextResponse.json({ member: created, staff: listStaffUsers() }, { status: 201 });
}

export async function PATCH(req: Request) {
  const admin = await getAdminSession();
  if (!admin || admin.role === "STAFF") {
    return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  }
  const body = (await req.json()) as { id?: number; isActive?: boolean };
  if (!body.id || body.isActive === undefined) {
    return NextResponse.json({ error: "Staff ID and status required." }, { status: 400 });
  }
  toggleStaffActive(body.id, body.isActive);
  return NextResponse.json({ staff: listStaffUsers() });
}
