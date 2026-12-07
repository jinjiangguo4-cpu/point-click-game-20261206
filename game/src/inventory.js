// The inventory strip: what the player carries, which item is selected, and the
// click rules for picking items up and putting them down again.
import { INVENTORY_SLOTS, INVENTORY_Y, ITEM_DEFS, VIEW_W } from './config.js';

const SLOT = 64;
const GAP = 10;
const STRIP_X = 24;

// The strip's slot rectangles, left to right, for hit-testing clicks.
export function inventorySlots() {
  const slots = [];
  for (let i = 0; i < INVENTORY_SLOTS; i += 1) {
    slots.push({ x: STRIP_X + i * (SLOT + GAP), y: INVENTORY_Y + 12, w: SLOT, h: SLOT });
  }
  return slots;
}

// Which slot, if any, a click in the strip landed in.
export function slotAt(x, y) {
  if (y < INVENTORY_Y + 12 || y > INVENTORY_Y + 12 + SLOT) return -1;
  for (let i = 0; i < INVENTORY_SLOTS; i += 1) {
    const sx = STRIP_X + i * (SLOT + GAP);
    if (x >= sx && x <= sx + SLOT) return i;
  }
  return -1;
}

// The label shown under the strip when an item is selected or hovered.
export function selectionHint(world) {
  const s = world.state;
  if (s.selected) {
    const def = ITEM_DEFS[s.selected];
    return `${def.name} — ${def.blurb} Click a hotspot to use it, or click it again to put it away.`;
  }
  if (s.inventory.length === 0) return 'Your pockets are empty. Click something in the room to pick it up.';
  return 'Click an item to take it in hand, then click something in the room to use it.';
}

// Toggle-select an item: clicking the selected item again puts it away.
export function toggleSelect(world, itemId) {
  const s = world.state;
  s.selected = s.selected === itemId ? null : itemId;
}

// A one-line summary of the lamp's state, for the status line and the win screen.
export function lampSummary(world) {
  const s = world.state;
  const parts = [];
  parts.push(s.lensFitted ? 'lens fitted' : 'lens cracked');
  parts.push(s.oilPoured ? 'oil poured' : 'reservoir dry');
  parts.push(s.lampLit ? 'burning' : 'unlit');
  return parts.join(' · ');
}

// Width the strip needs; the "INVENTORY" caption sits to the right of the slots.
export function stripWidth() {
  return STRIP_X + INVENTORY_SLOTS * (SLOT + GAP);
}

export { VIEW_W };
