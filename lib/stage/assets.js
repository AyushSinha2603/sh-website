// Pictures are fetched once and shared by every stage on the page.
const cache = new Map();

export function loadImage(src) {
  if (!cache.has(src))
    cache.set(src, new Promise((done, fail) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => done(img);
      img.onerror = () => { cache.delete(src); fail(new Error(`Picture not found: ${src}`)); };
      img.src = src;
    }));
  return cache.get(src);
}

/** Loads { name: url } or { name: [urls] } into the same shape with pictures. */
export async function loadAll(list) {
  const pairs = await Promise.all(Object.entries(list).map(async ([key, src]) => [key, Array.isArray(src) ? await Promise.all(src.map(loadImage)) : await loadImage(src)]));
  return Object.fromEntries(pairs);
}
