import { NextResponse } from "next/server";
import { getItems, getProfile } from "@/lib/db";
import { shopRecs } from "@/lib/anthropic";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST() {
  try {
    const [items, profile] = await Promise.all([getItems(), getProfile()]);
    const recs = await shopRecs(items, profile);
    return NextResponse.json({ recs });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
