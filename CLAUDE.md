# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project state

Arkanoid game in HTML, CSS and JavaScript with **zero dependencies**, meant to be playable by people. The README (in Spanish) states this goal.

The game is **not implemented yet**. There is no HTML, CSS or game loop: only `README.md` and `assets/`. There is no build, lint or test tooling, and no `package.json`.

## Running

No build step. Once an `index.html` exists, serve the project root:

```sh
python3 -m http.server 8000
```

## Assets

`assets/spritesheet.js` is the only existing code. It is a classic script (no `import`/`export`) that defines globals, so load it with a `<script>` tag before any code that uses it.

- `loadSpritesheet(cb)` loads the PNG asynchronously. Start drawing from the callback: `drawSprite` and `drawFrame` silently do nothing before the load finishes. A load failure only logs to the console and `cb` never runs.
- `drawSprite(ctx, name, x, y, w, h)` accepts `'paddle'`, `'ball'` or `'block_<color>'` (`gray`, `red`, `yellow`, `cyan`, `magenta`, `hotpink`, `green`). Unknown names draw nothing, without an error.
- `drawFrame(ctx, frame, x, y, w, h)` draws one entry of `EXPLOSION_FRAMES[color]`, the four-frame block break animation. `gray` has no frames of its own and reuses the red ones. `EXPLOSION_DURATION` is 150.
- The image path `assets/spritesheet-breakout.png` is relative to the HTML page, not to the script, so the HTML entry point belongs at the project root.

The PNG holds more sprites than `SPRITES` maps (for example other paddle sizes). Add their coordinates to `spritesheet.js` if needed. The sheet is by Petraheim and says "Credits Appreciated", so keep that credit in the game.

`assets/sounds/` has `ball-bounce.mp3` and `break-sound.mp3`. No code references them yet.
