# Cartoon assets

Generated on 2026-11-30 with the built-in image generation tool, using the previous photographic atlases as edit references. The original transparent PNG alpha is preserved. These are static illustrations, with no motion animation. Four resting views per produce item retain natural variety when the application composes the exact volume-derived count.

The assets in `public/produce-cartoon/` are contributed under the project's MIT license. Earlier reference assets and prompts remain in `public/produce-photo/` and `docs/PHOTO_ASSETS.md`.

## berries

Asset: `public/produce-cartoon/berries.png`

Edit reference: `public/produce-photo/berries.png`

Use case: style-transfer. Edit the supplied image into a cute, polished CARTOON illustration for a calm pregnancy app. Warm picture-book art with plump rounded shapes, clean soft edges, warm cheerful colors, simplified details, and two or three soft painted shading tones that keep each object dimensional. Clearly drawn, NOT photographic, not realistic skin texture, not glossy plastic, not tiny repeated clip-art symbols. No faces, eyes, mouths, limbs, text, labels or decorative props. Keep the EXACT layout, number of objects, row/column assignments, positions, resting orientations, perspective, object size within each cell, and transparent margins of the reference. Every item stays a single whole intact item. Genuine transparent alpha background, preserve transparency. No floor or cast shadows outside the objects.
Keep the 4-column by 3-row atlas: strawberries in row 1, blueberries in row 2, single purple grapes in row 3. Strawberry seeds should be a few simple golden teardrops, leaves broad and gently curved, blueberries soft dusty blue, grapes plum purple. All four distinct views in each row remain recognizable.

## round

Asset: `public/produce-cartoon/round.png`

Edit reference: `public/produce-photo/round.png`

Use case: style-transfer. Edit the supplied image into a cute, polished CARTOON illustration for a calm pregnancy app. Warm picture-book art with plump rounded shapes, clean soft edges, warm cheerful colors, simplified details, and two or three soft painted shading tones that keep each object dimensional. Clearly drawn, NOT photographic, not realistic skin texture, not glossy plastic, not tiny repeated clip-art symbols. No faces, eyes, mouths, limbs, text, labels or decorative props. Keep the EXACT layout, number of objects, row/column assignments, positions, resting orientations, perspective, object size within each cell, and transparent margins of the reference. Every item stays a single whole intact item. Genuine transparent alpha background, preserve transparency. No floor or cast shadows outside the objects.
Keep the 4-column by 3-row atlas: apples in row 1, oranges in row 2, potatoes in row 3. Use warm red apple blush, apricot orange citrus, and golden beige potatoes with just a few softly drawn eyes. All four distinct resting views stay in their original cells.

## large

Asset: `public/produce-cartoon/large.png`

Edit reference: `public/produce-photo/large.png`

Use case: style-transfer. Edit the supplied image into a cute, polished CARTOON illustration for a calm pregnancy app. Warm picture-book art with plump rounded shapes, clean soft edges, warm cheerful colors, simplified details, and two or three soft painted shading tones that keep each object dimensional. Clearly drawn, NOT photographic, not realistic skin texture, not glossy plastic, not tiny repeated clip-art symbols. No faces, eyes, mouths, limbs, text, labels or decorative props. Keep the EXACT layout, number of objects, row/column assignments, positions, resting orientations, perspective, object size within each cell, and transparent margins of the reference. Every item stays a single whole intact item. Genuine transparent alpha background, preserve transparency. No floor or cast shadows outside the objects.
Keep the 4-column by 3-row atlas: whole uncut avocados in row 1, mangoes in row 2, whole artichokes in row 3. Avocados have soft olive green intact skin, mangoes warm coral-yellow gradients, artichokes broad rounded sage-green leaves. No exposed flesh, halves or pits.

## long

Asset: `public/produce-cartoon/long.png`

Edit reference: `public/produce-photo/long.png`

Use case: style-transfer. Edit the supplied image into a cute, polished CARTOON illustration for a calm pregnancy app. Warm picture-book art with plump rounded shapes, clean soft edges, warm cheerful colors, simplified details, and two or three soft painted shading tones that keep each object dimensional. Clearly drawn, NOT photographic, not realistic skin texture, not glossy plastic, not tiny repeated clip-art symbols. No faces, eyes, mouths, limbs, text, labels or decorative props. Keep the EXACT layout, number of objects, row/column assignments, positions, resting orientations, perspective, object size within each cell, and transparent margins of the reference. Every item stays a single whole intact item. Genuine transparent alpha background, preserve transparency. No floor or cast shadows outside the objects.
Keep the 4-column by 3-row atlas: individual bananas in row 1, carrots in row 2, broccoli stalks in row 3. Keep one single banana per cell, gently curved; carrots warm orange with soft rounded tapered tips, broccoli made of plump softly shaded clusters. Preserve four resting views and long proportions.

## containers

Asset: `public/produce-cartoon/containers.png`

Edit reference: `public/produce-photo/containers.png`

Use case: style-transfer. Edit the supplied image into a cute, polished CARTOON illustration for a calm pregnancy app. Warm picture-book art with plump rounded shapes, clean soft edges, warm cheerful colors, simplified details, and two or three soft painted shading tones that keep each object dimensional. Clearly drawn, NOT photographic, not realistic skin texture, not glossy plastic, not tiny repeated clip-art symbols. No faces, eyes, mouths, limbs, text, labels or decorative props. Keep the EXACT layout, number of objects, row/column assignments, positions, resting orientations, perspective, object size within each cell, and transparent margins of the reference. Every item stays a single whole intact item. Genuine transparent alpha background, preserve transparency. No floor or cast shadows outside the objects.
Keep EXACTLY three equal square cells in one horizontal row: sage-green ceramic bowl with cream interior on left, shallow woven basket WITHOUT handle in middle, shallow pale wooden tray on right. Empty containers only. Keep each silhouette, front lip, oval opening, camera angle, size and position unchanged for precise compositing. Simplify basket weave into broad friendly golden bands, wood into a few gently curved warm lines, bowl into soft sage and cream painted tones. No grain, speckles, photoreal texture, decorations, faces, food or shadows outside the containers.

## Runtime produce

New and previously saved free-text choices use four matching cartoon views from the existing FLUX.2 klein 9B binding. The prompt is in `worker/index.ts`. Cache version 4 distinguishes this style from older photographic sets. The existing daily quotas and background removal apply. The renderer, not the image generator, determines the item count and fractional remainder.
