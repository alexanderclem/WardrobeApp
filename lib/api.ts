"use client";

import type {
  Item,
  ItemAttributes,
  Outfit,
  ProfileData,
  StylistResult,
  ShopRec,
} from "./types";

async function j<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

/* items */
export const listItems = () => fetch("/api/items").then(j<{ items: Item[] }>).then((d) => d.items);

export const catalog = (imageBase64: string) =>
  fetch("/api/catalog", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageBase64 }),
  }).then(j<{ attributes: ItemAttributes }>).then((d) => d.attributes);

export const createItem = (imageBase64: string, item: ItemAttributes) =>
  fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageBase64, item }),
  }).then(j<{ item: Item }>).then((d) => d.item);

export const deleteItem = (id: string) =>
  fetch(`/api/items/${id}`, { method: "DELETE" }).then(j<{ ok: boolean }>);

/* outfits */
export const listOutfits = () =>
  fetch("/api/outfits").then(j<{ outfits: Outfit[] }>).then((d) => d.outfits);

export const createOutfit = (name: string, itemIds: string[]) =>
  fetch("/api/outfits", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, itemIds }),
  }).then(j<{ outfit: Outfit }>).then((d) => d.outfit);

export const deleteOutfit = (id: string) =>
  fetch(`/api/outfits/${id}`, { method: "DELETE" }).then(j<{ ok: boolean }>);

/* profile */
export const getProfile = () =>
  fetch("/api/profile").then(j<{ profile: ProfileData }>).then((d) => d.profile);

export const saveProfile = (profile: ProfileData) =>
  fetch("/api/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profile }),
  }).then(j<{ ok: boolean }>);

/* stylist + shop */
export const stylist = (payload: { temp: number; condition: string; occasion: string }) =>
  fetch("/api/stylist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).then(j<{ result: StylistResult }>).then((d) => d.result);

export const shop = () =>
  fetch("/api/shop", { method: "POST" }).then(j<{ recs: ShopRec[] }>).then((d) => d.recs);
