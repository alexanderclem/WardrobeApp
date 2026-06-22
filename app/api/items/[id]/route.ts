import { NextResponse } from "next/server";
import { del } from "@vercel/blob";
import { getItem, deleteItem } from "@/lib/db";

export const runtime = "nodejs";

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const item = await getItem(params.id);
    await deleteItem(params.id);
    if (item?.image_url) {
      try {
        await del(item.image_url);
      } catch {
        /* blob may already be gone; ignore */
      }
    }
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
