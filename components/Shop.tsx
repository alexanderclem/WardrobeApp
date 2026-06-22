"use client";

import React, { useState } from "react";
import { ShoppingBag, Loader2, Search } from "lucide-react";
import { shop } from "@/lib/api";
import type { ShopRec } from "@/lib/types";
import { SectionLabel } from "./ui";

export default function Shop() {
  const [busy, setBusy] = useState(false);
  const [recs, setRecs] = useState<ShopRec[] | null>(null);
  const [err, setErr] = useState("");

  async function run() {
    setBusy(true);
    setErr("");
    setRecs(null);
    try {
      setRecs(await shop());
    } catch (e: any) {
      setErr(e.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const shopUrl = (q: string) =>
    "https://www.google.com/search?tbm=shop&q=" + encodeURIComponent(q);

  return (
    <div>
      <SectionLabel>Shop the gaps</SectionLabel>
      <p className="mb-3 text-sm text-stone-500">
        Picks are chosen to fill what your closet is missing. Each opens a live shopping search so you see real
        products and prices.
      </p>

      <button
        onClick={run}
        disabled={busy}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 py-3 font-medium text-white disabled:opacity-50"
      >
        {busy ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Thinking
          </>
        ) : (
          <>
            <ShoppingBag className="h-4 w-4" /> Recommend pieces
          </>
        )}
      </button>
      {err && <div className="mt-3 text-sm text-red-600">{err}</div>}

      {recs && (
        <div className="mt-4 space-y-3">
          {recs.map((r, idx) => (
            <div key={idx} className="rounded-2xl border border-stone-200 bg-white p-4">
              <div className="text-[11px] uppercase tracking-widest text-amber-700">
                {r.category} · {r.color}
              </div>
              <div className="mt-0.5 font-semibold capitalize">{r.name}</div>
              <p className="mt-1 text-sm text-stone-600">{r.why}</p>
              <a
                href={shopUrl(r.searchQuery || r.name)}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-2 text-sm font-medium text-stone-800 hover:border-amber-500"
              >
                <Search className="h-3.5 w-3.5" /> Shop this
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
