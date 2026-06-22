"use client";

import React, { useRef, useState } from "react";
import { Camera, Upload, Loader2, Check, RefreshCw, Sparkles } from "lucide-react";
import { fileToDataURL } from "@/lib/image";
import { buildLocalDraft } from "@/lib/colors";
import { catalog, createItem } from "@/lib/api";
import { CATEGORIES, type ItemAttributes } from "@/lib/types";
import { Field, SectionLabel } from "./ui";

export default function AddItem({
  onSaved,
  goCloset,
}: {
  onSaved: () => void;
  goCloset: () => void;
}) {
  const [image, setImage] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [enhanced, setEnhanced] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<ItemAttributes | null>(null);
  const [err, setErr] = useState("");
  const camRef = useRef<HTMLInputElement>(null);
  const upRef = useRef<HTMLInputElement>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr("");
    setDraft(null);
    setEnhanced(false);
    const url = await fileToDataURL(file);
    setImage(url);
    runLocal(url);
    e.target.value = "";
  }

  // Free, instant: colors + a starting category, no API call.
  async function runLocal(url: string) {
    setReading(true);
    try {
      setDraft(await buildLocalDraft(url));
    } catch {
      setErr("Could not read the image.");
    } finally {
      setReading(false);
    }
  }

  // Optional, costs one Claude call: fills subtype, fabric, formality, warmth.
  async function enhance() {
    if (!image) return;
    setEnhancing(true);
    setErr("");
    try {
      setDraft(await catalog(image));
      setEnhanced(true);
    } catch (e: any) {
      setErr(e.message || "Enhance failed.");
    } finally {
      setEnhancing(false);
    }
  }

  async function save() {
    if (!image || !draft) return;
    setSaving(true);
    try {
      await createItem(image, draft);
      reset();
      onSaved();
      goCloset();
    } catch (e: any) {
      setErr(e.message || "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  function reset() {
    setImage(null);
    setDraft(null);
    setEnhanced(false);
    setErr("");
  }

  return (
    <div>
      <SectionLabel>Add a piece</SectionLabel>

      {!image && (
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => camRef.current?.click()}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-white py-10 text-stone-700 transition hover:border-amber-500 hover:text-amber-700"
          >
            <Camera className="h-7 w-7" />
            <span className="text-sm font-medium">Take photo</span>
          </button>
          <button
            onClick={() => upRef.current?.click()}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-white py-10 text-stone-700 transition hover:border-amber-500 hover:text-amber-700"
          >
            <Upload className="h-7 w-7" />
            <span className="text-sm font-medium">Upload</span>
          </button>
          <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={handleFile} />
          <input ref={upRef} type="file" accept="image/*" hidden onChange={handleFile} />
          <p className="col-span-2 mt-1 text-xs text-stone-500">
            Shoot the item flat or on a hanger against a plain background for the cleanest read.
          </p>
        </div>
      )}

      {image && (
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <div className="flex gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt="new piece" className="h-32 w-32 shrink-0 rounded-xl object-cover" />
            <div className="flex-1">
              {reading && (
                <div className="flex items-center gap-2 text-sm text-stone-500">
                  <Loader2 className="h-4 w-4 animate-spin" /> Reading colors
                </div>
              )}
              {err && <div className="text-sm text-red-600">{err}</div>}
              {draft && (
                <div className="space-y-2">
                  <Field label="Name">
                    <input
                      value={draft.name}
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                      className="w-full rounded-lg border border-stone-200 px-2 py-1.5 text-sm"
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Category">
                      <select
                        value={draft.category}
                        onChange={(e) => setDraft({ ...draft, category: e.target.value as ItemAttributes["category"] })}
                        className="w-full rounded-lg border border-stone-200 px-2 py-1.5 text-sm capitalize"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Formality">
                      <select
                        value={draft.formality}
                        onChange={(e) => setDraft({ ...draft, formality: e.target.value as ItemAttributes["formality"] })}
                        className="w-full rounded-lg border border-stone-200 px-2 py-1.5 text-sm"
                      >
                        {["casual", "smart-casual", "formal"].map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  <Field label="Colors (comma separated)">
                    <input
                      value={draft.colors.join(", ")}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          colors: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                        })
                      }
                      className="w-full rounded-lg border border-stone-200 px-2 py-1.5 text-sm"
                    />
                  </Field>
                </div>
              )}
            </div>
          </div>

          {draft && (
            <div className="mt-3 rounded-xl bg-stone-50 px-3 py-2 text-xs text-stone-500">
              Colors and a starting category are filled in locally, free. Set the category, then save — or tap
              Enhance to have AI add subtype, fabric, formality and warmth.
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              onClick={reset}
              className="rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-600"
            >
              Cancel
            </button>

            {draft && !enhanced && (
              <button
                onClick={enhance}
                disabled={enhancing}
                className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800 disabled:opacity-50"
              >
                {enhancing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                Enhance with AI
              </button>
            )}
            {enhanced && (
              <span className="flex items-center gap-1 text-xs font-medium text-amber-700">
                <Check className="h-3.5 w-3.5" /> AI enhanced
              </span>
            )}
            {!enhancing && err && image && (
              <button
                onClick={enhance}
                className="flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-2 text-sm"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Retry
              </button>
            )}

            <button
              disabled={!draft || reading || saving}
              onClick={save}
              className="ml-auto flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Add to closet
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
