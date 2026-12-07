// Boot and the one loop: input is read every frame, the storm clock ticks in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between four
// screens: title, play, win and storm.
//
// ?seed=N fixes the weather. ?shot=cover|play|puzzle|win (with &seed=N&freeze=1)
// stages that scene through the real click handlers instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.
import { SCREEN_PLAY, SCREEN_STORM, SCREEN_TITLE, SCREEN_WIN, VIEW_H, VIEW_W } from './config.js';
import { createWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_RESTART, createInput } from './input.js';
import { createAudio } from './audio.js';
import { clickHotspot } from './puzzles.js';
import { openingLine } from './dialogue.js';
import { slotAt, toggleSelect } from './inventory.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const frozen = params.get('freeze') === '1';
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);
const audio = createAudio();
const input = createInput(canvas);
world._input = input;

let screen = SCREEN_TITLE;
let accumulator = 0;
let last = performance.now();
let time = 0;

function announce(message) {
  status.textContent = message;
}

// The storm clock and the elapsed timer only run while the game is being played
// live; staged screenshots freeze them so every render is deterministic.
function tick(dt) {
  if (frozen) return;
  time += dt;
  if (screen !== SCREEN_PLAY) return;
  const s = world.state;
  s.elapsed += dt;
  s.stormLeft = Math.max(0, s.stormLeft - dt);
  if (s.stormLeft <= 0 && !s.lampLit) {
    screen = SCREEN_STORM;
    s.over = true;
    announce('The storm arrived before the lamp was lit. Press R to try again.');
    audio.thunder();
  }
  // Rain falls in the windows.
  for (const drop of world.rain) {
    drop.y += drop.speed * dt;
    if (drop.y > 556) {
      drop.y = 0;
      drop.x = (drop.x + 40) % 1280;
    }
  }
}

function startGame() {
  world.reset();
  world.state.started = true;
  world.state.speaker = 'Marlow';
  world.state.line = openingLine();
  screen = SCREEN_PLAY;
  announce('Playing. Relight the great lamp before the storm arrives.');
}

// Route one click: inventory strip first, then the room's hotspots, then the lamp
// room's drawer lens. The same route serves the mouse and the screenshot staging.
function clickAt(x, y) {
  const s = world.state;
  if (screen !== SCREEN_PLAY) return;
  audio.unlock();
  const slot = slotAt(x, y);
  if (slot >= 0) {
    const itemId = s.inventory[slot];
    if (itemId) {
      toggleSelect(world, itemId);
      audio.click();
    }
    return;
  }
  const lens = world.lensHotspot();
  if (lens && x >= lens.x && x <= lens.x + lens.w && y >= lens.y && y <= lens.y + lens.h) {
    clickHotspot(world, 'drawer-lens', audio, s.elapsed);
    return;
  }
  const hot = world.hotspotAt(x, y);
  if (hot && world.hotspotVisible(hot)) {
    clickHotspot(world, hot.id, audio, s.elapsed);
    if (s.lampLit && s.won) {
      screen = SCREEN_WIN;
      announce(`The light is lit! Lit with ${Math.floor(s.stormLeft / 60)}:${String(Math.floor(s.stormLeft % 60)).padStart(2, '0')} to spare.`);
    }
    return;
  }
  // A click on empty room: put the held item away.
  if (s.selected) {
    s.selected = null;
    audio.click();
  }
}

function clickSlot(index) {
  const s = world.state;
  const itemId = s.inventory[index];
  if (itemId && screen === SCREEN_PLAY) {
    toggleSelect(world, itemId);
    audio.click();
  }
}

// The staging API: the screenshot scenes drive the live game through these.
const api = {
  world,
  start: startGame,
  clickAt,
  clickSlot,
};

function updateHover() {
  const s = world.state;
  if (screen !== SCREEN_PLAY || !input.mouse.inside) {
    s.hover = null;
    return;
  }
  const { x, y } = input.mouse;
  const lens = world.lensHotspot();
  if (lens && x >= lens.x && x <= lens.x + lens.w && y >= lens.y && y <= lens.y + lens.h) {
    s.hover = lens;
    return;
  }
  const hot = world.hotspotAt(x, y);
  s.hover = hot && world.hotspotVisible(hot) ? hot : null;
}

function handleActions() {
  const actions = input.takeActions();
  if (actions & ACTION_RESTART && screen !== SCREEN_TITLE) {
    startGame();
    return;
  }
  if (actions & ACTION_CONFIRM) {
    if (screen === SCREEN_TITLE) startGame();
    else if (screen === SCREEN_WIN || screen === SCREEN_STORM) startGame();
  }
}

function handleClicks() {
  for (const click of input.takeClicks()) {
    if (screen === SCREEN_TITLE || screen === SCREEN_WIN || screen === SCREEN_STORM) {
      if (screen === SCREEN_TITLE) startGame();
      else startGame();
      continue;
    }
    clickAt(click.x, click.y);
  }
}

function runShot(name) {
  const scene = stageShot(name, api);
  screen = scene.screen;
  let painted = 0;
  const frozenTime = 12.5;
  function paint() {
    renderer.draw(world, screen, frozenTime);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    handleClicks();
    while (accumulator >= STEP) {
      tick(STEP);
      accumulator -= STEP;
    }
    updateHover();
    renderer.draw(world, screen, time);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      announce('Paused — the storm waits for no one, but the tab does.');
    }
  });

  announce("The Keeper's Last Light. Click or press Enter to begin.");
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
