"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, Loader2, Cloud } from "lucide-react";
import { stylist, createOutfit } from "@/lib/api";
import { useWeather } from "@/hooks/useWeather";
import type { Item, Outfit, ProfileData, StylistResult } from "@/lib/types";
import { Field, SectionLabel } from "./ui";
import OutfitList from "./OutfitList";

const CONDITIONS = ["Clear", "Cloudy", "Rain", "Snow", "Wind"];
const OCCASIONS = [
  "Everyday",
  "Class / casual",
  "Smart casual",
  "Date",
  "Office",
  "Going out",
  "Workout",
  "Travel",
];

export default function Stylist({
  items,
  outfits,
  onReloadOutfits,
}: {
  items: Item[];
  profile: ProfileData;
  outfits: Outfit[];
  onReloadOutfits: () => void;
}) {
  const { weather, loading: wLoading } = useWeather();
  const [temp, setTemp] = useState(18);
  const [cond, setCond] = useState("Clear");
  const [occasion, setOccasion] = useState("Smart casual");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<(StylistResult & { picked: Item[] }) | null>(null);
  const [err, setErr] = useState("");

  // seed sliders from live weather once it loads
  useEffect(() => {
    if (weather) {
      setTemp(weather.temp);
      setCond(weather.condition);
    }
  }, [weather]);

  const byId = Object.fromEntries(items.map((i) => [i.id, i]));

  async function run() {
    setBusy(true);
    setErr("");
    setResult(null);
    try {
      const r = await stylist({ temp, condition: cond, occasion });
      const picked = r.itemIds.map((id) => byId[id]).filter(Boolean) as Item[];
      setResult({ ...r, picked });
    } catch (e: any) {
      setErr(e.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function saveResult() {
    if (!result) return;
    await createOutfit(result.name || "Stylist fit", result.picked.map((i) => i.id));
    onReloadOutfits();
  }

  return (
    <div>
      <SectionLabel>Build me a fit</SectionLabel>

      <div className="rounded-2xl border border-stone-200 bg-white p-4">
        {weather && (
          <div className="mb-3 flex items-center gap-1.5 text-xs text-stone-500">
            <Cloud className="h-3.5 w-3.5" /> Using your local weather: {weather.temp}C, {weather.condition}
          </div>
        )}
        {wLoading && (
          <div className="mb-3 flex items-center gap-1.5 text-xs text-stone-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Checking the weather
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Field label={"Temperature  " + temp + "C"}>
            <input
              type="range"
              min={-10}
              max={40}
              value={temp}
              onChange={(e) => setTemp(Number(e.target.value))}
              className="w-full accent-amber-600"
            />
          </Field>
          <Field label="Conditions">
            <select
              value={cond}
              onChange={(e) => setCond(e.target.value)}
              className="w-full rounded-lg border border-stone-200 px-2 py-2 text-sm"
            >
              {CONDITIONS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Occasion">
          <select
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            className="w-full rounded-lg border border-stone-200 px-2 py-2 text-sm"
          >
            {OCCASIONS.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </Field>

        <button
          onClick={run}
          disabled={busy}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 py-3 font-medium text-white disabled:opacity-50"
        >
          {busy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Styling
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" /> Generate outfit
            </>
          )}
        </button>
        {err && <div className="mt-3 text-sm text-red-600">{err}</div>}
      </div>

      {result && (
        <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-base font-semibold">{result.name}</div>
            <button
              onClick={saveResult}
              className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm font-medium"
            >
              Save fit
            </button>
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {result.picked.map((i) => (
              <div key={i.id} className="shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.image_url} alt={i.name} className="h-28 w-28 rounded-xl object-cover" />
                <div className="mt-1 w-28 truncate text-xs text-stone-600">{i.name}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-stone-700">{result.rationale}</p>
          {result.tip && (
            <p className="mt-2 rounded-lg bg-white/70 px-3 py-2 text-sm">
              <span className="font-medium">Tip. </span>
              {result.tip}
            </p>
          )}
        </div>
      )}

      <div className="mt-6">
        <SectionLabel>Saved outfits</SectionLabel>
        <OutfitList outfits={outfits} items={items} onReload={onReloadOutfits} />
      </div>
    </div>
  );
}
