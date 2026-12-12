import { NextResponse } from "next/server";
import {
  clearCustomerSession,
  getCustomerSession,
  setCustomerSession,
  verifyPassword,
} from "@/lib/auth";
import {
  createOrGetCustomer,
  findCustomerByMobileOrEmail,
  getCustomerById,
} from "@/lib/db";
import { mirrorCustomer } from "@/lib/supabase/mirror";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ customer: null });
  }
  const customer = getCustomerById(session.customerId);
  return NextResponse.json({ customer });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      action?: string;
      identifier?: string;
      mobile?: string;
      email?: string;
      fullName?: string;
      password?: string;
    };

    if (body.action === "logout") {
      await clearCustomerSession();
      return NextResponse.json({ ok: true });
    }

    if (body.action === "login") {
      const identifier = (body.identifier || body.mobile || body.email || "").trim();
      const password = body.password || "";
      if (!identifier || !password) {
        return NextResponse.json(
          { error: "Please enter your mobile number/email and password." },
          { status: 400 }
        );
      }

      const found = findCustomerByMobileOrEmail(identifier);
      if (!found || !verifyPassword(password, found.passwordHash)) {
        return NextResponse.json(
          { error: "Invalid mobile/email or password." },
          { status: 401 }
        );
      }

      await setCustomerSession({
        customerId: found.id,
        mobile: found.mobile,
        fullName: found.fullName,
      });

      return NextResponse.json({
        customer: {
          id: found.id,
          fullName: found.fullName,
          mobile: found.mobile,
          email: found.email,
          createdAt: found.createdAt,
        },
      });
    }

    if (body.action === "register") {
      const fullName = (body.fullName || "").trim();
      const mobile = (body.mobile || "").replace(/\D/g, "");
      const email = (body.email || "").trim();
      const password = body.password || "";

      if (!fullName || mobile.length !== 10 || !email || password.length < 6) {
        return NextResponse.json(
          {
            error:
              "Valid full name, 10-digit mobile number, email, and password (min 6 chars) are required.",
          },
          { status: 400 }
        );
      }

      const existing = findCustomerByMobileOrEmail(mobile);
      if (existing) {
        return NextResponse.json(
          { error: "An account with this mobile number already exists. Please sign in." },
          { status: 409 }
        );
      }

      const customer = createOrGetCustomer({ fullName, mobile, email, password });
      await mirrorCustomer({
        legacyId: customer.id,
        fullName: customer.fullName,
        mobile: customer.mobile,
        email: customer.email,
      });
      await setCustomerSession({
        customerId: customer.id,
        mobile: customer.mobile,
        fullName: customer.fullName,
      });

      return NextResponse.json({ customer }, { status: 201 });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Authentication failed." },
      { status: 500 }
    );
  }
}
