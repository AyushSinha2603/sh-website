// Turns the art of the Unity project into small web pictures for the site theme.
// It only reads the Unity project. Run it again whenever the art changes:
//   npm run art -- "D:/path/to/the Unity project"
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const UNITY = process.argv[2] || process.env.RED_ORBIT_UNITY;
if (!UNITY || !fs.existsSync(UNITY)) { console.error('Give the Unity project: npm run art -- "D:/path/to/the project"'); process.exit(1); }
const ART = path.join(UNITY, "Assets/_Game/Art");
const MADE = path.join(ART, "Made");
const OUT = path.resolve("public/theme/red-orbit");
const RIGS = path.resolve("theme/red-orbit/rigs.json");

const made = JSON.parse(fs.readFileSync(path.join(MADE, "made.json"), "utf8").replace(/^\uFEFF/, ""));
const entry = (id) => made.find((x) => x.id === id);
const round = (n) => Math.round(n * 1e4) / 1e4;
fs.mkdirSync(path.join(OUT, "pilots"), { recursive: true });

const save = (from, to, width, quality = 82) =>
  sharp(from).resize({ width, withoutEnlargement: true }).webp({ quality, alphaQuality: 90, effort: 5 }).toFile(path.join(OUT, to));

/* ------------------------------------------------------------------ pilots */
const PILOTS = ["rook", "juno", "pip", "boulder", "mira", "nova", "zip", "tock"];
const PARTS = ["torso", "tail", "pack", "thigh_back", "shin_back", "thigh_front", "shin_front", "arm_back", "fore_back", "hoses", "helmet", "glass", "yoke", "arm_front", "fore_front", "rope", "bo"];
const TUNING = ["height", "leanPerSpeed", "leanMax", "leanSeconds", "limbSeconds", "limbDamping", "yokeTilt", "legTrail", "kneeBend", "helmetTurn", "packKick", "armTrail", "bob", "bobHz", "pulse", "wobble", "ropeWeight", "ropeDrag", "ropeWave", "flameSize", "breatheHz", "breathe", "bagWidth", "bagSmall", "bagBig", "bagLightHz", "bagHeavyHz", "bagDamping", "bagSwing", "bagSwingMax"];

// Rook's body ends in a point that lay over the legs like a nappy. His legs go in front of the body,
// and this piece of the body, down to the lower line of the belt, goes in front of the legs.
const WAIST = { rook: [[0, 392], [53, 392], [139, 411], [158, 406], [252, 401.5], [315, 404]] };

async function pilot(id) {
  const body = entry(`pilot_${id}`);
  // Rook was painted at twice the size of the others.
  const shrink = body.ppu > 200 ? 0.6 : 1;
  const parts = [];
  for (const name of PARTS) {
    const file = path.join(MADE, `pilot_${id}_${name}.png`);
    const info = entry(`pilot_${id}_${name}`);
    if (!info || !fs.existsSync(file)) continue;
    const meta = await sharp(file).metadata();
    const { data, info: size } = await sharp(file).resize({ width: Math.max(1, Math.round(meta.width * shrink)) }).png().toBuffer({ resolveWithObject: true });
    parts.push({ name, info, data, w: size.width, h: size.height, ppu: (info.ppu * size.width) / meta.width });
  }
  if (WAIST[id]) {
    const info = entry(`pilot_${id}_torso`), file = path.join(MADE, `pilot_${id}_torso.png`), { width, height } = await sharp(file).metadata();
    const mask = Buffer.from(`<svg width="${width}" height="${height}"><path d="M${WAIST[id].map((p) => p.join(" ")).join("L")}V0H0Z"/></svg>`);
    const whole = await sharp(file).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
    const { data, info: size } = await sharp(whole).resize({ width: Math.round(width * shrink) }).png().toBuffer({ resolveWithObject: true });
    parts.push({ name: "waist", info, data, w: size.width, h: size.height, ppu: (info.ppu * size.width) / width });
  }
  // One picture per pilot: the parts packed on shelves.
  const WIDTH = 1024, GAP = 4;
  let x = GAP, y = GAP, shelf = 0;
  for (const p of [...parts].sort((a, b) => b.h - a.h)) {
    if (x + p.w + GAP > WIDTH) { x = GAP; y += shelf + GAP; shelf = 0; }
    p.x = x; p.y = y;
    x += p.w + GAP;
    shelf = Math.max(shelf, p.h);
  }
  await sharp({ create: { width: WIDTH, height: y + shelf + GAP, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(parts.map((p) => ({ input: p.data, left: p.x, top: p.y })))
    .webp({ quality: 86, alphaQuality: 95, effort: 5 })
    .toFile(path.join(OUT, `pilots/${id}.webp`));
  await save(path.join(MADE, `pilot_${id}.png`), `pilots/${id}-still.webp`, 420);

  const asset = fs.readFileSync(path.join(UNITY, `Assets/_Game/Data/Puppet${id[0].toUpperCase()}${id.slice(1)}.asset`), "utf8");
  const tuning = {};
  for (const key of TUNING) {
    const hit = asset.match(new RegExp(`^  ${key}: (.+)$`, "m"));
    if (hit) tuning[key] = Number(hit[1]);
  }
  return [id, {
    marks: body.marks,
    ropes: body.ropes || [],
    glow: body.glow ? `#${body.glow}` : null,
    tuning,
    parts: Object.fromEntries(parts.map((p) => [p.name, { x: p.x, y: p.y, w: p.w, h: p.h, ppu: round(p.ppu), pivot: p.info.pivot, joint: p.info.joint || null }])),
  }];
}

/* ------------------------------------------------------------- everything else */
const M = (f) => path.join(MADE, `${f}.png`);
const W = (f) => path.join(ART, "World1", `${f}.png`);
const K = (f) => path.join(ART, "Kit", `${f}.png`);
const PICTURES = [
  [M("bg_w1_sky"), "w1-sky.webp", 1790], [M("bg_w1_near"), "w1-near.webp", 1600], [M("bg_w1_moon"), "w1-moon.webp", 800], [M("bg_w1_ringed"), "w1-ringed.webp", 520],
  [M("bg_w2_1_sky"), "w2-sky.webp", 1790], [M("bg_w2_2_far"), "w2-far.webp", 1800], [M("bg_w2_near"), "w2-near.webp", 1800],
  [M("bg_w3_sky"), "w3-sky.webp", 1790], [M("bg_w3_near"), "w3-near.webp", 1800],
  [M("bg_w4_sky"), "w4-sky.webp", 1790], [M("bg_w4_near"), "w4-near.webp", 1600], [M("bg_w4_planet"), "w4-planet.webp", 900],
  [M("bg_w5_sky"), "w5-sky.webp", 1790], [M("bg_w5_near"), "w5-near.webp", 1600], [M("bg_w5_sun"), "w5-sun.webp", 656],
  [M("ground"), "ground.webp", 1600],
  ...[1, 2, 3, 4, 5].flatMap((n) => [[M(`dock_w${n}`), `dock-${n}.webp`, 560], [M(`rock_w${n}`), `rock-${n}.webp`, 300], [M(`rock_w${n}_b`), `rock-${n}b.webp`, 300]]),
  [M("dock_jet"), "dock-jet.webp", 140], [M("black_hole"), "black-hole.webp", 322], [M("beam_post"), "beam-post.webp", 160], [M("title_orbit"), "title-orbit.webp", 900],
  [M("jet_rocket_1"), "jet-1.webp", 326], [M("jet_rocket_2"), "jet-2.webp", 326], [M("jet_rocket_3"), "jet-3.webp", 326],
  [K("coin"), "coin.webp", 120], [W("spark"), "spark.webp", 96], [W("soft"), "soft.webp", 128], [M("limit_cloud"), "cloud.webp", 720],
  [M("mineral_etherstone"), "ore-gold.webp", 200], [K("mineral_crysolite"), "ore-green.webp", 200], [K("mineral_frostium"), "ore-ice.webp", 200], [M("mineral_drekium"), "ore-ember.webp", 200], [K("mineral_voidstone"), "ore-void.webp", 200], [M("mineral_lunarium"), "ore-moon.webp", 200],
  [W("puff"), "puff.webp", 96], [W("starsFar"), "stars-far.webp", 1024], [W("starsNear"), "stars-near.webp", 1024], [M("light_cone"), "light-cone.webp", 200], [W("lampGo"), "lamp.webp", 96],
  [M("sack_full"), "sack.webp", 300], [M("crate"), "crate.webp", 220], [M("geode"), "geode.webp", 260], [M("dig_rock_c"), "dig-rock.webp", 760],
  [M("boss_toadking"), "boss-toadking.webp", 620], [M("boss_magpie"), "boss-magpie.webp", 560], [M("boss_gulper_open"), "boss-gulper.webp", 620], [M("boss_vulture"), "boss-vulture.webp", 620], [M("boss_flicker"), "boss-flicker.webp", 560],
  [M("enemy_thief"), "enemy-thief.webp", 260], [M("enemy_swarm"), "enemy-swarm.webp", 240],
];

const rigs = Object.fromEntries(await Promise.all(PILOTS.map(pilot)));
fs.writeFileSync(RIGS, JSON.stringify(rigs));
for (let i = 0; i < PICTURES.length; i += 8) await Promise.all(PICTURES.slice(i, i + 8).map(([from, to, width]) => save(from, to, width)));

let total = 0;
for (const f of fs.readdirSync(OUT, { recursive: true })) { const s = fs.statSync(path.join(OUT, f)); if (s.isFile()) total += s.size; }
console.log(`${PILOTS.length} pilots, ${PICTURES.length} pictures, ${(total / 1048576).toFixed(1)} MB in all`);
