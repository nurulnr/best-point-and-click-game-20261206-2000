// The game's state: what the player has found, what Mara has said, and what happens
// when a hotspot is clicked. No drawing lives here — the painter reads this state and
// the input layer calls `activateHotspot`. Pure logic, so the self-test can drive it
// without a browser.

import { HOTSPOTS, ITEMS, KEEPER_LINES, NARRATOR_LINES } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

// A fresh attic: nothing found, Mara waiting to be greeted, the lantern dark.
export function newGameState() {
  return {
    screen: SCREEN_TITLE,
    started: false,
    dialogue: '',
    speaker: '',
    inventory: [], // item ids, in the order they were picked up
    selectedItem: null,
    flags: {
      metKeeper: false,
      rugLifted: false,
      drawerOpen: false,
      lanternLit: false,
      portraitSeen: false,
      windowSeen: false,
    },
    hoveredId: null,
    focusedIndex: -1,
    moves: 0,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) ?? null;
}

// Which hotspot, if any, contains the point (stage coordinates).
export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const h = HOTSPOTS[i];
    if (x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) {
      return h;
    }
  }
  return null;
}

// Mara's line right now: she remembers what the player has done.
export function keeperLine(state) {
  const f = state.flags;
  if (f.lanternLit) return KEEPER_LINES.lit;
  if (f.drawerOpen) return KEEPER_LINES.candleFound;
  if (f.rugLifted) return KEEPER_LINES.keyFound;
  if (f.portraitSeen) return KEEPER_LINES.hint;
  if (f.metKeeper) return KEEPER_LINES.first;
  return KEEPER_LINES.first;
}

function say(state, speaker, text) {
  state.speaker = speaker;
  state.dialogue = text;
}

// The one place a click lands: work out what the hotspot does in the current state,
// move the story forward, and leave a dialogue line behind.
export function activateHotspot(state, id) {
  const spot = hotspotById(id);
  if (!spot) return false;
  state.moves += 1;

  if (id === 'window') {
    state.flags.windowSeen = true;
    say(state, '', NARRATOR_LINES.window);
    return true;
  }
  if (id === 'portrait') {
    state.flags.portraitSeen = true;
    say(state, '', NARRATOR_LINES.portrait);
    return true;
  }
  if (id === 'keeper') {
    state.flags.metKeeper = true;
    say(state, 'Mara', keeperLine(state));
    return true;
  }
  if (id === 'rug') {
    if (!state.flags.rugLifted) {
      state.flags.rugLifted = true;
      giveItem(state, 'key');
      say(state, '', `${NARRATOR_LINES.rugEmpty} ${NARRATOR_LINES.keyTaken}`);
    } else {
      say(state, '', NARRATOR_LINES.rugDone);
    }
    return true;
  }
  if (id === 'drawer') {
    if (!state.flags.drawerOpen) {
      if (!hasItem(state, 'key')) {
        say(state, '', NARRATOR_LINES.drawerLocked);
      } else {
        state.flags.drawerOpen = true;
        giveItem(state, 'candle');
        say(state, '', `${NARRATOR_LINES.drawerOpen} ${NARRATOR_LINES.candleTaken}`);
      }
    } else {
      say(state, '', NARRATOR_LINES.drawerDone);
    }
    return true;
  }
  if (id === 'lantern') {
    if (!state.flags.lanternLit) {
      if (!hasItem(state, 'candle')) {
        say(state, '', NARRATOR_LINES.lanternDark);
      } else {
        state.flags.lanternLit = true;
        state.screen = SCREEN_END;
        say(state, '', NARRATOR_LINES.lanternLit);
      }
    }
    return true;
  }
  return false;
}

// The puzzle is solved when the lantern burns.
export function isComplete(state) {
  return state.flags.lanternLit;
}

// The inventory strip shows two slots; this is what each slot holds, or null.
export function inventorySlots(state) {
  return ['key', 'candle'].map((id) => (hasItem(state, id) ? { id, ...ITEMS[id] } : null));
}
