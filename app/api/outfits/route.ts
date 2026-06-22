import { NextResponse } from "next/server";
import { getOutfits, createOutfit } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const outfits = await getOutfits();
    return NextResponse.json({ outfits });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name, itemIds } = await req.json();
    if (!Array.isArray(itemIds) || itemIds.length === 0) {
      return NextResponse.json({ error: "An outfit needs at least one item." }, { status: 400 });
    }
    const id = "o_" + Date.now().toString(36);
    const finalName = (name || "").trim() || "Outfit";
    await createOutfit(id, finalName, itemIds);
    return NextResponse.json({ outfit: { id, name: finalName, item_ids: itemIds } });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
