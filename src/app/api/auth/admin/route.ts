import { NextResponse } from "next/server";
import {
  ADMIN_CREDENTIALS,
  clearAdminSession,
  getAdminSession,
  setAdminSession,
  verifyPassword,
} from "@/lib/auth";
import { findStaffByEmail } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({ admin: session });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      action?: string;
      email?: string;
      password?: string;
    };

    if (body.action === "logout") {
      await clearAdminSession();
      return NextResponse.json({ ok: true });
    }

    const email = (body.email || "").trim();
    const password = body.password || "";

    // Check env override owner login first
    if (
      email.toLowerCase() === ADMIN_CREDENTIALS.email.toLowerCase() &&
      password === ADMIN_CREDENTIALS.password
    ) {
      await setAdminSession(ADMIN_CREDENTIALS.email, {
        name: "Janta Telecom Owner",
        role: "OWNER",
        branchId: "ALL",
      });
      return NextResponse.json({
        admin: {
          email: ADMIN_CREDENTIALS.email,
          name: "Janta Telecom Owner",
          role: "OWNER",
          branchId: "ALL",
        },
      });
    }

    // Check staff_users table (Owner or Branch Staff)
    const staff = findStaffByEmail(email);
    if (staff && staff.isActive && verifyPassword(password, staff.passwordHash)) {
      await setAdminSession(staff.email, {
        staffId: staff.id,
        name: staff.name,
        role: staff.role,
        branchId: staff.branchId,
      });
      return NextResponse.json({
        admin: {
          staffId: staff.id,
          email: staff.email,
          name: staff.name,
          role: staff.role,
          branchId: staff.branchId,
        },
      });
    }

    return NextResponse.json(
      { error: "Invalid admin / staff email or password." },
      { status: 401 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Admin login error." },
      { status: 500 }
    );
  }
}
