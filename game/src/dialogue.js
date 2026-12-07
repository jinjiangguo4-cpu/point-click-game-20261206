// Dialogue: what the keeper says, and what the player thinks. Marlow remembers
// what the player has already done — his lines change as the puzzle chain advances,
// and he never repeats his first greeting once he knows you.
import { ITEM_KEY, ITEM_LENS, ITEM_OIL } from './config.js';

// Marlow's greeting depends on how far the lamp work has come. Each stage is a
// different memory: he reacts to what you are carrying and what you have fixed.
export function keeperLine(world) {
  const s = world.state;
  if (s.lampLit) return 'There she burns! Fifty years I kept her, and tonight she burns for you. The ships will see us, lad — they will see us.';
  if (s.oilPoured) return 'Oil in, lens in — all she wants now is a flame. Strike a match, steady now, and touch it to the wick.';
  if (s.lensFitted) return 'The lens sits true. I can see it from here — no wobble, no glare. Now she needs oil, or the flame will starve.';
  if (s.lensTaken) return 'That spare lens — I wrapped it myself, the winter the gale took the first one. Fit it careful, like you were setting a bone.';
  if (s.drawerOpen) return 'Open at last! The spare lens should be in there, wrapped in oilcloth. Take it — gently, now.';
  if (s.keyTaken) {
    if (!s.keeperMetKey) {
      s.keeperMetKey = true;
      return 'You found my brass key — good. That drawer has been stuck since the gale of \'87. Open it; the spare lens is inside.';
    }
    return 'The drawer, lad. The brass key opens it. The spare lens is waiting in there.';
  }
  if (s.keeperTalks === 0) {
    return 'Evening. You are the new hand they sent? Then listen: the great lamp is dark, the storm is coming, and no ship out there can see this rock. Relight her before the black water arrives.';
  }
  if (s.oilTaken && !s.keeperMetOil) {
    s.keeperMetOil = true;
    return 'Oil! Good — she drinks deep when she wakes. But a lamp with no lens is a candle in a jar. The drawer, lad.';
  }
  return 'The lamp, lad. Lens, oil, flame — in that order, or not at all. My legs are done climbing, but my eyes still work. Ask me if you are stuck.';
}

// The player's own thoughts, shown when examining things or trying the wrong thing.
export function thoughtFor(hotspotId, world) {
  const s = world.state;
  switch (hotspotId) {
    case 'key-hook':
      return s.keyTaken ? 'The hook hangs empty now.' : 'A brass key, warm from the lamp room air.';
    case 'desk-drawer':
      if (s.drawerOpen) return 'The drawer stands open, oilcloth and dust inside.';
      return 'Locked tight. The keyhole is brass, old, and shaped like a gull in flight.';
    case 'oil-shelf':
      return s.oilTaken ? 'The shelf holds only dust and a dead spider plant.' : 'An oil can on the high shelf, out of the damp.';
    case 'matchbox':
      return s.matchesTaken ? 'The empty tin, lid askew.' : 'A tin of long matches. The keeper keeps them dry — he has to.';
    case 'great-lamp':
      if (s.lampLit) return 'The beam turns, slow and sure, out over the black water.';
      if (s.oilPoured) return 'Lens fitted, oil poured. One match, and the night changes.';
      if (s.lensFitted) return 'The lens is in, but the reservoir is dry as a bone. She needs oil.';
      return 'The great lamp. Her lens is cracked clean through, and the reservoir is dry. Lens, oil, flame — in that order.';
    case 'storm-window':
      return s.windowLooks > 1
        ? 'The sea is climbing the rocks now. The storm will be here soon — I can feel it in the glass.'
        : 'Rain on the glass, and the sea rising. Somewhere out there, ships are looking for this light.';
    case 'iron-door':
      return 'Down the spiral stair, ninety-nine steps to the rocks. No reason to go down while the lamp is dark.';
    default:
      return 'Nothing here but dust and lamplight.';
  }
}

// Short spoken reactions for using the wrong item on a hotspot.
export function wrongUseLine(itemId, hotspotId) {
  if (itemId === ITEM_KEY && hotspotId !== 'desk-drawer') return 'The brass key fits nothing here. It wants a lock.';
  if (itemId === ITEM_LENS && hotspotId !== 'great-lamp') return 'The spare lens belongs in the great lamp, nowhere else.';
  if (itemId === ITEM_OIL && hotspotId !== 'great-lamp') return 'Lamp oil is for the lamp. Pouring it anywhere else would be a waste and a mess.';
  if (itemId === ITEM_KEY) return 'The key turns, but the drawer was already open.';
  return 'That does not belong here.';
}

// What Marlow says when you show him an item by clicking him with it selected.
export function keeperItemLine(itemId, world) {
  const s = world.state;
  if (itemId === ITEM_KEY) return 'Aye, that is my key. Keep it — the drawer is yours to open.';
  if (itemId === ITEM_LENS) {
    if (!s.keeperMetLens) {
      s.keeperMetLens = true;
      return 'Careful with that lens, lad — it is the only spare on the rock. Fit it into the lamp, snug as a tooth.';
    }
    return 'Fit the lens into the lamp. It only goes one way.';
  }
  if (itemId === ITEM_OIL) return 'Good, you found the oil. Pour it slow into the lamp reservoir — she drinks, she does not gulp.';
  return 'Matches! Dry ones, I hope. The lamp wants one flame, no more.';
}

// The opening line, spoken when play begins.
export function openingLine() {
  return 'Evening. You are the new hand they sent? Then listen: the great lamp is dark, the storm is coming, and no ship out there can see this rock. Relight her before the black water arrives.';
}
