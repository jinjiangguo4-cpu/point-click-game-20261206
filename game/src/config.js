// The Keeper's Last Light — shared constants.
// One scene, the lamp room at the top of Grey Gull Lighthouse, at dusk. The storm
// is coming; the great lamp is dark. The player must relight it before the storm hits.
export const VIEW_W = 1280;
export const VIEW_H = 720;

// The scene itself occupies the top band; the dialogue bar and the inventory strip
// sit below it, so every frame shows all three at once.
export const SCENE_H = 556;
export const DIALOGUE_Y = SCENE_H;
export const DIALOGUE_H = 76;
export const INVENTORY_Y = SCENE_H + DIALOGUE_H;
export const INVENTORY_H = VIEW_H - INVENTORY_Y;

// The storm gives the player this many seconds of play before it arrives.
export const STORM_SECONDS = 300;

// Screens the game moves between.
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_STORM = 'storm';

// Inventory slots shown in the strip.
export const INVENTORY_SLOTS = 6;

// Item ids. Each item is a small object the player carries and uses on a hotspot.
export const ITEM_KEY = 'brass-key';
export const ITEM_LENS = 'spare-lens';
export const ITEM_OIL = 'oil-can';
export const ITEM_MATCHES = 'matches';

export const ITEM_DEFS = {
  [ITEM_KEY]: { name: 'Brass Key', blurb: 'Warm from the hook by the door. It smells faintly of salt.' },
  [ITEM_LENS]: { name: 'Spare Lens', blurb: 'A spare Fresnel lens, wrapped in oilcloth. It fits the great lamp.' },
  [ITEM_OIL]: { name: 'Oil Can', blurb: 'Heavy, sloshing. Lamp oil, pressed from the winter stores.' },
  [ITEM_MATCHES]: { name: 'Matches', blurb: 'A box of long matches, kept dry in a tin.' },
};

// Hotspot ids. A hotspot is a thing in the room the player can click.
export const HOT_KEY_HOOK = 'key-hook';
export const HOT_DRAWER = 'desk-drawer';
export const HOT_SHELF = 'oil-shelf';
export const HOT_MATCHBOX = 'matchbox';
export const HOT_LAMP = 'great-lamp';
export const HOT_KEEPER = 'keeper';
export const HOT_WINDOW = 'storm-window';
export const HOT_DOOR = 'iron-door';

// Where each hotspot lives in scene coordinates (x, y, w, h) and what it is called.
export const HOTSPOTS = [
  { id: HOT_KEY_HOOK, x: 118, y: 150, w: 92, h: 110, label: 'Brass key on its hook' },
  { id: HOT_DRAWER, x: 196, y: 388, w: 190, h: 120, label: 'Desk drawer' },
  { id: HOT_SHELF, x: 1008, y: 132, w: 150, h: 110, label: 'Shelf with the oil can' },
  { id: HOT_MATCHBOX, x: 872, y: 428, w: 96, h: 62, label: 'Tin of matches' },
  { id: HOT_LAMP, x: 560, y: 96, w: 220, h: 330, label: 'The great lamp' },
  { id: HOT_KEEPER, x: 398, y: 218, w: 116, h: 300, label: 'Old Keeper Marlow' },
  { id: HOT_WINDOW, x: 56, y: 84, w: 210, h: 210, label: 'Window over the sea' },
  { id: HOT_DOOR, x: 1150, y: 250, w: 96, h: 258, label: 'Iron door downstairs' },
];

// Palette: dusk over a cold sea, warm lamplight against it.
export const PALETTE = {
  skyTop: '#1c2340',
  skyMid: '#4a3560',
  skyLow: '#c96a3b',
  seaDeep: '#16283e',
  seaLight: '#2e4a66',
  wall: '#5a3d2b',
  wallDark: '#41291d',
  floor: '#3a2a1e',
  brass: '#c9973f',
  brassBright: '#f2c766',
  lampGlass: '#ffe9a8',
  ink: '#f4ead6',
  inkDim: '#b9a98c',
  panel: '#241a12',
  panelEdge: '#6b4e2e',
  danger: '#e0654a',
};
