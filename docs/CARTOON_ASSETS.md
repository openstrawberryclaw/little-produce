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

## Pineapple

The built-in image generation tool created `public/produce-cartoon/pineapple.png` from the prompt below, without a reference image. The transparent PNG contains two whole fruits, a half and a thin slice. The app selects the appropriate pieces and draws the remaining portion using the cut surface and rind. The count comes from the volume calculation.

```text
Create a production sprite sheet for a soft hand-painted cartoon produce app. A square transparent PNG, a very precise 2 by 2 grid of FOUR isolated individual pineapple illustrations, one centered in each invisible equal square quadrant. No grid lines, no decorations, no text, no additional pieces, no plates, no ground shadow, no cast shadow, no face. Generous clear transparent gaps between illustrations. All four are the SAME ripe, plump, golden MD2 pineapple variety. Rich mango yellow, apricot-orange shaded edges, honey diamond scales with little warm brown marks hand-painted irregularly, tiny cream highlights, muted grassy emerald green spiky leaves. Friendly children's picture book watercolor and gouache, subtle warm textured outlines, soft volume shading, simplified cute organic forms. Not photo, not 3D. Camera looking down slightly from the front. Keep the axis of the golden fruit upright in the two top panels, flat base at bottom, NO tilt. TOP LEFT: one intact upright pineapple with an egg-shaped cylindrical golden body about 1.45 times as tall as wide, compact little leafy crown at top about half the height of the body, foliage curving toward the left. TOP RIGHT: a second whole upright pineapple same proportions, organic differences with a few leaves curving toward the right, slightly different pattern of diamond eyes. BOTTOM LEFT: the BOTTOM HALF of this pineapple cut horizontally across its middle, as a standing thick golden stump with rind on all sides and no leaves. Show the fresh flat yellow cut surface on top as a broad horizontal ellipse seen slightly from above, small light yellow circular core in its center. Curved base resting level, golden skin band about 65 percent as tall as it is wide. BOTTOM RIGHT: one thin round cross-section ring slice resting flat, level, no leaves, the same broad horizontal elliptical yellow cut face seen slightly from above, with paler solid core centered, and a very thin strip of rind around the edge. Both bottom illustrations centered in their own quadrants. NO extraneous elements, no other fruit, no detached leaves, no lettering.
```

## Expanded catalog

The built-in image generation tool created the six original transparent sheets below from text. Each sheet has 16 individual items. The renderer uses orientation and depth changes, with related varieties sharing a drawing where appropriate. `scripts/measure-atlases.mjs` reads the original alpha for the crop and cut geometry. The shapes for other names are drawn directly in `components/ProduceArt.tsx`.

### `public/produce-cartoon/orchard.png`

```text
A square 4x4 transparent production atlas of exactly sixteen independent whole produce sprites for a children's picture book app. Clean charming cute softly painted watercolor/gouache cartoon style. Glowing natural rich colors, hand painted organic silhouettes with warm shadows ON each item, tiny creamy brush highlights, simplified sweet rounded forms, little botanical details. Consistent soft top left light, front three-quarter view. No faces or lettering. NO dish, no wrapper, no ground shadow or cast shadows, no borders. Invisible precision 4x4 square grid. All sixteen different fruits and vegetables strictly isolated, each centered perfectly inside its own equal square cell. Each object fills 68 percent of one cell. Keep 15 percent transparent margin all around each object. Only ONE SINGLE intact uncut item per cell, never duplicates or bunches, no slices, no detached leaves, only short attached stems. Long items angled slightly diagonally. Completely transparent background. Follow this order very carefully, left to right. ROW 1: 1) yellow lemon with nubs; 2) green lime; 3) orange mandarin with a little green leaf; 4) pink-blushed yellow grapefruit. ROW 2: 1) green pear; 2) pink peach with crease; 3) small orange apricot; 4) purple plum. ROW 3: 1) whole fuzzy brown kiwi; 2) red cherry with curved stem; 3) one raspberry fruit (a single bumpy red berry); 4) one blackberry fruit (a single bumpy purple-black berry). ROW 4: 1) deep red pomegranate; 2) purple fig; 3) a single small red cranberry; 4) a single teeny green pea without pod.
```


### `public/produce-cartoon/garden.png`

```text
A square 4x4 transparent production atlas of exactly sixteen independent whole produce sprites for a children's picture book app. Clean charming cute softly painted watercolor/gouache cartoon style. Glowing natural rich colors, hand painted organic silhouettes with warm shadows ON each item, tiny creamy brush highlights, simplified sweet rounded forms, little botanical details. Consistent soft top left light, front three-quarter view. No faces or lettering. NO dish, no wrapper, no ground shadow or cast shadows, no borders. Invisible precision 4x4 square grid. All sixteen different fruits and vegetables strictly isolated, each centered perfectly inside its own equal square cell. Each object fills 68 percent of one cell. Keep 15 percent transparent margin all around each object. Only ONE SINGLE intact uncut item per cell, never duplicates or bunches, no slices, no detached leaves, only short attached stems. Long items angled slightly diagonally. Completely transparent background. Follow this order very carefully, left to right. ROW 1: 1) red tomato; 2) red bell pepper; 3) green bell pepper; 4) orange bell pepper. ROW 2: 1) slender red chili pepper; 2) jalapeño pepper; 3) dark green bumpy cucumber; 4) green zucchini. ROW 3: 1) purple eggplant; 2) yellow onion; 3) red onion; 4) whole ivory garlic bulb. ROW 4: 1) pink radish with short leaves; 2) purple beet with short stalks; 3) sweet potato; 4) pale parsnip.
```


### `public/produce-cartoon/tropical.png`

```text
A square 4x4 transparent production atlas of exactly sixteen independent whole produce sprites for a children's picture book app. Clean charming cute softly painted watercolor/gouache cartoon style. Glowing natural rich colors, hand painted organic silhouettes with warm shadows ON each item, tiny creamy brush highlights, simplified sweet rounded forms, little botanical details. Consistent soft top left light, front three-quarter view. No faces or lettering. NO dish, no wrapper, no ground shadow or cast shadows, no borders. Invisible precision 4x4 square grid. All sixteen different fruits and vegetables strictly isolated, each centered perfectly inside its own equal square cell. Each object fills 68 percent of one cell. Keep 15 percent transparent margin all around each object. Only ONE SINGLE intact uncut item per cell, never duplicates or bunches, no slices, no detached leaves, only short attached stems. Long items angled slightly diagonally. Completely transparent background. Follow this order very carefully, left to right. ROW 1: 1) large round striped green watermelon; 2) golden netted cantaloupe; 3) smooth pale green honeydew melon; 4) pink dragon fruit with green tips. ROW 2: 1) bright yellow star fruit; 2) green guava; 3) orange elongated papaya; 4) brown coconut. ROW 3: 1) a single lychee in red skin; 2) a single hairy red rambutan; 3) dark purple mangosteen; 4) whole wrinkly purple passion fruit. ROW 4: 1) yellow persimmon with leafy calyx; 2) one large green spiky jackfruit; 3) one spiky olive green durian; 4) one wrinkled brown date fruit.
```


### `public/produce-cartoon/harvest.png`

```text
A square 4x4 transparent production atlas of exactly sixteen independent whole produce sprites for a children's picture book app. Clean charming cute softly painted watercolor/gouache cartoon style. Glowing natural rich colors, hand painted organic silhouettes with warm shadows ON each item, tiny creamy brush highlights, simplified sweet rounded forms, little botanical details. Consistent soft top left light, front three-quarter view. No faces or lettering. NO dish, no wrapper, no ground shadow or cast shadows, no borders. Invisible precision 4x4 square grid. All sixteen different fruits and vegetables strictly isolated, each centered perfectly inside its own equal square cell. Each object fills 68 percent of one cell. Keep 15 percent transparent margin all around each object. Only ONE SINGLE intact uncut item per cell, never duplicates or bunches, no slices, no detached leaves, only short attached stems. Long items angled slightly diagonally. Completely transparent background. Follow this order very carefully, left to right. ROW 1: 1) orange round pumpkin; 2) tan butternut squash; 3) green acorn squash; 4) golden yellow summer squash. ROW 2: 1) green cabbage head; 2) purple cabbage head; 3) green butterhead lettuce; 4) white cauliflower head. ROW 3: 1) one green brussels sprout; 2) white button mushroom with stem; 3) yellow corn cob in partially peeled green husk; 4) one single asparagus spear. ROW 4: 1) one single green bean; 2) one light green celery rib; 3) a green and white leek; 4) white-purple turnip.
```


### `public/produce-cartoon/market.png`

```text
A square 4x4 transparent production atlas of exactly sixteen independent whole produce sprites for a children's picture book app. Clean charming cute softly painted watercolor/gouache cartoon style. Glowing natural rich colors, hand painted organic silhouettes with warm shadows ON each item, tiny creamy brush highlights, simplified sweet rounded forms, little botanical details. Consistent soft top left light, front three-quarter view. No faces or lettering. NO dish, no wrapper, no ground shadow or cast shadows, no borders. Invisible precision 4x4 square grid. All sixteen different fruits and vegetables strictly isolated, each centered perfectly inside its own equal square cell. Each object fills 68 percent of one cell. Keep 15 percent transparent margin all around each object. Only ONE SINGLE intact uncut item per cell, never duplicates or bunches, no slices, no detached leaves, only short attached stems. Long items angled slightly diagonally. Completely transparent background. Follow this order very carefully, left to right. ROW 1: 1) a tiny orange kumquat; 2) pale yellow pomelo; 3) one curved yellow-green plantain banana; 4) one bright green apple. ROW 2: 1) one green olive no pimento; 2) one long red radish with tiny stem; 3) a small pale green gooseberry; 4) one plump bumpy red mulberry without leaves. ROW 3: 1) a round pale yellow Asian pear; 2) red nectarine; 3) a whole light green bumpy soursop; 4) one small round lime-green melon with pale stripes. ROW 4: 1) one green pointed okra pod; 2) one large straight white daikon radish with short leaf stubs; 3) one dark brown hairy taro root; 4) one round bulbous beige jicama.
```


### `public/produce-cartoon/greens.png`

```text
A square 4x4 transparent production atlas of exactly sixteen independent whole produce sprites for a children's picture book app. Clean charming cute softly painted watercolor/gouache cartoon style. Glowing natural rich colors, hand painted organic silhouettes with warm shadows ON each item, tiny creamy brush highlights, simplified sweet rounded forms, little botanical details. Consistent soft top left light, front three-quarter view. No faces or lettering. NO dish, no wrapper, no ground shadow or cast shadows, no borders. Invisible precision 4x4 square grid. All sixteen different fruits and vegetables strictly isolated, each centered perfectly inside its own equal square cell. Each object fills 68 percent of one cell. Keep 15 percent transparent margin all around each object. Only ONE SINGLE intact uncut item per cell, never duplicates or bunches, no slices, no detached leaves, only short attached stems. Long items angled slightly diagonally. Completely transparent background. Follow this order very carefully, left to right. ROW 1: 1) one fresh spinach leaf; 2) one curly dark kale leaf; 3) one head of romaine lettuce; 4) one head of pale green bok choy. ROW 2: 1) one head of white fennel with small leafy tops; 2) one pale green bulb of kohlrabi; 3) one pale green pear-shaped chayote; 4) one big knobby ginger root. ROW 3: 1) one pink shallot; 2) one golden garlic clove; 3) one little green snow pea pod; 4) one tan butternut-colored spaghetti squash. ROW 4: 1) one long pale green bumpy bitter melon; 2) one long dark green serrano pepper; 3) one thin bright green scallion with white root; 4) one rounded orange habanero pepper.
```
