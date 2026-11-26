# Attribution and data provenance

Little Produce grew out of Ira Rickman's Strawberry Baby Size project. It is a separate application, repository and deployment. Its calendar behavior carries forward that project's completed-week convention.

## Code and bundled artwork

Source code and original SVG artwork in `components/ProduceArt.tsx`, `components/Receptacle.tsx`, and `public/icon.svg` are provided under the MIT license. No proprietary strawberry image set, private repository history, or third-party photos are bundled. Fonts and emoji appearance are provided by the visitor's operating system.

## Volume model

See [data/SOURCES.md](data/SOURCES.md) for the fetal-volume model, primary study links, editorial interpolations, typical produce dimensions and rendering assumptions. Dimensions are estimates, not measured data. The whole-produce comparison no longer uses USDA edible weights. Legacy seed weight fields are retained only as historical provenance from public-domain USDA records.

## Runtime images

Custom illustrations use [Cloudflare Workers AI / FLUX.1 schnell](https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/). Provider and model terms apply. These runtime images are stored in the deployment's KV cache, not bundled in this repository or automatically relicensed as MIT. Stored metadata records the provider/model, item and generation time. Illustrations can be imperfect; individual quantities and labels are controlled by application code.
