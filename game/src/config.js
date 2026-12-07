// The Lantern Keeper's Attic — fixed numbers for the stage, the hotspots and the story.
// Everything the painter and the state machine need to agree on lives here, so a hotspot's
// rectangle, its label and its hint are defined exactly once.

export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 720;

// The palette of the attic at dusk: cold blue-grey wood against one warm light.
export const PALETTE = {
  wallDark: '#2b2620',
  wall: '#4a3d2e',
  wallLight: '#6b563d',
  floor: '#3a2c1e',
  floorLight: '#54402a',
  beam: '#241a10',
  duskSky: '#7d6a9e',
  duskLow: '#e08a4e',
  duskSun: '#f7c873',
  rugRed: '#8a3b2e',
  rugGold: '#c99a4a',
  brass: '#d9a441',
  brassDark: '#9c6f1f',
  candleWax: '#f2e3b8',
  flame: '#ffbf47',
  flameCore: '#fff3c4',
  keeperCoat: '#5d6e8c',
  keeperSkin: '#e8b98d',
  keeperHair: '#d8d2c4',
  paper: '#efe6c8',
  ink: '#2e2418',
  glowWarm: 'rgba(255, 190, 90, 0.55)',
  glowCool: 'rgba(150, 170, 220, 0.18)',
  hotspotRing: 'rgba(255, 220, 130, 0.9)',
  dialogueBg: 'rgba(24, 18, 12, 0.92)',
  barBg: '#1d150d',
  barEdge: '#6b563d',
};

// Hotspots in stage coordinates. `needs` names the inventory item that unlocks the
// hotspot's next step; `gives` names the item picked up there. `id` is stable for shots.
export const HOTSPOTS = [
  {
    id: 'window',
    label: 'Round window',
    hint: 'Dusk is settling over the rooftops.',
    rect: { x: 150, y: 96, w: 270, h: 210 },
    kind: 'look',
  },
  {
    id: 'portrait',
    label: "Grandmother's portrait",
    hint: 'Her eyes seem to point at the floor.',
    rect: { x: 985, y: 108, w: 150, h: 190 },
    kind: 'look',
  },
  {
    id: 'lantern',
    label: 'Brass lantern',
    hint: 'It waits for a flame.',
    rect: { x: 128, y: 330, w: 130, h: 150 },
    kind: 'use',
    needs: 'candle',
  },
  {
    id: 'keeper',
    label: 'Mara, the Keeper',
    hint: 'She tends this attic and its light.',
    rect: { x: 560, y: 250, w: 150, h: 320 },
    kind: 'talk',
  },
  {
    id: 'drawer',
    label: 'Old oak drawer',
    hint: 'Locked. Something small and brass would open it.',
    rect: { x: 880, y: 380, w: 210, h: 180 },
    kind: 'use',
    needs: 'key',
    gives: 'candle',
  },
  {
    id: 'rug',
    label: 'Worn rug',
    hint: 'One corner is curled, as if lifted often.',
    rect: { x: 470, y: 570, w: 330, h: 90 },
    kind: 'use',
    gives: 'key',
  },
];

// The two things the player can carry. The inventory strip shows these slots.
export const ITEMS = {
  key: { name: 'Brass key', blurb: 'Small, warm from the floorboards. It smells faintly of beeswax.' },
  candle: { name: 'Beeswax candle', blurb: 'Thick, honey-coloured, with a fresh wick. It fits the lantern.' },
};

// What Mara says. She remembers what the player has already done, so the line she
// gives depends on the flags the player has earned so far.
export const KEEPER_LINES = {
  first: 'Mara: "Evening, traveller. The lantern has gone dark, and dusk will not wait. Will you help an old keeper?"',
  hint: 'Mara: "Grandmother hid the drawer key where the floor creaks — under the rug, child. She never trusted a locked drawer."',
  keyFound: 'Mara: "The brass key! You found it. The drawer keeps my last candle — open it, and we shall have light again."',
  candleFound: 'Mara: "A candle, yes. Carry it gently to the lantern and give us back our evening."',
  lit: 'Mara: "There it is — the attic breathing light again. You have a keeper\'s hands, traveller."',
};

export const NARRATOR_LINES = {
  window: 'Through the round window the rooftops turn violet. Somewhere below, the town is lighting its own lamps.',
  portrait: 'Grandmother Mara the First, painted in her fortieth winter. Her gaze falls — not at you, but at the rug by your feet.',
  rugEmpty: 'Under the rug: a floorboard with a loose nail, and beneath it, a small brass key.',
  rugDone: 'The rug lies flat again. Dust, floorboards, and the memory of a key.',
  drawerLocked: 'Locked tight. The keyhole is small and brass-rimmed.',
  drawerOpen: 'The drawer sighs open. Inside, wrapped in cloth, a thick beeswax candle.',
  drawerDone: 'The drawer stands open, empty but for a folded cloth and the smell of beeswax.',
  lanternDark: 'The lantern is cold. It needs a candle before it will burn.',
  lanternLit: 'The lantern catches, and warm light spills across the attic like spilled honey.',
  keyTaken: 'You take the brass key. It is heavier than it looks.',
  candleTaken: 'You take the beeswax candle. Its wick is fresh and ready.',
};

export const TITLE_TEXT = {
  title: 'The Lantern Keeper\u2019s Attic',
  subtitle: 'a small point-and-click tale',
  prompt: 'Click anywhere to begin',
  howto: 'Click things to look, talk and use \u00b7 Tab cycles, Enter uses \u00b7 1\u20136 jump to a spot',
};

export const ENDING_TEXT = {
  heading: 'The attic glows warm again.',
  body: 'Mara hangs the lantern high, and its light finds every dusty corner — the portrait smiles, the rug lies flat, and the dusk outside feels a little less lonely.',
  prompt: 'Press R to play again',
};
