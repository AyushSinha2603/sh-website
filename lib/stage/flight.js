import { Puppet } from "./puppet.js";

// A pilot flying through one world of the game: backdrop, rocks, docks, coins and sparks.
// Knows nothing about React or the page, so the teaser renderer uses it as well.

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const CHUNK = 9;
const PUFFS = ["#ffffff", "#bfe9ff", "#5fc3f5", "#3f8fe0"], GOLD = "#ffd75a";
const noise = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** The light and the shadow on a round stone. */
function shade(c, s) {
  for (const [x, y, r, color] of [[0.34, 0.33, 0.36, "255,247,224,.34"], [0.64, 0.66, 0.42, "13,11,34,.5"]]) {
    const g = c.createRadialGradient(x * s, y * s, 0, x * s, y * s, r * s);
    g.addColorStop(0, `rgba(${color})`);
    g.addColorStop(1, `rgba(${color.replace(/[^,]+$/, "0")})`);
    c.globalCompositeOperation = "source-over";
    c.fillStyle = g;
    c.fillRect(0, 0, s, s);
  }
  c.globalCompositeOperation = "destination-in";
  c.beginPath();
  c.arc(s / 2, s / 2, s * 0.455, 0, 7);
  c.fill();
}

export class Flight {
  /**
   * @param o.world   world data of the theme
   * @param o.art     loaded pictures of that world, and the shared ones
   * @param o.rig, o.picture   the pilot
   * @param o.high    how many game units fit into the height
   * @param o.quiet   0 to 1: the share of the left side kept calm, for text
   * @param o.sky     draw the sky too
   */
  constructor(o) {
    Object.assign(this, { high: 10, quiet: 0, sky: true, cruise: 4.2, hazards: true, home: [0, 0], seed: 1, lane: 1 }, o);
    this.setPilot(o.rig, o.picture);
    this.time = 0;
    this.cam = 0;
    this.p = { x: -6, y: 0, vx: 0, vy: 0 };
    this.chunks = new Map();
    this.sparks = [];
    this.made = new Map();
    this.layers = new Map();
    this.scared = 0;
    this.score = 0;
  }

  /** A big picture at the size it is shown. Shrinking it once is far cheaper than in every frame. */
  scaled(img, w, h) {
    w = Math.max(2, Math.round(w));
    h = Math.max(2, Math.round(h));
    const had = this.layers.get(img);
    if (had && had.width === w && had.height === h) return had;
    const copy = had || document.createElement("canvas");
    copy.width = w;
    copy.height = h;
    const ctx = copy.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, w, h);
    this.layers.set(img, copy);
    return copy;
  }

  /** Draws something once and keeps it. */
  once(key, size, draw) {
    if (!this.made.has(key)) {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      draw(c.getContext("2d"), size);
      this.made.set(key, c);
    }
    return this.made.get(key);
  }

  /** The white picture in a colour. */
  tinted(name, color) {
    return this.once(name + color, 64, (c, s) => { c.drawImage(this.art[name], 0, 0, s, s); c.globalCompositeOperation = "source-in"; c.fillStyle = color; c.fillRect(0, 0, s, s); });
  }

  setPilot(rig, picture) {
    this.puppet = new Puppet(rig, picture, this.art.jets, 0, this.art.sack);
    this.puppet.bump(-4);
  }

  /** The way the coins mark, which the pilot takes when nobody steers. */
  way(x) { return (Math.sin(x * 0.31) * 1.35 + Math.sin(x * 0.17 + 2) * 0.9) * this.lane + this.home[1]; }

  chunk(i) {
    if (this.chunks.has(i)) return this.chunks.get(i);
    const x0 = i * CHUNK, r = (n) => noise(i * 13.7 + n + this.seed * 91), things = [], top = this.high / 2, w = this.world;
    // Coins on the way, five in a row.
    if (i > 0 && r(1) > 0.25) for (let k = 0; k < 5; k++) { const x = x0 + 1 + k * 1.05; things.push({ kind: "coin", x, y: this.way(x), r: 0.36, phase: k * 0.5 }); }
    if (this.hazards) {
      const big = 0.65 + r(4) * 0.75, side = r(5) > 0.5 ? 1 : -1, rx = x0 + 2 + r(6) * 5;
      const ry = clamp(this.way(rx) + side * (2.3 + big + r(7) * 1.4), -top - 0.4, top + 0.4);
      things.push({ kind: "rock", x: rx, y: ry, r: big, img: this.art.rocks[r(8) > 0.5 ? 1 : 0], ore: r(2) > 0.45 ? this.art.ores[Math.floor(r(3) * this.art.ores.length)] : null, spin: (r(9) - 0.5) * 24, turn: r(10) * 360 });
      if (r(11) > 0.45) { const small = 0.35 + r(12) * 0.3, sx = x0 + r(13) * CHUNK; things.push({ kind: "rock", x: sx, y: clamp(this.way(sx) - side * (2.6 + r(14) * 2), -top, top), r: small, img: this.art.rocks[0], spin: (r(15) - 0.5) * 60, turn: 0 }); }
      if (i % 3 === 1) { const dx = x0 + 4.5; things.push({ kind: "dock", x: dx, y: clamp(this.way(dx) - 3, -top + 1.4, 0), r: 0, phase: r(16) * 6 }); }
      if (w.beams && i % 2 === 0) { const bx = x0 + 8.2; things.push({ kind: "beam", x: bx, y: this.way(bx), r: 0, phase: r(17) * 6 }); }
      if (w.hole && i % 4 === 2) { const hx = x0 + 5; things.push({ kind: "hole", x: hx, y: this.way(hx) + (this.way(hx) > 0 ? -3.4 : 3.4), r: 1.1 }); }
    }
    this.chunks.set(i, things);
    return things;
  }

  near(half) {
    const first = Math.floor((this.cam - half - 3) / CHUNK), end = Math.floor((this.cam + half + 3) / CHUNK), out = [];
    for (const i of this.chunks.keys()) if (i < first - 1) this.chunks.delete(i);
    for (let i = first; i <= end; i++) out.push(...this.chunk(i));
    return out;
  }

  /** @param steer null, or { x, y } in units from the middle of the picture. @param half half the width in units */
  update(dt, steer, half) {
    this.time += dt;
    this.half = half;
    this.cam += this.cruise * dt;
    const p = this.p, ahead = this.cam + this.home[0] + Math.sin(this.time * 0.43) * 0.9;
    const goal = steer ? [this.cam + steer.x, steer.y] : [ahead, this.way(ahead + 0.8)];
    // Push toward the goal, and brake by pushing back: there is no air out here.
    let ax = (goal[0] - p.x) * 7 - (p.vx - this.cruise) * 4.2, ay = (goal[1] - p.y) * 7 - p.vy * 4.2;
    const most = 30, force = Math.hypot(ax, ay);
    if (force > most) { ax *= most / force; ay *= most / force; }
    p.vx += ax * dt;
    p.vy += ay * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    this.scared = Math.max(0, this.scared - dt);

    const things = (this.things = this.near(half));
    for (const t of things) {
      if (t.gone) continue;
      const dx = p.x - t.x, dy = p.y - t.y, d = Math.hypot(dx, dy);
      if (t.kind === "coin" && d < 1.25) {
        t.gone = true;
        this.score++;
        this.burst(t.x, t.y, 5);
      } else if (t.kind === "rock" && d < t.r + 0.75) {
        const nx = dx / (d || 1), ny = dy / (d || 1), into = p.vx * nx + p.vy * ny;
        p.x = t.x + nx * (t.r + 0.76);
        p.y = t.y + ny * (t.r + 0.76);
        if (into < 0) { p.vx -= nx * into * 1.7; p.vy -= ny * into * 1.7; }
        if (this.scared <= 0) { this.burst(t.x + nx * t.r, t.y + ny * t.r, 9); this.puppet.bump(-5); }
        this.scared = 0.7;
      }
    }

    // The push the eye sees: the engine always burns a little to keep the speed.
    const px = clamp(ax / most + 0.34, -1, 1), py = clamp(ay / most + 0.12, -1, 1);
    this.puppet.update(dt, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, px, py, flying: true, look: clamp(p.vy / 4, -1, 1), scared: this.scared > 0, facing: p.vx - this.cruise < -3.5 && steer ? -1 : 1 });

    // The trail of the game: small clouds that stay where they were laid.
    if ((this.laid = (this.laid || 0) + dt) > 0.045) {
      this.laid = 0;
      const [n] = this.puppet.nozzles();
      this.sparks.push({ x: n[0] - px * 1.1, y: n[1] - py * 1.1, vx: (Math.random() - 0.5) * 0.7, vy: (Math.random() - 0.5) * 0.7, life: 1.1, max: 1.1, size: 0.15 + Math.random() * 0.1, turn: Math.random() * 6, color: PUFFS[Math.floor(Math.random() * PUFFS.length)] });
    }
    for (const s of this.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 1 - dt * 1.4; s.vy *= 1 - dt * 1.4; s.life -= dt; }
    this.sparks = this.sparks.filter((s) => s.life > 0);
  }

  burst(x, y, n) {
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + Math.random(), v = 3 + Math.random() * 4; this.sparks.push({ x, y, vx: Math.cos(a) * v + this.cruise, vy: Math.sin(a) * v, life: 0.6, max: 0.6, size: 0.1 + Math.random() * 0.08, star: true }); }
  }

  /** Something near the text fades, so words stay easy to read. */
  loud(x) {
    if (!this.quiet) return 1;
    const share = (x - this.cam + this.half) / (2 * this.half);
    return clamp((share - this.quiet) / 0.12, 0, 1);
  }

  draw(ctx, w, h) {
    const u = h / this.high, art = this.art, world = this.world, X = (x) => w / 2 + (x - this.cam) * u, Y = (y) => h / 2 - y * u;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (this.sky) {
      const s = Math.max(w / art.sky.width, h / art.sky.height) * 1.06, slack = art.sky.width * s - w;
      ctx.drawImage(this.scaled(art.sky, art.sky.width * s, art.sky.height * s), -slack * (0.5 + 0.5 * Math.sin(this.cam * 0.006)), (h - art.sky.height * s) / 2);
    } else ctx.clearRect(0, 0, w, h);

    if (world.stars) art.stars.forEach((img, i) => {
      const s = 0.62 * h, off = (this.cam * u * (0.012 + i * 0.03)) % s;
      ctx.globalAlpha = i ? 0.55 + 0.25 * Math.sin(this.time * 0.9) : 0.75;
      const tile = this.scaled(img, s, s);
      for (let x = -off; x < w; x += tile.width) for (let y = 0; y < h; y += tile.height) ctx.drawImage(tile, x, y);
    });
    ctx.globalAlpha = 1;
    world.far.forEach((f, i) => {
      const img = art.far[i], size = f.size * h * (this.tall ? 0.72 : 1), span = w + size * 1.6;
      let x = f.x * w - ((this.cam * u * f.move) % span);
      if (x < -size * 0.8) x += span;
      ctx.globalAlpha = f.light;
      ctx.drawImage(this.scaled(img, size, (size * img.height) / img.width), x - size / 2, (this.tall ? 0.44 + f.y * 0.5 : f.y) * h - size / 2);
    });
    ctx.globalAlpha = 1;
    world.near.forEach((n, i) => {
      const img = art.near[i], nh = n.size * h, nw = (nh * img.width) / img.height;
      const strip = this.scaled(img, nw, nh), step = strip.width - 1;
      let x = -((this.cam * u * n.move) % step);
      ctx.globalAlpha = n.light ?? 1;
      for (; x < w; x += step) ctx.drawImage(strip, x, h - nh * (1 - (n.sink || 0)));
    });
    ctx.globalAlpha = 1;

    for (const t of this.things || []) {
      if (t.gone) continue;
      const x = X(t.x), y = Y(t.y);
      ctx.globalAlpha = this.loud(t.x);
      if (t.kind === "coin") {
        const s = t.r * 2 * u, spin = Math.abs(Math.cos(this.time * 3 + t.phase)) * 0.82 + 0.18;
        ctx.drawImage(art.coin, x - (s * spin) / 2, y - s / 2, s * spin, s);
      } else if (t.kind === "rock") {
        // The ore shines out of the stone. Light and shadow stay where the sun is while the stone turns.
        const s = t.r * 2.12 * u, shine = s * 1.02;
        this.glow(ctx, x, y, t.r * (t.ore ? 2.1 : 1.5) * u, t.ore ? "rgba(255,190,70,.55)" : world.halo.replace(/[\d.]+\)$/, ".22)"));
        ctx.setTransform(1, 0, 0, 1, x, y);
        ctx.rotate(((t.turn + t.spin * this.time) * Math.PI) / 180);
        ctx.drawImage(t.img, -s / 2, -s / 2, s, (s * t.img.height) / t.img.width);
        if (t.ore) { const o = s * 0.6; ctx.drawImage(t.ore, -o / 2, (-o * t.ore.height) / t.ore.width / 2, o, (o * t.ore.height) / t.ore.width); }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(this.once("shade", 128, shade), x - shine / 2, y - shine / 2, shine, shine);
      } else if (t.kind === "dock") this.dock(ctx, x, y + Math.sin(this.time * 1.9 + t.phase) * 0.1 * u, 4.6 * u);
      else if (t.kind === "beam") this.beam(ctx, x, y, u, h, t);
      else if (t.kind === "hole") this.hole(ctx, x, y, t.r * 3.6 * u);
      ctx.globalAlpha = 1;
    }

    for (const s of this.sparks) {
      const k = s.life / s.max, r = s.size * u * (s.star ? 2.2 : 1) * (0.4 + 0.6 * k), x = X(s.x), y = Y(s.y);
      ctx.globalAlpha = k * this.loud(s.x);
      ctx.drawImage(s.star ? this.tinted("spark", GOLD) : this.tinted("puff", s.color), x - r, y - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
    this.glow(ctx, X(this.p.x), Y(this.p.y), 2.7 * u, world.halo);
    this.puppet.draw(ctx, [u, 0, 0, -u, X(0), Y(0)]);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  glow(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.replace(/[\d.]+\)$/, "0)"));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  dock(ctx, x, y, width) {
    const img = this.art.dock, k = width / img.width, jet = this.art.dockJet, jw = width * 0.13, jh = (jw * jet.height) / jet.width;
    for (const side of [-0.3, 0.3]) ctx.drawImage(jet, x + side * width - jw / 2, y + img.height * k * 0.36, jw, jh);
    const top = y - (img.height * k) / 2, high = img.height * k, lx = x - width * 0.43, ly = top + high * 0.13, cone = this.once("cone", 256, (c, s) => { c.drawImage(this.art.cone, 0, 0, s, s); c.globalCompositeOperation = "source-in"; c.fillStyle = "#3ddc7a"; c.fillRect(0, 0, s, s); });
    const was = ctx.globalAlpha;
    ctx.globalAlpha = was * (0.34 + 0.08 * Math.sin(this.time * 4));
    ctx.drawImage(cone, x - width * 0.45, top + high * 0.52 - width * 0.55, width * 0.9, width * 0.55);
    ctx.globalAlpha = was;
    ctx.drawImage(img, x - width / 2, top, width, high);
    this.glow(ctx, lx, ly, width * 0.14, "rgba(61,220,122,.8)");
    ctx.drawImage(this.art.lamp, lx - width * 0.075, ly - width * 0.075, width * 0.15, width * 0.15);
  }

  beam(ctx, x, y, u, h, t) {
    const gap = 2.5 * u, post = this.art.post, s = 0.95 * u, wide = 1 + 0.25 * Math.sin(this.time * 9 + t.phase);
    for (const [from, to] of [[-s, y - gap], [y + gap, h + s]]) {
      for (const [color, w] of [["rgba(255,60,60,.22)", 0.4 * wide], ["#ff5b52", 0.16], ["#ffe3de", 0.06]]) {
        ctx.fillStyle = color;
        ctx.fillRect(x - (w / 2) * u, from, w * u, to - from);
      }
      const end = from < 0 ? to : from;
      ctx.drawImage(post, x - s / 2, end - s / 2, s, (s * post.height) / post.width);
    }
  }

  hole(ctx, x, y, size) {
    ctx.strokeStyle = "rgba(197,107,255,.4)";
    ctx.lineWidth = Math.max(1, size * 0.006);
    for (const k of [0.72, 1, 1.35]) { ctx.beginPath(); ctx.arc(x, y, size * k * (1 + 0.02 * Math.sin(this.time * 2 + k * 9)), 0, 7); ctx.stroke(); }
    ctx.setTransform(1, 0, 0, 1, x, y);
    ctx.rotate(-this.time * 1.1);
    ctx.drawImage(this.art.hole, -size / 2, -size / 2, size, size);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
}
