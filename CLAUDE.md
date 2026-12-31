# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Brickfall: an original brick breaker in HTML, CSS and JavaScript with **zero dependencies**. It has five levels and 3 lives. There is no build, lint or test tooling, and no `package.json`.

## Running

No build step. Serve the project root and open <http://localhost:8000>:

```sh
python3 -m http.server 8000
```

## Spec-driven workflow

Features are specified before they are coded. The specs in `specs/` are the contract.

1. `/spec <one-sentence description>` asks clarifying questions and writes `specs/NN-slug.md` in state `Borrador`. It writes no code.
2. The user reviews the spec and changes the state to `Aprobado`. Only the user does this.
3. `/spec-impl NN-slug` works only on an approved spec. It uses the branch `spec-NN-slug` and follows the implementation plan one step at a time, pausing after each step for review.
4. After the acceptance criteria pass, the state becomes `Implementado`, and the branch can be merged.

`specs/.spec-config.yml` controls git: `AutoCreateBranch: true` creates the branch without asking, and `AutoCommitSteps: false` leaves every commit to the user.

### Spec pattern

Specs are written in Spanish and numbered in sequence (`01-`, `02-`, ...). Follow the shape of the existing ones:

- Title `# SPEC NN — ...` and a blockquote header: **Estado**, **Depende de**, **Fecha**, **Objetivo** (one sentence).
- **Alcance**: what is in, and what is out of scope.
- **Modelo de datos**.
- **Plan de implementación**: numbered steps, each leaving the game runnable.
- **Criterios de aceptación**: yes-or-no checklist.
- **Decisiones**: what was chosen and discarded, with reasons.
- **Riesgos** (only if relevant).
- **Lo que no entra en este spec**.

The existing headers spell the approved state `Aprovado`; treat it as `Aprobado`.

An older spec records what was agreed then, not how the code looks now. Later specs and the code take precedence. If a change contradicts or extends a spec, put it in a spec, not only in the code.

## Architecture

The scripts are classic (no `import`/`export`) and share one global scope, so load order in `index.html` matters and top-level names must not collide.

| Load order | File           | Role                                                        |
| ---------- | -------------- | ----------------------------------------------------------- |
| 1          | `js/sound.js`  | The two sounds, mute button and M key                       |
| 2          | `js/input.js`  | Keyboard and mouse; records input in `input`                |
| 3          | `js/draw.js`   | All rendering; reads `state` and never changes it           |
| 4          | `js/levels.js` | `LEVELS`: map and ball speed of each level                  |
| 5          | `js/game.js`   | `state`, block types, rules, physics, high score, main loop |

`index.html` holds the canvas, the mute button and the credit. `styles.css` centers and scales them.

- Coordinates are logical 800×600, origin top left. `draw.js` scales them to the real canvas size.
- Speeds are in px/s. Frame time is capped at 1/30 s.
- `state.screen` is `start`, `serve`, `playing`, `paused`, `levelclear`, `won` or `lost`.
- Level maps are rows of 11 characters. `BLOCK_TYPES` in `game.js` gives each letter its color, points and hits.
- Color keys do not match what is on screen: `hotpink` is orange, `green` is blue, `cyan` is green. See `BLOCK_COLORS` in `draw.js`.
- Gray is the only two-hit color, and `drawBlock` relies on that to draw the crack.
- `localStorage` keys are `brickfall:highscore:v1` and `brickfall:muted:v1`. Wrap every access in `try/catch`.

## Conventions

- Keep the game original: its own name, art and level layouts, not those of Arkanoid.
- In-game text is in English. The README and specs are in Spanish. Code comments are in English.
- Graphics are drawn on the canvas with paths and gradients. `draw.js` caches shapes and text through `stamp`, because gradients and shadows are slow to paint.

## Assets

- `assets/sounds/`: `ball-bounce.mp3` and `break-sound.mp3`, played by `js/sound.js`.
- `assets/spritesheet.js` and `assets/spritesheet-breakout.png`: **not used by the game today**. Do not load `spritesheet.js` as it is: it declares `EXPLOSION_DURATION`, which `game.js` also declares, so the second script fails.
- The spritesheet is by Petraheim and says "Credits Appreciated". The page shows that credit; keep it while the asset is in the project.
