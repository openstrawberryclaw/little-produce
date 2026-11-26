# Little Produce

A mobile pregnancy app that compares an approximate weekly baby weight with a fruit or vegetable you choose.

**[Try Little Produce](https://little-produce.route-runner.workers.dev)**

Type any fruit or vegetable, choose a specific variety when asked, and see the most recently completed pregnancy week. Common produce works immediately. New names are identified by Workers AI, matched against USDA portions when possible, and illustrated once for reuse. If a reliable portion is unavailable, enter your own weight; it is clearly labeled as custom.

## Features

- Due date and produce preference saved in your browser.
- Completed pregnancy weeks calculated using local calendar dates.
- One picture per item, with a partial picture for fractions. All items fit together in a bowl, basket, or tray; there are no multipliers or scrolling inside the image.
- Ambiguous names, unavailable weights, image failures, and storage restrictions handled explicitly.
- Twelve USDA-backed produce records and original SVG illustrations for offline development.
- Shared caching, daily operation limits and an atomic image-generation lock.

The comparison is **by weight**, not length or volume. USDA weights are edible portions: an image may show a peel or pit that is excluded from the source weight. Weeks 1–7 have no numeric comparison. This is a playful approximation, not a measurement of an individual baby or medical advice.

## Run locally without credentials

Use Node.js 24 and npm:

```sh
npm ci
npm run dev:offline
```

Open `http://localhost:8788`. Offline mode supports the twelve bundled items, due dates, the completed week, and custom weights. It gives an explicit message when a new name requires the live resolver, and does not call AI services.

For fast frontend editing, `npm run dev` starts Next.js at `http://localhost:3100`. Only bundled choices work on this frontend-only server; `/api/*` routes run in the Worker preview.

## Checks

```sh
npm run check
npm run format
```

Tests cover date boundaries, invalid dates, fractions, actual item counts across all supported weeks, aliases, portion filtering, and API boundaries. `next build` exports the frontend to `out`. Wrangler bundles the Worker at deployment.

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

Workers AI is configured through the `AI` binding, using `@cf/meta/llama-3.1-8b-instruct-fast` for names and `@cf/black-forest-labs/flux-1-schnell` for pictures. No browser-visible API keys are used. Cloudflare AI availability, account limits, and billing apply.

For higher USDA lookup limits, obtain a [FoodData Central key](https://fdc.nal.usda.gov/api-guide/) and set it as a Worker secret:

```sh
npx wrangler secret put USDA_API_KEY
```

Without that secret, lookups use USDA's documented public `DEMO_KEY`, capped at six new lookups per UTC hour (at most twelve USDA requests). Missing results or exhausted quotas lead to the custom-weight flow. Configure your own key for meaningful production traffic. AI is not used to invent weight estimates.

### Limits and caching

`DAILY_IMAGES` defaults to 12 and `DAILY_RESOLUTIONS` to 50 per UTC day across all visitors. Failed attempts count. Set either to `0` to disable that operation. These are operation limits, not a guaranteed currency spending cap; configure provider budgets or billing alerts separately.

There are 15 mutations allowed per IP per minute. Quota keys store a hash salted by the minute, not the raw IP, and expire. Cross-site mutations and oversized/invalid inputs are rejected. The global limits apply even when visitors change IPs.

Normalized produce records and aliases live in D1. Generated image bytes live in Workers KV and are reused for every week. Concurrent generation requests use a database lock; other visitors poll the record. Failed jobs can retry after one minute, stale locks after three minutes. KV propagation can briefly delay a new image at another location; the UI has a fallback. No background queue or automatic generation retry can incur unbounded usage.

## Privacy

Due dates, current weeks, and custom weights stay on your device. The produce API receives the produce name; the host processes ordinary HTTP metadata such as IP addresses. New produce names are sent to Workers AI and recognized names may be sent to USDA. Canonical produce records and illustrations are shared across visitors. Don't enter personal details in the produce field. Remove local data with **About comparisons → Clear saved data**.

There are no accounts, analytics scripts, external fonts, or user databases. Worker observability is disabled by default. Hosting providers may maintain infrastructure logs.

## Architecture

- `app/`, `components/`: Next.js/React static frontend and SVG illustrations.
- `lib/pregnancy.ts`: calendar arithmetic, sourced weekly weights, quantity formatting and individual-item layout.
- `data/seed-produce.json`: verified initial records, not an allowlist.
- `worker/index.ts`: resolution, USDA lookup, AI illustration, caching and quotas.
- `migrations/`: D1 schema.
- `wrangler.offline.jsonc`: isolated local development without AI bindings.

See [CONTRIBUTING.md](CONTRIBUTING.md) and [ATTRIBUTION.md](ATTRIBUTION.md).

## Release and rollback

CI runs type checking, lint, tests, dependency auditing and a production build on pushes and pull requests. Deploy with `npm run deploy` after checks pass. External fork PRs run without production secrets. Use a separate Worker and separate storage for live contributor previews.

```sh
npx wrangler deployments list
npx wrangler rollback <version-id>
```

Worker rollback does not revert D1 or KV. Keep migrations compatible with the previous release; back up before destructive schema changes. The initial schema is additive.

## License

Code and bundled SVG artwork: MIT. USDA data: public domain / CC0. Other provenance and runtime-image terms are documented in [ATTRIBUTION.md](ATTRIBUTION.md).
