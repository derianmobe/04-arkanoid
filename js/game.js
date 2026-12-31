// Game state, main loop and rules.

// Logical size. All game coordinates use it, whatever the screen resolution.
const WIDTH = 800;
const HEIGHT = 600;
const EXPLOSION_DURATION = 350; // ms

const BLOCK_W = 64;
const BLOCK_H = 32;
const FIRST_ROW_Y = 60;

// What each letter of a level map stands for.
const BLOCK_TYPES = {
  G: { color: 'gray', points: 70, hits: 2 },
  R: { color: 'red', points: 60 },
  M: { color: 'magenta', points: 50 },
  H: { color: 'hotpink', points: 40 },
  Y: { color: 'yellow', points: 30 },
  V: { color: 'green', points: 20 },
  C: { color: 'cyan', points: 10 },
};

const START_LIVES = 3;
const HIGH_SCORE_KEY = 'brickfall:highscore:v1';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// The grid is centered horizontally. Gaps ('.') create no block.
function createBlocks(level) {
  return LEVELS[level].rows.flatMap((text, row) => {
    const left = (WIDTH - text.length * BLOCK_W) / 2;
    return [...text].flatMap((letter, column) => {
      if (letter === '.') return [];
      const { color, points, hits = 1 } = BLOCK_TYPES[letter];
      return {
        x: left + column * BLOCK_W,
        y: FIRST_ROW_Y + row * BLOCK_H,
        w: BLOCK_W,
        h: BLOCK_H,
        color,
        points,
        hits, // left before it breaks
        alive: true,
      };
    });
  });
}

// Storage can be missing or blocked. The record then lasts until the page closes.
function loadHighScore() {
  try {
    const value = Number(localStorage.getItem(HIGH_SCORE_KEY));
    return Number.isInteger(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

function saveHighScore(value) {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(value));
  } catch {
    // Kept in state.highScore only.
  }
}

const state = {
  screen: 'start', // 'start' | 'serve' | 'playing' | 'paused' | 'levelclear' | 'won' | 'lost'
  pausedFrom: null, // 'serve' | 'playing'
  level: 0, // index in LEVELS
  score: 0,
  highScore: loadHighScore(),
  lives: START_LIVES,
  paddle: { x: 319, y: 560, w: 162, h: 14 },
  ball: { x: 392, y: 544, w: 16, h: 16, vx: 0, vy: 0 },
  blocks: createBlocks(0),
  explosions: [], // { x, y, w, h, color, elapsed }
};

const PADDLE_SPEED = 600; // px/s with the keyboard
const MAX_DT = 1 / 30; // s, so a background tab does not cause a huge jump
const MAX_BOUNCE_ANGLE = Math.PI / 3; // 60 degrees from vertical

function updatePaddle(dt) {
  const { paddle } = state;

  // The mouse places the paddle; the keys then move it from there.
  if (input.mouseX !== null) {
    paddle.x = input.mouseX - paddle.w / 2;
    input.mouseX = null;
  }
  const direction = Number(input.right) - Number(input.left);
  paddle.x += direction * PADDLE_SPEED * dt;

  paddle.x = Math.max(0, Math.min(WIDTH - paddle.w, paddle.x));
}

// Rests the ball on top of the paddle, centered.
function attachBall() {
  const { ball, paddle } = state;
  ball.x = paddle.x + (paddle.w - ball.w) / 2;
  ball.y = paddle.y - ball.h;
  ball.vx = 0;
  ball.vy = 0;
}

// Sends the ball up. The angle depends on where it touches the paddle: the
// center goes straight up, each end goes 60 degrees to its side.
function bounceOffPaddle() {
  const { ball, paddle } = state;
  const fromCenter = ball.x + ball.w / 2 - (paddle.x + paddle.w / 2);
  const offset = Math.max(-1, Math.min(1, fromCenter / (paddle.w / 2)));
  const angle = offset * MAX_BOUNCE_ANGLE;
  const speed = LEVELS[state.level].ballSpeed;

  ball.y = paddle.y - ball.h;
  ball.vx = speed * Math.sin(angle);
  ball.vy = -speed * Math.cos(angle);
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Hits at most one block per frame. The ball bounces on the axis where it
// overlaps the block least, which is the side it came in through.
function collideBlocks() {
  const { ball } = state;
  const block = state.blocks.find((b) => b.alive && overlaps(ball, b));
  if (!block) return;

  const overlapX = Math.min(ball.x + ball.w, block.x + block.w) - Math.max(ball.x, block.x);
  const overlapY = Math.min(ball.y + ball.h, block.y + block.h) - Math.max(ball.y, block.y);

  // Also move the ball out of the block, away from its center.
  if (overlapX < overlapY) {
    const side = ball.x + ball.w / 2 < block.x + block.w / 2 ? -1 : 1;
    ball.x += side * overlapX;
    ball.vx = side * Math.abs(ball.vx);
  } else {
    const side = ball.y + ball.h / 2 < block.y + block.h / 2 ? -1 : 1;
    ball.y += side * overlapY;
    ball.vy = side * Math.abs(ball.vy);
  }

  block.hits -= 1;
  if (block.hits > 0) {
    playSound('bounce');
    return;
  }

  block.alive = false;
  playSound('break');
  state.score += block.points;
  // Saved right away, so closing the page mid-game keeps the record.
  if (state.score > state.highScore) {
    state.highScore = state.score;
    saveHighScore(state.highScore);
  }
  const { x, y, w, h, color } = block;
  state.explosions.push({ x, y, w, h, color, elapsed: 0 });
  if (state.blocks.every((b) => !b.alive)) clearLevel();
}

// The last level wins the game. The others lead to the next one, whose blocks
// are built when the player continues.
function clearLevel() {
  if (state.level === LEVELS.length - 1) {
    state.screen = 'won';
    return;
  }
  state.level += 1;
  state.screen = 'levelclear';
}

function startLevel() {
  state.blocks = createBlocks(state.level);
  state.explosions = [];
  state.screen = 'serve';
  attachBall();
}

function updateBall(dt) {
  const { ball, paddle } = state;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  // Side walls and ceiling.
  let bounced = false;
  if (ball.x < 0) {
    bounced = true;
    ball.x = 0;
    ball.vx = Math.abs(ball.vx);
  } else if (ball.x + ball.w > WIDTH) {
    bounced = true;
    ball.x = WIDTH - ball.w;
    ball.vx = -Math.abs(ball.vx);
  }
  if (ball.y < 0) {
    bounced = true;
    ball.y = 0;
    ball.vy = Math.abs(ball.vy);
  }

  collideBlocks();

  // Only while falling, so one touch cannot bounce twice.
  if (ball.vy > 0 && overlaps(ball, paddle)) {
    bounceOffPaddle();
    bounced = true;
  }
  if (bounced) playSound('bounce');

  if (ball.y > HEIGHT) loseBall();
}

function loseBall() {
  state.lives -= 1;
  state.screen = state.lives > 0 ? 'serve' : 'lost';
}

function newGame() {
  state.score = 0;
  state.lives = START_LIVES;
  state.level = 0;
  startLevel();
}

// elapsed and EXPLOSION_DURATION are in milliseconds.
function updateExplosions(dt) {
  for (const explosion of state.explosions) explosion.elapsed += dt * 1000;
  state.explosions = state.explosions.filter((e) => e.elapsed < EXPLOSION_DURATION);
}

// Only a game in progress can be paused.
function togglePause() {
  if (state.screen === 'paused') {
    state.screen = state.pausedFrom;
    state.pausedFrom = null;
  } else if (state.screen === 'serve' || state.screen === 'playing') {
    state.pausedFrom = state.screen;
    state.screen = 'paused';
  }
}

function update(dt) {
  if (input.pause) {
    input.pause = false;
    togglePause();
  }
  if (state.screen === 'paused') {
    // Drop input made during the pause, so nothing jumps on resume.
    input.action = false;
    input.mouseX = null;
    return;
  }

  if (state.screen === 'serve' || state.screen === 'playing') updatePaddle(dt);
  // Before the ball moves, so a new explosion is drawn on its first frame.
  updateExplosions(dt);

  if (state.screen === 'start') {
    attachBall();
    if (input.action) state.screen = 'serve';
  } else if (state.screen === 'serve') {
    attachBall();
    if (input.action) {
      bounceOffPaddle();
      state.screen = 'playing';
    }
  } else if (state.screen === 'playing') {
    updateBall(dt);
  } else if (state.screen === 'levelclear' && input.action) {
    startLevel();
  } else if ((state.screen === 'won' || state.screen === 'lost') && input.action) {
    newGame();
  }
  input.action = false;
}

// Matches the canvas pixels to the screen pixels it covers, so nothing is
// stretched. Checked every frame: window size and screen density can change.
function resizeCanvas() {
  // Above 2 the extra pixels are hard to see and slow to fill.
  const density = Math.min(window.devicePixelRatio, 2);
  const width = Math.round(canvas.clientWidth * density);
  if (width === 0 || width === canvas.width) return;
  canvas.width = width;
  canvas.height = Math.round((width * HEIGHT) / WIDTH);
}

let lastTime = null;

function frame(time) {
  const dt = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, MAX_DT);
  lastTime = time;

  update(dt);
  resizeCanvas();
  draw(ctx, state);
  requestAnimationFrame(frame);
}

initInput(canvas);
requestAnimationFrame(frame);
