# Contributing

Use Node.js 24 and `npm ci`. Run `npm run dev:offline` for a complete local preview without credentials. `npm run dev` is frontend-only. Run `npm run check` before opening a pull request and `npm run format` for formatting.

## Add a seed item

Seed entries improve offline support and avoid repeat calls for popular choices. Free-text selection is not limited to seeds.

1. Verify a countable whole-item edible portion in a primary source. Record its exact USDA ID and portion. Do not substitute cups, wedges, slices or inferred volume.
2. Add `data/seed-produce.json` fields: ID, singular/plural names, exact aliases, grams, portion, source URL/label, emoji, color and illustration kind.
3. Record the derivation and date in `data/SOURCES.md`. Do not guess values.
4. Improve the original SVG when needed. Contributed artwork requires provenance and compatible licensing.
5. Run checks. Review a tiny fraction, a normal quantity, and a late-week quantity with every item shown on desktop and mobile.

## Resolver changes

AI identifies names and draws one item. It must not invent source-backed weights or draw a counted weekly scene. Preserve custom-weight fallback, attribution, input bounds, global quotas and the generation lock. Add regression coverage for portion-selection mistakes.

Test ambiguous names, typos, uncommon items without usable portions, non-produce input, provider failure and quota exhaustion. Mock providers in unit tests. Use a separate Worker/database/cache for live previews and never expose production secrets to untrusted fork PRs.

## Privacy

Never send due dates, pregnancy weeks or custom weights to the backend. Do not log bodies or secrets. Document privacy implications of new integrations. Preserve clearing preferences and operation when local storage is blocked.
