// The puzzle chain: what happens when the player clicks a hotspot, with or without
// an item in hand. Every step runs through here, so the screenshots' staged states
// and a real player's clicks take exactly the same path.
import {
  HOT_DOOR, HOT_DRAWER, HOT_KEEPER, HOT_KEY_HOOK, HOT_LAMP, HOT_MATCHBOX,
  HOT_SHELF, HOT_WINDOW, ITEM_KEY, ITEM_LENS, ITEM_MATCHES, ITEM_OIL,
} from './config.js';
import { keeperItemLine, keeperLine, thoughtFor, wrongUseLine } from './dialogue.js';

function say(world, speaker, line) {
  world.state.speaker = speaker;
  world.state.line = line;
}

function toast(world, text, now) {
  world.state.toast = text;
  world.state.toastUntil = now + 2.2;
}

// Use the selected item on a hotspot. Returns true when the item was consumed or
// the action succeeded, so the caller can clear the selection.
export function useItemOn(world, itemId, hotspotId, audio) {
  const s = world.state;
  if (hotspotId === HOT_KEEPER) {
    say(world, 'Marlow', keeperItemLine(itemId, world));
    audio.click();
    return false;
  }
  if (itemId === ITEM_KEY && hotspotId === HOT_DRAWER) {
    if (s.drawerOpen) {
      say(world, 'You', 'The drawer is already open.');
      audio.click();
      return true;
    }
    s.drawerOpen = true;
    say(world, 'Marlow', 'There — the drawer gives! The spare lens should be in there, wrapped in oilcloth. Keep the key; it is mine, but it opens more than drawers in this house.');
    audio.unlockDrawer();
    return true;
  }
  if (itemId === ITEM_LENS && hotspotId === HOT_LAMP) {
    if (s.lensFitted) {
      say(world, 'You', 'The lens is already fitted, snug as a tooth.');
      audio.click();
      return true;
    }
    s.lensFitted = true;
    world.removeItem(ITEM_LENS);
    say(world, 'Marlow', 'The lens sits true — no wobble, no glare. Now she needs oil, or the flame will starve.');
    audio.unlockDrawer();
    return true;
  }
  if (itemId === ITEM_OIL && hotspotId === HOT_LAMP) {
    if (!s.lensFitted) {
      say(world, 'You', 'No use pouring oil into a lamp with a cracked lens — it would leak everywhere. Fit the lens first.');
      audio.wrong();
      return false;
    }
    if (s.oilPoured) {
      say(world, 'You', 'The reservoir is full already.');
      audio.click();
      return true;
    }
    s.oilPoured = true;
    world.removeItem(ITEM_OIL);
    say(world, 'Marlow', 'Oil in, lens in — all she wants now is a flame. Strike a match, steady now.');
    audio.pour();
    return true;
  }
  if (itemId === ITEM_MATCHES && hotspotId === HOT_LAMP) {
    if (s.lampLit) {
      say(world, 'You', 'She is burning already. No need for another match.');
      audio.click();
      return true;
    }
    if (!s.lensFitted || !s.oilPoured) {
      say(world, 'You', 'Not yet — a flame now would only singe the wick. Lens first, then oil, then the match.');
      audio.wrong();
      return false;
    }
    s.lampLit = true;
    s.won = true;
    s.winSeconds = s.elapsed;
    say(world, 'Marlow', 'There she burns! Fifty years I kept her, and tonight she burns for you. The ships will see us!');
    audio.light();
    audio.win();
    return true;
  }
  say(world, 'You', wrongUseLine(itemId, hotspotId));
  audio.wrong();
  return false;
}

// Click a hotspot with empty hands: pick things up, talk, or look.
export function clickHotspot(world, hotspotId, audio, now) {
  const s = world.state;
  s.moves += 1;
  const selected = s.selected;
  if (selected) {
    const done = useItemOn(world, selected, hotspotId, audio);
    if (done) s.selected = null;
    return;
  }

  switch (hotspotId) {
    case HOT_KEY_HOOK: {
      if (s.keyTaken) { say(world, 'You', thoughtFor(hotspotId, world)); break; }
      s.keyTaken = true;
      world.takeItem(ITEM_KEY);
      say(world, 'You', 'A brass key, warm from the lamp room air. It must open something here.');
      audio.pickup();
      break;
    }
    case HOT_DRAWER: {
      if (s.drawerOpen) {
        say(world, 'You', thoughtFor(hotspotId, world));
        audio.click();
        break;
      }
      say(world, 'You', 'Locked tight. The keyhole is brass, old, and shaped like a gull in flight.');
      toast(world, 'Locked — it needs a key.', now);
      audio.wrong();
      break;
    }
    case 'drawer-lens': {
      if (s.lensTaken) break;
      s.lensTaken = true;
      world.takeItem(ITEM_LENS);
      say(world, 'You', 'The spare lens, wrapped in oilcloth — just as Marlow said. It fits the great lamp.');
      audio.pickup();
      break;
    }
    case HOT_SHELF: {
      if (s.oilTaken) { say(world, 'You', thoughtFor(hotspotId, world)); break; }
      s.oilTaken = true;
      world.takeItem(ITEM_OIL);
      say(world, 'You', 'The oil can — heavy, sloshing. Lamp oil, pressed from the winter stores.');
      audio.pickup();
      break;
    }
    case HOT_MATCHBOX: {
      if (s.matchesTaken) { say(world, 'You', thoughtFor(hotspotId, world)); break; }
      s.matchesTaken = true;
      world.takeItem(ITEM_MATCHES);
      say(world, 'You', 'A tin of long matches, kept dry. One flame is all the lamp needs.');
      audio.pickup();
      break;
    }
    case HOT_LAMP: {
      say(world, 'You', thoughtFor(hotspotId, world));
      audio.click();
      break;
    }
    case HOT_KEEPER: {
      s.keeperTalks += 1;
      say(world, 'Marlow', keeperLine(world));
      audio.click();
      break;
    }
    case HOT_WINDOW: {
      s.windowLooks += 1;
      say(world, 'You', thoughtFor(hotspotId, world));
      audio.click();
      break;
    }
    case HOT_DOOR: {
      s.doorKnocks += 1;
      say(world, 'You', thoughtFor(hotspotId, world));
      audio.click();
      break;
    }
    default: {
      say(world, 'You', thoughtFor(hotspotId, world));
      audio.click();
    }
  }
}
