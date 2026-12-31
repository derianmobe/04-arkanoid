// Rendering. Reads the game state and never changes it.

const FONT = 'system-ui, sans-serif';
const END_TITLES = { won: 'YOU WIN', lost: 'GAME OVER' };

// Everything is drawn with paths and gradients, so it stays sharp at any size.

// light, base and dark shade of each block color.
const BLOCK_COLORS = {
  gray: ['#e3e8f2', '#99a2b5', '#565e72'],
  red: ['#ff8a8f', '#ec3b4a', '#8f1428'],
  magenta: ['#b9a2ff', '#7a55f0', '#3b2496'],
  hotpink: ['#ffbd7a', '#fb7f24', '#a2420a'],
  yellow: ['#fff29a', '#f7c928', '#a67707'],
  green: ['#8fd4ff', '#2b97ee', '#0d4f96'],
  cyan: ['#96f5be', '#27c773', '#0b7040'],
};

function verticalGradient(ctx, y, h, colors) {
  const gradient = ctx.createLinearGradient(0, y, 0, y + h);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  return gradient;
}

function fillRoundRect(ctx, x, y, w, h, radius, style) {
  ctx.fillStyle = style;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
}

// Gradients and shadows are slow to paint, so each shape is painted once into
// its own canvas and copied on every frame after that.
const stamps = new Map();
let stampScale = 0;

// Copies the shape to x, y. paint draws it with its corner at 0, 0, and may
// spill up to pad pixels outside its w by h box.
function stamp(ctx, key, x, y, w, h, pad, paint) {
  const scale = ctx.canvas.width / WIDTH;
  // Repaint after a resize. The size limit drops texts no longer shown.
  if (scale !== stampScale || stamps.size > 200) {
    stamps.clear();
    stampScale = scale;
  }
  let image = stamps.get(key);
  if (!image) {
    image = document.createElement('canvas');
    image.width = Math.ceil((w + pad * 2) * scale);
    image.height = Math.ceil((h + pad * 2) * scale);
    const target = image.getContext('2d');
    target.setTransform(scale, 0, 0, scale, pad * scale, pad * scale);
    paint(target, scale);
    stamps.set(key, image);
  }
  ctx.drawImage(image, x - pad, y - pad, image.width / scale, image.height / scale);
}

function drawText(ctx, text, x, y, size, { align = 'center', color = '#fff', glow = null } = {}) {
  const font = `bold ${size}px ${FONT}`;
  ctx.font = font;
  const width = Math.ceil(ctx.measureText(text).width);
  const left = align === 'left' ? x : align === 'right' ? x - width : x - width / 2;
  const key = `text ${text} ${size} ${color} ${glow}`;
  stamp(ctx, key, left, y - size, width, size * 2, 32, (target, scale) => {
    target.font = font;
    target.textBaseline = 'middle';
    target.fillStyle = color;
    // shadowBlur ignores the canvas transform, so it is scaled by hand.
    target.shadowColor = glow ?? 'rgba(0, 0, 0, 0.6)';
    target.shadowBlur = (glow ? 24 : 6) * scale;
    target.fillText(text, 0, size);
  });
}

function drawBackground(ctx) {
  stamp(ctx, 'background', 0, 0, WIDTH, HEIGHT, 0, paintBackground);
}

function paintBackground(ctx) {
  ctx.fillStyle = verticalGradient(ctx, 0, HEIGHT, ['#161a3d', '#0b0d22', '#050610']);
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.strokeStyle = 'rgba(140, 160, 255, 0.05)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 40; x < WIDTH; x += 40) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
  }
  for (let y = 40; y < HEIGHT; y += 40) {
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
  }
  ctx.stroke();
}

// Shows that a tough block has taken a hit.
function drawCracks(ctx, x, y, w, h) {
  const lines = [
    [[0.42, 0.08], [0.52, 0.38], [0.43, 0.58], [0.5, 0.92]],
    [[0.52, 0.38], [0.66, 0.46], [0.78, 0.34]],
    [[0.43, 0.58], [0.3, 0.52], [0.2, 0.72]],
  ];
  ctx.strokeStyle = '#252a38';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const line of lines) {
    line.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo'](x + px * w, y + py * h));
  }
  ctx.stroke();
}

// Drawn 1.5 px inside its box, which leaves a gap between neighbors.
function drawBlock(ctx, { x, y, w, h, color, hits }) {
  // Gray is the only color with two hits, so one left means it is damaged.
  const cracked = color === 'gray' && hits === 1;
  stamp(ctx, `block ${color} ${cracked}`, x, y, w, h, 0, (target) => {
    paintBlock(target, w, h, color, cracked);
  });
}

function paintBlock(ctx, w, h, color, cracked) {
  const [light, base, dark] = BLOCK_COLORS[color];
  const bx = 1.5;
  const by = 1.5;
  const bw = w - 3;
  const bh = h - 3;
  fillRoundRect(ctx, bx, by, bw, bh, 6, dark);
  fillRoundRect(ctx, bx, by, bw, bh - 3, 6, verticalGradient(ctx, by, bh, [light, base, base]));
  fillRoundRect(ctx, bx + 4, by + 3, bw - 8, bh * 0.28, 3, 'rgba(255, 255, 255, 0.28)');
  if (cracked) drawCracks(ctx, bx, by, bw, bh);
}

// Shards fly out of the block center, fall and fade. Their paths depend only on
// the elapsed time, so nothing extra is stored.
function drawExplosion(ctx, { x, y, w, h, color, elapsed }) {
  const [light, base] = BLOCK_COLORS[color];
  const t = elapsed / EXPLOSION_DURATION;
  const count = 14;
  ctx.save();
  ctx.globalAlpha = 1 - t;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const reach = (i % 3) * 12 + 24;
    const size = 9 - (i % 3) * 2;
    ctx.save();
    ctx.translate(
      x + w / 2 + Math.cos(angle) * (w / 4 + reach * t),
      y + h / 2 + Math.sin(angle) * (h / 4 + reach * t) + 30 * t * t,
    );
    ctx.rotate(angle + t * 6);
    ctx.fillStyle = i % 2 ? light : base;
    ctx.fillRect(-size / 2, -size / 2, size * (1 - t / 2), size * (1 - t / 2));
    ctx.restore();
  }
  ctx.restore();
}

function drawPaddle(ctx, { x, y, w, h }) {
  stamp(ctx, 'paddle', x, y, w, h, 20, (target, scale) => paintPaddle(target, w, h, scale));
}

function paintPaddle(ctx, w, h, scale) {
  const x = 0;
  const y = 0;
  const metal = verticalGradient(ctx, y, h, ['#f4f7ff', '#aab3c8', '#5b6378']);
  const accent = verticalGradient(ctx, y, h, ['#ff9a9f', '#ec3b4a', '#8f1428']);
  ctx.save();
  ctx.shadowColor = 'rgba(120, 160, 255, 0.55)';
  ctx.shadowBlur = 14 * scale;
  fillRoundRect(ctx, x, y, w, h, h / 2, metal);
  ctx.restore();
  fillRoundRect(ctx, x, y, 22, h, [h / 2, 0, 0, h / 2], accent);
  fillRoundRect(ctx, x + w - 22, y, 22, h, [0, h / 2, h / 2, 0], accent);
  fillRoundRect(ctx, x + w / 2 - 14, y + 4, 28, h - 8, 3, '#5ee7ff');
}

function drawBall(ctx, { x, y, w }) {
  stamp(ctx, 'ball', x, y, w, w, 20, (target, scale) => paintBall(target, w, scale));
}

function paintBall(ctx, w, scale) {
  const r = w / 2;
  const cx = r;
  const cy = r;
  const gradient = ctx.createRadialGradient(cx - r / 3, cy - r / 3, 1, cx, cy, r);
  gradient.addColorStop(0, '#fff');
  gradient.addColorStop(0.55, '#cfe4ff');
  gradient.addColorStop(1, '#6f8fd6');
  ctx.save();
  ctx.shadowColor = '#8fc4ff';
  ctx.shadowBlur = 16 * scale;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, state) {
  drawText(ctx, `SCORE ${state.score}`, 16, 30, 20, { align: 'left' });
  drawText(ctx, `BEST ${state.highScore}`, WIDTH / 2, 30, 20, { color: '#ffd75e' });
  drawText(ctx, `LEVEL ${state.level + 1}`, WIDTH - 144, 30, 20, { align: 'right' });
  // One ball per life left, lined up from the right edge.
  for (let i = 0; i < state.lives; i++) {
    drawBall(ctx, { x: WIDTH - 80 - i * 24, y: 22, w: 16 });
  }
}

// Darkens the game behind a text screen.
function drawShade(ctx, alpha = 0.7) {
  ctx.fillStyle = `rgba(4, 5, 16, ${alpha})`;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

// The text sits below the blocks, which stay visible.
function drawStartScreen(ctx, state) {
  drawShade(ctx, 0.3);
  drawText(ctx, 'Brickfall', WIDTH / 2, 342, 72, { glow: '#6f86ff' });
  drawText(ctx, 'Press Space or click to start', WIDTH / 2, 410, 22);
  drawText(ctx, 'Move: arrows, A/D or mouse. Pause: P or Esc. Mute: M.', WIDTH / 2, 448, 16, { color: '#aab3d6' });
  drawText(ctx, `High score: ${state.highScore}`, WIDTH / 2, 494, 24, { color: '#ffd75e' });
}

function drawPauseScreen(ctx) {
  drawShade(ctx);
  drawText(ctx, 'PAUSED', WIDTH / 2, HEIGHT / 2 - 20, 56, { glow: '#6f86ff' });
  drawText(ctx, 'Press P or Esc to resume', WIDTH / 2, HEIGHT / 2 + 40, 20);
}

// Shown between levels. state.level already points at the next one.
function drawLevelScreen(ctx, state) {
  drawShade(ctx);
  drawText(ctx, `LEVEL ${state.level + 1}`, WIDTH / 2, HEIGHT / 2 - 20, 56, { glow: '#6f86ff' });
  drawText(ctx, 'Press Space or click to continue', WIDTH / 2, HEIGHT / 2 + 40, 20);
}

function drawEndScreen(ctx, state) {
  drawShade(ctx);
  const glow = state.screen === 'won' ? '#27c773' : '#ec3b4a';
  drawText(ctx, END_TITLES[state.screen], WIDTH / 2, HEIGHT / 2 - 50, 56, { glow });
  drawText(ctx, `Score: ${state.score}`, WIDTH / 2, HEIGHT / 2 + 10, 28, { color: '#ffd75e' });
  drawText(ctx, 'Press Space or click to play again', WIDTH / 2, HEIGHT / 2 + 60, 20);
}

function draw(ctx, state) {
  // Draws in logical coordinates on a canvas of any pixel size.
  const scale = ctx.canvas.width / WIDTH;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  drawBackground(ctx);

  for (const block of state.blocks) {
    if (block.alive) drawBlock(ctx, block);
  }
  for (const explosion of state.explosions) drawExplosion(ctx, explosion);

  drawPaddle(ctx, state.paddle);
  const ended = state.screen in END_TITLES;
  // Hidden on the level and end screens so it does not show through the text.
  if (!ended && state.screen !== 'levelclear') drawBall(ctx, state.ball);

  if (state.screen === 'start') {
    drawStartScreen(ctx, state);
    return;
  }
  drawHud(ctx, state);
  if (state.screen === 'paused') drawPauseScreen(ctx);
  if (state.screen === 'levelclear') drawLevelScreen(ctx, state);
  if (ended) drawEndScreen(ctx, state);
}
