# Attribution and data provenance

Little Produce grew out of Ira Rickman's Strawberry Baby Size project. It is a separate application, repository and deployment. Its calendar behavior carries forward that project's completed-week convention.

## Code and bundled artwork

Source code, original SVG artwork, and generated cartoon assets in `public/produce-cartoon/` are provided under the MIT license. The cartoon assets were generated with the built-in image generation tool; [prompts and provenance](docs/CARTOON_ASSETS.md) are included. Earlier photographic source assets are retained in `public/produce-photo/` with their historical prompts in `docs/PHOTO_ASSETS.md`. No proprietary strawberry image set, private repository history, or third-party stock photos are bundled. Fonts and emoji appearance are provided by the visitor's operating system.

## Volume model

See [data/SOURCES.md](data/SOURCES.md) for the weekly model and produce evidence. [The reference table](data/references.ts) links each study value to its source. Remaining dimensions and shape factors are illustrative estimates. Historical USDA public-domain records do not set the comparison.

## Runtime images

The app renders newly recognized items locally. Cached cartoons from earlier versions may still be read from Workers KV. These historical images used [Cloudflare Workers AI / FLUX.2 klein 9B](https://developers.cloudflare.com/workers-ai/models/flux-2-klein-9b/). The original provider terms apply. They are excluded from the repository and its MIT artwork license.
