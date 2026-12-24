# Contributing

Use Node.js 24 and `npm ci`. Run `npm run dev:offline` for a local preview or `npm run dev` for frontend editing. Run `npm run check` before opening a pull request.

## Produce and volume

Add an identity, dimensions (cm), shape, color and aliases in `data/produce-profiles.ts`. Choose one item, not a bunch or an edible portion. Add published references in `data/references.ts` and a plausible volume range in `test/release.test.tsx`. Document the variety and measurement method in `data/SOURCES.md`. Keep estimates distinct from measured values.

All estimation is automatic. Do not introduce measurement forms, editable estimates, sliders, warning panels or explanatory copy into the main screen. The only setup is a due date and produce choice.

## Cartoon piles

Use soft picture-book cartoon illustrations of one intact whole fruit or vegetable, with multiple resting views and consistent lighting. Bundled transparent atlases and their generation prompts live in `public/produce-cartoon/` and `docs/CARTOON_ASSETS.md`. Keep the illustration static, without motion animation. Each rendered item represents one whole fruit or vegetable. Keep individual count accounting, deterministic placement, natural overlap and depth, and a partial final item for fractional counts. Do not substitute a multiplier, cap the item count, or ask an image generator to draw the counted scene. Test small, fractional and late-week piles on a phone. Contributed artwork needs compatible licensing and provenance.

## Resolver and privacy

Workers AI recognizes unfamiliar names and provides size cues as text. Keep the date local, honor the lookup budget and retain automatic estimates when cues are missing. Include any new atlas in `scripts/measure-atlases.mjs` and run it with Node to update `data/art-frames.json`. The release checks recompute this geometry.

Never send due dates or pregnancy weeks to the backend. Do not log request bodies or secrets. Use isolated Workers/databases/caches for live contributor previews.
