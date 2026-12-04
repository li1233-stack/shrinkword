// The rules of SHRINKWORD, as pure state: no DOM here, so the same logic
// drives the live game and the staged screenshot scenes.
import { CHAINS, isWord } from './words.js';

/** Seconds a player gets for each stage before the thief steals anyway. */
export const STAGE_SECONDS = 45;
/** A wrong word, or a stage timed out, costs one of these. */
export const MAX_STRIKES = 3;
/** Points for a right word: ten per letter, plus one per second left. */
export const POINTS_PER_LETTER = 10;
/** Finishing the whole chain, 7 letters down to 3, pays this bonus. */
export const CHAIN_BONUS = 200;
/** Each hint letter revealed costs this many points. */
export const HINT_COST = 25;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** A small seeded random generator, so a screenshot seed replays the same round. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The one letter that disappears between two words of a chain. */
export function stolenLetter(fromWord, toWord) {
  const counts = {};
  for (const letter of fromWord) counts[letter] = (counts[letter] ?? 0) + 1;
  for (const letter of toWord) counts[letter] -= 1;
  for (const letter of fromWord) if (counts[letter] > 0) return letter;
  return fromWord[0];
}

/** A fresh round: pick a chain, deal its first word as tiles, start the clock. */
export function newGame(seed) {
  const random = mulberry32(seed ?? Math.floor(Math.random() * 1000000));
  const chain = CHAINS[Math.floor(random() * CHAINS.length)];
  return {
    screen: SCREEN_PLAY,
    chain,
    stage: 0,
    tiles: shuffledTiles(chain[0], random),
    guess: [],
    used: [],
    score: 0,
    strikes: 0,
    timeLeft: STAGE_SECONDS,
    found: [],
    hintLetters: 0,
    feedback: { kind: 'info', text: 'Rearrange ALL the letters into a real word.' },
    thief: null,
    won: false,
    over: false,
    random,
  };
}

/** The current letters, shuffled, as tile objects the player can tap or type. */
function shuffledTiles(word, random) {
  const tiles = [...word].map((letter, index) => ({ id: index, letter, taken: false }));
  for (let i = tiles.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  return tiles;
}

/** The word the player has built so far, from the tiles they picked. */
export function guessWord(state) {
  return state.guess.map((id) => state.tiles.find((t) => t.id === id).letter).join('');
}

/** The chain's own word for this stage: the safe answer a hint reveals. */
export function safeWord(state) {
  return state.chain[state.stage];
}

/** Take one letter tile into the guess, if it is still free. */
export function pickTile(state, tileId) {
  if (state.screen !== SCREEN_PLAY || state.thief || state.over) return;
  const tile = state.tiles.find((t) => t.id === tileId);
  if (!tile || tile.taken) return;
  tile.taken = true;
  state.guess.push(tileId);
  state.used.push(tileId);
}

/** Type a letter: take the first free tile that shows it. */
export function typeLetter(state, letter) {
  if (state.screen !== SCREEN_PLAY || state.thief || state.over) return;
  const tile = state.tiles.find((t) => !t.taken && t.letter === letter);
  if (tile) pickTile(state, tile.id);
}

/** Give the last picked tile back. */
export function unpickLast(state) {
  if (state.screen !== SCREEN_PLAY || state.thief || state.over) return;
  const id = state.guess.pop();
  if (id === undefined) return;
  state.tiles.find((t) => t.id === id).taken = false;
  state.used = state.used.filter((u) => u !== id);
}

/** Give every picked tile back. */
export function clearGuess(state) {
  if (state.screen !== SCREEN_PLAY || state.thief || state.over) return;
  while (state.guess.length > 0) unpickLast(state);
}

/** Mix the free tiles up again; the guess stays where it is. */
export function shuffleTiles(state) {
  if (state.screen !== SCREEN_PLAY || state.thief || state.over) return;
  const free = state.tiles.filter((t) => !t.taken);
  const letters = free.map((t) => t.letter);
  for (let i = letters.length - 1; i > 0; i -= 1) {
    const j = Math.floor(state.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  free.forEach((tile, index) => { tile.letter = letters[index]; });
  state.feedback = { kind: 'info', text: 'Tiles shuffled. Same letters, fresh eyes.' };
}

/**
 * Reveal one more letter of the safe word for this stage, left to right.
 * Each letter costs points, so hints are a lifeline, not a free ride.
 */
export function useHint(state) {
  if (state.screen !== SCREEN_PLAY || state.thief || state.over) return;
  const word = safeWord(state);
  if (state.hintLetters >= word.length - 1) {
    state.feedback = { kind: 'info', text: 'No more hints on this stage — you have all but one letter.' };
    return;
  }
  state.hintLetters += 1;
  state.score = Math.max(0, state.score - HINT_COST);
  const shown = word.slice(0, state.hintLetters) + '·'.repeat(word.length - state.hintLetters);
  state.feedback = { kind: 'hint', text: `Hint (−${HINT_COST}): a word that works starts ${shown}` };
}

/** Judge the guess the player just submitted. */
export function submitGuess(state) {
  if (state.screen !== SCREEN_PLAY || state.thief || state.over) return;
  const word = guessWord(state);
  const letters = state.tiles.length;
  if (word.length < letters) {
    state.feedback = { kind: 'bad', text: `Use every letter — ${letters - word.length} still on the table.` };
    return;
  }
  if (!isWord(word)) {
    loseStrike(state, `"${word}" is not in my word list. The thief laughs.`);
    return;
  }
  const earned = POINTS_PER_LETTER * letters + Math.ceil(state.timeLeft);
  state.score += earned;
  state.found.push(word);
  state.feedback = { kind: 'good', text: `${word} — that's a word! +${earned} points.` };
  advanceAfterWord(state, word);
}

/** The thief steals one letter; the round moves to the next, shorter stage. */
function advanceAfterWord(state, word) {
  const next = state.chain[state.stage + 1];
  if (!next) {
    state.score += CHAIN_BONUS;
    state.won = true;
    state.over = true;
    state.screen = SCREEN_OVER;
    state.feedback = { kind: 'good', text: `Chain complete! +${CHAIN_BONUS} bonus.` };
    return;
  }
  const stolen = stolenLetter(word, next);
  state.thief = { letter: stolen, word, next };
  state.stage += 1;
  state.timeLeft = STAGE_SECONDS;
  state.hintLetters = 0;
  // The tiles are replaced outright, so drop the guess directly: clearGuess
  // refuses to run while the thief banner is up.
  state.guess = [];
  state.used = [];
  state.tiles = shuffledTiles(next, state.random);
}

/** One strike lost; three strikes and the thief wins the round. */
function loseStrike(state, text) {
  state.strikes += 1;
  clearGuess(state);
  if (state.strikes >= MAX_STRIKES) {
    state.over = true;
    state.won = false;
    state.screen = SCREEN_OVER;
    state.feedback = { kind: 'bad', text: 'Three strikes — the thief got away with your word.' };
  } else {
    state.feedback = { kind: 'bad', text: `${text} Strike ${state.strikes} of ${MAX_STRIKES}.` };
  }
}

/** The stage clock ran out: the thief steals a letter anyway, for no points. */
export function timeOut(state) {
  if (state.screen !== SCREEN_PLAY || state.thief || state.over) return;
  const next = state.chain[state.stage + 1];
  state.strikes += 1;
  if (state.strikes >= MAX_STRIKES || !next) {
    state.over = true;
    state.won = false;
    state.screen = SCREEN_OVER;
    state.feedback = { kind: 'bad', text: 'Out of time — and out of strikes. The thief wins.' };
    return;
  }
  const stolen = stolenLetter(safeWord(state), next);
  state.thief = { letter: stolen, word: null, next };
  state.stage += 1;
  state.timeLeft = STAGE_SECONDS;
  state.hintLetters = 0;
  state.guess = [];
  state.used = [];
  state.tiles = shuffledTiles(next, state.random);
  state.feedback = { kind: 'bad', text: `Too slow! The thief stole the ${stolen} anyway. Strike ${state.strikes} of ${MAX_STRIKES}.` };
}

/** Tick the stage clock down by `seconds`; the thief banner pauses it. */
export function tick(state, seconds) {
  if (state.screen !== SCREEN_PLAY || state.thief || state.over) return;
  state.timeLeft = Math.max(0, state.timeLeft - seconds);
  if (state.timeLeft <= 0) timeOut(state);
}

/** The thief banner has been read; hide it and let play continue. */
export function dismissThief(state) {
  state.thief = null;
}
