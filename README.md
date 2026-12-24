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
- 121 built-in choices with exact aliases and automatic portion illustrations. Newly recognized produce renders locally using its shape, dimensions, skin color and texture.

The model and its approximations are documented in [data/SOURCES.md](data/SOURCES.md). Fruit sizes vary. The comparison uses the volume of the fruit itself, excluding air between pieces in the pile. Perspective and occlusion mean some pieces sit behind others; the renderer still places the exact displayed quantity.

## Run locally without credentials

Use Node.js 24 and npm:

```sh
npm ci
npm run dev:offline
```

Open `http://localhost:8788`. Offline mode supports the 121 built-in items, due dates, completed weeks and automatic volume comparisons. Unfamiliar names need the live resolver.

For fast frontend editing, `npm run dev` starts Next.js at `http://localhost:3100`. Only bundled choices work on this frontend-only server; `/api/*` routes run in the Worker preview.

## Checks

```sh
npm run check
npm run format
```

Release checks validate aliases, measurement sources, cut geometry, the image files, custom name resolution and all 4,235 catalog comparisons across weeks 8–42. `next build` exports the frontend to `out`. Wrangler bundles the Worker at deployment.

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

The `AI` binding uses `@cf/meta/llama-3.3-70b-instruct-fp8-fast` for text recognition and size estimates. The app never requests paid image generation. Cloudflare account limits and billing still apply to text lookups.

### Limits and caching

The catalog and stored names work without a model call. `DAILY_RESOLUTIONS` permits up to 200 uncached text lookups per UTC day across all visitors. Each attempt reserves one call, including failures. Setting it to `0` disables new lookups. Image rendering has no daily quota. Review [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) and configure account alerts for your deployment.

There are 15 mutations allowed per IP per minute. Quota keys store a hash salted by the minute, not the raw IP, and expire. Cross-site mutations and oversized/invalid inputs are rejected. The global limits apply even when visitors change IPs.

D1 stores canonical produce records and aliases, including singular and plural names. The renderer uses static art or draws the resolved shape in the browser. Old KV artwork remains readable for compatibility. The local illustration stays visible if a legacy image cannot load. The legacy art POST endpoint has no generation side effects.

## Privacy

Due dates and current weeks stay on your device. The catalog is searched locally first. For other choices the produce API receives only a name. The host processes ordinary HTTP metadata including IP addresses. Uncached names go to Workers AI. Canonical produce records and aliases are shared across visitors. Avoid personal details in the produce field. Browser site-data controls remove saved preferences.

There are no accounts, analytics scripts, external fonts, or user databases. Worker observability is disabled by default. Hosting providers may maintain infrastructure logs.

## Architecture

- `app/`, `components/`: Next.js/React static frontend and counted illustrated piles.
- `lib/pregnancy.ts`: calendar arithmetic, the weekly volume model and quantity formatting.
- `lib/volume.ts`, `lib/pile.ts`: automatic produce estimates and deterministic pile geometry.
- `data/produce-profiles.ts` and `data/references.ts` hold dimensions, shapes, synonyms and study values. `data/seed-produce.json` retains the historical USDA provenance for the original choices.
- `worker/index.ts` handles text lookup, caching, rate limits and access to historical art.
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
