"use client";

import React, { useEffect, useState } from "react";
import { Shirt, Plus, Sparkles, ShoppingBag, User, Loader2 } from "lucide-react";
import { listItems, listOutfits, getProfile } from "@/lib/api";
import { DEFAULT_PROFILE, type Item, type Outfit, type ProfileData } from "@/lib/types";
import Closet from "@/components/Closet";
import AddItem from "@/components/AddItem";
import Stylist from "@/components/Stylist";
import Shop from "@/components/Shop";
import Profile from "@/components/Profile";

type Tab = "closet" | "add" | "stylist" | "shop" | "me";

const TABS: { key: Tab; label: string; icon: typeof Shirt }[] = [
  { key: "closet", label: "Closet", icon: Shirt },
  { key: "add", label: "Add", icon: Plus },
  { key: "stylist", label: "Stylist", icon: Sparkles },
  { key: "shop", label: "Shop", icon: ShoppingBag },
  { key: "me", label: "Me", icon: User },
];

export default function Home() {
  const [tab, setTab] = useState<Tab>("closet");
  const [items, setItems] = useState<Item[]>([]);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [profile, setProfile] = useState<ProfileData>(DEFAULT_PROFILE);
  const [ready, setReady] = useState(false);

  const reloadItems = () => listItems().then(setItems).catch(() => {});
  const reloadOutfits = () => listOutfits().then(setOutfits).catch(() => {});

  useEffect(() => {
    (async () => {
      await Promise.all([
        reloadItems(),
        reloadOutfits(),
        getProfile().then(setProfile).catch(() => {}),
      ]);
      setReady(true);
    })();
  }, []);

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      <div className="mx-auto max-w-3xl px-4 pb-28 pt-6">
        {/* header */}
        <div className="mb-6 flex items-end justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.25em] text-amber-700">
              Digital Wardrobe
            </div>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">The Closet</h1>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold tabular-nums">{items.length}</div>
            <div className="text-[11px] uppercase tracking-widest text-stone-400">pieces</div>
          </div>
        </div>

        {!ready ? (
          <div className="flex items-center gap-2 py-20 text-stone-400">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading your closet
          </div>
        ) : (
          <>
            {tab === "closet" && (
              <Closet
                items={items}
                outfits={outfits}
                onReloadItems={reloadItems}
                onReloadOutfits={reloadOutfits}
              />
            )}
            {tab === "add" && <AddItem onSaved={reloadItems} goCloset={() => setTab("closet")} />}
            {tab === "stylist" && (
              <Stylist
                items={items}
                profile={profile}
                outfits={outfits}
                onReloadOutfits={reloadOutfits}
              />
            )}
            {tab === "shop" && <Shop />}
            {tab === "me" && <Profile profile={profile} setProfile={setProfile} />}
          </>
        )}
      </div>

      {/* bottom nav */}
      <div className="fixed inset-x-0 bottom-0 border-t border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={
                  "flex flex-1 flex-col items-center gap-1 py-3 text-[11px] font-medium " +
                  (active ? "text-stone-900" : "text-stone-400")
                }
              >
                <Icon className={"h-5 w-5 " + (active ? "" : "opacity-70")} strokeWidth={active ? 2.4 : 1.8} />
                {t.label}
                <span className={"h-0.5 w-6 rounded-full " + (active ? "bg-amber-600" : "bg-transparent")} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
