// Everything the site takes from Red Orbit. For the next game: copy this folder, fill it in,
// and point theme/index.js at it. No page has to change.
const at = (file) => `/theme/red-orbit/${file}`;
const shot = (name) => ({ still: at(`shots/${name}.webp`), film: at(`shots/${name}.mp4`) });

const worlds = [
  {
    id: "open-orbit", name: "Open Orbit", line: "No gravity. You drift until you push back.",
    sky: at("w1-sky.webp"), stars: true, base: "#0b0a2b", dust: "#b9c8ff", halo: "rgba(255,240,205,.34)",
    far: [{ src: at("w1-moon.webp"), x: 0.8, y: 0.34, size: 0.66, move: 0.03, light: 0.8 }, { src: at("w1-ringed.webp"), x: 0.5, y: 0.78, size: 0.3, move: 0.05, light: 0.85 }],
    near: [{ src: at("w1-near.webp"), size: 0.24, move: 0.18, light: 0.7 }],
    dock: at("dock-1.webp"), rocks: [at("rock-1.webp"), at("rock-1b.webp")], shot: shot("open-orbit"), pilot: "rook",
  },
  {
    id: "neon-ruins", name: "Neon Ruins", line: "A dead city that still defends itself.",
    sky: at("w2-sky.webp"), base: "#04141a", dust: "#a8f0dc", halo: "rgba(255,236,190,.3)", beams: true,
    far: [], near: [{ src: at("w2-far.webp"), size: 0.5, move: 0.08 }, { src: at("w2-near.webp"), size: 0.36, move: 0.2 }],
    dock: at("dock-2.webp"), rocks: [at("rock-2.webp"), at("rock-2b.webp")], pilot: "juno",
  },
  {
    id: "dead-planet", name: "Dead Planet", line: "Gravity is back, and it wants your cargo.",
    sky: at("w3-sky.webp"), base: "#c67a55", dust: "#fff0cf", halo: "rgba(255,248,225,.45)",
    far: [], near: [{ src: at("w3-near.webp"), size: 0.34, move: 0.14 }, { src: at("ground.webp"), size: 0.13, move: 1 }],
    dock: at("dock-3.webp"), rocks: [at("rock-3.webp"), at("rock-3b.webp")], shot: shot("dead-planet"), pilot: "boulder",
  },
  {
    id: "deep-wells", name: "Deep Wells", line: "Black holes bend your path. Use them.",
    sky: at("w4-sky.webp"), stars: true, base: "#05030f", dust: "#dcb5ff", halo: "rgba(230,205,255,.3)", hole: true,
    far: [{ src: at("w4-planet.webp"), x: 0.76, y: 0.33, size: 0.95, move: 0.03, light: 0.85 }],
    near: [{ src: at("w4-near.webp"), size: 0.46, move: 0.16, light: 0.85 }],
    dock: at("dock-4.webp"), rocks: [at("rock-4.webp"), at("rock-4b.webp")], shot: shot("deep-wells"), pilot: "mira",
  },
  {
    id: "supernova", name: "Supernova", line: "The star is dying, and you are late.",
    sky: at("w5-sky.webp"), base: "#1d0a1e", dust: "#ffd0a0", halo: "rgba(255,232,190,.34)",
    far: [{ src: at("w5-sun.webp"), x: 0.16, y: 0.34, size: 0.6, move: 0.015, light: 1 }],
    near: [{ src: at("w5-near.webp"), size: 0.27, move: 0.2 }],
    dock: at("dock-5.webp"), rocks: [at("rock-5.webp"), at("rock-5b.webp")], shot: shot("supernova"), pilot: "nova",
  },
];

const pilots = [
  { id: "rook", name: "Rook", title: "The steady one", ability: "Steady", does: "Stops dead in the air.", color: "#57c9b8" },
  { id: "juno", name: "Juno", title: "The fast courier", ability: "Dash", does: "Bursts any way you push.", color: "#ff8a3c" },
  { id: "pip", name: "Pip and Bo", title: "The collectors", ability: "Fetch", does: "Bo brings back what you missed.", color: "#ffc928" },
  { id: "boulder", name: "Boulder", title: "The mountain", ability: "Ram", does: "Stone skin. Rocks burst.", color: "#d08a5e" },
  { id: "mira", name: "Mira", title: "The see-through one", ability: "Phase", does: "Flies through anything solid.", color: "#b98aff" },
  { id: "nova", name: "Nova", title: "The living flame", ability: "Flare", does: "A ring of fire clears the way.", color: "#ff7a2a" },
  { id: "zip", name: "Zip", title: "The jumping robot", ability: "Blink", does: "Jumps ahead through anything.", color: "#5fe3f7" },
  { id: "tock", name: "Tock", title: "The clockwork", ability: "Echo", does: "Leaves an echo to return to.", color: "#f3c64b" },
];

const theme = {
  id: "red-orbit",
  game: {
    name: "Red Orbit",
    words: ["Red", "Orbit"],
    status: "In development for Android",
    href: "/games/red-orbit",
    line: "Dig up ore, strap it to your back and jetpack it home. The more you carry, the harder it is to stop.",
    facts: [["5", "worlds"], ["8", "pilots"], ["150", "campaign levels"]],
    genre: "Sci-fi platformer",
  },
  colors: {
    ink: "#0d0b22", night: "#0b0a2b", panel: "#1b1950", accent: "#f98424", "accent-low": "#b8400b", "on-accent": "#2b0c02",
    gold: "#ffc928", cool: "#4fd6f5", paper: "#fff3dc",
  },
  // Which world stands behind which part of the site.
  scenes: { home: 0, games: 1, studio: 2, news: 3, contact: 4 },
  worlds,
  pilots,
  hero: { pilot: "rook" },
  crew: ["juno", "pip", "boulder", "mira", "zip"],
  pilotArt: (id) => at(`pilots/${id}.webp`),
  pilotStill: (id) => at(`pilots/${id}-still.webp`),
  shared: {
    jets: [at("jet-1.webp"), at("jet-2.webp"), at("jet-3.webp")],
    ores: ["gold", "green", "ice", "ember", "void", "moon"].map((n) => at(`ore-${n}.webp`)),
    sack: at("sack.webp"), puff: at("puff.webp"), cone: at("light-cone.webp"), lamp: at("lamp.webp"), stars: [at("stars-far.webp"), at("stars-near.webp")], coin: at("coin.webp"), spark: at("spark.webp"), dockJet: at("dock-jet.webp"), post: at("beam-post.webp"), hole: at("black-hole.webp"),
  },
  art: { orbit: at("title-orbit.webp"), sun: at("w5-sun.webp"), cloud: at("cloud.webp"), crate: at("crate.webp"), digRock: at("dig-rock.webp"), toad: at("boss-toadking.webp"), magpie: at("boss-magpie.webp"), gulper: at("boss-gulper.webp"), flicker: at("boss-flicker.webp"), thief: at("enemy-thief.webp"), bee: at("enemy-swarm.webp") },
  teaser: { video: at("teaser.mp4"), poster: at("teaser.webp"), share: at("share.jpg"), note: "Real gameplay from the version in development." },
};

export default theme;
