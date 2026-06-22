import Anthropic from "@anthropic-ai/sdk";
import type { Item, ItemAttributes, ProfileData, StylistResult, ShopRec } from "./types";
import { CATEGORIES } from "./types";

let _client: Anthropic | null = null;
function client(): Anthropic {
  if (!_client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");
    _client = new Anthropic({ apiKey });
  }
  return _client;
}
const MODEL = "claude-sonnet-4-6";

function textOf(msg: Anthropic.Message): string {
  return msg.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n");
}

export function extractJSON<T = unknown>(text: string): T | null {
  let t = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  try {
    return JSON.parse(t) as T;
  } catch {
    /* fall through */
  }
  const firstObj = t.indexOf("{");
  const firstArr = t.indexOf("[");
  let start = -1;
  let close = "}";
  if (firstArr !== -1 && (firstObj === -1 || firstArr < firstObj)) {
    start = firstArr;
    close = "]";
  } else {
    start = firstObj;
  }
  if (start === -1) return null;
  const end = t.lastIndexOf(close);
  try {
    return JSON.parse(t.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}

const profileLine = (p: ProfileData) =>
  `${p.age || "?"}yo ${p.sex}, build: ${p.build || "n/a"}, height: ${p.height || "n/a"}, ` +
  `skin: ${p.skinTone || "n/a"}, hair: ${p.hairColor || "n/a"}, eyes: ${p.eyeColor || "n/a"}. ` +
  `Likes: ${p.favoriteColors || "any"}. Avoids: ${p.avoidColors || "none"}. Goals: ${p.styleGoals || "n/a"}.`;

const itemLine = (i: Item) =>
  `${i.id}|${i.name}|${i.category}/${i.subtype || "?"}|colors:${(i.colors || []).join("+") || "?"}|${i.formality || "?"}|warmth:${i.warmth ?? "?"}`;

/* ------------------------------- catalog ------------------------------- */
export async function catalogImage(base64: string): Promise<ItemAttributes> {
  const msg = await client().messages.create({
    model: MODEL,
    max_tokens: 1000,
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: "image/jpeg", data: base64 } },
          {
            type: "text",
            text:
              "You are a wardrobe cataloging assistant. Identify the single main clothing item in this photo. " +
              "Return ONLY a JSON object, no prose, with keys: " +
              'name (short label, e.g. "Olive oxford shirt"), ' +
              "category (one of: outerwear, top, bottom, footwear, accessory), " +
              "subtype, colors (array of 1-3 color words), pattern, material (best guess), " +
              "formality (one of: casual, smart-casual, formal), warmth (integer 1-5), " +
              "seasons (array from: spring, summer, fall, winter).",
          },
        ],
      },
    ],
  });
  const j = extractJSON<Partial<ItemAttributes>>(textOf(msg));
  if (!j) throw new Error("Could not read the item from the photo.");
  return {
    name: j.name || "Untitled piece",
    category: CATEGORIES.includes(j.category as any) ? (j.category as ItemAttributes["category"]) : "top",
    subtype: j.subtype || "",
    colors: Array.isArray(j.colors) ? j.colors : [],
    pattern: j.pattern || "",
    material: j.material || "",
    formality: (j.formality as ItemAttributes["formality"]) || "casual",
    warmth: Number(j.warmth) || 3,
    seasons: Array.isArray(j.seasons) ? j.seasons : [],
  };
}

/* ------------------------------- stylist ------------------------------- */
export async function styleOutfit(args: {
  items: Item[];
  profile: ProfileData;
  temp: number;
  condition: string;
  occasion: string;
}): Promise<StylistResult> {
  const list = args.items.map(itemLine).join("\n");
  const msg = await client().messages.create({
    model: MODEL,
    max_tokens: 1000,
    messages: [
      {
        role: "user",
        content:
          "You are a sharp personal stylist. Build one complete outfit ONLY from the wardrobe below.\n\n" +
          "Wearer: " + profileLine(args.profile) + "\n" +
          "Weather: " + args.temp + "C, " + args.condition + ". Occasion: " + args.occasion + ".\n\n" +
          "Wardrobe (id|name|category|colors|formality|warmth):\n" + list + "\n\n" +
          "Pick a top and bottom at minimum, footwear if available, outerwear only if the weather calls for it, " +
          "and one accessory if it improves the look. Match formality to the occasion and warmth to the temperature. " +
          "Consider the wearer's coloring. Return ONLY JSON: " +
          '{"name":"short fit name","itemIds":["..."],"rationale":"one sentence on why it works",' +
          '"tip":"one specific styling tip"}. Use only ids that appear in the wardrobe.',
      },
    ],
  });
  const j = extractJSON<StylistResult>(textOf(msg));
  if (!j || !Array.isArray(j.itemIds)) throw new Error("Could not build an outfit.");
  return j;
}

/* -------------------------------- shop --------------------------------- */
export async function shopRecs(items: Item[], profile: ProfileData): Promise<ShopRec[]> {
  const counts: Record<string, number> = {};
  items.forEach((i) => (counts[i.category] = (counts[i.category] || 0) + 1));
  const summary = CATEGORIES.map((c) => `${c}: ${counts[c] || 0}`).join(", ");
  const colors =
    [...new Set(items.flatMap((i) => i.colors || []))].slice(0, 12).join(", ") || "none yet";

  const msg = await client().messages.create({
    model: MODEL,
    max_tokens: 1000,
    messages: [
      {
        role: "user",
        content:
          "You are a menswear stylist helping someone shop. Recommend 4 specific pieces to buy that fill real " +
          "gaps and maximize the number of outfits they can make.\n\n" +
          "Wearer: " + profileLine(profile) + "\n" +
          "Current wardrobe counts: " + summary + ". Existing colors: " + colors + ".\n\n" +
          "Favor versatile, well-fitting staples appropriate to their goals and coloring. " +
          "Return ONLY a JSON array of 4 objects with keys: " +
          'name (specific, e.g. "slim straight mid-wash jeans"), category, color, ' +
          "why (one sentence on the gap it fills), searchQuery (good text to search a shopping site).",
      },
    ],
  });
  const j = extractJSON<ShopRec[]>(textOf(msg));
  if (!Array.isArray(j)) throw new Error("Could not generate shopping picks.");
  return j;
}
