export type Category = "outerwear" | "top" | "bottom" | "footwear" | "accessory";

export interface ItemAttributes {
  name: string;
  category: Category;
  subtype: string;
  colors: string[];
  pattern: string;
  material: string;
  formality: "casual" | "smart-casual" | "formal";
  warmth: number; // 1-5
  seasons: string[];
}

export interface Item extends ItemAttributes {
  id: string;
  image_url: string;
  created_at?: string;
}

export interface Outfit {
  id: string;
  name: string;
  item_ids: string[];
  created_at?: string;
}

export interface ProfileData {
  age: string;
  sex: string;
  height: string;
  build: string;
  skinTone: string;
  hairColor: string;
  eyeColor: string;
  favoriteColors: string;
  avoidColors: string;
  styleGoals: string;
}

export interface StylistResult {
  name: string;
  itemIds: string[];
  rationale: string;
  tip: string;
}

export interface ShopRec {
  name: string;
  category: string;
  color: string;
  why: string;
  searchQuery: string;
}

export const CATEGORIES: Category[] = ["outerwear", "top", "bottom", "footwear", "accessory"];

export const DEFAULT_PROFILE: ProfileData = {
  age: "21",
  sex: "Male",
  height: "",
  build: "Athletic",
  skinTone: "",
  hairColor: "",
  eyeColor: "",
  favoriteColors: "",
  avoidColors: "",
  styleGoals: "Minimal, smart casual, earth tones",
};
