# Prototypes: is the core loop fun?

Throwaway code for issue #4. Never merge this branch. Each folder is one HTML file: open it in a browser.

- `core-loop/`: crowd, lanes and gates. Verdict: a bit boring.
- `forge/`: forge units while a battle rages above. Verdict: liked, but too much to look at.
- `barge/`: slam rivals with one heavy vehicle. **Verdict: this is the one.**
- `barge-horizon/`: the same barge rules seen from behind the car (issue #9). The top button switches between high chase, low chase and top-down, even mid-run. **Verdict: keep the high chase view**, with bends and hills, and a touch faster than the "Faster" setting.
- `run-end/`: how should a run end (issue #10)? The top button switches between the boost bar, one crash, one crash with a rush, and one crash with a save. **Verdict: one crash ends the run, and the bar earns a rush.**
- `combos/`: how should combos score (issue #12)? The top button switches between both, one slam, streak and the old rule. **Verdict: both. Red cars raise the multiplier, more so within one slam; traffic is a bonus.** Rivals arrive alone, then gather.
- `art-style/`: which art style (issue #6)? The bottom bar, keys 1 to 3, or `#a`, `#b`, `#c` switch between arcade sprites, pixel-filtered 3D and crisp 3D, even mid-run. Needs the internet for Three.js and fonts. "More" has a speed test for phones. **The owner chose A, arcade sprites.** A bigger car was tried and rejected as too big and tall. The car is now the size of the others, low and flat, with the slot machine as a separate, tilted object in the back seat; verdict pending.
