# point-click-game-20261206

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/jinjiangguo4-cpu/point-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/jinjiangguo4-cpu/point-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The Keeper's Last Light — a point-and-click adventure that plays offline in a desktop browser from static files. You are the new hand at Grey Gull Lighthouse, and the great lamp is dark with a storm coming. Find the brass key, open the desk drawer, fit the spare lens, pour the oil, strike the match — and bring the light back before the black water arrives. Old Keeper Marlow remembers everything you do, and his advice changes as the lamp comes back to life.

How to play:

- **Mouse:** click things in the room to look at them, pick them up, or talk to the keeper. Click an item in your pockets to take it in hand, then click something in the room to use it there.
- **Keyboard:** Enter or Space to start, R to restart.
- **Goal:** relight the great lamp before the storm timer runs out (5 minutes). Lens first, then oil, then the match — in that order.

## Run it

```sh
python3 -m http.server 8000 --directory game
```

Then open http://localhost:8000/index.html in a desktop browser. No network requests, no build step, no accounts. All art is drawn in canvas code and all sound is synthesised with WebAudio.

---

<sub>Entered on [make.fun](https://make.fun/?ref=jr5h1znv&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
