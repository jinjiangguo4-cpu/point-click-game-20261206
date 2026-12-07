// The world: everything the lamp room remembers. Flags are the game's memory —
// the keeper's dialogue, the lamp's state and the storm all read them, so nothing
// the player did is ever forgotten.
import {
  HOT_DOOR, HOT_DRAWER, HOT_KEEPER, HOT_KEY_HOOK, HOT_LAMP, HOT_MATCHBOX,
  HOT_SHELF, HOT_WINDOW, HOTSPOTS, ITEM_KEY, ITEM_LENS, ITEM_MATCHES, ITEM_OIL,
  STORM_SECONDS,
} from './config.js';
import { createRandom } from './random.js';

export function createWorld(seed) {
  const rng = createRandom(seed);

  // Fixed dressing the painter uses: stars, rain streaks, gulls, drifting cloud puffs.
  const stars = [];
  for (let i = 0; i < 70; i += 1) {
    stars.push({ x: rng.range(0, 1280), y: rng.range(0, 210), r: rng.range(0.6, 1.8), tw: rng.range(0, 6.28) });
  }
  const rain = [];
  for (let i = 0; i < 90; i += 1) {
    rain.push({ x: rng.range(0, 1280), y: rng.range(0, 556), len: rng.range(9, 22), speed: rng.range(260, 420) });
  }
  const gulls = [];
  for (let i = 0; i < 3; i += 1) {
    gulls.push({ x: rng.range(80, 1150), y: rng.range(60, 170), speed: rng.range(14, 26), phase: rng.range(0, 6.28) });
  }

  const state = {
    seed,
    // Progress flags — the puzzle chain, in order.
    keyTaken: false,
    drawerOpen: false,
    lensTaken: false,
    lensFitted: false,
    oilTaken: false,
    oilPoured: false,
    matchesTaken: false,
    lampLit: false,
    // The keeper remembers every conversation.
    keeperTalks: 0,
    keeperMetKey: false,
    keeperMetLens: false,
    keeperMetOil: false,
    windowLooks: 0,
    doorKnocks: 0,
    // Storm clock: seconds left until the storm arrives. Frozen on staged shots.
    stormLeft: STORM_SECONDS,
    elapsed: 0,
    // What the player is carrying, and which item is selected for use.
    inventory: [],
    selected: null,
    // The dialogue bar: who is speaking, and what they say.
    speaker: '',
    line: '',
    // Hover feedback for the cursor label.
    hover: null,
    // A short-lived toast for feedback that is not dialogue (e.g. "Locked.").
    toast: '',
    toastUntil: 0,
    // Win bookkeeping.
    won: false,
    winSeconds: 0,
    moves: 0,
    started: false,
    over: false,
  };

  function hasItem(id) {
    return state.inventory.includes(id);
  }

  function takeItem(id) {
    if (!hasItem(id)) state.inventory.push(id);
  }

  function removeItem(id) {
    state.inventory = state.inventory.filter((item) => item !== id);
    if (state.selected === id) state.selected = null;
  }

  // The lamp's readiness, step by step, for the status line and the lamp's look.
  function lampStage() {
    if (state.lampLit) return 3;
    if (state.oilPoured) return 2;
    if (state.lensFitted) return 1;
    return 0;
  }

  function stormFraction() {
    return Math.max(0, state.stormLeft / STORM_SECONDS);
  }

  function hotspotAt(x, y) {
    for (const hot of HOTSPOTS) {
      if (x >= hot.x && x <= hot.x + hot.w && y >= hot.y && y <= hot.y + hot.h) return hot;
    }
    return null;
  }

  // Which hotspots are still worth pointing at: taken things fade from the room.
  function hotspotVisible(hot) {
    if (hot.id === HOT_KEY_HOOK && state.keyTaken) return false;
    if (hot.id === HOT_SHELF && state.oilTaken) return false;
    if (hot.id === HOT_MATCHBOX && state.matchesTaken) return false;
    return true;
  }

  // The drawer's inside: once open, the spare lens is a hotspot of its own.
  function lensHotspot() {
    if (!state.drawerOpen || state.lensTaken) return null;
    return { id: 'drawer-lens', x: 232, y: 428, w: 118, h: 56, label: 'Spare lens in the drawer' };
  }

  function reset() {
    state.keyTaken = false;
    state.drawerOpen = false;
    state.lensTaken = false;
    state.lensFitted = false;
    state.oilTaken = false;
    state.oilPoured = false;
    state.matchesTaken = false;
    state.lampLit = false;
    state.keeperTalks = 0;
    state.keeperMetKey = false;
    state.keeperMetLens = false;
    state.keeperMetOil = false;
    state.windowLooks = 0;
    state.doorKnocks = 0;
    state.stormLeft = STORM_SECONDS;
    state.elapsed = 0;
    state.inventory = [];
    state.selected = null;
    state.speaker = '';
    state.line = '';
    state.hover = null;
    state.toast = '';
    state.toastUntil = 0;
    state.won = false;
    state.winSeconds = 0;
    state.moves = 0;
    state.started = false;
    state.over = false;
  }

  return {
    state, stars, rain, gulls,
    hasItem, takeItem, removeItem, lampStage, stormFraction,
    hotspotAt, hotspotVisible, lensHotspot, reset,
  };
}

// The items' ids, for the inventory strip to draw in a fixed order.
export { ITEM_KEY, ITEM_LENS, ITEM_MATCHES, ITEM_OIL };
