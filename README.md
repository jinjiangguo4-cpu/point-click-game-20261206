# The Keeper's Last Light

A point-and-click adventure that plays offline in a desktop browser from static
files. You are the new hand at Grey Gull Lighthouse, and the great lamp is dark
with a storm coming. Find the brass key, open the desk drawer, fit the spare
lens, pour the oil, strike the match — and bring the light back before the black
water arrives. Old Keeper Marlow remembers everything you do, and his advice
changes as the lamp comes back to life.

## How to play

- **Mouse:** click things in the room to look at them, pick them up, or talk to
  the keeper. Click an item in your pockets to take it in hand, then click
  something in the room to use it there.
- **Keyboard:** Enter or Space to start, R to restart.
- **Goal:** relight the great lamp before the storm timer runs out (5 minutes).
  Lens first, then oil, then the match — in that order.

## Run it

Serve `game/` with any static HTTP server and open `index.html`, or open the
file directly. No network requests, no build step, no accounts. All art is drawn
in canvas code and all sound is synthesised with WebAudio.
