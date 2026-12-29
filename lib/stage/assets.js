// Pictures are fetched once and shared by every stage on the page.
const cache = new Map();

/** A picture that is already unpacked. The browser does that beside the page, so the first drawing is quick. */
async function unpacked(src) {
  const answer = await fetch(src, { priority: "low" });
  if (!answer.ok) throw new Error(answer.status);
  return createImageBitmap(await answer.blob());
}

/** The usual way, for a browser that cannot do the other. */
const plain = (src) => new Promise((done, fail) => {
  const img = new Image();
  img.decoding = "async";
  img.onload = () => done(img);
  img.onerror = () => fail(new Error(`Picture not found: ${src}`));
  img.src = src;
});

export function loadImage(src) {
  if (!cache.has(src)) {
    const picture = unpacked(src).catch(() => plain(src));
    cache.set(src, picture);
    // One that failed may be tried again later.
    picture.catch(() => cache.delete(src));
  }
  return cache.get(src);
}

/** Loads { name: url } or { name: [urls] } into the same shape with pictures. */
export async function loadAll(list) {
  const pairs = await Promise.all(Object.entries(list).map(async ([key, src]) => [key, Array.isArray(src) ? await Promise.all(src.map(loadImage)) : await loadImage(src)]));
  return Object.fromEntries(pairs);
}
