# Little Produce

A mobile pregnancy app that shows an approximate weekly baby volume with a fruit or vegetable you choose.

**[Try Little Produce](https://little-produce.route-runner.workers.dev)**

Type a fruit or vegetable, set a due date, and see the completed pregnancy week through week 42. The app estimates whole-item volume automatically and draws a naturally settled pile with one instance for every item in the displayed count. Users never enter or edit measurements.

## Features

- Due date and selected produce saved on the device, including migration from earlier saved preferences.
- Automatic whole-item volume comparisons using measured references where available and typical dimensions otherwise.
- An irregular, depth-sorted pile with individual rotations, overlap, contact shadows and an approximate scale bar.
- A fixed, deterministic item count, including a partial final item when needed. No grid, tile pattern, or quantity multipliers.
- Completed weeks 41 and 42 continue after the due date.
- No week slider, comparison panel, medical disclaimer, or editable estimates in the interface.
- Thirteen bundled produce choices with four cartoon illustrations each, matching illustrated bowls/baskets/trays, and automatically generated views for free-text choices.

The model and its approximations are documented in [data/SOURCES.md](data/SOURCES.md). Fruit sizes vary. The comparison uses the volume of the fruit itself, excluding air between pieces in the pile. Perspective and occlusion mean some pieces sit behind others; the renderer still places the exact displayed quantity.

## Run locally without credentials

Use Node.js 24 and npm:

```sh
npm ci
npm run dev:offline
```

Open `http://localhost:8788`. Offline mode supports the thirteen bundled items, due dates, the completed week, and automatic volume estimates. It gives an explicit message when a new name requires the live resolver, and does not call AI services.

For fast frontend editing, `npm run dev` starts Next.js at `http://localhost:3100`. Only bundled choices work on this frontend-only server; `/api/*` routes run in the Worker preview.

## Checks

```sh
npm run check
npm run format
```

Tests cover date boundaries, invalid dates, fractions, exact pile counts, volume estimates, legacy preferences, aliases, and API boundaries. `next build` exports the frontend to `out`. Wrangler bundles the Worker at deployment.

## Deploy your own copy

This is an independent project and deployment from Strawberry Baby Size.

1. Fork or clone the repository and run `npm ci`.
2. Authenticate to your Cloudflare account with `npx wrangler login`.
3. Choose a unique Worker name in `wrangler.jsonc`.
4. Create your own storage:

   ```sh
   npx wrangler d1 create my-little-produce
   npx wrangler kv namespace create MY_LITTLE_PRODUCE_ART
   ```

5. Replace `database_name`, `database_id`, and the KV namespace `id` in `wrangler.jsonc` with your returned values. Keep binding names `DB` and `ART`. Checked-in resource IDs identify this project's deployment; they are not credentials and do not grant access.
6. Initialize and deploy:

   ```sh
   npm run db:remote
   npm run deploy
   ```

Workers AI is configured through the `AI` binding, using `@cf/meta/llama-3.1-8b-instruct-fast` for names and `@cf/black-forest-labs/flux-2-klein-9b` for pictures. No browser-visible API keys are used. Cloudflare AI availability, account limits, and billing apply.

### Limits and caching

`DAILY_IMAGES` defaults to 12 image calls (three sets of four views) and `DAILY_RESOLUTIONS` to 50 per UTC day across all visitors. Each new illustration set reserves all four calls atomically before generation. Failed attempts count. Set either to `0` to disable that operation. These are operation limits, not a guaranteed currency spending cap; configure provider budgets or billing alerts separately.

There are 15 mutations allowed per IP per minute. Quota keys store a hash salted by the minute, not the raw IP, and expire. Cross-site mutations and oversized/invalid inputs are rejected. The global limits apply even when visitors change IPs.

Normalized produce records and aliases live in D1. Generated image bytes live in Workers KV and are reused for every week. Art cache version 4 keeps four views per item; earlier photographic styles upgrade automatically when selected. Concurrent generation requests use a database lock; other visitors poll the record. Failed jobs can retry after one minute, stale locks after three minutes. KV propagation can briefly delay a new image at another location; the UI has a fallback. No background queue or automatic generation retry can incur unbounded usage.

## Privacy

Due dates and current weeks stay on your device. The produce API receives the produce name; the host processes ordinary HTTP metadata such as IP addresses. New produce names are sent to Workers AI, which returns approximate whole-item dimensions. Canonical produce records and images are shared across visitors. Don't enter personal details in the produce field. Remove saved preferences using the browser’s site-data controls.

There are no accounts, analytics scripts, external fonts, or user databases. Worker observability is disabled by default. Hosting providers may maintain infrastructure logs.

## Architecture

- `app/`, `components/`: Next.js/React static frontend and counted illustrated piles.
- `lib/pregnancy.ts`: calendar arithmetic, the weekly volume model and quantity formatting.
- `lib/volume.ts`, `lib/pile.ts`: automatic produce estimates and deterministic pile geometry.
- `data/seed-produce.json`: initial produce identities and legacy weight provenance, not an allowlist; active dimensions are in `lib/volume.ts`.
- `worker/index.ts`: resolution, dimension estimation, AI illustration, caching and quotas.
- `migrations/`: D1 schema.
- `wrangler.offline.jsonc`: isolated local development without AI bindings.

Cartoon asset paths and generation prompts are in [docs/CARTOON_ASSETS.md](docs/CARTOON_ASSETS.md). The illustrations are static; there is no motion animation.

See [CONTRIBUTING.md](CONTRIBUTING.md) and [ATTRIBUTION.md](ATTRIBUTION.md).

## Release and rollback

CI runs type checking, lint, tests, dependency auditing and a production build on pushes and pull requests. Deploy with `npm run deploy` after checks pass. External fork PRs run without production secrets. Use a separate Worker and separate storage for live contributor previews.

```sh
npx wrangler deployments list
npx wrangler rollback <version-id>
```

Worker rollback does not revert D1 or KV. Keep migrations compatible with the previous release; back up before destructive schema changes. The initial schema is additive.

## License

Code and bundled artwork: MIT. USDA data: public domain / CC0. Other provenance and runtime-image terms are documented in [ATTRIBUTION.md](ATTRIBUTION.md).
