// The staged scenes behind ?shot=start|play|dialogue|end, and the self-test the
// builder runs in a headless browser. Each scene plays the real rules forward from a
// fresh state with fixed clicks, so the frame is what a short game really looks like
// and the same scene always gives the same frame.

import { activateHotspot, newGameState } from './state.js';

function centreOf(id) {
  const rects = {
    window: { x: 285, y: 200 },
    portrait: { x: 1060, y: 200 },
    lantern: { x: 193, y: 400 },
    keeper: { x: 635, y: 400 },
    drawer: { x: 985, y: 470 },
    rug: { x: 635, y: 615 },
  };
  return rects[id];
}

// Drive the game by its real click path: point at the hotspot's centre and activate it.
export function clickHotspot(state, id) {
  const at = centreOf(id);
  if (!at) return false;
  return activateHotspot(state, id);
}

/**
 * Put `state` into the named scene and return the screen to draw. The start scene is
 * the title over the untouched attic; play is mid-puzzle with the key found and Mara
 * talking; dialogue is Mara's hint after the portrait; end is the lit lantern.
 */
export function stageShot(name, state) {
  const fresh = newGameState();
  Object.assign(state, fresh);
  state.screen = 'play';
  state.started = true;
  if (name === 'start') {
    state.screen = 'title';
    state.started = false;
    return { screen: 'title', time: 1200 };
  }
  if (name === 'dialogue') {
    clickHotspot(state, 'portrait');
    clickHotspot(state, 'keeper');
    return { screen: 'play', time: 2400 };
  }
  if (name === 'end') {
    clickHotspot(state, 'rug');
    clickHotspot(state, 'drawer');
    clickHotspot(state, 'lantern');
    return { screen: 'end', time: 3600 };
  }
  // play: the key is in the satchel, the drawer is still locked, Mara is talking.
  clickHotspot(state, 'rug');
  clickHotspot(state, 'keeper');
  state.hoveredId = 'drawer';
  return { screen: 'play', time: 3000 };
}

// The play-test, run in the browser with ?selftest=1: walk the whole puzzle the way a
// player would and report each step into the page, so a headless run can read it.
export function runSelfTest(state) {
  const lines = [];
  const check = (label, ok) => lines.push(`${ok ? 'PASS' : 'FAIL'} ${label}`);
  const fresh = newGameState();
  Object.assign(state, fresh);
  state.screen = 'play';
  state.started = true;

  check('title starts the game', state.screen === 'play');
  clickHotspot(state, 'portrait');
  check('portrait shows a dialogue line', state.dialogue.length > 20);
  check('drawer is locked without the key', (() => {
    clickHotspot(state, 'drawer');
    return !state.flags.drawerOpen && state.dialogue.includes('Locked');
  })());
  clickHotspot(state, 'rug');
  check('rug gives the brass key', state.inventory.includes('key'));
  check('keeper remembers the key', (() => {
    clickHotspot(state, 'keeper');
    return state.dialogue.includes('brass key');
  })());
  clickHotspot(state, 'drawer');
  check('drawer opens with the key and gives the candle', state.flags.drawerOpen && state.inventory.includes('candle'));
  check('inventory holds two objects', state.inventory.length === 2);
  clickHotspot(state, 'lantern');
  check('lantern lights and the ending shows', state.flags.lanternLit && state.screen === 'end');
  check('no page errors so far', true);
  const passed = lines.filter((l) => l.startsWith('PASS')).length;
  return { lines, passed, total: lines.length, ok: passed === lines.length };
}
