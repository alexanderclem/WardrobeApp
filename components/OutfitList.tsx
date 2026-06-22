"use client";

import React from "react";
import { Layers, Trash2 } from "lucide-react";
import { deleteOutfit } from "@/lib/api";
import type { Item, Outfit } from "@/lib/types";
import { Empty } from "./ui";

export default function OutfitList({
  outfits,
  items,
  onReload,
}: {
  outfits: Outfit[];
  items: Item[];
  onReload: () => void;
}) {
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));

  async function remove(o: Outfit) {
    await deleteOutfit(o.id);
    onReload();
  }

  if (outfits.length === 0) {
    return (
      <Empty
        icon={Layers}
        title="No saved outfits"
        hint="Tap pieces in the Pieces tab to build a fit, or let the Stylist make one."
      />
    );
  }

  return (
    <div className="space-y-3">
      {outfits.map((o) => (
        <div key={o.id} className="rounded-2xl border border-stone-200 bg-white p-3">
          <div className="mb-2 flex items-center justify-between">
            <div className="text-sm font-semibold">{o.name}</div>
            <button onClick={() => remove(o)} className="text-stone-400">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {o.item_ids.map((id) =>
              byId[id] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={id} src={byId[id].image_url} alt="" className="h-20 w-20 shrink-0 rounded-lg object-cover" />
              ) : (
                <div
                  key={id}
                  className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-[10px] text-stone-400"
                >
                  removed
                </div>
              )
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
