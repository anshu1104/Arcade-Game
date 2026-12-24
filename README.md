# Cloud Hop

A pixel-art arcade runner built with HTML Canvas and JavaScript. Jump across floating islands, collect coins, and clear the spikes as the game speeds up.

## Play

Open `index.html` in a browser. No dependencies or build step are required.

| Action | Control |
| --- | --- |
| Jump | Space, Up, W, click or tap |
| Double jump | Jump again in midair |
| Pause or resume | P or Escape |
| Toggle sound | M |

The best coin count is saved locally in your browser when storage is available.

## Project files

- `index.html` contains the game screen and controls.
- `game.js` handles movement, scoring, collisions and input.
- `art.js` draws the pixel art, lettering and scenery.
- `jump.wav` and `coin.wav` provide the sound effects.

## Deployment

Serve the repository root as a static website. On Vercel, import the repository, keep the root directory at the project root and use the Other framework preset without a build command.
