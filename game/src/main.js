// Boots SHRINKWORD: reads ?shot= and ?seed=, wires keyboard and mouse,
// runs the stage clock, and hands screenshot scenes to shots.js.
import {
  SCREEN_OVER,
  SCREEN_PLAY,
  SCREEN_TITLE,
  clearGuess,
  dismissThief,
  newGame,
  pickTile,
  shuffleTiles,
  submitGuess,
  tick,
  typeLetter,
  unpickLast,
  useHint,
} from './game.js';
import { loadBest, renderOver, renderPlay, renderTitle, saveBest, showScreen } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = params.get('seed') === null ? undefined : Number(params.get('seed'));

let best = loadBest();
let newBest = false;
let state = { screen: SCREEN_TITLE };

/** Redraw whichever screen the state says is showing. */
function render() {
  // Record a new best exactly once, the first time the game-over screen draws:
  // after this best holds the new score, so the badge below stays put.
  if (state.screen === SCREEN_OVER && state.score > best) {
    newBest = true;
    best = state.score;
    saveBest(best);
  }
  showScreen(state);
  if (state.screen === SCREEN_TITLE) renderTitle(best);
  if (state.screen === SCREEN_PLAY) renderPlay(state, best);
  if (state.screen === SCREEN_OVER) renderOver(state, best, newBest);
}

/** Start a fresh round from the title or the game-over screen. */
function startRound() {
  newBest = false;
  state = newGame(seed);
  render();
}

document.getElementById('start-button').addEventListener('click', startRound);
document.getElementById('again-button').addEventListener('click', startRound);
document.getElementById('submit-button').addEventListener('click', () => {
  submitGuess(state);
  render();
});
document.getElementById('clear-button').addEventListener('click', () => {
  clearGuess(state);
  render();
});
document.getElementById('shuffle-button').addEventListener('click', () => {
  shuffleTiles(state);
  render();
});
document.getElementById('hint-button').addEventListener('click', () => {
  useHint(state);
  render();
});
document.getElementById('thief-button').addEventListener('click', () => {
  dismissThief(state);
  render();
});
document.getElementById('tiles').addEventListener('click', (event) => {
  const button = event.target.closest('[data-tile-id]');
  if (!button) return;
  pickTile(state, Number(button.dataset.tileId));
  render();
});

document.addEventListener('keydown', (event) => {
  if (state.screen === SCREEN_TITLE && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    startRound();
    return;
  }
  if (state.screen === SCREEN_OVER && event.key === 'Enter') {
    startRound();
    return;
  }
  if (state.screen !== SCREEN_PLAY) return;
  if (event.key === 'Enter') {
    submitGuess(state);
  } else if (event.key === 'Backspace') {
    unpickLast(state);
  } else if (event.key === 'Escape') {
    clearGuess(state);
  } else if (/^[a-zA-Z]$/.test(event.key)) {
    typeLetter(state, event.key.toUpperCase());
  } else if (event.key === 's' || event.key === 'S') {
    shuffleTiles(state);
  } else if (event.key === 'h' || event.key === 'H') {
    useHint(state);
  } else {
    return;
  }
  render();
});

/** The stage clock: a tenth of a second at a time, while a round is live. */
setInterval(() => {
  if (state.screen === SCREEN_PLAY && !shotName) {
    tick(state, 0.1);
    render();
  }
}, 100);

// A screenshot scene (?shot=start|play|steal|end) freezes the clock and stages
// one fixed frame; a plain visit opens the title screen.
if (shotName) {
  state = stageShot(shotName, seed);
  render();
} else {
  render();
}
