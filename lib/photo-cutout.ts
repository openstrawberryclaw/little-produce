// Remove only white background connected to the image edges. Enclosed white
// flesh/highlights stay opaque, unlike a global white-to-alpha color filter.
export function clearEdgeBackground(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
) {
  const visited = new Uint8Array(width * height);
  const queue = new Uint32Array(width * height);
  let head = 0,
    tail = 0;
  const add = (index: number) => {
    if (index < 0 || index >= visited.length || visited[index]) return;
    visited[index] = 1;
    const p = index * 4,
      r = pixels[p],
      g = pixels[p + 1],
      b = pixels[p + 2];
    if (
      pixels[p + 3] === 0 ||
      (r > 232 &&
        g > 232 &&
        b > 225 &&
        Math.max(r, g, b) - Math.min(r, g, b) < 28)
    )
      queue[tail++] = index;
  };
  for (let x = 0; x < width; x++) {
    add(x);
    add((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    add(y * width);
    add(y * width + width - 1);
  }
  while (head < tail) {
    const index = queue[head++];
    pixels[index * 4 + 3] = 0;
    if (index % width) add(index - 1);
    if (index % width < width - 1) add(index + 1);
    add(index - width);
    add(index + width);
  }
  return pixels;
}
const cache = new Map<string, Promise<string>>();
export function photoCutout(src: string): Promise<string> {
  const cached = cache.get(src);
  if (cached) return cached;
  const result = new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    const timer = setTimeout(() => {
      img.src = "";
      reject(Error("Image timed out"));
    }, 15000);
    img.onload = () => {
      clearTimeout(timer);
      try {
        const size = 384,
          canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext("2d");
        if (!context) throw Error("Canvas unavailable");
        context.drawImage(img, 0, 0, size, size);
        const bitmap = context.getImageData(0, 0, size, size);
        clearEdgeBackground(bitmap.data, size, size);
        context.putImageData(bitmap, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      } catch (error) {
        reject(error);
      }
    };
    img.onerror = () => {
      clearTimeout(timer);
      reject(Error("Image unavailable"));
    };
    img.src = src;
  });
  cache.set(src, result);
  result.catch(() => cache.delete(src));
  if (cache.size > 32) cache.delete(cache.keys().next().value!);
  return result;
}
