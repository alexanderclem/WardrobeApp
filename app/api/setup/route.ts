import { NextResponse } from "next/server";
import { initSchema } from "@/lib/db";

export const runtime = "nodejs";

export async function POST() {
  try {
    await initSchema();
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
