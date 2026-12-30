// Rendering. Reads the game state and never changes it.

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
  drawSprite(ctx, 'ball', ball.x, ball.y, ball.w, ball.h);
}
