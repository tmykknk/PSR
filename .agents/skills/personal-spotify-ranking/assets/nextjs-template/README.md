# Personal Spotify Ranking Asset Template

This asset is intentionally minimal. It provides reusable building blocks for
the skill, not a complete music ranking application.

Included:

- Last.fm TypeScript interfaces in `src/app/lib/types.ts`
- Generic Last.fm/browser helpers in `src/app/lib/lastfm.ts`
- A configuration form skeleton in `src/app/components/ConfigPanel.tsx`
- A small `src/app/page.tsx` that only demonstrates the form shell

Not included:

- Ranking fetch workflows
- Track/artist rendering
- Album or artist image enrichment
- Spotify search/deep-link logic

Add project-specific behavior in the generated app, not in this asset template.
