import { NextResponse } from "next/server";
import { getItems, getProfile } from "@/lib/db";
import { styleOutfit } from "@/lib/anthropic";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { temp, condition, occasion } = await req.json();
    const [items, profile] = await Promise.all([getItems(), getProfile()]);
    if (items.length < 2) {
      return NextResponse.json({ error: "Add at least a top and a bottom first." }, { status: 400 });
    }
    const result = await styleOutfit({ items, profile, temp, condition, occasion });
    const valid = new Set(items.map((i) => i.id));
    result.itemIds = result.itemIds.filter((id) => valid.has(id));
    if (result.itemIds.length === 0) {
      return NextResponse.json({ error: "The stylist picked items not in your closet. Try again." }, { status: 422 });
    }
    return NextResponse.json({ result });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
