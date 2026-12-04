# SHRINKWORD

[![make.fun · word-game](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/li1233-stack/shrinkword/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/li1233-stack/shrinkword/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)


**A thief is stealing your word — one letter at a time.**

## The wordplay at its heart

Most word games ask you to *build* a word. SHRINKWORD asks you to *save* one
while it is being taken apart. You start with 7 letters and rearrange **all**
of them into a real word. The moment you do, the thief steals one letter —
and you must rearrange what is left into a brand-new word. 7 → 6 → 5 → 4 → 3
letters: finish the chain and the thief leaves empty-handed.

The twist is that the shrinking changes what a word *can* be. A long word's
leftover letters often spell something completely different — PLANETS becomes
PLANTS, then PLANS, then PLAN, then PAN — so every stage is a fresh anagram
puzzle, not a shorter version of the last one. Any real word that uses all the
letters counts, so you are never stuck hunting one "right" answer; the thief
only steals the letter the chain drops, which guarantees the next stage always
has an answer. Stalling is punished too: a stage that runs out of its 45
seconds loses a letter anyway, for no points.

## Rules

1. **Use ALL the letters.** Rearrange every tile into one real word and press
   Enter. Any word in the list counts, not just the one the thief expects.
2. **The thief steals a letter** after every word you make. Rearrange what is
   left — 7 → 6 → 5 → 4 → 3 letters.
3. **Finish the chain to win.** Make a word out of the last 3 letters.
   Score: 10 points per letter, plus 1 point per second left on the clock,
   plus 200 for completing the whole chain.
4. **Three strikes and the thief wins.** A word that is not in the list, or a
   stage that runs out of time, costs a strike.
5. **Stuck?** Hint reveals the first letters of a word that works (−25 points
   a letter). Shuffle is free.

## Controls

- **Click the tiles** or **type the letters** to build your word
- **Enter** — submit the word
- **Backspace** — take the last letter back
- **Esc** — clear the whole guess
- **S** — shuffle the tiles
- **H** — hint (reveals a letter of a word that works, −25 points)

## Running it

No install, no network. Serve `game/` with any static server and open
`index.html` in desktop Chrome:

```
node serve.ts
# then open http://localhost:8080
```

Screenshots are staged with `?shot=start|play|steal|end` (and `?seed=N` for a
fixed round): the title screen, a round two words in, the moment just after
the thief steals a letter, and a round played to the win screen.

## Files

- `game/index.html` — the page: title, play and game-over screens
- `game/src/main.js` — boot, keyboard/mouse wiring, the stage clock
- `game/src/game.js` — the rules as pure state (no DOM)
- `game/src/words.js` — the word list and the 30 thief chains
- `game/src/render.js` — turns game state into the page
- `game/src/shots.js` — the four screenshot scenes
- `game/src/style.css` — the board's look
- `main.ts` — the hand-in: copies `game/` + `screenshots/` and writes the dossier

---

<sub>Entered on [make.fun](https://make.fun/?ref=li1233-stack&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
