# Attribution and data provenance

Little Produce grew out of Ira Rickman's Strawberry Baby Size project. It is a separate application, repository and deployment. Its calendar behavior carries forward that project's completed-week convention.

## Code and bundled artwork

Source code and original SVG artwork in `components/ProduceArt.tsx`, `components/Receptacle.tsx`, and `public/icon.svg` are provided under the MIT license. No proprietary strawberry image set, private repository history, or third-party photos are bundled. Fonts and emoji appearance are provided by the visitor's operating system.

## Produce weights

U.S. Department of Agriculture, Agricultural Research Service, FoodData Central. USDA data are public domain / CC0. See [data/SOURCES.md](data/SOURCES.md) for exact records, portions, derivations and verification dates. Each sourced item links to its record.

Weights describe edible material. Sizes vary. No cup-to-item or volume-to-mass conversion is used. Partial portions such as wedges, halves and slices are rejected. Missing countable portions require a user-supplied estimate; custom weights stay local and are never added to the shared catalog.

## Weekly weights

Numerical estimates in `lib/pregnancy.ts` were verified against the gestational-age (LMP) column of [UNSW Embryology, Fetal Development — Length — Weight](https://embryology.med.unsw.edu.au/embryology/index.php?title=Fetal_Development), accessed 2026-11-24. This is a factual numerical transcription with attribution, not a reproduction of the site's prose or images. MIT covers the implementation, not a claim of ownership over source material.

Weeks 8–42 support comparisons. Weeks 1–7 have no numeric estimate. Values are illustrative, not individualized clinical information. Weeks are completed gestational weeks; dates outside the range use week 1 or 42.

## Runtime images

Custom illustrations use [Cloudflare Workers AI / FLUX.1 schnell](https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/). Provider and model terms apply. These runtime images are stored in the deployment's KV cache, not bundled in this repository or automatically relicensed as MIT. Stored metadata records the provider/model, item and generation time. Illustrations can be imperfect; individual quantities and labels are controlled by application code.
