# THE TILTING TABLE

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/nightride0211-png/tilting-table-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/nightride0211-png/tilting-table-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Turn the table — the suit under the brass needle becomes trump, and every loose card slides to the new low edge.**

You are **Wren Halloway**, last duelist before the vault shuts. Across the round felt
table sits **Madame Vesper**, fox croupier in a green waistcoat and brass spectacles,
her paw on the rim. Monsters stand up from their cards — Brassback Tortoise, Lantern
Moth, Candle Knight, Vault Serpent — face-down traps wait between the rows, and both
life totals burn down from 5000 while the vault counts down from 12 hands.

The table itself is the weapon. **Rotate it 90°** and the next suit takes the needle
(+400 ATK to every monster of that suit), loose face-down cards slide across to the
other duelist, monsters on the brass tray stay locked — but one candle burns and
Vesper draws a card. The forecast names the new trump, the sliding cards and the
life swing *before* you commit, and Vesper's intent is stated every hand, so every
one of her moves can be countered: set a trap, rotate the trump away, or strike first.

## How to play

- **Click a card in your hand, then a slot** — summon a monster (one per turn, paid
  in wax), set a trap face-down, or play a charm onto your monster. Click a card
  twice to play it to the first sensible place. Keys **1–9** select hand cards.
- **Click your monster, then hers** (or her nameplate for a direct strike once her
  field is clear). Higher effective ATK wins the clash; the difference comes off
  the loser's life. Suit pairs combo for +300 ATK each.
- **R / ROTATE** — preview the table turn with its forecast, **Enter** to commit,
  **Esc** to back out. **E** ends the turn; Vesper summons, sets traps, charms,
  attacks — and sometimes turns the table back.
- **P** peek at her hand (1 candle) · **W** melt wax +3 (1 candle)
- **C** codex of all 72 kinds and 18 combos · **G** atlas of the 36 tables ·
  **Esc** pause · **R** on the ledger duels again
- Win by taking Vesper's life to zero, or hold more life than her when the vault
  shuts after 12 hands. Lose, and her paw stamps the ledger DEFEAT.

## Scale

- **72 card kinds** — 36 monsters, 18 traps, 18 charms — suits told by colour *and* shape
- **18 named combos** (Heart Pair, Trump Trio, Candle Court, Last Candle…)
- **36 named tables** in 4 parlours, owned by **12 named rivals** with roles and win counts
- 7 candles, 12 vault hands, streak multiplier, named move log with payoffs

## Screenshots

Deterministic states, no randomness: `?shot=1` the duel mid-turn (forecast open),
`?shot=2` codex, `?shot=3` atlas, `?shot=4` results ledger (VICTORY and DEFEAT pages).

## Run

Plain static files, no network, no libraries — all art is drawn in code on canvas,
split into named modules under `game/src/` (cards, characters, duel, art,
render-table, render-screens, input, main).

```sh
node serve.ts        # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the make.fun dossier
```

MIT licensed.
