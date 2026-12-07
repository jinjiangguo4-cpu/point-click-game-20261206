// Input: mouse and keyboard, read every frame. Clicks are queued on the event so a
// quick tap is never lost between frames; the game consumes the queue in its step.
import { INVENTORY_Y } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;

export function createInput(canvas) {
  const clicks = [];
  const queuedActions = new Set();
  const mouse = { x: 0, y: 0, inside: false };

  function toLocal(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toLocal(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => { mouse.inside = false; });
  canvas.addEventListener('mousedown', (event) => {
    const p = toLocal(event);
    clicks.push({ x: p.x, y: p.y, button: event.button });
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.key === 'Enter' || event.key === ' ') {
      queuedActions.add(ACTION_CONFIRM);
      event.preventDefault();
    } else if (event.key === 'r' || event.key === 'R') {
      queuedActions.add(ACTION_RESTART);
    } else if (event.key === 'Escape') {
      queuedActions.add(ACTION_RESTART);
    }
  });

  return {
    mouse,
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    takeActions() {
      let bits = 0;
      for (const a of queuedActions) bits |= a;
      queuedActions.clear();
      return bits;
    },
    // True while the pointer is over the scene band (not the dialogue/inventory).
    overScene() {
      return mouse.inside && mouse.y < INVENTORY_Y;
    },
  };
}
