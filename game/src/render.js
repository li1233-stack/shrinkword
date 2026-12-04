// Draws the game state into the page: screens, tiles, scores, the thief banner.
// All game decisions live in game.js; this file only turns state into HTML.
import {
  MAX_STRIKES,
  STAGE_SECONDS,
  guessWord,
  safeWord,
} from './game.js';

const $ = (id) => document.getElementById(id);

const HEART_FULL = '\u2665';
const HEART_EMPTY = '\u2661';

/** Show one screen (title, play or over) and hide the other two. */
export function showScreen(state) {
  $('screen-title').classList.toggle('hidden', state.screen !== 'title');
  $('screen-play').classList.toggle('hidden', state.screen !== 'play');
  $('screen-over').classList.toggle('hidden', state.screen !== 'over');
}

/** Best score, kept in the browser so a returning player can beat it. */
export function loadBest() {
  try {
    return Number(localStorage.getItem('shrinkword-best') ?? 0) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(score) {
  try {
    localStorage.setItem('shrinkword-best', String(score));
  } catch {
    // Private mode or file://: the game plays on without a saved best.
  }
}

/** Rebuild the play screen from the state: score, clock, chain, tiles, guess. */
export function renderPlay(state, best) {
  $('score').textContent = `Score ${state.score}`;
  $('best-play').textContent = best > 0 ? `Best ${best}` : '';
  $('strikes').textContent =
    HEART_FULL.repeat(MAX_STRIKES - state.strikes) +
    HEART_EMPTY.repeat(state.strikes);

  const fill = $('timer-fill');
  const fraction = state.timeLeft / STAGE_SECONDS;
  fill.style.width = `${Math.max(0, fraction * 100)}%`;
  fill.classList.toggle('low', fraction < 0.25);
  $('timer-label').textContent = `${Math.ceil(state.timeLeft)}s to beat the thief`;

  const track = $('chain-track');
  track.innerHTML = '';
  state.chain.forEach((word, index) => {
    const step = document.createElement('span');
    step.className = 'chain-step' + (index < state.stage ? ' done' : index === state.stage ? ' now' : '');
    step.textContent = `${word.length} letters`;
    track.appendChild(step);
  });

  $('found-line').textContent =
    state.found.length > 0 ? `Words you made: ${state.found.join(' → ')}` : 'No words yet — the thief is watching.';

  const tiles = $('tiles');
  tiles.innerHTML = '';
  state.tiles.forEach((tile) => {
    const button = document.createElement('button');
    button.className = 'tile' + (tile.taken ? ' taken' : '');
    button.type = 'button';
    button.textContent = tile.letter;
    button.setAttribute('aria-label', `letter ${tile.letter}`);
    button.dataset.tileId = String(tile.id);
    tiles.appendChild(button);
  });

  const guess = guessWord(state);
  $('guess-line').innerHTML =
    (guess || '') + '<span class="cursor">_</span>';

  const feedback = $('feedback');
  feedback.className = `feedback ${state.feedback.kind}`;
  feedback.textContent = state.feedback.text;

  const hint = $('hint-line');
  if (state.hintLetters > 0) {
    const word = safeWord(state);
    hint.textContent =
      `Clue: ${word.slice(0, state.hintLetters)}${'·'.repeat(word.length - state.hintLetters)}`;
  } else {
    hint.textContent = '';
  }

  const banner = $('thief-banner');
  if (state.thief) {
    banner.classList.remove('hidden');
    $('thief-text').innerHTML =
      state.thief.word === null
        ? 'Too slow — the thief struck anyway and stole the '
        : `The thief stole the `;
    $('thief-letter').textContent = state.thief.letter;
  } else {
    banner.classList.add('hidden');
  }
}

/** Fill the title screen: best score and the worked example chain. */
export function renderTitle(best) {
  $('best-title').textContent = best > 0 ? `Your best score: ${best}` : 'No rounds played yet — the thief is waiting.';
}

/** Fill the game-over screen: win or lose, the score, the words made. */
export function renderOver(state, best, isNewBest) {
  const title = $('result-title');
  title.textContent = state.won ? 'You outsmarted the thief!' : 'The thief got away…';
  title.className = `result-title ${state.won ? 'win' : 'lose'}`;
  $('result-blurb').textContent = state.won
    ? 'You shrank your word all the way from 7 letters to 3. The thief leaves empty-handed.'
    : `The thief stole your word at ${state.chain[state.stage].length} letters. Three strikes and he was gone.`;
  $('final-score').textContent = `Score: ${state.score}   ·   Best: ${Math.max(best, state.score)}`;
  const words = $('words-found');
  words.innerHTML = state.found.length > 0 ? 'Words you made: ' : 'No words made this round.';
  state.found.forEach((word) => {
    const span = document.createElement('span');
    span.className = 'found-word';
    span.textContent = word;
    words.appendChild(span);
  });
  $('new-best').classList.toggle('hidden', !isNewBest);
}
