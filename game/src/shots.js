// The screenshot scenes behind ?shot=cover|play|puzzle|win. Each one plays the real
// game forward by calling the same click handlers a player's mouse calls, so every
// frame is one a real session reaches, and the same seed always gives the same frame.
// Every staged scene leaves two objects in the pockets, a dialogue line on the bar,
// the keeper in frame, and three hotspots that look usable.
import { HOTSPOTS, SCREEN_PLAY, SCREEN_WIN } from './config.js';

function centre(hotspotId) {
  const hot = HOTSPOTS.find((h) => h.id === hotspotId);
  return { x: hot.x + hot.w / 2, y: hot.y + hot.h / 2 };
}

const LENS_SPOT = { x: 232 + 118 / 2, y: 428 + 56 / 2 };

/**
 * Set the game to the named scene and return the screen to draw over it.
 * `api` is the live game: start(), clickAt(x, y), clickSlot(i), and the world.
 */
export function stageShot(name, api) {
  const world = api.world;
  world.reset();
  api.start();
  const at = (id) => api.clickAt(centre(id).x, centre(id).y);

  if (name === 'play') {
    // Mid-game: key taken, drawer unlocked, lens and oil in hand, keeper consulted.
    at('key-hook');
    api.clickSlot(0); // take the brass key in hand
    at('desk-drawer'); // unlocks the drawer with the key
    api.clickAt(LENS_SPOT.x, LENS_SPOT.y); // take the spare lens
    at('oil-shelf'); // take the oil can
    at('keeper'); // Marlow reacts to the lens
    return { screen: SCREEN_PLAY };
  }

  if (name === 'puzzle') {
    // One step from the win: lens fitted, oil poured, matches in hand.
    at('key-hook');
    api.clickSlot(0);
    at('desk-drawer');
    api.clickAt(LENS_SPOT.x, LENS_SPOT.y);
    at('oil-shelf');
    at('matchbox');
    api.clickSlot(1); // take the spare lens in hand
    at('great-lamp'); // fit the lens
    api.clickSlot(1); // take the oil can in hand (lens is gone, oil slid to slot 1)
    at('great-lamp'); // pour the oil
    at('keeper'); // Marlow: all she wants now is a flame
    return { screen: SCREEN_PLAY };
  }

  if (name === 'win') {
    // The whole chain, through the real handlers, until the lamp burns. The staged
    // clock is set to a plausible mid-game time so the win screen reports it honestly.
    world.state.elapsed = 137;
    world.state.stormLeft = 163;
    at('key-hook');
    api.clickSlot(0);
    at('desk-drawer');
    api.clickAt(LENS_SPOT.x, LENS_SPOT.y);
    at('oil-shelf');
    at('matchbox');
    api.clickSlot(1);
    at('great-lamp');
    api.clickSlot(1);
    at('great-lamp');
    api.clickSlot(1); // take the matches in hand
    at('great-lamp'); // strike the match — the lamp lights
    return { screen: SCREEN_WIN };
  }

  // Cover: the opening. Key and matches in hand, Marlow's first warning on the bar.
  at('key-hook');
  at('matchbox');
  at('keeper');
  return { screen: SCREEN_PLAY };
}
