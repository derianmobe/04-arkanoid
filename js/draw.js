// Rendering. Reads the game state and never changes it.

function draw(ctx, state) {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = false;

  for (const block of state.blocks) {
    if (!block.alive) continue;
    drawSprite(ctx, `block_${block.color}`, block.x, block.y, block.w, block.h);
  }

  const { paddle, ball } = state;
  drawSprite(ctx, 'paddle', paddle.x, paddle.y, paddle.w, paddle.h);
  drawSprite(ctx, 'ball', ball.x, ball.y, ball.w, ball.h);
}
