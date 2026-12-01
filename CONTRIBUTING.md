# Contributing

Use Node.js 24 and `npm ci`. Run `npm run dev:offline` for a local preview or `npm run dev` for frontend editing. Run `npm run check` before opening a pull request.

## Produce and volume

The product uses approximate whole-item volumes, never edible-portion weight ratios. Add produce identities and artwork in `data/seed-produce.json`, and typical outer dimensions (centimeters) in `lib/volume.ts`. Document estimates honestly; do not label editorial or AI dimensions as measured data. Legacy seed weights remain only as provenance.

All estimation is automatic. Do not introduce measurement forms, editable estimates, sliders, warning panels or explanatory copy into the main screen. The only setup is a due date and produce choice.

## Cartoon piles

Use soft picture-book cartoon illustrations of one intact whole fruit or vegetable, with multiple resting views and consistent lighting. Bundled transparent atlases and their generation prompts live in `public/produce-cartoon/` and `docs/CARTOON_ASSETS.md`. Keep the illustration static, without motion animation. Each rendered item represents one whole fruit or vegetable. Keep individual count accounting, deterministic placement, natural overlap and depth, and a partial final item for fractional counts. Do not substitute a multiplier, cap the item count, or ask an image generator to draw the counted scene. Test small, fractional and late-week piles on a phone. Contributed artwork needs compatible licensing and provenance.

## Resolver and privacy

AI recognizes produce and estimates typical whole-item dimensions. Validate dimensions and supply automatic fallback estimates if the model omits them. Existing cached records must remain usable without asking users to supply measurements. Preserve rate limits, daily quotas and the generation lock.

Never send due dates or pregnancy weeks to the backend. Do not log request bodies or secrets. Use isolated Workers/databases/caches for live contributor previews.
