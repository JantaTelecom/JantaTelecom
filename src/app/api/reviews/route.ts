import { NextResponse } from "next/server";
import { getPublicReviews } from "@/lib/cms";

export async function GET() {
  return NextResponse.json({ reviews: await getPublicReviews() });
}
