// Mouse and keyboard for the attic: hover tracking that changes the cursor, clicks
// that reach the state machine, Tab/arrow cycling with Enter to use, number keys to
// jump straight to a spot, and R to start over after the ending.

import { HOTSPOTS } from './config.js';
import { activateHotspot, hotspotAt } from './state.js';

function toStage(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function refreshCursor(canvas, state) {
  canvas.style.cursor = state.hoveredId ? 'pointer' : 'default';
}

// A tiny chime, made with the Web Audio API only (no sound files). It runs after a
// user gesture, so browsers allow it; any failure is swallowed.
let audioCtx = null;
export function chime(kind) {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === 'pickup' ? [660, 880] : kind === 'unlock' ? [392, 523, 659] : [523, 784];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + i * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + i * 0.09 + 0.35);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(audioCtx.currentTime + i * 0.09);
      osc.stop(audioCtx.currentTime + i * 0.09 + 0.4);
    });
  } catch {
    // Silence is fine; the game never depends on sound.
  }
}

export function bindInput(canvas, state, onChange) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toStage(canvas, event);
    const spot = hotspotAt(p.x, p.y);
    const id = spot ? spot.id : null;
    if (id !== state.hoveredId) {
      state.hoveredId = id;
      refreshCursor(canvas, state);
      onChange();
    }
  });

  canvas.addEventListener('pointerleave', () => {
    state.hoveredId = null;
    refreshCursor(canvas, state);
    onChange();
  });

  canvas.addEventListener('click', (event) => {
    if (state.screen === 'title') {
      state.screen = 'play';
      state.started = true;
      state.dialogue = 'Mara: "Evening, traveller. The lantern has gone dark, and dusk will not wait."';
      state.speaker = 'Mara';
      state.flags.metKeeper = true;
      onChange();
      return;
    }
    if (state.screen === 'end') return;
    const p = toStage(canvas, event);
    // The inventory strip: tapping a carried item selects it.
    if (p.y >= 648) {
      const slots = ['key', 'candle'];
      slots.forEach((id, i) => {
        if (p.x >= 980 + i * 130 && p.x <= 980 + i * 130 + 116 && state.inventory.includes(id)) {
          state.selectedItem = state.selectedItem === id ? null : id;
          onChange();
        }
      });
      return;
    }
    const spot = hotspotAt(p.x, p.y);
    if (!spot) return;
    const before = state.flags.lanternLit;
    activateHotspot(state, spot.id);
    if (spot.id === 'rug' || spot.id === 'drawer') chime(spot.id === 'rug' ? 'pickup' : 'unlock');
    if (state.flags.lanternLit && !before) chime('lit');
    onChange();
  });

  window.addEventListener('keydown', (event) => {
    if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
      state.screen = 'play';
      state.started = true;
      onChange();
      return;
    }
    if (state.screen === 'end' && (event.key === 'r' || event.key === 'R')) {
      window.location.reload();
      return;
    }
    if (state.screen !== 'play') return;
    if (event.key === 'Tab' || event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const dir = event.key === 'ArrowLeft' ? -1 : 1;
      state.focusedIndex = (state.focusedIndex + dir + HOTSPOTS.length) % HOTSPOTS.length;
      state.hoveredId = null;
      onChange();
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && state.focusedIndex >= 0) {
      event.preventDefault();
      activateHotspot(state, HOTSPOTS[state.focusedIndex].id);
      onChange();
      return;
    }
    const digit = Number.parseInt(event.key, 10);
    if (digit >= 1 && digit <= HOTSPOTS.length) {
      state.focusedIndex = digit - 1;
      activateHotspot(state, HOTSPOTS[digit - 1].id);
      onChange();
    }
  });
}
