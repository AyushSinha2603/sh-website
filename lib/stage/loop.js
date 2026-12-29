// One clock for all moving pictures. A stage only runs while it can be seen.
const stages = new Set();
let frame = 0, last = 0;
// Screens of 120 Hz and more would only do the same work twice.
const LEAST = 1000 / 62;
// More pixels than this look the same and cost a weak graphics chip a lot.
const PIXELS = 2.4e6;
// Goes down when a computer cannot keep up: the pictures get a little softer instead of slow.
let quality = 1, late = 0;

function tick(now) {
  frame = 0;
  if (now - last < LEAST - 2) return wake();
  const gap = now - last, dt = Math.min(0.05, gap / 1000 || 0.016);
  late = gap > 250 ? late : Math.max(0, late + (gap > 27 ? 1 : -0.5));
  if (late > 40 && quality > 0.5) { quality *= 0.8; late = 0; }
  last = now;
  for (const s of stages) if (s.seen) {
    // One broken picture must never stop the others, or the page.
    try { s.run(dt); } catch (e) { stages.delete(s); console.warn(e); }
  }
  wake();
}
function wake() {
  if (!frame && !document.hidden && [...stages].some((s) => s.seen)) { frame = requestAnimationFrame(tick); }
}

/** Calls run(dt) every frame while the element is on screen. Returns a function that stops it. */
export function whileSeen(element, run) {
  const stage = { run, seen: false };
  stages.add(stage);
  const eye = new IntersectionObserver(([e]) => { stage.seen = e.isIntersecting; if (stage.seen) { last = performance.now(); wake(); } }, { rootMargin: "80px" });
  eye.observe(element);
  const back = () => { last = performance.now(); wake(); };
  document.addEventListener("visibilitychange", back);
  return () => { stages.delete(stage); eye.disconnect(); document.removeEventListener("visibilitychange", back); };
}

/** Calls run() once, when the element is almost on screen. Returns a function that calls it off. */
export function whenNear(element, run) {
  const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { eye.disconnect(); run(); } }, { rootMargin: "700px 0px" });
  eye.observe(element);
  return () => eye.disconnect();
}

/** Lets the browser do something else first: draw, or answer a tap. */
export const rest = () => new Promise((done) => setTimeout(done));

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Keeps a canvas as sharp as its box. Returns its size in pixels, or null when it has no box: it is hidden, or its page
 * was just left. Nothing may be drawn then.
 */
export function fit(canvas, most = 1.5) {
  const box = canvas.getBoundingClientRect();
  if (!canvas.isConnected || box.width < 8 || box.height < 8) return null;
  const ratio = Math.min(most, window.devicePixelRatio || 1, Math.sqrt(PIXELS / (box.width * box.height))) * quality;
  const w = Math.round(box.width * ratio), h = Math.round(box.height * ratio);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  return { width: w, height: h, ratio };
}
