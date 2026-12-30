// Rendering. Reads the game state and never changes it.

const FONT = 'system-ui, sans-serif';
const END_TITLES = { won: 'YOU WIN', lost: 'GAME OVER' };

function drawText(ctx, text, x, y, size, align = 'center') {
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  ctx.fillText(text, x, y);
}

function drawHud(ctx, state) {
  drawText(ctx, `SCORE ${state.score}`, 16, 30, 20, 'left');
  drawText(ctx, `BEST ${state.highScore}`, ctx.canvas.width / 2, 30, 20);
  drawText(ctx, `LIVES ${state.lives}`, ctx.canvas.width - 16, 30, 20, 'right');
}

// Darkens the game behind a text screen.
function drawShade(ctx) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}

function drawStartScreen(ctx, state) {
  const { width, height } = ctx.canvas;
  drawShade(ctx);
  drawText(ctx, 'Brickfall', width / 2, height / 2 - 40, 72);
  drawText(ctx, 'Press Space or click to start', width / 2, height / 2 + 40, 20);
  drawText(ctx, 'Move: arrows, A/D or mouse. Pause: P or Esc.', width / 2, height / 2 + 80, 16);
  drawText(ctx, `High score: ${state.highScore}`, width / 2, height / 2 + 130, 24);
}

function drawPauseScreen(ctx) {
  const { width, height } = ctx.canvas;
  drawShade(ctx);
  drawText(ctx, 'PAUSED', width / 2, height / 2 - 20, 56);
  drawText(ctx, 'Press P or Esc to resume', width / 2, height / 2 + 40, 20);
}

function drawEndScreen(ctx, state) {
  const { width, height } = ctx.canvas;
  drawShade(ctx);
  drawText(ctx, END_TITLES[state.screen], width / 2, height / 2 - 50, 56);
  drawText(ctx, `Score: ${state.score}`, width / 2, height / 2 + 10, 28);
  drawText(ctx, 'Press Space or click to play again', width / 2, height / 2 + 60, 20);
}

function draw(ctx, state) {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = false;

  for (const block of state.blocks) {
    if (!block.alive) continue;
    drawSprite(ctx, `block_${block.color}`, block.x, block.y, block.w, block.h);
  }

  for (const { x, y, w, h, color, elapsed } of state.explosions) {
    const frames = EXPLOSION_FRAMES[color];
    const index = Math.floor((elapsed / EXPLOSION_DURATION) * frames.length);
    drawFrame(ctx, frames[Math.min(index, frames.length - 1)], x, y, w, h);
  }

  const { paddle, ball } = state;
  drawSprite(ctx, 'paddle', paddle.x, paddle.y, paddle.w, paddle.h);
  const ended = state.screen in END_TITLES;
  // Hidden on the end screens so it does not show through the text.
  if (!ended) drawSprite(ctx, 'ball', ball.x, ball.y, ball.w, ball.h);

  if (state.screen === 'start') {
    drawStartScreen(ctx, state);
    return;
  }
  drawHud(ctx, state);
  if (state.screen === 'paused') drawPauseScreen(ctx);
  if (ended) drawEndScreen(ctx, state);
}
