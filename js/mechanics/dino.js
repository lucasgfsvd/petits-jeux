// 🦖 Dinosaurs, four ways to play (no menu: the next way starts
// at once, the corner button changes it, core/modes.js):
// dig up a fossil that comes to life, hatch coloured eggs (counted aloud),
// give each dinosaur the right meal (plants, meat or fish), and a stomping
// race. Surprises: sneezes, a passing pterodactyl, a burping volcano.
import { playWay } from '../core/modes.js';
import { dinoModes } from '../data/phrases-dino.js';
import { digFossil } from './dino/fossil.js';
import { eggs } from './dino/eggs.js';
import { feed } from './dino/feed.js';
import { stomp } from './dino/stomp.js';

const PLAY = { dig: digFossil, eggs, feed, stomp };
const TILE_COLOURS = ['#d7ccc8', '#fff9c4', '#c8e6c9', '#ffccbc'];

export async function round(ctx) {
  const mode = playWay(ctx, dinoModes, { colors: TILE_COLOURS });
  await PLAY[mode.id](ctx);
}
