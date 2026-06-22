"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { saveProfile } from "@/lib/api";
import type { ProfileData } from "@/lib/types";
import { Field, SectionLabel } from "./ui";

const FIELDS: [keyof ProfileData, string, string][] = [
  ["age", "Age", "21"],
  ["height", "Height", "5'11 / 180cm"],
  ["skinTone", "Skin tone", "fair, olive, tan, deep..."],
  ["hairColor", "Hair", "dark brown"],
  ["eyeColor", "Eyes", "hazel"],
  ["favoriteColors", "Colors you like", "navy, olive, cream"],
  ["avoidColors", "Colors to avoid", "neon, orange"],
];

export default function Profile({
  profile,
  setProfile,
}: {
  profile: ProfileData;
  setProfile: (p: ProfileData) => void;
}) {
  const [saved, setSaved] = useState(false);

  function set(k: keyof ProfileData, v: string) {
    setProfile({ ...profile, [k]: v });
    setSaved(false);
  }

  async function save() {
    await saveProfile(profile);
    setSaved(true);
  }

  return (
    <div>
      <SectionLabel>Your profile</SectionLabel>
      <p className="mb-3 text-sm text-stone-500">
        The stylist uses this to flatter your build and coloring.
      </p>

      <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Sex">
            <select
              value={profile.sex}
              onChange={(e) => set("sex", e.target.value)}
              className="w-full rounded-lg border border-stone-200 px-2 py-2 text-sm"
            >
              {["Male", "Female", "Nonbinary"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="Build">
            <select
              value={profile.build}
              onChange={(e) => set("build", e.target.value)}
              className="w-full rounded-lg border border-stone-200 px-2 py-2 text-sm"
            >
              {["Slim", "Athletic", "Average", "Broad", "Tall", "Short"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {FIELDS.map(([k, label, ph]) => (
            <Field key={k} label={label}>
              <input
                value={profile[k]}
                placeholder={ph}
                onChange={(e) => set(k, e.target.value)}
                className="w-full rounded-lg border border-stone-200 px-2 py-2 text-sm"
              />
            </Field>
          ))}
        </div>

        <Field label="Style goals">
          <textarea
            value={profile.styleGoals}
            onChange={(e) => set("styleGoals", e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-stone-200 px-2 py-2 text-sm"
          />
        </Field>

        <button
          onClick={save}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 py-3 font-medium text-white"
        >
          {saved ? (
            <>
              <Check className="h-4 w-4" /> Saved
            </>
          ) : (
            "Save profile"
          )}
        </button>
      </div>
    </div>
  );
}
