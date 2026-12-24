// Read alpha only. Keep the artist's PNGs unchanged. Cache compact geometry so
// a phone never has to decode pixels to calculate a slice or find a sprite.
import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";
const sheets = {
  berries: "strawberry blueberry grape",
  round: "apple orange potato",
  large: "avocado mango artichoke",
  long: "banana carrot broccoli",
  orchard:
    "lemon lime mandarin grapefruit pear peach apricot plum kiwi cherry raspberry blackberry pomegranate fig cranberry pea",
  garden:
    "tomato bell-pepper green-bell-pepper yellow-bell-pepper chili-pepper jalapeno cucumber zucchini eggplant onion red-onion garlic radish beet sweet-potato parsnip",
  tropical:
    "watermelon cantaloupe honeydew dragon-fruit star-fruit guava papaya coconut lychee rambutan mangosteen passion-fruit persimmon jackfruit durian date",
  harvest:
    "pumpkin butternut-squash acorn-squash yellow-squash cabbage red-cabbage lettuce cauliflower brussels-sprout mushroom corn asparagus green-bean celery leek turnip",
  market:
    "kumquat pomelo plantain green-apple olive french-breakfast-radish gooseberry mulberry asian-pear nectarine soursop mini-watermelon okra daikon taro jicama",
  greens:
    "spinach kale romaine bok-choy fennel kohlrabi chayote ginger shallot garlic-clove snow-pea spaghetti-squash bitter-melon serrano scallion habanero",
};
const entries = {};
for (const [sheet, names] of Object.entries(sheets)) {
  const ids = names.split(" ");
  const rows = ids.length === 3 ? 3 : 4;
  const {
    data,
    info: { width, height },
  } = await sharp("public/produce-cartoon/" + sheet + ".png")
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let cell = 0; cell < rows * 4; cell++) {
    const id = ids[rows === 3 ? Math.floor(cell / 4) : cell];
    const x0 = Math.round(((cell % 4) * width) / 4),
      y0 =
        Math.round((Math.floor(cell / 4) * height) / rows) +
        (sheet === "berries" && cell === 4 ? 10 : 0);
    const x1 = Math.round((((cell % 4) + 1) * width) / 4),
      y1 =
        Math.round(((Math.floor(cell / 4) + 1) * height) / rows) +
        (sheet === "berries" && cell === 0 ? 10 : 0);
    let left = x1,
      right = x0;
    const lines = [];
    for (let y = y0; y < y1; y++) {
      let l = x1,
        r = x0,
        n = 0;
      for (let x = x0; x < x1; x++)
        if (data[(y * width + x) * 4 + 3] > 126) {
          l = Math.min(l, x);
          r = Math.max(r, x);
          n++;
        }
      if (n < 5) continue;
      left = Math.min(left, l);
      right = Math.max(right, r);
      lines.push({ y, l, r, n });
    }
    const top = lines[0].y,
      bottom = lines.at(-1).y,
      w = right - left + 1,
      h = bottom - top + 1;
    if (w < 60 || h < 60) throw Error("Missing sprite: " + id);
    if (left <= x0 || right >= x1 - 1 || top <= y0 || bottom >= y1 - 1)
      console.log("Check cell edges", id, cell, [
        left - x0,
        x1 - right,
        top - y0,
        y1 - bottom,
      ]);
    const record = (entries[id] ??= {
      sheet,
      width,
      height,
      frames: [],
      cuts: [],
    });
    record.frames.push([left, top, w, h]);
    if (record.frames.length > 1) continue;
    // Integrate horizontal sections of a solid of revolution. This is an
    // illustration cue only. It never changes a produce reference or count.
    const total = lines.reduce((v, line) => v + line.n ** 2, 0);
    let sum = 0;
    for (const { y, l, r, n } of lines.reverse()) {
      sum += n * n;
      while (
        record.cuts.length < 9 &&
        sum >= (total * (record.cuts.length + 1)) / 10
      ) {
        record.cuts.push([y - top, l - left, r - l + 1]);
      }
    }
  }
}
const path = "data/art-frames.json";
const geometry = JSON.stringify(entries) + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync(path, "utf8") !== geometry)
    throw new Error(
      "Cartoon geometry has changed. Run node scripts/measure-atlases.mjs and review the updated portions.",
    );
} else writeFileSync(path, geometry);
