"use client";

import React, { useState } from "react";
import { Shirt, Trash2, Check, X } from "lucide-react";
import { deleteItem, createOutfit } from "@/lib/api";
import { CATEGORIES, type Category, type Item, type Outfit } from "@/lib/types";
import { Chip, Empty } from "./ui";
import OutfitList from "./OutfitList";

const SLOT_ORDER: Category[] = ["outerwear", "top", "bottom", "footwear", "accessory"];

export default function Closet({
  items,
  outfits,
  onReloadItems,
  onReloadOutfits,
}: {
  items: Item[];
  outfits: Outfit[];
  onReloadItems: () => void;
  onReloadOutfits: () => void;
}) {
  const [view, setView] = useState<"items" | "outfits">("items");
  const [filter, setFilter] = useState<"all" | Category>("all");
  const [sel, setSel] = useState<Partial<Record<Category, Item | null>>>({});
  const [name, setName] = useState("");

  const shown = filter === "all" ? items : items.filter((i) => i.category === filter);
  const selItems = Object.values(sel).filter(Boolean) as Item[];

  function toggle(item: Item) {
    setSel((s) => ({
      ...s,
      [item.category]: s[item.category]?.id === item.id ? null : item,
    }));
  }

  async function remove(item: Item) {
    await deleteItem(item.id);
    setSel((s) => {
      const n = { ...s };
      if (n[item.category]?.id === item.id) n[item.category] = null;
      return n;
    });
    onReloadItems();
  }

  async function saveOutfit() {
    if (selItems.length < 2) return;
    await createOutfit(name.trim() || "Outfit " + (outfits.length + 1), selItems.map((i) => i.id));
    setSel({});
    setName("");
    onReloadOutfits();
    setView("outfits");
  }

  if (items.length === 0) {
    return (
      <Empty
        icon={Shirt}
        title="Your closet is empty"
        hint="Add a few pieces and they'll show up here, tagged and ready to combine."
      />
    );
  }

  return (
    <div>
      <div className="mb-4 flex gap-1 rounded-xl bg-stone-200 p-1 text-sm">
        {([["items", "Pieces"], ["outfits", "Outfits"]] as const).map(([k, l]) => (
          <button
            key={k}
            onClick={() => setView(k)}
            className={
              "flex-1 rounded-lg py-1.5 font-medium transition " +
              (view === k ? "bg-white shadow-sm" : "text-stone-500")
            }
          >
            {l}
          </button>
        ))}
      </div>

      {view === "items" && (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            <Chip active={filter === "all"} onClick={() => setFilter("all")}>
              All
            </Chip>
            {CATEGORIES.map((c) => (
              <Chip key={c} active={filter === c} onClick={() => setFilter(c)}>
                {c}
              </Chip>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {shown.map((item) => {
              const picked = sel[item.category]?.id === item.id;
              return (
                <div
                  key={item.id}
                  className={
                    "group relative overflow-hidden rounded-2xl border bg-white transition " +
                    (picked ? "border-amber-500 ring-2 ring-amber-200" : "border-stone-200")
                  }
                >
                  <button onClick={() => toggle(item)} className="block w-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image_url} alt={item.name} className="aspect-square w-full object-cover" />
                  </button>
                  {picked && (
                    <div className="absolute left-2 top-2 rounded-full bg-amber-600 p-1 text-white">
                      <Check className="h-3.5 w-3.5" />
                    </div>
                  )}
                  <button
                    onClick={() => remove(item)}
                    className="absolute right-2 top-2 rounded-full bg-white/80 p-1.5 text-stone-500 opacity-0 transition group-hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <div className="px-2.5 py-2">
                    <div className="truncate text-sm font-medium">{item.name}</div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-stone-400">
                      <span className="capitalize">{item.category}</span>
                      <span>·</span>
                      <span className="truncate">{(item.colors || []).slice(0, 2).join(", ")}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {view === "outfits" && <OutfitList outfits={outfits} items={items} onReload={onReloadOutfits} />}

      {/* build tray */}
      {view === "items" && selItems.length > 0 && (
        <div className="fixed inset-x-0 bottom-[68px] z-10">
          <div className="mx-auto max-w-3xl px-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-3 shadow-lg">
              <div className="no-scrollbar mb-2 flex items-center gap-2 overflow-x-auto">
                {SLOT_ORDER.map((slot) =>
                  sel[slot] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={slot} src={sel[slot]!.image_url} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                  ) : null
                )}
                <div className="ml-auto flex shrink-0 items-center gap-2">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name this fit"
                    className="w-32 rounded-lg border border-stone-200 px-2 py-1.5 text-sm"
                  />
                  <button
                    onClick={saveOutfit}
                    disabled={selItems.length < 2}
                    className="rounded-lg bg-stone-900 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-40"
                  >
                    Save
                  </button>
                  <button onClick={() => setSel({})} className="rounded-lg p-1.5 text-stone-400">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
