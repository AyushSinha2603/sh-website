// A pilot as a puppet of painted parts on joints. A port of the game's PilotView:
// same joints, same springs, same tuning. Units are the game's units, with y up.

const RAD = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;

class Spring {
  constructor(value = 0) { this.value = value; this.speed = 0; }
  step(target, hertz, damping, dt) {
    const w = hertz * Math.PI * 2;
    this.speed += ((target - this.value) * w * w - 2 * damping * w * this.speed) * dt;
    return (this.value += this.speed * dt);
  }
}

/* 2D matrices as [a, b, c, d, e, f], like the canvas uses them. */
const mul = (m, n) => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
const place = (x, y, turn = 0, sx = 1, sy = 1) => {
  const c = Math.cos(turn * RAD), s = Math.sin(turn * RAD);
  return [c * sx, s * sx, -s * sy, c * sy, x, y];
};
const at = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

const BAG = 0, NOZZLE_FRONT = 1, NOZZLE_BACK = 2, HAND_FRONT = 4, HAND_BACK = 5, GLOW = 6, SIZE = 7;
const ROPE_POINTS = 9;

export class Puppet {
  /** @param sack picture of the bag, or nothing for a pilot without cargo */
  constructor(rig, picture, flames, seed = 0, sack = null) {
    Object.assign(this, { rig, picture, flames, seed, sack });
    this.load = 0.67;
    const p = rig.parts, holds = !!p.yoke, legs = !!p.thigh_front, back = p.waist ? 3.2 : 1, front = p.waist ? 3.4 : 2;
    this.holds = holds;
    this.legs = legs;
    this.half = rig.marks[SIZE][1];
    this.unit = rig.tuning.height / rig.marks[SIZE][0];
    // [part, parent, layer]
    this.tree = [
      ["torso", null, 3], ["tail", "torso", -1], ["pack", "torso", 0],
      ["thigh_back", null, back], ["shin_back", "thigh_back", back], ["thigh_front", null, front], ["shin_front", "thigh_front", front], ["waist", "torso", 3.6],
      ["arm_back", "torso", holds ? 2 : 1], ["fore_back", "arm_back", holds ? 5 : 1], ["hoses", "torso", 4],
      ["helmet", "torso", legs ? 6 : 2], ["glass", "torso", 7], ["yoke", "torso", 7],
      ["arm_front", "torso", holds ? 6 : 8], ["fore_front", "arm_front", 8],
    ].filter(([name]) => p[name]);
    this.turns = {};
    this.springs = {};
    for (const k of ["lean", "thighFront", "thighBack", "shinFront", "shinBack", "yoke", "helmet", "pack", "tail", "armFront", "armBack", "bag"]) this.springs[k] = new Spring();
    this.bagSize = new Spring(mix(rig.tuning.bagSmall, rig.tuning.bagBig, this.load));
    this.time = seed * 1.7;
    this.pulseTime = 0;
    this.facing = this.turned = 1;
    this.last = [0, 0];
    this.jolt = [0, 0];
    this.push = [0, 0];
    this.scared = 0;
    this.cheer = 0;
    this.squash = 1;
    this.stretch = new Spring(1);
    this.bo = { x: -1.7, y: 1.35, vx: 0, vy: 0 };
    this.ropes = rig.ropes.map((make, i) => ({ make, i, now: null, before: null }));
  }

  /** A little kick of the whole body: launching, landing, being touched. */
  bump(speed = -2.6) { this.stretch.speed += speed; }

  /**
   * @param s vx, vy: speed. px, py: push, up to 1. x, y: place in the world, for ropes.
   *   flying, cheering, scared: booleans. look: -1 to 1, where the head turns. facing: -1 or 1.
   */
  update(dt, s) {
    dt = Math.min(dt, 1 / 30);
    this.time += dt;
    const t = this.rig.tuning, sp = this.springs, time = this.time, flying = s.flying;
    const [px, py] = (this.push = [s.px || 0, s.py || 0]);
    if (s.facing) this.facing = s.facing;
    else if (Math.abs(px) > 0.3) this.facing = Math.sign(px);
    this.turned += (this.facing - this.turned) * (1 - Math.exp(-dt * 14));
    const vx = s.vx || 0, vy = s.vy || 0, f = this.facing, wayX = vx * f, wayY = vy, pushX = px * f;
    this.jolt = dt > 0 ? [clamp((vx - this.last[0]) / dt, -60, 60), clamp((vy - this.last[1]) / dt, -60, 60)] : [0, 0];
    this.last = [vx, vy];
    this.scared += ((s.scared ? 1 : 0) - this.scared) * (1 - Math.exp(-dt * (s.scared ? 14 : 4)));
    this.cheer += ((s.cheering ? 1 : 0) - this.cheer) * (1 - Math.exp(-dt * 9));
    const scared = this.scared, limb = 0.4 / t.limbSeconds, damp = t.limbDamping;

    sp.lean.step(flying ? clamp(-vx * t.leanPerSpeed, -t.leanMax, t.leanMax) : 0, 0.4 / t.leanSeconds, 0.9, dt);
    this.stretch.step(1, 4.2, 0.28, dt);
    this.squash = clamp(this.stretch.value, 0.72, 1.25);
    const force = Math.hypot(px, py);
    if (t.pulse > 0) this.squash *= 1 + t.pulse * Math.sin((this.pulseTime += dt * mix(2.6, 11, force))) * mix(0.5, 1.4, force);
    this.stumble = t.wobble > 0 ? t.wobble * Math.sin(time * (flying ? 3.1 : 1.7)) * (flying ? 1 : 0.4) : 0;
    this.breath = Math.sin(time * t.breatheHz * Math.PI * 2) * t.breathe;
    this.hop = this.cheer * Math.abs(Math.sin(time * 7)) * 0.28;

    const trail = flying ? clamp(-wayX / 9, -1, 1) * t.legTrail + clamp(wayY / 9, -1, 1) * 6 : 0;
    const tuck = scared * 46, idle = flying ? Math.sin(time * 2.3) * 4 : 0, bend = (share) => (flying ? t.kneeBend * (share + (0.5 * Math.abs(trail)) / t.legTrail) : 0);
    const turn = this.turns;
    turn.thigh_front = sp.thighFront.step(trail + tuck + idle, limb, damp, dt);
    turn.thigh_back = sp.thighBack.step(trail * 0.8 + tuck * 0.75 - idle, limb * 0.9, damp, dt);
    turn.shin_front = Math.min(6, sp.shinFront.step(-bend(0.35) - tuck * 1.5, limb * 0.85, damp, dt));
    turn.shin_back = Math.min(6, sp.shinBack.step(-bend(0.55) - tuck * 1.3, limb * 0.75, damp, dt));
    turn.pack = sp.pack.step(-pushX * t.packKick, 3, 0.4, dt);
    turn.tail = sp.tail.step(clamp(-vx * 1.2, -20, 20) * f, 1.4, 0.3, dt) + 7 * Math.sin(time * (flying ? 6 : 2.2));

    // The bag hangs from the pack. A full one is bigger and swings slower.
    const swing = clamp(-this.jolt[0] * t.bagSwing * 0.35 - (flying ? vx * t.bagSwing : 0), -t.bagSwingMax, t.bagSwingMax);
    sp.bag.step(swing, mix(t.bagLightHz, t.bagHeavyHz, this.load), t.bagDamping, dt);
    this.bagSize.step(mix(t.bagSmall, t.bagBig, this.load), 2.6, 0.4, dt);

    const look = clamp(s.look || 0, -1, 1) * t.helmetTurn * (flying ? 1 : 1.5) + scared * 7;
    const wander = flying ? 0 : 4 * Math.sin(time * 0.9 + this.seed * 2) * Math.max(0, Math.sin(time * 0.37 + this.seed));
    turn.helmet = sp.helmet.step(look + wander - sp.lean.value * f * 0.3, 1.8, 0.7, dt) * (this.rig.parts.glass ? 0.6 : 1);
    this.inGlass = this.rig.parts.glass ? [clamp(-this.jolt[0] * f * 0.003, -0.09, 0.09), t.bob * Math.sin(time * t.bobHz * Math.PI * 2) - clamp(this.jolt[1] * 0.004, -0.1, 0.1)] : [0, 0];

    const pump = this.cheer * (0.68 + 0.32 * Math.sin(time * 11));
    if (this.holds) {
      turn.yoke = sp.yoke.step(-pushX * t.yokeTilt + py * t.yokeTilt * 0.4, 4, 0.55, dt);
      const front = this.rig.marks[HAND_FRONT], back = this.rig.marks[HAND_BACK], shoulder = this.rig.parts.arm_front.joint;
      const held = this.onYoke(front);
      this.reach("arm_front", "fore_front", front, [mix(held[0], shoulder[0] + 0.42, pump), mix(held[1], shoulder[1] + 0.95, pump)]);
      this.reach("arm_back", "fore_back", back, this.onYoke(back));
    } else if (this.rig.parts.arm_front) {
      const back = clamp(-wayX / 9, -1, 1) * t.armTrail - pushX * t.armTrail * 0.35 + scared * 30, sway = Math.sin(time * 1.9) * 3;
      sp.armFront.step(back + sway, limb, damp, dt);
      sp.armBack.step(back * 0.8 - sway, limb * 0.85, damp, dt);
      turn.arm_front = mix(sp.armFront.value, 118, pump);
      turn.arm_back = mix(sp.armBack.value, 105, pump);
      turn.fore_front = clamp(sp.armFront.speed * 0.04, -20, 20) + 24 * pump;
      turn.fore_back = clamp(sp.armBack.speed * 0.04, -20, 20);
    }

    this.x = s.x || 0;
    this.y = s.y || 0;
    this.pose();
    for (const rope of this.ropes) this.moveRope(rope, dt, vx, vy, s.floor);
    if (this.rig.parts.bo) {
      const b = this.bo, home = [-1.75 * f, 1.3 + 0.16 * Math.sin(time * 2.7)];
      b.vx += ((home[0] - b.x) * 46 - b.vx * 9) * dt - vx * dt * 1.5;
      b.vy += ((home[1] - b.y) * 46 - b.vy * 9) * dt - vy * dt * 1.5;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
  }

  onYoke([gx, gy]) {
    const [cx, cy] = this.rig.parts.yoke.joint, a = this.turns.yoke * RAD, x = gx - cx, y = gy - cy;
    return [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  }

  /** Bends an arm so its hand is at a place. */
  reach(arm, fore, rest, hand) {
    const S = this.rig.parts[arm].joint, E = this.rig.parts[fore].joint;
    const ux = E[0] - S[0], uy = E[1] - S[1], lx = rest[0] - E[0], ly = rest[1] - E[1], tx = hand[0] - S[0], ty = hand[1] - S[1];
    const a = Math.hypot(ux, uy), b = Math.hypot(lx, ly), d = clamp(Math.hypot(tx, ty), Math.abs(a - b) + 1e-3, a + b - 1e-3);
    const rx = rest[0] - S[0], ry = rest[1] - S[1], side = Math.sign(rx * uy - ry * ux) || 1;
    const corner = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), angle = Math.atan2(ty, tx) + side * corner;
    const n = Math.hypot(tx, ty) || 1, lastX = (tx / n) * d - Math.cos(angle) * a, lastY = (ty / n) * d - Math.sin(angle) * a;
    const armTurn = angle - Math.atan2(uy, ux), foreTurn = Math.atan2(lastY, lastX) - Math.atan2(ly, lx);
    this.turns[arm] = armTurn / RAD;
    this.turns[fore] = (foreTurn - armTurn) / RAD;
  }

  /** Works out where every part is. */
  pose() {
    const { unit, half, rig } = this, squash = this.squash;
    const sink = this.legs ? (rig.tuning.height / 2) * (1 - squash) : 0;
    const root = place(0, this.hop - sink, this.springs.lean.value + this.stumble, unit * this.turned * (2 - squash), unit * squash);
    const world = (this.world = {});
    for (const [name, parent] of this.tree) {
      const joint = rig.parts[name].joint, from = parent ? rig.parts[parent].joint : [0, half];
      let x = joint[0] - from[0], y = joint[1] - from[1];
      if (name === "helmet") { x += this.inGlass[0]; y += this.inGlass[1]; }
      world[name] = mul(parent ? world[parent] : root, place(x, y, this.turns[name] || 0, 1, name === "torso" ? 1 + this.breath : 1));
    }
  }

  /** A place on the body, from the painted figure to the world around the pilot. */
  spot(part, [x, y]) {
    const joint = this.rig.parts[part].joint;
    return at(this.world[part], x - joint[0], y - joint[1]);
  }

  moveRope(rope, dt, vx, vy, floor = -1e9) {
    const t = this.rig.tuning, [mx, my, length] = rope.make, step = (length * this.unit) / (ROPE_POINTS - 1);
    const [sx, sy] = this.spot("torso", [mx, my]), X = this.x + sx, Y = this.y + sy;
    if (!rope.now || Math.hypot(rope.now[0][0] - X, rope.now[0][1] - Y) > 3) {
      rope.now = Array.from({ length: ROPE_POINTS }, (_, i) => [X - this.turned * step * i * 0.5, Y - step * i * 0.8]);
      rope.before = rope.now.map((p) => [...p]);
    }
    const keep = Math.exp(-t.ropeDrag * dt), speed = Math.hypot(vx, vy), nx = speed > 0.01 ? -vy / speed : 0, ny = speed > 0.01 ? vx / speed : 0;
    for (let i = 1; i < ROPE_POINTS; i++) {
      const p = rope.now[i], b = rope.before[i], dx = (p[0] - b[0]) * keep, dy = (p[1] - b[1]) * keep;
      b[0] = p[0]; b[1] = p[1];
      const wave = (Math.sin(this.time * (2.4 + 0.35 * speed) - i * 0.8 + rope.i * 1.9) * t.ropeWave * i) / ROPE_POINTS;
      p[0] += dx + (nx * wave * 6 + wave * 5 - this.turned * 1.2) * dt * dt * 10;
      p[1] += dy + (-t.ropeWeight + ny * wave * 6) * dt * dt * 10;
    }
    rope.now[0] = [X, Y];
    for (let round = 0; round < 3; round++)
      for (let i = 1; i < ROPE_POINTS; i++) {
        const a = rope.now[i - 1], p = rope.now[i], dx = p[0] - a[0], dy = p[1] - a[1], n = Math.max(1e-4, Math.hypot(dx, dy));
        p[0] = a[0] + (dx * step) / n;
        p[1] = Math.max(floor, a[1] + (dy * step) / n);
      }
  }

  /** Where the jets are, in the world. */
  nozzles() {
    return [NOZZLE_FRONT, NOZZLE_BACK].map((i) => {
      const [x, y] = this.spot("pack", this.rig.marks[i]);
      return [this.x + x, this.y + y];
    });
  }

  /** @param view matrix from world units to pixels, y up. */
  draw(ctx, view) {
    const { rig, picture } = this, base = mul(view, [1, 0, 0, 1, this.x, this.y]);
    const stamp = (part, m) => {
      const k = 1 / part.ppu, n = mul(m, [k, 0, 0, -k, -part.pivot[0] * part.w * k, (1 - part.pivot[1]) * part.h * k]);
      ctx.setTransform(n[0], n[1], n[2], n[3], n[4], n[5]);
      ctx.drawImage(picture, part.x, part.y, part.w, part.h, 0, 0, part.w, part.h);
    };
    ctx.save();
    const force = Math.hypot(this.push[0], this.push[1]);
    if (this.sack) this.drawBag(ctx, base);
    if (force > 0.05 && this.flames) this.drawFlames(ctx, base, force);
    if (!this.legs) this.drawHeart(ctx, base, force);
    // Mira's ribbons hang in front of her collar, Juno's scarf behind her.
    if (this.legs) for (const rope of this.ropes) this.drawRope(ctx, view, rope);
    for (const [name, , ] of [...this.tree].sort((a, b) => a[2] - b[2])) {
      if (!this.legs && name === "torso") for (const rope of this.ropes) this.drawRope(ctx, view, rope);
      stamp(rig.parts[name], mul(base, this.world[name]));
    }
    if (this.legs) this.drawHeart(ctx, base, force);
    if (rig.parts.bo) {
      const b = this.bo, part = rig.parts.bo, size = 0.85 / (part.w / part.ppu);
      stamp(part, mul(base, place(b.x, b.y, clamp(-b.vx * 1.6, -24, 24), size * Math.sign(this.turned || 1), size)));
    }
    ctx.restore();
  }

  drawBag(ctx, base) {
    // It hangs by its neck.
    const w = this.rig.tuning.bagWidth * Math.max(0.1, this.bagSize.value), h = (w * this.sack.height) / this.sack.width, [x, y] = this.spot("pack", this.rig.marks[BAG]);
    const m = mul(base, place(x, y, this.springs.bag.value)), k = w / this.sack.width;
    ctx.setTransform(...mul(m, [k, 0, 0, -k, -w * 0.498, h * 0.618 - w * 0.568]));
    ctx.drawImage(this.sack, 0, 0);
  }

  drawHeart(ctx, base, force) {
    if (!this.rig.glow) return;
    const [x, y] = this.legs ? this.spot("torso", this.rig.marks[GLOW]) : this.spot("torso", [0, 3.8]);
    const beat = 0.08 * Math.sin(this.time * 9), r = (1.3 + 0.7 * force + beat) * this.unit * 1.5;
    ctx.setTransform(...base);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, this.rig.glow + "88");
    g.addColorStop(1, this.rig.glow + "00");
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = clamp(0.4 + 0.4 * force + beat, 0, 1);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  drawFlames(ctx, base, force) {
    const back = Math.atan2(-this.push[1], -this.push[0]) / RAD, size = 0.92 * this.rig.tuning.flameSize;
    this.nozzles().forEach(([x, y], i) => {
      const img = this.flames[(Math.floor(this.time * 15) + i) % this.flames.length], flicker = (0.5 + 0.5 * Math.sin(this.time * 61 + i * 2)) * 0.14;
      const k = 1 / 150, m = mul(base, place(x - this.x, y - this.y, back, (0.42 + 0.5 * Math.min(1, force) + flicker) * size, (0.8 + flicker * 0.6) * size));
      const n = mul(m, [k, 0, 0, -k, -0.11 * img.width * k, 0.5 * img.height * k]);
      ctx.setTransform(...n);
      ctx.drawImage(img, 0, 0);
    });
  }

  drawRope(ctx, view, rope) {
    const part = this.rig.parts.rope;
    if (!rope.now || !part) return;
    const width = rope.make[3] * this.unit * 1.1, slices = ROPE_POINTS - 1, sw = part.w / slices, scale = Math.hypot(view[0], view[1]);
    for (let i = 0; i < slices; i++) {
      const a = at(view, ...rope.now[i]), b = at(view, ...rope.now[i + 1]), dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
      const kx = n / sw, ky = (width * scale) / part.h, c = dx / n, s = dy / n;
      ctx.setTransform(c * kx, s * kx, -s * ky, c * ky, a[0], a[1]);
      // One pixel more than needed, so no gap shows between two slices.
      const more = i < slices - 1 ? 1.6 / kx : 0;
      ctx.drawImage(this.picture, part.x + i * sw, part.y, sw + more, part.h, 0, -part.h / 2, sw + more, part.h);
    }
  }
}
