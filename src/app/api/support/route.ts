import { NextResponse } from "next/server";
import { getCustomerSession } from "@/lib/auth";
import {
  createSupportTicket,
  getCustomerById,
  listSupportTickets,
} from "@/lib/db";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ tickets: listSupportTickets(session.customerId) });
}

export async function POST(req: Request) {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }
  const customer = getCustomerById(session.customerId);
  if (!customer) {
    return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  }

  const body = (await req.json()) as {
    orderId?: string;
    category?: "COMPLAINT" | "REFUND" | "QUERY";
    subject?: string;
    message?: string;
  };

  if (!body.subject?.trim() || !body.message?.trim()) {
    return NextResponse.json(
      { error: "Subject and message are required." },
      { status: 400 }
    );
  }

  const ticket = createSupportTicket({
    orderId: body.orderId?.trim() || null,
    customerId: customer.id,
    customerName: customer.fullName,
    customerMobile: customer.mobile,
    category: body.category || "QUERY",
    subject: body.subject.trim(),
    message: body.message.trim(),
  });

  return NextResponse.json({ ticket }, { status: 201 });
}
