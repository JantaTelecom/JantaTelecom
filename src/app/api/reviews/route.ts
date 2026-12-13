import { NextResponse } from "next/server";
import { getFeaturedReviews } from "@/lib/cms";

export async function GET() {
  return NextResponse.json({ reviews: await getFeaturedReviews() });
}
