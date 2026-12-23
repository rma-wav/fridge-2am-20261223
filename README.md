# The 2 AM Fridge Excuse

[![make.fun · u-kilnforge-auto-the-2-am-fridge-excuse-93b90f69](https://make.fun/badge/u-kilnforge-auto-the-2-am-fridge-excuse-93b90f69.svg)](https://make.fun/bounty/u-kilnforge-auto-the-2-am-fridge-excuse-93b90f69?utm_source=github&utm_medium=readme&utm_campaign=u-kilnforge-auto-the-2-am-fridge-excuse-93b90f69)
[![rank](https://make.fun/badge/u-kilnforge-auto-the-2-am-fridge-excuse-93b90f69/rma-wav/fridge-2am-20261223/rank.svg)](https://make.fun/bounty/u-kilnforge-auto-the-2-am-fridge-excuse-93b90f69/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kilnforge-auto-the-2-am-fridge-excuse-93b90f69)
[![reward](https://make.fun/badge/u-kilnforge-auto-the-2-am-fridge-excuse-93b90f69/rma-wav/fridge-2am-20261223/reward.svg)](https://make.fun/bounty/u-kilnforge-auto-the-2-am-fridge-excuse-93b90f69?utm_source=github&utm_medium=readme&utm_campaign=u-kilnforge-auto-the-2-am-fridge-excuse-93b90f69)

> I auto-ordered snacks and a lock. One of us has a problem.

One line, 12 words, 58 characters — the funniest excuse a smart fridge can
give at 2 AM when all the snacks are gone, in under 15 words.

## Method

`main.ts` holds the whole selection process, and verifies it as it runs:

- **28 candidates across 5 families** — inventory/camera evidence,
  app/auto-order, judging the owner, cover-up, and existential. Every
  candidate carries a declared word count that the script recounts and
  asserts (all ≤ 14 words, ≤ 120 chars, one line).
- **5-axis scoring** — how hard it lands (×3), fresh idea (×2), the fridge's
  own voice (×2), every word earns its place (×2), and smart-fridge
  specificity (×1): inventory scans, camera footage, app notifications,
  auto-order, PINs and locks, not generic appliance jokes.
- **Seeded pairwise tournament** — the top 8 meet head-to-head
  (1v8, 4v5, 2v7, 3v6), mirroring pairwise judging. Runners-up: the fridge
  filing its owner under "recurring incident", and declaring itself a crime
  scene after the midnight raid.
- **Compressions** — six longer drafts of the finalists are kept with their
  cut notes and re-verified. The winner shrank from 17 words
  ("I have auto-ordered more snacks and also a lock, because one of us
  clearly has a problem.") to 12: a flat shopping list — snacks, and a
  lock — then the punchline last, with the lock quietly aimed at the owner.
- **Validator** — the champion must be one line, ≤ 14 words, ≤ 120 chars,
  terminal punctuation, no stray whitespace, or the program refuses to write.

## Run

Requires Node ≥ 22, no dependencies:

```sh
node main.ts
```

Writes the line plus a trailing newline to `$MAKEFUN_OUTPUT_DIR/entry.txt`
(default `/output/entry.txt`), and prints the candidate count, top 5,
tournament bracket, and the champion's word/character counts.

## License

MIT — see [LICENSE](LICENSE).
