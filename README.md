# The Closet — digital wardrobe + AI stylist

A Next.js app that catalogs your clothes from photos, lets you build outfits, generates weather-aware fits with an AI stylist, and recommends pieces to fill the gaps. Built to deploy on Vercel.

## Stack

- **Next.js 14** (App Router, TypeScript)
- **Anthropic Claude** (`claude-sonnet-4-6`) for cataloging, styling, and shopping recs
- **Vercel Blob** for clothing photos
- **Neon Postgres** for items, outfits, and your profile
- **Open-Meteo** for local weather (free, no key)

## What each part does

| Feature | Where | Notes |
| --- | --- | --- |
| Photo to colors (free) | `lib/colors.ts` | On-device: samples the image on a small canvas and names the dominant colors. No API cost. |
| Starting category (free) | `components/AddItem.tsx` | Defaults to `top`; you confirm or change it with one tap. Garment type is not reliably readable from raw pixels, so this is a default, not a guess. |
| Enhance a piece (optional) | `POST /api/catalog` | Claude vision adds subtype, material, formality, warmth, seasons. One call, only when you tap **Enhance with AI**. |
| Save / list / delete pieces | `app/api/items` | Image goes to Blob, attributes to Postgres |
| Build + save outfits | `app/api/outfits` | Slot-based builder in `components/Closet.tsx` |
| AI stylist | `POST /api/stylist` | Loads your closet + profile server-side, returns one outfit |
| Shop the gaps | `POST /api/shop` | Returns 4 staples, each linking to a live shopping search |
| Weather | `hooks/useWeather.ts` | Browser geolocation + Open-Meteo, seeds the stylist |

## Local setup

```bash
npm install
cp .env.example .env        # fill in the three values
npm run dev                 # http://localhost:3000
```

You need three env vars (see `.env.example`):

- `ANTHROPIC_API_KEY` — from console.anthropic.com
- `DATABASE_URL` — a Neon Postgres connection string
- `BLOB_READ_WRITE_TOKEN` — from a Vercel Blob store (dashboard → Storage)

Create the tables once, either by running `schema.sql` against your database, or by hitting the setup route after the server is up:

```bash
curl -X POST http://localhost:3000/api/setup
```

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. In Vercel, **New Project** → import the repo.
3. Under **Storage**, add a **Neon Postgres** database and a **Blob** store. Vercel injects `DATABASE_URL` and `BLOB_READ_WRITE_TOKEN` automatically.
4. Add `ANTHROPIC_API_KEY` under **Settings → Environment Variables**.
5. Deploy, then run the schema once: `curl -X POST https://<your-app>.vercel.app/api/setup`.

That's it. Open the app, set your profile under **Me**, add a few pieces under **Add**, and the stylist and shop tabs come alive.

## Cost model

Adding a piece is **free**. On photo select, the app fills in a complete, savable draft entirely on-device:

- **Colors** come from sampling the image on a small (80px) canvas, dropping a dominant near-white background, and naming the leading color clusters against a curated palette (`lib/colors.ts`).
- **Category** defaults to `top`. You set the real category with one tap before saving. This is a deliberate default, not an image guess — reliably telling a shirt from trousers from raw pixels needs a real vision model, which is exactly the job of the optional Enhance step.

The only paid call in the add flow is the optional **Enhance with AI** button, which runs Claude vision once for subtype, material, formality, warmth, and seasons. So you can bulk-add a large closet for nothing and only spend on the pieces where the extra detail matters. The stylist and shop tabs use Claude too, but on demand, not per photo.

## The two features that need a paid API

Intentionally left as stubs because they cannot be done well for free:

1. **Find your exact item online** (reverse image search of your own clothes). Wire up SerpAPI's Google Lens endpoint or Bing Visual Search. Add a route like `POST /api/lens` that takes the Blob image URL and returns product matches. The Shop tab already approximates this with attribute-based search.
2. **Real product images in recommendations.** The Shop tab returns text picks and links to a live shopping search. To show product cards with images and prices inline, plug a product API into `app/api/shop/route.ts` and return image URLs alongside each rec.

## Want automatic category without per-photo cost?

Possible, but it is not a heuristic and not free of weight: run a small image classifier in the browser (e.g. TensorFlow.js MobileNet, ~2MB model fetched and cached on first use) and map its labels to the five categories. It adds a real dependency and the model download, and accuracy on flat-lay garment photos is mixed. It is a reasonable upgrade if tap-to-set-category bothers you, but it trades the "cheap and lightweight" property for convenience. Say the word and I can add it as an opt-in path that falls back to the manual dropdown when the model can't load.

## Notes

- Single-user by design (no auth). If you want it private or multi-user, add Clerk or NextAuth and scope the `items`/`outfits`/`profile` rows by a `user_id`.
- Images are compressed client-side to ~720px JPEG before upload to keep Blob usage and latency low (`lib/image.ts`).
- API routes run on the Node runtime with `maxDuration = 30` for the Claude calls. Bump if you hit timeouts on a slower plan.
