// 🦖 Dinosaurs, four ways to play, chosen by a big picture each round:
// dig up a fossil that comes to life, hatch coloured eggs (counted aloud),
// give each dinosaur the right meal (plants, meat or fish), and a stomping
// race. Surprises: sneezes, a passing pterodactyl, a burping volcano.
import { pickMode } from '../core/modes.js';
import { dinoPhrase, dinoModes } from '../data/phrases-dino.js';
import { digFossil } from './dino/fossil.js';
import { eggs } from './dino/eggs.js';
import { feed } from './dino/feed.js';
import { stomp } from './dino/stomp.js';

const PLAY = { dig: digFossil, eggs, feed, stomp };
const TILE_COLOURS = ['#d7ccc8', '#fff9c4', '#c8e6c9', '#ffccbc'];

export async function round(ctx) {
  const mode = await pickMode(ctx, dinoModes, () => dinoPhrase('pickGame'), TILE_COLOURS);
  if (!ctx.alive) return;
  await PLAY[mode.id](ctx);
}
