# Attribution and data provenance

Little Produce grew out of Ira Rickman's Strawberry Baby Size project. It is a separate application, repository and deployment. Its calendar behavior carries forward that project's completed-week convention.

## Code and bundled artwork

Source code, original SVG artwork, and generated cartoon assets in `public/produce-cartoon/` are provided under the MIT license. The cartoon assets were generated with the built-in image generation tool; [prompts and provenance](docs/CARTOON_ASSETS.md) are included. Earlier photographic source assets are retained in `public/produce-photo/` with their historical prompts in `docs/PHOTO_ASSETS.md`. No proprietary strawberry image set, private repository history, or third-party stock photos are bundled. Fonts and emoji appearance are provided by the visitor's operating system.

## Volume model

See [data/SOURCES.md](data/SOURCES.md) for the fetal-volume model, primary study links, editorial interpolations, typical produce dimensions and rendering assumptions. Pineapple uses published measurements. The other produce dimensions are estimates. The whole-produce comparison no longer uses USDA edible weights. Legacy seed weight fields are retained only as historical provenance from public-domain USDA records.

## Runtime images

Four individual cartoon views for custom produce use [Cloudflare Workers AI / FLUX.2 klein 9B](https://developers.cloudflare.com/workers-ai/models/flux-2-klein-9b/). Provider and model terms apply. These runtime images are stored in the deployment's KV cache, not bundled in this repository or automatically relicensed as MIT. Stored metadata records the provider/model, item and generation time. Generated images can be imperfect; individual quantities and labels are controlled by application code.
