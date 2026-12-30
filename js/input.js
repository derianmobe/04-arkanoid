// Keyboard and mouse. Records what the player does; game.js decides what it means.

const input = {
  left: false,
  right: false,
  mouseX: null, // logical canvas x of the latest mouse move, null once consumed
  action: false, // Space or left click, false once consumed
  pause: false, // P or Esc, false once consumed
};

const MOVE_KEYS = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
};

function initInput(canvas) {
  // Held keys are tracked one by one, so releasing A keeps ArrowLeft active.
  const held = new Set();

  function updateDirections() {
    const directions = [...held].map((code) => MOVE_KEYS[code]);
    input.left = directions.includes('left');
    input.right = directions.includes('right');
  }

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) input.action = true;
      return;
    }
    // Leave browser shortcuts such as Cmd+Left or Cmd+P alone.
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'KeyP' || e.code === 'Escape') {
      if (!e.repeat) input.pause = true;
      return;
    }
    if (!MOVE_KEYS[e.code]) return;
    e.preventDefault();
    held.add(e.code);
    updateDirections();
  });

  window.addEventListener('keyup', (e) => {
    held.delete(e.code);
    updateDirections();
  });

  // No keyup arrives if the window loses focus while a key is down.
  window.addEventListener('blur', () => {
    held.clear();
    updateDirections();
  });

  window.addEventListener('mousedown', (e) => {
    if (e.button === 0) input.action = true;
  });

  // Listens on the window so the paddle reaches the edges even if the mouse
  // leaves the canvas.
  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
  });
}
