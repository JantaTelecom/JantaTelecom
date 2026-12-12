import { NextResponse } from "next/server";
import {
  ADMIN_CREDENTIALS,
  clearAdminSession,
  getAdminSession,
  setAdminSession,
  verifyPassword,
} from "@/lib/auth";
import { findStaffByEmail } from "@/lib/db";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase/config";

async function syncOwnerWithSupabase(email: string, password: string): Promise<void> {
  if (!isSupabaseConfigured()) return;

  try {
    const adminClient = createSupabaseAdminClient();
    const users = await adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (users.error) throw users.error;

    let user = users.data.users.find((candidate) => candidate.email?.toLowerCase() === email.toLowerCase());
    if (!user) {
      const created = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: "Janta Telecom Owner" },
      });
      if (created.error) throw created.error;
      user = created.data.user;
    }
    if (!user) throw new Error("Supabase admin user could not be created.");

    const profile = await adminClient.from("admin_users").upsert(
      {
        id: user.id,
        email,
        full_name: "Janta Telecom Owner",
        role: "OWNER",
        branch_id: "ALL",
        is_active: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    if (profile.error) throw profile.error;

    const client = await createSupabaseServerClient();
    const signedIn = await client.auth.signInWithPassword({ email, password });
    if (signedIn.error) throw signedIn.error;
  } catch (error) {
    console.warn("Supabase admin session was not established; local admin session remains active.", error);
  }
}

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
      if (isSupabaseConfigured()) {
        try {
          const supabase = await createSupabaseServerClient();
          await supabase.auth.signOut();
        } catch (error) {
          console.warn("Supabase admin logout failed.", error);
        }
      }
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
      await syncOwnerWithSupabase(ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);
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
