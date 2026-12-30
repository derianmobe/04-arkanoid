// Game state, main loop and rules.

const BLOCK_W = 64;
const BLOCK_H = 32;
const FIRST_ROW_Y = 60;

// Top to bottom. Each row is centered horizontally.
const LEVEL_ROWS = [
  { count: 11, color: 'gray', points: 70 },
  { count: 9, color: 'red', points: 60 },
  { count: 9, color: 'magenta', points: 50 },
  { count: 7, color: 'hotpink', points: 40 },
  { count: 5, color: 'yellow', points: 30 },
  { count: 3, color: 'green', points: 20 },
  { count: 1, color: 'cyan', points: 10 },
];

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function createBlocks() {
  return LEVEL_ROWS.flatMap(({ count, color, points }, row) => {
    const left = (canvas.width - count * BLOCK_W) / 2;
    return Array.from({ length: count }, (_, i) => ({
      x: left + i * BLOCK_W,
      y: FIRST_ROW_Y + row * BLOCK_H,
      w: BLOCK_W,
      h: BLOCK_H,
      color,
      points,
      alive: true,
    }));
  });
}

const state = {
  screen: 'start', // 'start' | 'serve' | 'playing' | 'paused' | 'won' | 'lost'
  pausedFrom: null, // 'serve' | 'playing'
  score: 0,
  highScore: 0,
  lives: 3,
  paddle: { x: 319, y: 560, w: 162, h: 14 },
  ball: { x: 392, y: 544, w: 16, h: 16, vx: 0, vy: 0 },
  blocks: createBlocks(),
  explosions: [], // { x, y, w, h, color, elapsed }
};

const PADDLE_SPEED = 600; // px/s with the keyboard
const MAX_DT = 1 / 30; // s, so a background tab does not cause a huge jump

function updatePaddle(dt) {
  const { paddle } = state;

  // The mouse places the paddle; the keys then move it from there.
  if (input.mouseX !== null) {
    paddle.x = input.mouseX - paddle.w / 2;
    input.mouseX = null;
  }
  const direction = Number(input.right) - Number(input.left);
  paddle.x += direction * PADDLE_SPEED * dt;

  paddle.x = Math.max(0, Math.min(canvas.width - paddle.w, paddle.x));
}

let lastTime = null;

function frame(time) {
  const dt = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, MAX_DT);
  lastTime = time;

  updatePaddle(dt);
  draw(ctx, state);
  requestAnimationFrame(frame);
}

loadSpritesheet(() => {
  initInput(canvas);
  requestAnimationFrame(frame);
});
