import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import type { Item, ItemAttributes, Outfit, ProfileData } from "./types";
import { DEFAULT_PROFILE } from "./types";

// Lazily constructed so importing this module (e.g. during `next build`)
// never throws when DATABASE_URL is absent.
let _sql: NeonQueryFunction<false, false> | null = null;
function getSql(): NeonQueryFunction<false, false> {
  if (!_sql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    _sql = neon(url);
  }
  return _sql;
}
const sql: NeonQueryFunction<false, false> = ((...args: any[]) =>
  (getSql() as any)(...args)) as NeonQueryFunction<false, false>;

/* ------------------------------- schema -------------------------------- */
export async function initSchema() {
  await sql`create table if not exists items (
    id text primary key,
    name text not null,
    category text not null,
    subtype text,
    colors jsonb default '[]'::jsonb,
    pattern text,
    material text,
    formality text,
    warmth int,
    seasons jsonb default '[]'::jsonb,
    image_url text not null,
    created_at timestamptz default now()
  )`;
  await sql`create table if not exists outfits (
    id text primary key,
    name text not null,
    item_ids jsonb default '[]'::jsonb,
    created_at timestamptz default now()
  )`;
  await sql`create table if not exists profile (
    id text primary key default 'me',
    data jsonb not null default '{}'::jsonb,
    updated_at timestamptz default now()
  )`;
}

/* -------------------------------- items -------------------------------- */
export async function getItems(): Promise<Item[]> {
  const rows = await sql`select * from items order by created_at desc`;
  return rows as Item[];
}

export async function createItem(
  id: string,
  imageUrl: string,
  a: ItemAttributes
): Promise<void> {
  await sql`insert into items
    (id, name, category, subtype, colors, pattern, material, formality, warmth, seasons, image_url)
    values (
      ${id}, ${a.name}, ${a.category}, ${a.subtype},
      ${JSON.stringify(a.colors)}::jsonb, ${a.pattern}, ${a.material},
      ${a.formality}, ${a.warmth}, ${JSON.stringify(a.seasons)}::jsonb, ${imageUrl}
    )`;
}

export async function getItem(id: string): Promise<Item | null> {
  const rows = await sql`select * from items where id = ${id}`;
  return (rows[0] as Item) ?? null;
}

export async function deleteItem(id: string): Promise<void> {
  await sql`delete from items where id = ${id}`;
}

/* ------------------------------- outfits ------------------------------- */
export async function getOutfits(): Promise<Outfit[]> {
  const rows = await sql`select * from outfits order by created_at desc`;
  return rows as Outfit[];
}

export async function createOutfit(
  id: string,
  name: string,
  itemIds: string[]
): Promise<void> {
  await sql`insert into outfits (id, name, item_ids)
    values (${id}, ${name}, ${JSON.stringify(itemIds)}::jsonb)`;
}

export async function deleteOutfit(id: string): Promise<void> {
  await sql`delete from outfits where id = ${id}`;
}

/* ------------------------------- profile ------------------------------- */
export async function getProfile(): Promise<ProfileData> {
  const rows = await sql`select data from profile where id = 'me'`;
  const data = (rows[0] as { data?: Partial<ProfileData> } | undefined)?.data;
  return { ...DEFAULT_PROFILE, ...(data ?? {}) };
}

export async function saveProfile(data: ProfileData): Promise<void> {
  await sql`insert into profile (id, data, updated_at)
    values ('me', ${JSON.stringify(data)}::jsonb, now())
    on conflict (id) do update set data = excluded.data, updated_at = now()`;
}
