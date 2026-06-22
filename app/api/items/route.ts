import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { getItems, createItem } from "@/lib/db";
import type { ItemAttributes } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

function rawBase64(s: string) {
  return s.includes(",") ? s.split(",")[1] : s;
}

export async function GET() {
  try {
    const items = await getItems();
    return NextResponse.json({ items });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { imageBase64, item } = (await req.json()) as {
      imageBase64: string;
      item: ItemAttributes;
    };
    if (!imageBase64 || !item) {
      return NextResponse.json({ error: "Missing image or item." }, { status: 400 });
    }
    const id = "i_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const buffer = Buffer.from(rawBase64(imageBase64), "base64");
    const blob = await put(`items/${id}.jpg`, buffer, {
      access: "public",
      contentType: "image/jpeg",
    });
    await createItem(id, blob.url, item);
    return NextResponse.json({ item: { id, image_url: blob.url, ...item } });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
