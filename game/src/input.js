// Starlight Survey — keyboard and mouse input.
// Arrows or WASD thrust, Space scans, R restarts, M mutes, click also
// scans the nearest site in range. One object, read by the game loop.

export function makeInput() {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    scanPressed: false,
    restartPressed: false,
    mutePressed: false,
    anyPressed: false,
    clickX: 0,
    clickY: 0,
    clicked: false,
  };
}

const KEYMAP = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
};

export function bindInput(input, canvas) {
  window.addEventListener('keydown', (e) => {
    if (KEYMAP[e.code]) {
      input[KEYMAP[e.code]] = true;
      input.anyPressed = true;
      e.preventDefault();
    } else if (e.code === 'Space') {
      if (!e.repeat) input.scanPressed = true;
      input.anyPressed = true;
      e.preventDefault();
    } else if (e.code === 'KeyR') {
      if (!e.repeat) input.restartPressed = true;
    } else if (e.code === 'KeyM') {
      if (!e.repeat) input.mutePressed = true;
    } else if (e.code === 'Enter') {
      input.anyPressed = true;
    }
  });
  window.addEventListener('keyup', (e) => {
    if (KEYMAP[e.code]) input[KEYMAP[e.code]] = false;
  });
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.clickX = e.clientX - rect.left;
    input.clickY = e.clientY - rect.top;
    input.clicked = true;
    input.anyPressed = true;
  });
}

export function clearEdgeTriggers(input) {
  input.scanPressed = false;
  input.restartPressed = false;
  input.mutePressed = false;
  input.clicked = false;
}
