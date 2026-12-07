// Boot and the render loop for The Lantern Keeper's Attic. The canvas is fixed at the
// stage size and scaled by CSS; the loop redraws every animation frame in play, and a
// ?shot= URL stages one fixed scene and paints a single frame for screenshots.

import { STAGE_WIDTH, STAGE_HEIGHT } from './config.js';
import { newGameState } from './state.js';
import { drawGame } from './painter.js';
import { bindInput } from './input.js';
import { stageShot, runSelfTest } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = STAGE_WIDTH;
canvas.height = STAGE_HEIGHT;

const state = newGameState();
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const selfTest = params.get('selftest') === '1';

// Any page error is written into the page itself, so a headless run can read it.
window.addEventListener('error', (event) => {
  const node = document.getElementById('page-errors');
  if (node) node.textContent += `${event.message} @ ${event.filename}:${event.lineno}; `;
});

function announce() {
  if (!status) return;
  if (state.screen === 'end') {
    status.textContent = 'The lantern is lit. The attic glows warm again. Press R to play again.';
  } else if (state.dialogue) {
    status.textContent = state.dialogue;
  } else {
    status.textContent = 'The Lantern Keeper\u2019s Attic. Click things to look, talk and use them.';
  }
}

function render(time) {
  drawGame(ctx, state, time);
  announce();
}

if (selfTest) {
  const result = runSelfTest(state);
  const node = document.getElementById('selftest');
  if (node) {
    node.textContent = `SELFTEST ${result.ok ? 'PASS' : 'FAIL'} ${result.passed}/${result.total}\n${result.lines.join('\n')}`;
  }
  document.title = `SELFTEST ${result.ok ? 'PASS' : 'FAIL'} ${result.passed}/${result.total}`;
  render(3000);
} else if (shotName) {
  const staged = stageShot(shotName, state);
  render(staged.time);
} else {
  bindInput(canvas, state, () => render(performance.now()));
  const loop = (time) => {
    render(time);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
