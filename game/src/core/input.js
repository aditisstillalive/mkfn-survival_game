// Keyboard and mouse state: held keys, this-frame presses, the cursor, clicks and the wheel.

import { unlockAudio } from '../systems/audio.js';

export function createInput(canvas) {
  const held = new Set();
  const pressedNow = new Set();
  const buttons = new Set();
  const clicks = new Set();
  const input = {
    mouse: { x: canvas.width / 2, y: canvas.height / 2 },
    wheel: 0,
    uiConsumed: false,
    down: (code) => held.has(code),
    pressed: (code) => pressedNow.has(code),
    mouseDown: (b) => buttons.has(b),
    clicked: (b) => clicks.has(b),
    anyPressed: () => pressedNow.size > 0 || clicks.size > 0,
    endFrame() {
      pressedNow.clear();
      clicks.clear();
      input.wheel = 0;
      input.uiConsumed = false;
    },
  };
  addEventListener('keydown', (e) => {
    unlockAudio();
    if (!held.has(e.code)) pressedNow.add(e.code);
    held.add(e.code);
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', (e) => held.delete(e.code));
  addEventListener('blur', () => { held.clear(); buttons.clear(); });
  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
    input.mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
  };
  canvas.addEventListener('mousemove', toCanvas);
  canvas.addEventListener('mousedown', (e) => {
    unlockAudio();
    toCanvas(e);
    buttons.add(e.button);
    clicks.add(e.button);
  });
  addEventListener('mouseup', (e) => buttons.delete(e.button));
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { input.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
  return input;
}
