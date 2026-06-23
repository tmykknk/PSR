---
name: personal-spotify-ranking
description: Scaffolds a personal music-stats web app that reads a user's real play counts from the Last.fm API (top tracks/artists by scrobble count, by period) entirely from the browser - no backend, no Spotify OAuth, no server secrets. Deployable as a free static export. Use this when the user specifically wants real personal play counts (not just Spotify's affinity ranking), already has or is willing to connect Spotify-to-Last.fm scrobbling, and wants the simplest possible hosting story. If the user needs other Spotify data Last.fm can't provide - playlists, saved library, currently playing, or anything requiring real Spotify track IDs - use the sibling skill `spotify-web-api-app` instead.
---

# Spotify Stats via Last.fm (Client-Only)

Helps build personal music dashboards that read a user's scrobble history
(top tracks/artists, with real play counts) directly from the Last.fm
public API. Because it never touches Spotify's OAuth layer and holds no
server-side secret, it can ship as a 100% static export.

## Core architecture constraints

- **Zero server.** Configure Next.js with `output: 'export'`. No API
  routes, no SSR, no serverless functions.
- **Direct browser fetching.** Last.fm's read endpoints support CORS, so
  the browser can call `ws.audioscrobbler.com` directly.
- **Client-side credentials, with an honest tradeoff.** The user enters
  their Last.fm API key and username once via an in-app form; both are
  saved in `localStorage` so the app stays static. Be precise about what
  this does and doesn't buy: there's no backend secret to leak, but the
  key itself **is** sent to Last.fm on every request from the browser and
  is readable by anyone with access to that browser/devtools. This is a
  reasonable tradeoff for a personal tool with a read-only key (Last.fm
  keys are rate-limited, not account-access credentials) - it is not
  "credential-free," just server-free. Don't reuse this pattern for any
  credential with broader access (e.g. never do this with a Spotify
  client secret).

## Target directory & build steps

1. **Copy `assets/nextjs-template/`** as the project root.
2. The whole app lives in `src/app/page.tsx` as a single client component
   (`"use client"`) - state, fetch logic, and rendering together. Keep it
   that way unless the feature genuinely needs more structure; splitting
   a ~400-line single-screen app into multiple files adds navigation
   overhead without benefit here.
3. **Run locally**: `pnpm install && pnpm run dev` (`http://127.0.0.1:3000`).
4. **Static export**: `pnpm run build` produces an `out/` folder of plain
   HTML/CSS/JS - deployable to any static host (Vercel, Cloudflare Pages,
   GitHub Pages, etc.) for free.

## Common pitfalls to avoid

- **Don't require `.env.local` in production.** Static exports bake env
  vars in at *build* time, which defeats the point of a per-user runtime
  config. Use the `localStorage` setup form for runtime credentials;
  reserve `NEXT_PUBLIC_*` env vars only as an optional default for local
  dev.
- **Artist images are essentially never real.** This isn't an edge case -
  Last.fm's artist image pipeline has returned empty strings or a generic
  placeholder for the vast majority of artists for years now (confirmed
  via Last.fm's own support forum as recently as March 2026). Track/album
  art is comparatively more often populated, but still check it, don't
  assume it. Design for this rather than fighting it: pick the first
  non-empty size across the `image` array (don't hardcode one size like
  `"medium"`), and fall back to a deliberate placeholder (e.g. a
  monogram) rather than an emoji or a broken `<img>` - a missing photo
  should look intentional, not broken.
- **Building a Spotify search/deep link from Last.fm data.** Last.fm
  gives no Spotify ID, so the only way to link out to Spotify is a search
  URL: `https://open.spotify.com/search/${encodeURIComponent(query)}`.
  The classic bug is building `query` from field names that don't exist
  on the Last.fm response (e.g. `item.title`/`item.subtitle` instead of
  the real `name`/`artist.name`) combined with a defensive
  `.filter(Boolean).join(' ')` - that pattern silently turns missing
  fields into an empty string instead of throwing, so every generated
  link quietly degrades to `https://open.spotify.com/search/` with
  nothing after it. Always build this from the exact field names in the
  Last.fm response shape, and prefer letting it break loudly in dev
  (e.g. via TypeScript's real types) over a fallback that hides the bug.
- **Period controls should stay scan-friendly.** On the default dashboard, render the six period choices as a responsive grid: two columns on mobile, three on small tablet widths, and a single six-column row on desktop (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-6`). This keeps the ranking controls above the list without wrapping unpredictably on desktop.
- **Artist thumbnails must always render as an image element.** Use a real URL when Last.fm returns one; otherwise generate a small inline SVG data URL with the artist initial and render it through the same `<img>` path. This avoids empty image boxes while preserving consistent layout.
- **`playcount` is a string, not a number.** Last.fm returns it as
  `"42"`; call `parseInt()` before formatting or comparing.
