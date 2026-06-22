-- Run this against your Neon/Postgres database, or just POST /api/setup once after deploy.
create table if not exists items (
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
);

create table if not exists outfits (
  id text primary key,
  name text not null,
  item_ids jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists profile (
  id text primary key default 'me',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);
