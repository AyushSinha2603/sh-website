// The game the whole site is dressed in right now.
import theme from "./red-orbit/index.js";
import rigs from "./red-orbit/rigs.json";

export { theme, rigs };

/** Pictures a flight through one world needs. */
export const flightArt = (world) => ({
  ...theme.shared,
  sky: world.sky,
  far: world.far.map((f) => f.src),
  near: world.near.map((n) => n.src),
  rocks: world.rocks,
  dock: world.dock,
});
