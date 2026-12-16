# Saigon Morning — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Four hand-drawn Saigon scenes — a phở stall at dawn, a tailor shop, a rooftop
garden, and the evening train — each hiding 12 subtle differences, 48 in
total: a missing chopstick, a changed menu price, one bird gone, a calendar
flipping a day. Miu the cat hides in every scene too — find her for a +300
bonus, separate from the 12 differences.
Every scene is drawn in code on canvas: one draw function renders both
pictures, and a variant flag flips exactly the hand-placed differences, so
the pair always aligns and no image assets are needed.

Features: magnifier lens that follows the mouse, combo scoring, hints that
cost 50 points, wrong clicks that cost 5 seconds, a 3-minute timer per
scene, progress dots, named feedback for every find ("the ladle vanished"),
WebAudio sound effects, and full keyboard play (arrows + Enter, Tab switches
picture, H for a hint, 1–4 jump between scenes).

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` through any static file server. It runs offline
with no network requests and no dependencies.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
