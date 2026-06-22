"use client";

import type { ItemAttributes } from "./types";

/* A curated named palette. Pixels are quantized to the nearest entry,
   which gives us human color names for free. */
const PALETTE: [string, [number, number, number]][] = [
  ["black", [26, 26, 26]],
  ["charcoal", [54, 69, 79]],
  ["gray", [128, 128, 128]],
  ["silver", [192, 192, 192]],
  ["white", [245, 245, 245]],
  ["cream", [245, 240, 225]],
  ["beige", [217, 200, 169]],
  ["tan", [210, 180, 140]],
  ["khaki", [179, 162, 106]],
  ["brown", [107, 68, 35]],
  ["maroon", [110, 20, 20]],
  ["red", [192, 57, 43]],
  ["orange", [230, 126, 34]],
  ["mustard", [212, 160, 23]],
  ["yellow", [241, 196, 15]],
  ["olive", [112, 130, 56]],
  ["green", [39, 174, 96]],
  ["teal", [26, 188, 156]],
  ["navy", [31, 42, 68]],
  ["denim", [74, 98, 118]],
  ["blue", [46, 111, 219]],
  ["light blue", [127, 179, 213]],
  ["purple", [142, 68, 173]],
  ["pink", [241, 148, 138]],
];

function nearest(r: number, g: number, b: number): string {
  let best = PALETTE[0][0];
  let bestD = Infinity;
  for (const [name, [pr, pg, pb]] of PALETTE) {
    const d = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2;
    if (d < bestD) {
      bestD = d;
      best = name;
    }
  }
  return best;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Extract up to `max` dominant color names from an image data URL. */
export async function extractColors(dataUrl: string, max = 3): Promise<string[]> {
  const img = await loadImage(dataUrl);
  const w = 80;
  const h = Math.max(1, Math.round((img.height / img.width) * w));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, w, h);

  // Sample the center 80% to dampen the influence of a plain background.
  const x0 = Math.floor(w * 0.1);
  const y0 = Math.floor(h * 0.1);
  const data = ctx.getImageData(x0, y0, w - 2 * x0, h - 2 * y0).data;

  const counts: Record<string, number> = {};
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue; // skip transparent
    const name = nearest(data[i], data[i + 1], data[i + 2]);
    counts[name] = (counts[name] || 0) + 1;
    total++;
  }
  if (total === 0) return [];

  let ranked = Object.entries(counts)
    .map(([name, n]) => ({ name, share: n / total }))
    .sort((a, b) => b.share - a.share);

  // If the top color is white and clearly a background (dominant but with a
  // real runner-up), demote it so the actual garment color leads.
  if (ranked.length > 1 && ranked[0].name === "white" && ranked[0].share > 0.45 && ranked[1].share > 0.12) {
    ranked = [...ranked.slice(1), ranked[0]];
  }

  return ranked
    .filter((c) => c.share >= 0.08)
    .slice(0, max)
    .map((c) => c.name);
}

/** Build a complete, savable draft locally with zero AI calls. */
export async function buildLocalDraft(dataUrl: string): Promise<ItemAttributes> {
  let colors: string[] = [];
  try {
    colors = await extractColors(dataUrl);
  } catch {
    colors = [];
  }
  const lead = colors[0] ? colors[0][0].toUpperCase() + colors[0].slice(1) : "New";
  return {
    name: `${lead} piece`,
    category: "top", // a starting point you confirm with one tap
    subtype: "",
    colors,
    pattern: "",
    material: "",
    formality: "casual",
    warmth: 3,
    seasons: [],
  };
}
