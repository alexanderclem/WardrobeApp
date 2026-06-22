import { NextResponse } from "next/server";
import { catalogImage } from "@/lib/anthropic";

export const runtime = "nodejs";
export const maxDuration = 30;

function rawBase64(s: string) {
  return s.includes(",") ? s.split(",")[1] : s;
}

export async function POST(req: Request) {
  try {
    const { imageBase64 } = await req.json();
    if (!imageBase64) return NextResponse.json({ error: "No image provided." }, { status: 400 });
    const attributes = await catalogImage(rawBase64(imageBase64));
    return NextResponse.json({ attributes });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
