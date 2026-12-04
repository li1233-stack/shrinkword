// The screenshot scenes behind ?shot=start|play|steal|end. Each one plays the
// real rules forward from a fresh round with a fixed seed, so the frame is what
// a short game really looks like and the same seed always gives the same frame.
import {
  SCREEN_OVER,
  SCREEN_TITLE,
  dismissThief,
  newGame,
  submitGuess,
  typeLetter,
} from './game.js';

/** Type a whole word through the game's own letter keys, then submit it. */
function playWord(state, word) {
  for (const letter of word) typeLetter(state, letter);
  submitGuess(state);
}

/**
 * Set up the named scene and return the state to draw: the title screen, a
 * round two words in, the moment just after the thief steals a letter, or a
 * round played all the way to the win screen.
 */
export function stageShot(name, seed) {
  const fixedSeed = seed === undefined ? 1 : seed;
  if (name === 'start') return { screen: SCREEN_TITLE };

  const state = newGame(fixedSeed);
  if (name === 'end') {
    for (const word of state.chain) {
      playWord(state, word);
      dismissThief(state);
    }
    return state;
  }
  if (name === 'steal') {
    playWord(state, state.chain[0]);
    return state;
  }
  // 'play': two words made, thief dismissed twice, a third word half typed.
  playWord(state, state.chain[0]);
  dismissThief(state);
  playWord(state, state.chain[1]);
  dismissThief(state);
  const nextWord = state.chain[2];
  for (const letter of nextWord.slice(0, 3)) typeLetter(state, letter);
  return state;
}
