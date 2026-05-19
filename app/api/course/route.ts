import { NextResponse } from "next/server";
import { mockCourse } from "@/app/lib/mock-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Mock-first: a 7-day course generator returns the mock plan after a small
// fake "thinking" delay so the UI gets a nice loading state. This keeps the
// hackathon demo snappy and deterministic.
export async function POST() {
  await new Promise((r) => setTimeout(r, 900));
  return NextResponse.json({ days: mockCourse });
}
